const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const script = fs.readFileSync('languages.js', 'utf8') + '\n' + fs.readFileSync('background.js', 'utf8').replace("importScripts('languages.js');", '');

async function run(name, responses, sender = 'https://store.steampowered.com/app/490110/') {
  const listeners = [];
  const urls = [];
  const queue = Array.isArray(responses) ? responses : [responses];
  const context = { AbortController, AbortSignal, chrome: { action: { onClicked: { addListener() {} } }, runtime: { onMessage: { addListener: fn => { listeners.push(fn); } } } },
    fetch: async value => { urls.push(value); const response = queue.shift(); if (response instanceof Error) throw response; if (!response) throw new Error('Unexpected request'); return response; } };
  context.chrome.storage = { local: { get: async () => ({ dataConsentVersion: 1 }) } };
  vm.runInNewContext(script, context);
  const result = await new Promise(resolve => {
    if (!listeners.some(listener => listener({ type: 'find-kuli', name }, { url: sender }, resolve))) resolve(undefined);
  });
  return { result, urls };
}
const page = html => ({ ok: true, status: 200, text: async () => html });
const gamePage = (title, html) => page(`<h1 class="product-title-name">${title}</h1>${html}`);
const missing = { status: 404 };
const search = title => page(`<a class="product-item product-item-short" href="/different-slug"><h2 class="product-title"><div><div>${title}</div></div></h2></a>`);
test('recognizes direct community and official pages', async () => {
  const community = await run('The Precinct', gamePage('The Precinct', '<div class="product-details-page item__instruction-main">'));
  assert.equal(community.urls[0], 'https://kuli.com.ua/the-precinct');
  assert.equal(community.result.result.status, 'community');
  assert.equal((await run('Game', gamePage('Game', '<div class="product-essential">'))).result.result.status, 'official');
});
test('searches for exact title and verifies its page', async () => {
  const found = await run('Jack & Jill', [missing, search('Jack &amp; Jill'), gamePage('Jack &amp; Jill', '<div class="item__instruction-main">')]);
  assert.equal(found.result.result.status, 'community');
  assert.equal(found.result.result.url, 'https://kuli.com.ua/different-slug');
  assert.equal(found.urls[1], 'https://kuli.com.ua/games?query=Jack%20%26%20Jill');
  assert.equal((await run('Game', [missing, search('Game 2')])).result.result, null);
  assert.equal((await run('Game', [missing, search('Game'), missing])).result.result, null);
});
test('handles missing pages and errors separately', async () => {
  assert.equal((await run('Game', [missing, page('no results')])).result.result, null);
  assert.equal((await run('Game', [page('<title>404 not found</title>'), page('no results')])).result.result, null);
  assert.equal((await run('Game', new Error('offline'))).result.error, true);
  assert.equal((await run('Game', { status: 500, ok: false })).result.error, true);
  assert.equal((await run('Game', [missing, { status: 500, ok: false }])).result.error, true);
});
test('ignores messages outside Steam game pages', async () => {
  assert.equal((await run('Game', page(''), 'https://example.com/app/1')).result, undefined);
});

test('Steam lookup accepts community pages and distinguishes rate limits', async () => {
  const listeners = [];
  const context = { AbortController, AbortSignal, chrome: { action: { onClicked: { addListener() {} } }, runtime: { onMessage: { addListener: fn => listeners.push(fn) } } },
    fetch: async () => ({ status: 429, ok: false }) };
  context.chrome.storage = { local: { get: async () => ({ dataConsentVersion: 1 }) } };
  vm.runInNewContext(script, context);
  const result = await new Promise(resolve => {
    assert.equal(listeners[1]({ type: 'steam-languages', id: '730' }, { url: 'https://steamcommunity.com/id/example/games' }, resolve), true);
  });
  assert.equal(result.rateLimited, true);
  assert.equal(await new Promise(resolve => listeners[1]({ type: 'steam-languages', id: '730/evil' }, { url: 'https://steamcommunity.com/id/example/games' }, resolve)), undefined);
});


