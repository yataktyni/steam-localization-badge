const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const script = fs.readFileSync('languages.js', 'utf8') + '\n' + fs.readFileSync('translations.js', 'utf8') + '\n' + fs.readFileSync('content.js', 'utf8');

function makeNode(tag) {
  const node = {
    tagName: String(tag || 'div').toUpperCase(),
    className: '',
    id: '',
    dataset: {},
    style: {},
    attrs: {},
    children: [],
    listeners: {},
    disabled: false,
    _text: '',
    setAttribute(name, value) { this.attrs[name] = String(value); },
    getAttribute(name) { return this.attrs[name] ?? null; },
    removeAttribute(name) { delete this.attrs[name]; },
    remove() {
      this.removed = true;
      if (this.parentElement?.children) {
        this.parentElement.children = this.parentElement.children.filter(c => c !== this);
      }
    },
    addEventListener(type, cb) { (this.listeners[type] ||= []).push(cb); },
    removeEventListener(type, cb) {
      if (this.listeners[type]) this.listeners[type] = this.listeners[type].filter(fn => fn !== cb);
    },
    async trigger(type, event = { isTrusted: true, preventDefault() {}, stopPropagation() {} }) {
      for (const fn of this.listeners[type] || []) await fn(event);
    },
    appendChild(child) {
      child.parentElement = this;
      this.children.push(child);
      this.child = child;
      return child;
    },
    get textContent() {
      if (this.children.length) return this.children.map(c => c.textContent).join('');
      return this._text;
    },
    set textContent(v) {
      this.children = [];
      this._text = String(v ?? '');
    },
  };
  return node;
}

function findAll(root, pred, out = []) {
  if (!root) return out;
  if (pred(root)) out.push(root);
  for (const c of root.children || []) findAll(c, pred, out);
  return out;
}

async function run(response, kuli = { result: null }, pathname = '/app/123/game/', settings = {}, lbkResponse = { error: 'host_unavailable' }, remote = null) {
  let badge;
  let lbk;
  let selector;
  let messages = 0;
  let opened;
  const body = makeNode('body');
  const container = makeNode('div');
  const origAppend = container.appendChild.bind(container);
  container.appendChild = element => {
    if (element.className === 'steam-localization-badge') badge = element;
    else if (element.className === 'steam-localization-lbk-select') selector = element;
    else lbk = element;
    return origAppend(element);
  };
  const context = {
    location: { pathname }, AbortController, AbortSignal, setTimeout, clearTimeout,
    chrome: { storage: { local: { get: async defaults => ({ ...defaults, dataConsentVersion: 1, ...settings }) } }, runtime: { sendMessage: async message => { if (message.type === 'prystanok-lookup') return remote; if (message.type === 'lbk-open') { opened = message; return { success: true }; } if (message.type === 'lbk-lookup') return lbkResponse; if (message.type === 'steam-languages') { if (response instanceof Error) throw response; const result = response?.[123]; const languages = result?.data?.supported_languages; if (!result?.success || typeof languages !== 'string' || !languages.trim()) return { error: true }; return { official: /(?:^|, )Ukrainian(?:<|,|$)/.test(languages), name: result.data.name }; } messages++; if (kuli instanceof Error) throw kuli; return kuli; } } },
    document: {
      body,
      documentElement: makeNode('html'),
      querySelector: () => container,
      getElementById: id => findAll(body, n => n.id === id)[0] || null,
      createElement: tag => makeNode(tag),
      createElementNS: (_, tag) => makeNode(tag),
      addEventListener() {},
      removeEventListener() {},
    },
    fetch: async () => {
      if (response instanceof Error) throw response;
      return { ok: true, json: async () => response };
    },
  };
  vm.runInNewContext(script, context);
  await new Promise(resolve => setImmediate(resolve));
  return { badge, lbk, selector, body, messages, findAll: pred => findAll(body, pred), getOpened: () => opened };
}
const data = languages => ({ 123: { success: true, data: { name: 'The Precinct', supported_languages: languages } } });

