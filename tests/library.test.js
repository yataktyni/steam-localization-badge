const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const source = fs.readFileSync('languages.js', 'utf8') + '\n' + fs.readFileSync('translations.js', 'utf8') + '\n' + fs.readFileSync('library.js', 'utf8');

async function setup(src, hasVideo = false) {
  let observer;
  const requests = [];
  const card = {
    isConnected: true, dataset: {}, style: { position: '' },
    querySelector: selector => selector === 'video' ? (hasVideo ? {} : null) : selector === 'img' ? {} : null,
    querySelectorAll: () => [{ src }],
    appendChild(badge) { this.badge = badge; },
  };
  vm.runInNewContext(source, { AbortController,
    chrome: { storage: { local: { get: async defaults => ({ ...defaults, dataConsentVersion: 1 }) } }, runtime: { sendMessage: async message => {
      requests.push(message);
      return { official: true };
    } } },
    document: { body: {}, querySelectorAll: () => [card], createElement: () => ({ dataset: {}, setAttribute() {} }) },
    getComputedStyle: () => ({ position: 'static' }), setTimeout, clearTimeout, Date,
    IntersectionObserver: class { constructor(fn) { observer = fn; } observe() {} unobserve() {} },
    MutationObserver: class { observe() {} },
  });
  await new Promise(resolve => setImmediate(resolve));
  observer([{ target: card, isIntersecting: true }]);
  await new Promise(resolve => setImmediate(resolve));
  return { card, requests };
}

test('Steam library cover uses its app ID to render a badge', async () => {
  const { card, requests } = await setup('https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/490110/library_600x900.jpg');
  assert.equal(requests[0].id, '490110');
  assert.equal(card.badge.dataset.status, 'official');
});

test('screenshots and video cards are ignored', async () => {
  for (const [src, video] of [
    ['https://example.test/steam/apps/490110/screenshots/capsule.jpg', false],
    ['https://example.test/steam/apps/490110/library_600x900.jpg', true],
  ]) {
    const result = await setup(src, video);
    assert.equal(result.requests.length, 0);
  }
});

test('library tile shows confirmed LBK translation when Steam metadata fails', async () => {
  let observer;
  const card = {
    isConnected: true, dataset: {}, style: { position: '' },
    querySelector: selector => selector === 'img' ? {} : null,
    querySelectorAll: () => [{ src: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/490110/library_600x900.jpg' }],
    appendChild(badge) { this.badge = badge; },
  };
  vm.runInNewContext(source, { AbortController,
    chrome: { storage: { local: { get: async defaults => ({ ...defaults, dataConsentVersion: 1 }) } }, runtime: { sendMessage: async message => {
      if (message.type === 'steam-languages') throw new Error('offline');
      if (message.type === 'lbk-lookup') return { catalog: 'available', translations: [{ slug: 'game', team: 'Team' }] };
      throw new Error('Unexpected request');
    } } },
    document: { body: {}, querySelectorAll: () => [card], createElement: () => ({ dataset: {}, setAttribute() {}, remove() {} }) },
    getComputedStyle: () => ({ position: 'static' }), setTimeout, clearTimeout, Date,
    IntersectionObserver: class { constructor(fn) { observer = fn; } observe() {} unobserve() {} }, MutationObserver: class { observe() {} },
  });
  await new Promise(resolve => setImmediate(resolve));
  observer([{ target: card, isIntersecting: true }]);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(card.badge.dataset.status, 'lbk');
});