test('community app page can request Kuli and Steam status', async () => {
  const kuli = await run('The Precinct', gamePage('The Precinct', '<div class="product-details-page item__instruction-main">'), 'https://steamcommunity.com/app/490110/');
  assert.equal(kuli.result.result.status, 'community');
  const listeners = [];
  const context = { AbortController, AbortSignal, chrome: { action: { onClicked: { addListener() {} } }, runtime: { onMessage: { addListener: fn => listeners.push(fn) } } },
    fetch: async () => ({ ok: true, status: 200, json: async () => ({ 490110: { success: true, data: { name: 'The Precinct', supported_languages: 'English, Ukrainian' } } }) }) };
  context.chrome.storage = { local: { get: async () => ({ dataConsentVersion: 1 }) } };
  vm.runInNewContext(script, context);
  const result = await new Promise(resolve => listeners[1]({ type: 'steam-languages', id: '490110' }, { url: 'https://steamcommunity.com/app/490110/' }, resolve));
  assert.equal(result.official, true);
  assert.equal(result.name, 'The Precinct');
});


test('Kuli lookup is available on a community profile game list', async () => {
  const response = await run('The Precinct', gamePage('The Precinct', '<div class="item__instruction-main">'), 'https://steamcommunity.com/id/example/games');
  assert.equal(response.result.result.status, 'community');
});


test('Kuli lookup accepts app and game-list URLs with hash fragments', async () => {
  for (const url of ['https://steamcommunity.com/app/490110#scrollTop=0', 'https://steamcommunity.com/id/example/games#all', 'https://store.steampowered.com/app/490110#details']) {
    const result = await run('The Precinct', gamePage('The Precinct', '<div class="item__instruction-main">'), url);
    assert.equal(result.result.result.status, 'community');
  }
});

test('LBK native lookup validates sender and forwards only app ID', async () => {
  const listeners = [];
  let request;
  const context = { AbortController, AbortSignal,
    chrome: { action: { onClicked: { addListener() {} } }, runtime: {
      onMessage: { addListener: fn => listeners.push(fn) },
      sendNativeMessage: async (host, message) => { request = { host, message }; return { installed: true }; },
    } },
  };
  context.chrome.storage = { local: { get: async () => ({ dataConsentVersion: 1 }) } };
  vm.runInNewContext(script, context);
  const listener = listeners[2];
  const result = await new Promise(resolve => listener({ type: 'lbk-lookup', id: '490110' }, { url: 'https://steamcommunity.com/app/490110#x' }, resolve));
  assert.equal(result.installed, true);
  assert.equal(request.host, 'com.steam_localization_badge.lbk');
  assert.equal(request.message.appId, '490110');
  assert.equal(await new Promise(resolve => listener({ type: 'lbk-lookup', id: '../x' }, { url: 'https://steamcommunity.com/app/490110' }, resolve)), undefined);
  assert.equal(await new Promise(resolve => listener({ type: 'lbk-lookup', id: '490110' }, { url: 'https://example.com/app/490110' }, resolve)), undefined);
});

test('Kuli lookup works from Steam Store search suggestions', async () => {
  const result = await run('The Precinct', gamePage('The Precinct', '<div class="item__instruction-main">'), 'https://store.steampowered.com/search/?term=precinct');
  assert.equal(result.result.result.status, 'community');
});

test('LBK lookup accepts Store home pages for card badges', async () => {
  const listeners = [];
  const context = { AbortController, AbortSignal, chrome: { action: { onClicked: { addListener() {} } }, runtime: {
    onMessage: { addListener: fn => listeners.push(fn) },
    sendNativeMessage: async () => ({ catalog: 'available', translations: [] }),
  } } };
  context.chrome.storage = { local: { get: async () => ({ dataConsentVersion: 1 }) } };
  vm.runInNewContext(script, context);
  const result = await new Promise(resolve => listeners[2]({ type: 'lbk-lookup', id: '490110' }, { url: 'https://store.steampowered.com/' }, resolve));
  assert.equal(result.catalog, 'available');
});

test('Steam results are cached and regional languages match exactly', async () => {
  const listeners = [];
  let calls = 0;
  const context = { AbortController, AbortSignal, chrome: { action: { onClicked: { addListener() {} } }, runtime: { onMessage: { addListener: fn => listeners.push(fn) } } },
    fetch: async () => { calls++; return { ok: true, status: 200, json: async () => ({ 123: { success: true, data: { name: 'Game', supported_languages: 'English, Portuguese - Brazil, Spanish - Latin America' } } }) }; } };
  context.chrome.storage = { local: { get: async () => ({ dataConsentVersion: 1 }) } };
  vm.runInNewContext(script, context);
  const query = language => new Promise(resolve => listeners[1]({ type: 'steam-languages', id: '123', language }, { url: 'https://store.steampowered.com/' }, resolve));
  const [pt, ptAgain] = await Promise.all([query('pt-BR'), query('pt-BR')]);
  assert.equal(pt.official, true);
  assert.equal(ptAgain.official, true);
  assert.equal(calls, 1);
  assert.equal((await query('pt')).official, false);
  assert.equal((await query('es')).official, false);
  assert.equal((await query('es-419')).official, true);
});

