const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const source = fs.readFileSync('languages.js', 'utf8') + '\n' + fs.readFileSync('translations.js', 'utf8') + '\n' + fs.readFileSync('tiles.js', 'utf8');

async function setup(languages, community = false) {
  let visible, mutation;
  const requests = [];
  const timers = [];
  const tiles = [];
  const context = {
    chrome: { storage: { local: { get: async defaults => ({ ...defaults, dataConsentVersion: 1 }) } }, runtime: { sendMessage: async ({ id, type }) => { if (type === 'prystanok-lookup') return null; if (type === 'find-kuli') return { result: community ? { status: 'community' } : null }; if (type === 'lbk-lookup') return { error: 'host_unavailable' }; requests.push(id); return { official: languages.toLowerCase().includes('ukrainian'), name: 'The Precinct' }; } } },
    URL, AbortController, AbortSignal, location: community ? { href: 'https://steamcommunity.com/id/example/games', hostname: 'steamcommunity.com', pathname: '/id/example/games' } : { href: 'https://store.steampowered.com/search/' },
    getComputedStyle: () => ({ position: 'static' }),
    setTimeout: (fn, delay) => { timers.push({ fn, delay }); return timers.length; }, clearTimeout() {},
    document: {
      body: {}, querySelectorAll: () => tiles,
      createElement: () => ({ dataset: {}, setAttribute() {}, remove() { this.removed = true; } }),
    },
    IntersectionObserver: class { constructor(fn) { visible = fn; } observe() {} unobserve() {} },
    MutationObserver: class { constructor(fn) { mutation = fn; } observe() {} },
    fetch: async url => {
      requests.push(url);
      return { ok: true, status: 200, json: async () => ({ 123: { success: true, data: { supported_languages: languages } } }) };
    },
  };
  function tile(href = 'https://store.steampowered.com/app/123/') {
    return { href, isConnected: true, dataset: {}, style: { position: '' }, closest: () => null, matches: () => false,
      querySelector(selector) { return selector.startsWith('img') ? {} : this.badge && !this.badge.removed ? this.badge : null; },
      getBoundingClientRect: () => ({ width: 200, height: 100 }), appendChild(badge) { this.badge = badge; } };
  }
  const first = tile(); tiles.push(first);
  vm.runInNewContext(source, context);
  await new Promise(resolve => setImmediate(resolve));
  return { first, tile, tiles, requests, timers, visible: target => visible([{ isIntersecting: true, target }]),
    scan: () => { mutation([{ type: 'attributes' }]); timers.pop().fn(); } };
}

test('requests visible tiles and adds badges only for official Ukrainian', async () => {
  const state = await setup('English, Ukrainian<br>French');
  assert.equal(state.requests.length, 0);
  state.visible(state.first);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(state.requests.length, 1);
  assert.equal(state.first.badge.className, 'steam-localization-tile');
  const another = state.tile(); state.tiles.push(another); state.scan(); state.visible(another);
  assert.equal(state.requests.length, 1);
  assert.equal(another.badge.className, 'steam-localization-tile');
});
test('does not show a badge when Steam does not list Ukrainian', async () => {
  const state = await setup('English, Polish'); state.visible(state.first);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(state.first.badge.removed, true);
});
test('recycled tiles lose old badges and do not request foreign links', async () => {
  const state = await setup('Ukrainian'); state.visible(state.first);
  await new Promise(resolve => setImmediate(resolve));
  const badge = state.first.badge;
  state.first.href = 'https://example.com/app/123/'; state.scan();
  assert.equal(badge.removed, true);
  assert.equal(state.first.style.position, '');
});