test('Steam official support takes priority and does not query Kuli without LBK', async () => {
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


test('unifies LBK pill inside the badge and skips direct select/link elements', async () => {
  const lbk = { installed_any: true, catalog: 'available', translations: [{ slug: 'the_precinct', team: 'DELAWAR, DenK0_UA', version: '1.0', translation_progress: 100, has_voice: true, has_achievements: true, installed: true }] };
  const enabled = await run(data('English, Ukrainian'), { result: null }, '/app/123/game/', {}, lbk);
  assert.equal(enabled.lbk, undefined);
  assert.equal(enabled.selector, undefined);
  assert.equal(enabled.badge.dataset.status, 'official');
  assert.match(enabled.badge.textContent, /✓ 🎙 LBK/);

  const disabled = await run(data('English'), { result: null }, '/app/123/game/', { showLbk: false });
  assert.equal(disabled.lbk, undefined);
  assert.equal(disabled.badge.dataset.status, 'none');
});


test('badge shows installed status for installed LBK and includes Kuli button in modal', async () => {
  const lbkAndKuli = await run(
    data('English'),
    { result: { status: 'community', url: 'https://kuli.com.ua/the-precinct' } },
    '/app/123/game/',
    {},
    { installed: true, installed_any: true, catalog: 'available', translations: [{ slug: 'the_precinct', team: 'DELAWAR, DenK0_UA', version: '1.2', translation_progress: 98, installed: true }] }
  );
  assert.equal(lbkAndKuli.lbk, undefined);
  assert.equal(lbkAndKuli.badge.dataset.status, 'installed');
  await lbkAndKuli.badge.trigger('click');
  const modal = lbkAndKuli.findAll(n => n.id === 'slb-extension-modal')[0];
  assert.ok(modal);
  const kuliLink = lbkAndKuli.findAll(n => n.tagName === 'A' && n.href === 'https://kuli.com.ua/the-precinct')[0];
  assert.ok(kuliLink);

  const kuliOnly = await run(
    data('English'),
    { result: { status: 'community', url: 'https://kuli.com.ua/the-precinct' } },
    '/app/123/game/',
    {},
    { installed: true, catalog: 'available', translations: [] }
  );
  assert.equal(kuliOnly.badge.dataset.status, 'community');
  assert.equal(kuliOnly.badge.child.href, 'https://kuli.com.ua/the-precinct');
});


test('multiple LBK translations render inside the modal and launch chosen team', async () => {
  const gameData = { 123: { success: true, data: { name: 'Silksong', supported_languages: 'English' } } };
  const result = await run(gameData, { result: null }, '/app/123/game/', {}, {
    installed: true,
    catalog: 'available',
    translations: [
      { slug: 'one', team: 'Team A', version: '1.0', translation_progress: 100, has_achievements: true },
      { slug: 'two', team: 'Team B', version: '2.0', translation_progress: 95, has_voice: true, voice_progress: 80, ai: 'GPT' },
    ],
  });
  assert.equal(result.selector, undefined);
  assert.equal(result.badge.dataset.status, 'community');
  await result.badge.trigger('click');
  const cards = result.findAll(n => n.className === 'slb-modal-card');
  assert.equal(cards.length, 2);
  const metaText = result.findAll(n => n.className === 'slb-modal-meta').map(n => n.textContent).join(' | ');
  assert.match(metaText, /100%/);
  assert.match(metaText, /80%/);
  assert.match(metaText, /AI \(GPT\)/);
  const buttons = result.findAll(n => n.className === 'slb-modal-primary');
  await buttons[1].trigger('click');
  assert.equal(result.getOpened().type, 'lbk-open');
  assert.equal(result.getOpened().slug, 'two');
  assert.equal(result.getOpened().team, 'Team B');
});


test('LBK badge click opens modal first rather than launching immediately', async () => {
  const result = await run(data('English'), { result: null }, '/app/123/game/', {}, {
    installed: true,
    catalog: 'available',
    translations: [{ slug: 'the_precinct', team: 'Team', translation_progress: 100 }],
  });
  let prevented = false;
  await result.badge.trigger('click', { isTrusted: true, preventDefault() { prevented = true; }, stopPropagation() {} });
  assert.equal(prevented, true);
  assert.equal(result.getOpened(), undefined);
  assert.ok(result.findAll(n => n.id === 'slb-extension-modal')[0]);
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
    AbortController, location: { pathname: '/app/1643320/game/' }, navigator: { language: 'uk' },
    chrome: { storage: { local: { get: async defaults => ({ ...defaults, dataConsentVersion: 1, targetLanguage: 'ru', trophyUnlocked: true, showLbk: false }) } }, runtime: { sendMessage: async () => ({ official: true, fullAudio: false, name: 'STALKER 2' }) } },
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
  assert.match(result.badge.child.textContent, /LBK/);
  assert.equal(result.messages, 0);
  const offline = await run(new Error('Steam unavailable'), { result: null }, '/app/123/game/', {}, lbk);
  assert.equal(offline.badge.dataset.status, 'community');
  const official = await run(data('English, Ukrainian'), { result: null }, '/app/123/game/', {}, lbk);
  assert.equal(official.badge.dataset.status, 'official');
});

test('a stalled LBK lookup does not become a false negative', async () => {
  let badge;
  vm.runInNewContext(script, {
    AbortController, location: { pathname: '/app/123/game/' }, navigator: { language: 'uk' },
    setTimeout: callback => { queueMicrotask(callback); return 0; }, clearTimeout() {},
    chrome: { storage: { local: { get: async defaults => ({ ...defaults, dataConsentVersion: 1, enableKuli: false }) } }, runtime: { sendMessage: message => message.type === 'lbk-lookup' ? new Promise(() => {}) : Promise.resolve({ official: false, name: 'Game' }) } },
    document: { querySelector: () => ({ appendChild: element => { if (element.className === 'steam-localization-badge') badge = element; } }), createElement: () => ({ dataset: {}, setAttribute() {}, addEventListener() {}, appendChild() {} }) },
  });
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(badge.dataset.status, 'unavailable');
});

test('offers launcher setup when a saved catalog exists but the launcher is missing', async () => {
  const lbk = { installed: false, catalog: 'available', translations: [{ id: '1', slug: 'the_precinct', team: 'Team', translation_progress: 100 }] };
  const result = await run(data('English'), { result: null }, '/app/123/game/', {}, lbk);
  await result.badge.trigger('click');
  const setup = result.findAll(node => node.href === 'https://lbklauncher.com/setup')[0];
  assert.ok(setup);
  assert.notEqual(setup.style.display, 'none');
  assert.ok(result.findAll(node => node.className === 'slb-modal-primary')[0].disabled);
  assert.match(result.findAll(node => node.className === 'slb-modal-feedback')[0].textContent, /не встановлено/);
});


test('remote LBK is a community catalog link and never an installed translation', async () => {
  const remote = { lbkUrl: 'https://lbklauncher.com/games/game', details: 'Standalone, Completed | Text', kuliUrl: null };
  const { badge } = await run(data('English'), { result: null }, '/app/123/game/', {}, { error: 'host_unavailable' }, remote);
  assert.equal(badge.dataset.status, 'community');
  assert.equal(badge.dataset.lbkInstalled, undefined);
  assert.equal(badge.children.find(child => child.tagName === "A").href, remote.lbkUrl);
  assert.match(badge.title, /Completed/);
});