test('promo redemption is limited to the extension settings page', async () => {
  const listeners = [];
  const calls = [];
  const context = { AbortController, AbortSignal, chrome: { action: { onClicked: { addListener() {} } }, runtime: {
    id: 'testid', getURL: path => `chrome-extension://testid/${path}`,
    onMessage: { addListener: fn => listeners.push(fn) },
  } }, fetch: async (url, options) => { calls.push({ url, options }); return { ok: true, json: async () => ({ activated: true }) }; } };
  context.chrome.storage = { local: { get: async () => ({ dataConsentVersion: 1 }) } };
  vm.runInNewContext(script, context);
  const listener = listeners[4];
  const message = { type: 'redeem-trophy', code: 'a'.repeat(32), claim: 'b'.repeat(32) };
  const sender = { id: 'testid', url: 'chrome-extension://testid/options.html' };
  const result = await new Promise(resolve => listener(message, sender, resolve));
  assert.equal(result.activated, true);
  assert.equal(calls.length, 1);
  assert.equal(await new Promise(resolve => listener(message, { id: 'other', url: sender.url }, resolve)), undefined);
  assert.equal(await new Promise(resolve => listener({ ...message, code: 'bad' }, sender, resolve)), undefined);
  assert.equal(calls.length, 1);
});

test('trophy lookup searches the source index and verifies a translation', async () => {
  const listeners = [];
  const urls = [];
  const index = '<table><tr><td class="gameinfoblock"><a href="/games/precinct/">Precinct, The</a><a href="/games/sequel/">The Precinct 2</a></td></tr></table>';
  const context = { AbortController, AbortSignal, chrome: { action: { onClicked: { addListener() {} } }, runtime: { onMessage: { addListener: fn => listeners.push(fn) } } },
    fetch: async url => { urls.push(url); return { ok: true, text: async () => url.includes('/eng/') ? index : '<table><tr><td><b>Переводы:</b></td><td><a href="/files/1/">Translation</a></td></tr></table>' }; } };
  context.chrome.storage = { local: { get: async () => ({ dataConsentVersion: 1 }) } };
  vm.runInNewContext(script, context);
  const result = await new Promise(resolve => listeners[3]({ type: 'trophy-lookup', id: '490110', name: 'The Precinct' }, { url: 'https://store.steampowered.com/' }, resolve));
  assert.equal(result.url, 'https://www.zoneofgames.ru/games/precinct/');
  assert.equal(urls.length, 3);
});

test('trophy source network errors are not reported as missing translations', async () => {
  const listeners = [];
  const context = { AbortController, AbortSignal, chrome: { action: { onClicked: { addListener() {} } }, runtime: { onMessage: { addListener: fn => listeners.push(fn) } } },
    fetch: async url => { throw new Error('offline'); } };
  context.chrome.storage = { local: { get: async () => ({ dataConsentVersion: 1 }) } };
  vm.runInNewContext(script, context);
  const result = await new Promise(resolve => listeners[3]({ type: 'trophy-lookup', id: '490110', name: 'The Precinct' }, { url: 'https://store.steampowered.com/' }, resolve));
  assert.equal(result.error, true);
});

test('simultaneous trophy lookups share their alphabet index request', async () => {
  const listeners = [];
  const calls = [];
  const index = '<table><tr><td class="gameinfoblock"><a href="/games/alpha/">Alpha</a><a href="/games/atlas/">Atlas</a></td></tr></table>';
  const context = { AbortController, AbortSignal, chrome: { action: { onClicked: { addListener() {} } }, runtime: { onMessage: { addListener: fn => listeners.push(fn) } } },
    fetch: async url => { calls.push(url); await new Promise(resolve => setImmediate(resolve)); return { ok: true, text: async () => url.includes('/games/eng/') ? index : '<table><tr><td><b>Переводы:</b></td><td><a href="/files/1/">Translation</a></td></tr></table>' }; } };
  context.chrome.storage = { local: { get: async () => ({ dataConsentVersion: 1 }) } };
  vm.runInNewContext(script, context);
  const lookup = (id, name) => new Promise(resolve => listeners[3]({ type: 'trophy-lookup', id, name }, { url: 'https://store.steampowered.com/' }, resolve));
  const [a, b] = await Promise.all([lookup('1', 'Alpha'), lookup('2', 'Atlas')]);
  assert.match(a.url, /alpha/);
  assert.match(b.url, /atlas/);
  assert.equal(calls.filter(url => url.includes('/games/eng/')).length, 1);
});