test('starts four distinct visible requests concurrently and queues the fifth', async () => {
  let observer;
  const calls = [];
  const tiles = Array.from({ length: 5 }, (_, i) => ({
    href: `https://store.steampowered.com/app/${i + 1}/`, isConnected: true, dataset: {}, style: { position: '' },
    closest: () => null, matches: () => false, querySelector: s => s.startsWith('img') ? {} : null,
    getBoundingClientRect: () => ({ width: 200, height: 100 }), appendChild() {},
  }));
  vm.runInNewContext(source, {
    URL, AbortController, AbortSignal, Date, location: { href: 'https://store.steampowered.com/search/' },
    chrome: { storage: { local: { get: async defaults => ({ ...defaults, dataConsentVersion: 1 }) } }, runtime: { sendMessage: ({ id, type }) => { if (type === 'steam-languages') calls.push(id); return new Promise(() => {}); } } },
    getComputedStyle: () => ({ position: 'static' }), setTimeout, clearTimeout,
    document: { body: {}, querySelectorAll: () => tiles, createElement: () => ({ dataset: {}, setAttribute() {} }) },
    IntersectionObserver: class { constructor(fn) { observer = fn; } observe() {} },
    MutationObserver: class { observe() {} },
  });
  await new Promise(resolve => setImmediate(resolve));
  observer(tiles.map(target => ({ target, isIntersecting: true })));
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(calls, ['1', '2', '3', '4']);
});


test('community game list shows community localization from Kuli', async () => {
  const state = await setup('English', true);
  state.visible(state.first);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(state.first.badge.dataset.status, 'community');
  assert.match(state.first.badge.title, /Kuli/);
});

test('search suggestions show Kuli matches on the cover instead of the title', async () => {
  let observer;
  const calls = [];
  const cover = { appendChild(badge) { this.badge = badge; } };
  const tile = {
    href: 'https://store.steampowered.com/app/490110/The_Precinct/', isConnected: true, dataset: {}, style: { position: '' },
    closest: () => null, matches: selector => selector === 'a.match',
    querySelector: selector => selector.startsWith('img') ? {} : selector === '.match_img' ? cover : null,
    getBoundingClientRect: () => ({ width: 400, height: 70 }), appendChild() { throw new Error('Badge should go on cover'); },
  };
  vm.runInNewContext(source, {
    URL, AbortController, AbortSignal, Date, location: { href: 'https://store.steampowered.com/' },
    chrome: { storage: { local: { get: async defaults => ({ ...defaults, dataConsentVersion: 1 }) } }, runtime: { sendMessage: async message => {
      calls.push(message.type);
      if (message.type === 'prystanok-lookup') return null;
      if (message.type === 'steam-languages') return { official: false, name: 'The Precinct' };
      if (message.type === 'lbk-lookup') return { error: 'host_unavailable' };
      return { result: { status: 'community' } };
    } } },
    getComputedStyle: () => ({ position: 'static' }), setTimeout, clearTimeout,
    document: { body: {}, querySelectorAll: () => [tile], createElement: () => ({ dataset: {}, setAttribute() {} }) },
    IntersectionObserver: class { constructor(fn) { observer = fn; } observe() {} },
    MutationObserver: class { observe() {} },
  });
  await new Promise(resolve => setImmediate(resolve));
  observer([{ target: tile, isIntersecting: true }]);
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(calls, ['lbk-lookup', 'prystanok-lookup', 'steam-languages', 'find-kuli']);
  assert.equal(cover.badge.dataset.status, 'community');
});

