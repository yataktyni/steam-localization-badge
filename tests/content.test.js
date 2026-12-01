const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const script = fs.readFileSync('languages.js', 'utf8') + '\n' + fs.readFileSync('translations.js', 'utf8') + '\n' + fs.readFileSync('content.js', 'utf8');

async function run(response, kuli = { result: null }, pathname = '/app/123/game/', settings = {}, lbkResponse = { error: 'host_unavailable' }) {
  let badge;
  let lbk;
  let selector;
  let messages = 0;
  let opened;
  const context = {
    location: { pathname }, AbortSignal, setTimeout, clearTimeout,
    chrome: { storage: { local: { get: async defaults => ({ ...defaults, ...settings }) } }, runtime: { sendMessage: async message => { if (message.type === 'lbk-open') { opened = message; return { success: true }; } if (message.type === 'lbk-lookup') return lbkResponse; if (message.type === 'steam-languages') { if (response instanceof Error) throw response; const result = response?.[123]; const languages = result?.data?.supported_languages; if (!result?.success || typeof languages !== 'string' || !languages.trim()) return { error: true }; return { official: /(?:^|, )Ukrainian(?:<|,|$)/.test(languages), name: result.data.name }; } messages++; if (kuli instanceof Error) throw kuli; return kuli; } } },
    document: {
      querySelector: () => ({ appendChild: element => { if (element.className === 'steam-localization-badge') badge = element; else lbk = element; } }),
      createElement: () => ({ dataset: {}, setAttribute() {}, removeAttribute(name) { delete this[name]; }, remove() { this.removed = true; }, insertAdjacentElement(_, element) { selector = element; }, addEventListener(type, callback) { this[type] = callback; this.change = callback; }, appendChild(child) { this.child = child; } }),
    },
    fetch: async () => {
      if (response instanceof Error) throw response;
      return { ok: true, json: async () => response };
    },
  };
  vm.runInNewContext(script, context);
  await new Promise(resolve => setImmediate(resolve));
  return { badge, lbk, selector, messages, getOpened: () => opened };
}
const data = languages => ({ 123: { success: true, data: { name: 'The Precinct', supported_languages: languages } } });

test('Steam official support takes priority and does not query Kuli', async () => {
  const { badge, messages } = await run(data('English<strong>*</strong>, Ukrainian<br>French'));
  assert.equal(badge.dataset.status, 'official');
  assert.equal(messages, 0);
});
test('links to a community translation', async () => {
  const { badge } = await run(data('English, Polish'), { result: { status: 'community', url: 'https://kuli.com.ua/the-precinct' } });
  assert.equal(badge.dataset.status, 'community');
  assert.equal(badge.child.href, 'https://kuli.com.ua/the-precinct');
});
test('reports missing official support if direct Kuli page is absent', async () => {
  assert.equal((await run(data('English'))).badge.dataset.status, 'none');
});
test('keeps failed or missing data distinct from absence', async () => {
  for (const value of [new Error('offline'), { 123: { success: false } }, { 123: { success: true, data: {} } }]) {
    assert.equal((await run(value)).badge.dataset.status, 'unavailable');
  }
  assert.equal((await run(data('English'), { error: true })).badge.dataset.status, 'unavailable');
  assert.equal((await run(data('English'), new Error('worker failure'))).badge.dataset.status, 'unavailable');
});
test('ignores non-game paths', async () => {
  assert.equal((await run({}, null, '/app/not-a-number/')).badge, undefined);
});


test('page badge setting prevents rendering and requests', async () => {
  const { badge, messages } = await run(data('English'), { result: null }, '/app/123/game/', { showPages: false });
  assert.equal(badge, undefined);
  assert.equal(messages, 0);
});
test('disabling Kuli avoids community requests and keeps official result', async () => {
  const result = await run(data('English'), { result: { status: 'community' } }, '/app/123/game/', { enableKuli: false });
  assert.equal(result.messages, 0);
  assert.equal(result.badge.dataset.status, 'none');
});


test('shows a link to the LBK catalog and lets users turn it off', async () => {
  const enabled = await run(data('English, Ukrainian'));
  assert.equal(enabled.lbk.href, 'https://lbklauncher.com/games');
  assert.match(enabled.lbk.className, /\bbtnv6_blue_hoverfade\b/);
  assert.match(enabled.lbk.className, /\bbtn_medium\b/);
  assert.equal(enabled.lbk.rel, 'noopener noreferrer');
  const disabled = await run(data('English'), { result: null }, '/app/123/game/', { showLbk: false });
  assert.equal(disabled.lbk, undefined);
});