test('Steam language detection distinguishes text support from full audio', async () => {
  const listeners = [];
  const context = { AbortController, AbortSignal, chrome: { action: { onClicked: { addListener() {} } }, runtime: { onMessage: { addListener: fn => listeners.push(fn) } } },
    fetch: async () => ({ ok: true, status: 200, json: async () => ({ 1643320: { success: true, data: { name: 'STALKER 2', supported_languages: 'English<strong>*</strong>, Russian, Ukrainian<strong>*</strong><br><strong>*</strong>languages with full audio support' } } }) }) };
  context.chrome.storage = { local: { get: async () => ({ dataConsentVersion: 1 }) } };
  vm.runInNewContext(script, context);
  const query = language => new Promise(resolve => listeners[1]({ type: 'steam-languages', id: '1643320', language }, { url: 'https://store.steampowered.com/' }, resolve));
  const ru = await query('ru');
  assert.equal(ru.official, true);
  assert.equal(ru.fullAudio, false);
  assert.equal((await query('uk')).fullAudio, true);
});

test('promo service malformed JSON returns failure to the options page', async () => {
  const listeners = [];
  const context = { AbortController, AbortSignal, chrome: { action: { onClicked: { addListener() {} } }, runtime: { id: 'testid', getURL: path => `chrome-extension://testid/${path}`, onMessage: { addListener: fn => listeners.push(fn) } } },
    fetch: async () => ({ ok: true, json: async () => { throw new Error('bad JSON'); } }) };
  context.chrome.storage = { local: { get: async () => ({ dataConsentVersion: 1 }) } };
  vm.runInNewContext(script, context);
  const message = { type: 'redeem-trophy', code: 'a'.repeat(32), claim: 'b'.repeat(32) };
  const result = await new Promise(resolve => listeners[4](message, { id: 'testid', url: 'chrome-extension://testid/options.html' }, resolve));
  assert.equal(result.activated, false);
});

test('Kuli verifies the direct page title before attributing a translation', async () => {
  const wrong = gamePage('Game', '<div class="product-details-page item__instruction-main">');
  const result = await run('Game Deluxe Edition', [wrong, page('no matching results')]);
  assert.equal(result.result.result, null);
  assert.match(result.urls[0], /kuli\.com\.ua\/game$/);
  const malformed = await run('Game', page('<div class="product-details-page item__instruction-main">'));
  assert.equal(malformed.result.error, true);
});

test('Prystanok checks exact AppID, validates links, and caches results', async () => {
  const listeners = [];
  let count = 0;
  const context = { AbortController, AbortSignal, URL, Date, chrome: { action: { onClicked: { addListener() {} } }, runtime: { onMessage: { addListener: fn => listeners.push(fn) } } },
    fetch: async () => { count++; return { ok: true, status: 200, json: async () => ({ 367520: {
      KuliGame: { Url: 'https://kuli.com.ua/hollow-knight', Localization: 'Unofficial, Text' },
      LbkLauncherGame: { Url: 'https://lbklauncher.com/games/hollow_knight', Descriptor: 'Standalone, Completed', Localization: 'Text, NoAi' },
    } }) }; } };
  context.chrome.storage = { local: { get: async () => ({ dataConsentVersion: 1 }) } };
  vm.runInNewContext(script, context);
  const request = (id, url = 'https://store.steampowered.com/app/367520/') => new Promise(resolve => {
    if (!listeners.some(listener => listener({ type: 'prystanok-lookup', id }, { url }, resolve))) resolve(undefined);
  });
  const result = await request('367520');
  assert.equal(result.kuliStatus, 'community');
  assert.equal(result.lbkUrl, 'https://lbklauncher.com/games/hollow_knight');
  assert.equal((await request('367520')).kuliUrl, 'https://kuli.com.ua/hollow-knight');
  assert.equal(count, 1);
  assert.equal(await request('1/evil'), undefined);
  assert.equal(await request('367520', 'https://evil.example/'), undefined);
});