test('home game cards show an LBK match even without official support', async () => {
  let observer;
  const calls = [];
  const tile = {
    href: 'https://store.steampowered.com/app/490110/', isConnected: true, dataset: {}, style: { position: '' },
    closest: () => null, matches: () => false,
    querySelector: selector => selector.startsWith('img') ? {} : null,
    getBoundingClientRect: () => ({ width: 200, height: 100 }), appendChild(badge) { this.badge = badge; },
  };
  vm.runInNewContext(source, {
    URL, AbortController, AbortSignal, Date, location: { href: 'https://store.steampowered.com/' },
    chrome: { storage: { local: { get: async defaults => ({ ...defaults, dataConsentVersion: 1 }) } }, runtime: { sendMessage: async message => {
      calls.push(message.type);
      if (message.type === 'prystanok-lookup') return null;
      if (message.type === 'steam-languages') return { official: false, name: 'The Precinct' };
      if (message.type === 'lbk-lookup') return { catalog: 'available', translations: [{ slug: 'the_precinct', team: 'Team' }] };
      throw new Error('Kuli is unnecessary when LBK has a match');
    } } },
    getComputedStyle: () => ({ position: 'static' }), setTimeout, clearTimeout,
    document: { body: {}, querySelectorAll: () => [tile], createElement: () => ({ dataset: {}, children: [], setAttribute() {}, appendChild(c) { this.children.push(c); this.textContent = this.children.map(x => x.textContent).join(''); } }) },
    IntersectionObserver: class { constructor(fn) { observer = fn; } observe() {} },
    MutationObserver: class { observe() {} },
  });
  await new Promise(resolve => setImmediate(resolve));
  observer([{ target: tile, isIntersecting: true }]);
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(calls, ['lbk-lookup', 'prystanok-lookup', 'steam-languages']);
  assert.equal(tile.badge.dataset.status, 'lbk');
  assert.equal(tile.badge.textContent, 'LBK');
});

test('visible cards show pending while lookup is in flight', async () => {
  let observer;
  const tile = { href: 'https://store.steampowered.com/app/490110/', isConnected: true, dataset: {}, style: { position: '' },
    closest: () => null, matches: () => false, querySelector: selector => selector.startsWith('img') ? {} : null,
    getBoundingClientRect: () => ({ width: 200, height: 100 }), appendChild(badge) { this.badge = badge; } };
  vm.runInNewContext(source, {
    URL, AbortController, AbortSignal, Date, location: { href: 'https://store.steampowered.com/' },
    chrome: { storage: { local: { get: async defaults => ({ ...defaults, dataConsentVersion: 1 }) } }, runtime: { sendMessage: () => new Promise(() => {}) } },
    getComputedStyle: () => ({ position: 'static' }), setTimeout, clearTimeout,
    document: { body: {}, querySelectorAll: () => [tile], createElement: () => ({ dataset: {}, setAttribute() {} }) },
    IntersectionObserver: class { constructor(fn) { observer = fn; } observe() {} },
    MutationObserver: class { observe() {} },
  });
  await new Promise(resolve => setImmediate(resolve));
  observer([{ target: tile, isIntersecting: true }]);
  assert.equal(tile.badge.dataset.status, 'pending');
  assert.match(tile.badge.title, /Перевірка/);
});

test('trophy tiles send the game name to the source lookup', async () => {
  let observer;
  const calls = [];
  const tile = {
    href: 'https://store.steampowered.com/app/490110/', isConnected: true, dataset: {}, style: { position: '' },
    closest: () => null, matches: () => false,
    querySelector: selector => selector.startsWith('img') ? {} : null,
    getBoundingClientRect: () => ({ width: 200, height: 100 }), appendChild(badge) { this.badge = badge; },
  };
  vm.runInNewContext(source, {
    URL, AbortController, AbortSignal, Date, location: { href: 'https://store.steampowered.com/' },
    chrome: { storage: { local: { get: async defaults => ({ ...defaults, dataConsentVersion: 1, targetLanguage: 'ru', trophyUnlocked: true }) } }, runtime: { sendMessage: async message => {
      calls.push(message);
      if (message.type === 'steam-languages') return { official: false, name: 'The Precinct' };
      if (message.type === 'trophy-lookup') return { url: 'https://example.test/game' };
      throw new Error('Unexpected message');
    } } },
    getComputedStyle: () => ({ position: 'static' }), setTimeout, clearTimeout,
    document: { body: {}, querySelectorAll: () => [tile], createElement: () => ({ dataset: {}, setAttribute() {} }) },
    IntersectionObserver: class { constructor(fn) { observer = fn; } observe() {} },
    MutationObserver: class { observe() {} },
  });
  await new Promise(resolve => setImmediate(resolve));
  observer([{ target: tile, isIntersecting: true }]);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(calls.find(message => message.type === 'trophy-lookup').name, 'The Precinct');
  assert.equal(tile.badge.dataset.status, 'community');
});