test('LBK points to matching local translation and handles unavailable host', async () => {
  const local = await run(data('English'), { result: null }, '/app/123/game/', {}, { installed: true, catalog: 'available', translations: [{ slug: 'the_precinct', team: 'DELAWAR, DenK0_UA' }] });
  assert.equal(local.lbk.href, 'lbk://games/the_precinct/DELAWAR%2C%20DenK0_UA');
  const absent = await run(data('English'), { result: null }, '/app/123/game/', {}, { installed: false });
  assert.equal(absent.lbk.href, 'https://lbklauncher.com/setup');
  const noMatch = await run(data('English'), { result: null }, '/app/123/game/', {}, { installed: true, catalog: 'available', translations: [] });
  assert.equal(noMatch.lbk.removed, true);
  const unknown = await run(data('English'));
  assert.equal(unknown.lbk.href, 'https://lbklauncher.com/games');
});


test('multiple LBK translations allow choosing the team', async () => {
  const data = { 123: { success: true, data: { name: 'Game', supported_languages: 'English' } } };
  const result = await run(data, { result: null }, '/app/123/game/', {}, { installed: true, catalog: 'available', translations: [{ slug: 'one', team: 'Team A' }, { slug: 'two', team: 'Team B' }] });
  assert.ok(result.selector);
  result.selector.value = '1';
  result.selector.change();
  assert.equal(result.lbk.href, 'lbk://games/two/Team%20B');
});


test('LBK click requests a native launch without navigating Steam', async () => {
  const result = await run(data('English'), { result: null }, '/app/123/game/', {}, { installed: true, catalog: 'available', translations: [{ slug: 'the_precinct', team: 'Team' }] });
  let prevented = false;
  await result.lbk.click({ isTrusted: true, preventDefault() { prevented = true; } });
  assert.equal(prevented, true);
  assert.equal(result.getOpened().type, 'lbk-open');
  assert.equal(result.getOpened().slug, 'the_precinct');
  assert.equal(result.getOpened().team, 'Team');
});

test('non-Ukrainian language does not query Kuli or show LBK', async () => {
  const result = await run(data('English'), { result: { status: 'community' } }, '/app/123/game/', { targetLanguage: 'pl' });
  assert.equal(result.messages, 0);
  assert.equal(result.lbk, undefined);
  assert.equal(result.badge.dataset.flag, 'pl');
});

test('locked trophy language falls back to Ukrainian', async () => {
  const result = await run(data('English, Ukrainian'), { result: null }, '/app/123/game/', { targetLanguage: 'ru', trophyUnlocked: false });
  assert.equal(result.badge.dataset.flag, 'ua');
  assert.equal(result.badge.dataset.status, 'official');
});

test('trophy badge describes text support without claiming full audio', async () => {
  let badge;
  vm.runInNewContext(script, {
    location: { pathname: '/app/1643320/game/' }, navigator: { language: 'uk' },
    chrome: { storage: { local: { get: async defaults => ({ ...defaults, targetLanguage: 'ru', trophyUnlocked: true, showLbk: false }) } }, runtime: { sendMessage: async () => ({ official: true, fullAudio: false, name: 'STALKER 2' }) } },
    document: { querySelector: () => ({ appendChild: element => { badge = element; } }), createElement: () => ({ dataset: {}, setAttribute() {} }) },
  });
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(badge.dataset.status, 'official');
  assert.match(badge.textContent, /без полной озвучки/);
});

test('game page shows an LBK community badge without Steam support or Kuli', async () => {
  const lbk = { installed: true, catalog: 'available', translations: [{ slug: 'the_precinct', team: 'Team' }] };
  const result = await run(data('English'), { result: null }, '/app/123/game/', { enableKuli: false }, lbk);
  assert.equal(result.badge.dataset.status, 'community');
  assert.match(result.badge.textContent, /LBK/);
  assert.equal(result.messages, 0);
  const offline = await run(new Error('Steam unavailable'), { result: null }, '/app/123/game/', {}, lbk);
  assert.equal(offline.badge.dataset.status, 'community');
  const official = await run(data('English, Ukrainian'), { result: null }, '/app/123/game/', {}, lbk);
  assert.equal(official.badge.dataset.status, 'official');
});

test('a stalled LBK lookup does not become a false negative', async () => {
  let badge;
  vm.runInNewContext(script, {
    location: { pathname: '/app/123/game/' }, navigator: { language: 'uk' },
    setTimeout: callback => { queueMicrotask(callback); return 0; }, clearTimeout() {},
    chrome: { storage: { local: { get: async defaults => ({ ...defaults, enableKuli: false }) } }, runtime: { sendMessage: message => message.type === 'lbk-lookup' ? new Promise(() => {}) : Promise.resolve({ official: false, name: 'Game' }) } },
    document: { querySelector: () => ({ appendChild: element => { if (element.className === 'steam-localization-badge') badge = element; } }), createElement: () => ({ dataset: {}, setAttribute() {}, addEventListener() {} }) },
  });
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(badge.dataset.status, 'unavailable');
});