test('Store tile shows confirmed LBK translation when Steam metadata fails', async () => {
  let observer;
  const tile = {
    href: 'https://store.steampowered.com/app/490110/', isConnected: true, dataset: {}, style: { position: '' },
    closest: () => null, matches: () => false, querySelector: selector => selector.startsWith('img') ? {} : null,
    getBoundingClientRect: () => ({ width: 200, height: 100 }), appendChild(badge) { this.badge = badge; },
  };
  vm.runInNewContext(source, {
    URL, AbortController, AbortSignal, Date, location: { href: 'https://store.steampowered.com/' },
    chrome: { storage: { local: { get: async defaults => ({ ...defaults, dataConsentVersion: 1 }) } }, runtime: { sendMessage: async message => {
      if (message.type === 'steam-languages') throw new Error('offline');
      if (message.type === 'lbk-lookup') return { catalog: 'available', translations: [{ slug: 'game', team: 'Team' }] };
      throw new Error('Unexpected request');
    } } },
    getComputedStyle: () => ({ position: 'static' }), setTimeout, clearTimeout,
    document: { body: {}, querySelectorAll: () => [tile], createElement: () => ({ dataset: {}, setAttribute() {}, remove() {} }) },
    IntersectionObserver: class { constructor(fn) { observer = fn; } observe() {} }, MutationObserver: class { observe() {} },
  });
  await new Promise(resolve => setImmediate(resolve));
  observer([{ target: tile, isIntersecting: true }]);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(tile.badge.dataset.status, 'lbk');
});

test('a stalled LBK bridge does not block visible search cards', async () => {
  let observer;
  const timers = [];
  const tile = {
    href: 'https://store.steampowered.com/app/490110/', isConnected: true, dataset: {}, style: { position: '' },
    closest: () => null, matches: () => false,
    querySelector: selector => selector.startsWith('img') ? {} : null,
    getBoundingClientRect: () => ({ width: 200, height: 100 }), appendChild(badge) { this.badge = badge; },
  };
  vm.runInNewContext(source, {
    URL, AbortController, AbortSignal, Date, location: { href: 'https://store.steampowered.com/' },
    chrome: { storage: { local: { get: async defaults => ({ ...defaults, dataConsentVersion: 1 }) } }, runtime: { sendMessage: message => {
      if (message.type === 'lbk-lookup') return new Promise(() => {});
      if (message.type === 'prystanok-lookup') return Promise.resolve(null);
      if (message.type === 'steam-languages') return Promise.resolve({ official: false, name: 'The Precinct' });
      if (message.type === 'find-kuli') return Promise.resolve({ result: { status: 'community' } });
      throw new Error('Unexpected request');
    } } },
    getComputedStyle: () => ({ position: 'static' }), setTimeout: (fn, delay) => { timers.push({ fn, delay }); return timers.length; }, clearTimeout() {},
    document: { body: {}, querySelectorAll: () => [tile], createElement: () => ({ dataset: {}, setAttribute() {}, remove() {} }) },
    IntersectionObserver: class { constructor(fn) { observer = fn; } observe() {} }, MutationObserver: class { observe() {} },
  });
  await new Promise(resolve => setImmediate(resolve));
  observer([{ target: tile, isIntersecting: true }]);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(tile.badge.dataset.status, 'pending');
  timers.find(timer => timer.delay === 3000).fn();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(tile.badge.dataset.status, 'community');
});

test('Store tiles support data-ds-appid links, .search_capsule, and setting placement', async () => {
  let observer;
  const capsule = { appendChild(badge) { this.badge = badge; }, querySelector() { return null; } };
  const tile = {
    href: 'https://store.steampowered.com/sub/999/',
    isConnected: true,
    dataset: {},
    style: { position: '' },
    getAttribute(name) { return name === 'data-ds-appid' ? '490110' : null; },
    closest: () => null,
    matches: selector => selector === 'a.search_result_row',
    querySelector: selector => selector === '.search_capsule' ? capsule : selector.startsWith('img') ? {} : null,
    getBoundingClientRect: () => ({ width: 800, height: 45 }),
    appendChild() { throw new Error('Badge should go on search_capsule'); },
  };
  vm.runInNewContext(source, {
    URL, AbortController, AbortSignal, Date, location: { href: 'https://store.steampowered.com/search/', hostname: 'store.steampowered.com' },
    chrome: { storage: { local: { get: async defaults => ({ ...defaults, dataConsentVersion: 1, tilePosition: 'bottom-left' }) } }, runtime: { sendMessage: async message => {
      if (message.type === 'steam-languages') return { official: true, name: 'Test' };
      if (message.type === 'lbk-lookup') return { error: 'host_unavailable' };
      return { result: null };
    } } },
    getComputedStyle: () => ({ position: 'static' }), setTimeout, clearTimeout,
    document: { body: {}, querySelectorAll: () => [tile], createElement: () => ({ dataset: {}, setAttribute() {}, remove() {} }) },
    IntersectionObserver: class { constructor(fn) { observer = fn; } observe() {} unobserve() {} },
    MutationObserver: class { observe() {} },
  });
  await new Promise(resolve => setImmediate(resolve));
  observer([{ target: tile, isIntersecting: true }]);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(capsule.badge.dataset.position, 'bottom-left');
  assert.equal(capsule.badge.dataset.status, 'official');
});

test('Store tiles align badges inside image wrappers with bottom gap offsets', async () => {
  let observer;
  const img = {
    getAttribute: name => (name === 'src' ? 'https://shared.fastly.steamstatic.com/hero.jpg' : null),
    closest: () => null,
    getBoundingClientRect: () => ({ width: 244, height: 140, top: 0, left: 0, right: 244, bottom: 140 }),
  };
  const wrap = {
    style: { position: 'relative' },
    dataset: {},
    hasAttribute: () => false,
    querySelector: () => null,
    querySelectorAll: selector => (selector === 'img' ? [img] : []),
    getBoundingClientRect: () => ({ width: 244, height: 146, top: 0, left: 0, right: 244, bottom: 146 }),
    appendChild(badge) { this.badge = badge; },
  };
  img.parentElement = wrap;
  const tile = {
    href: 'https://store.steampowered.com/app/490110/',
    isConnected: true,
    dataset: {},
    style: { position: '' },
    getAttribute: () => null,
    closest: () => null,
    matches: () => false,
    contains: el => el === wrap,
    querySelector: selector => (selector === '.match_img img, .search_capsule img, img.tab_row_capsule, img.sale_capsule_image' ? img : selector.startsWith('img') ? img : null),
    querySelectorAll: selector => (selector === 'img' ? [img] : []),
    getBoundingClientRect: () => ({ width: 244, height: 146, top: 0, left: 0, right: 244, bottom: 146 }),
    appendChild() { throw new Error('Badge should attach to cover image wrapper'); },
  };
  vm.runInNewContext(source, {
    URL, AbortController, AbortSignal, Date, location: { href: 'https://store.steampowered.com/', hostname: 'store.steampowered.com' },
    chrome: { storage: { local: { get: async defaults => ({ ...defaults, dataConsentVersion: 1, tilePosition: 'bottom-right' }) } }, runtime: { sendMessage: async message => {
      if (message.type === 'steam-languages') return { official: true, name: 'Test' };
      if (message.type === 'lbk-lookup') return { error: 'host_unavailable' };
      return { result: null };
    } } },
    getComputedStyle: el => ({ position: el === wrap ? 'relative' : 'static' }), setTimeout, clearTimeout,
    document: { body: {}, querySelectorAll: () => [tile], createElement: () => ({ style: {}, dataset: {}, setAttribute() {}, remove() {} }) },
    IntersectionObserver: class { constructor(fn) { observer = fn; } observe() {} unobserve() {} },
    MutationObserver: class { observe() {} },
  });
  await new Promise(resolve => setImmediate(resolve));
  observer([{ target: tile, isIntersecting: true }]);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(wrap.badge.dataset.position, 'bottom-right');
  assert.equal(wrap.badge.style.bottom, '12px');
});

test('Wishlist role=presentation app covers are badged and bundle page_bg backgrounds are skipped', async () => {
  let observer;
  const img = {
    getAttribute: name => (name === 'role' ? 'presentation' : name === 'src' ? 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2835570/header.jpg' : null),
    closest: () => null,
    getBoundingClientRect: () => ({ width: 244, height: 140, top: 0, left: 0, right: 244, bottom: 140 }),
  };
  const wrap = {
    style: { position: 'relative' },
    dataset: {},
    hasAttribute: () => false,
    querySelector: () => null,
    querySelectorAll: selector => (selector === 'img' ? [img] : []),
    getBoundingClientRect: () => ({ width: 244, height: 140, top: 0, left: 0, right: 244, bottom: 140 }),
    appendChild(badge) { this.badge = badge; },
  };
  img.parentElement = wrap;
  const tile = {
    href: 'https://store.steampowered.com/app/2835570/',
    isConnected: true,
    dataset: {},
    style: { position: '' },
    getAttribute: () => null,
    closest: () => null,
    matches: () => false,
    contains: el => el === wrap,
    querySelector: selector => (selector === '.match_img img, .search_capsule img, img.tab_row_capsule, img.sale_capsule_image' ? null : selector.startsWith('img') ? img : null),
    querySelectorAll: selector => (selector === 'img' ? [img] : []),
    getBoundingClientRect: () => ({ width: 244, height: 140, top: 0, left: 0, right: 244, bottom: 140 }),
    appendChild() {},
  };
  const bgTarget = { style: {}, dataset: {}, appendChild() { throw new Error('Background image should not get a bundle badge'); } };
  const bgImg = {
    isConnected: true,
    parentElement: bgTarget,
    currentSrc: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/bundles/99682/hash/page_bg_raw.jpg',
    classList: { contains: c => c === 'gameColor' },
    closest: () => ({}),
    matches: () => false,
    getAttribute: () => null,
  };
  vm.runInNewContext(source, {
    URL, AbortController, AbortSignal, Date, location: { href: 'https://store.steampowered.com/bundle/99682/', pathname: '/bundle/99682/', hostname: 'store.steampowered.com' },
    chrome: { storage: { local: { get: async defaults => ({ ...defaults, dataConsentVersion: 1 }) } }, runtime: { sendMessage: async message => {
      if (message.type === 'steam-languages') return { official: true, name: 'Wishlist Game' };
      if (message.type === 'lbk-lookup') return { error: 'host_unavailable' };
      return { result: null };
    } } },
    getComputedStyle: () => ({ position: 'relative', display: 'block' }), setTimeout, clearTimeout,
    document: { body: {}, querySelectorAll: s => (s.includes('img.package_header') ? [bgImg] : [tile]), createElement: () => ({ style: {}, dataset: {}, setAttribute() {}, remove() {} }) },
    IntersectionObserver: class { constructor(fn) { observer = fn; } observe() {} unobserve() {} },
    MutationObserver: class { observe() {} },
  });
  await new Promise(resolve => setImmediate(resolve));
  observer([{ target: tile, isIntersecting: true }]);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(wrap.badge?.className, 'steam-localization-tile');
});
