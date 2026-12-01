const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');

test('loads settings and saves the changed field', async () => {
  const controls = Object.fromEntries(['showPages', 'showTiles', 'enableKuli', 'showLbk', 'tilePosition', 'badgeType', 'targetLanguage'].map(id => [id, {
    type: id.startsWith('show') || id === 'enableKuli' ? 'checkbox' : 'select-one',
    addEventListener(_, fn) { this.change = fn; }, appendChild() {},
  }]));
  for (const id of ['status','version','promoStatus','bridgeStatus','checkBridge','copySetup','copyStatus','promoForm','promoCode','promoSubmit','promoLocked','promoActivated','ukrainianSources','communityResources','communityLinks']) controls[id] = { addEventListener(_, fn) { this.change = fn; }, appendChild() {} };
  let saved;
  vm.runInNewContext(fs.readFileSync('languages.js', 'utf8') + '\n' + fs.readFileSync('translations.js', 'utf8') + '\n' + fs.readFileSync('options.js', 'utf8'), {
    document: { getElementById: id => controls[id], createElement: () => ({}), querySelectorAll: () => [], documentElement: {} }, navigator: { language: 'uk' },
    chrome: { runtime: { getManifest: () => ({ version: '0.2.0' }), sendMessage: async () => ({ error: true }) }, storage: { local: { get: async defaults => ({ ...defaults, showTiles: false }), set: async value => { saved = value; } } } },
  });
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(controls.promoLocked.hidden, false);
  assert.equal(controls.showTiles.checked, false);
  assert.equal(controls.tilePosition.value, 'top-right');
  controls.showTiles.checked = true;
  await controls.showTiles.change();
  assert.equal(saved.showTiles, true);
  assert.match(controls.status.textContent, /Збережено/);
});

test('promo activation falls back when extension host does not answer', async () => {
  const controls = Object.fromEntries(['showPages','showTiles','enableKuli','showLbk','tilePosition','badgeType','targetLanguage'].map(id => [id, {
    type: id.startsWith('show') || id === 'enableKuli' ? 'checkbox' : 'select-one', addEventListener(_, fn) { this.change = fn; }, appendChild() {},
  }]));
  for (const id of ['status','version','promoStatus','bridgeStatus','checkBridge','copySetup','copyStatus','promoForm','promoCode','promoSubmit','promoLocked','promoActivated','ukrainianSources','communityResources','communityLinks']) controls[id] = { addEventListener(_, fn) { this.change = fn; }, appendChild() {} };
  controls.promoCode.value = 'a'.repeat(32);
  const saved = [];
  let count = 0;
  let fetchCalls = 0;
  const context = {
    document: { getElementById: id => controls[id], createElement: () => ({}), querySelectorAll: () => [], documentElement: {} }, navigator: { language: 'uk' },
    chrome: { runtime: { getManifest: () => ({ version: '0.2.5' }), sendMessage: message => message.type === 'redeem-trophy' ? new Promise(() => {}) : Promise.resolve({ error: true }) }, storage: { local: { get: async defaults => defaults, set: async value => saved.push(value) } } },
    crypto: { getRandomValues: bytes => bytes }, btoa: value => Buffer.from(value, 'binary').toString('base64'),
    setTimeout: (callback, delay) => { if (++count === 3) { queueMicrotask(callback); return 0; } return setTimeout(callback, delay); }, clearTimeout,
    fetch: async (_url, options) => { fetchCalls++; assert.equal(JSON.parse(options.body).code, 'a'.repeat(32)); return { ok: true, json: async () => ({ activated: true }) }; },
  };
  vm.runInNewContext(fs.readFileSync('languages.js', 'utf8') + '\n' + fs.readFileSync('translations.js', 'utf8') + '\n' + fs.readFileSync('options.js', 'utf8'), context);
  await new Promise(resolve => setImmediate(resolve));
  await controls.promoForm.change({ preventDefault() {} });
  assert.equal(fetchCalls, 1);
  assert.equal(saved.some(value => value.trophyUnlocked === true), true);
  assert.equal(controls.promoLocked.hidden, true);
  assert.equal(controls.promoActivated.hidden, false);
  assert.equal(controls.promoStatus.textContent, '');
  assert.equal(controls.promoSubmit.disabled, false);
});

test('every settings copy key has a trophy-language translation', () => {
  const html = fs.readFileSync('options.html', 'utf8');
  const source = fs.readFileSync('options.js', 'utf8');
  const match = source.match(/const trophyCopy = \{([\s\S]*?)\n\};/);
  const context = {};
  vm.runInNewContext(`copy = {${match[1]}}`, context);
  for (const [, key] of html.matchAll(/data-copy="([^"]+)"/g)) assert.equal(typeof context.copy[key], 'string', key);
});

test('promo activation stops waiting when both message and direct request hang', async () => {
  const controls = Object.fromEntries(['showPages','showTiles','enableKuli','showLbk','tilePosition','badgeType','targetLanguage'].map(id => [id, {
    type: id.startsWith('show') || id === 'enableKuli' ? 'checkbox' : 'select-one', addEventListener(_, fn) { this.change = fn; }, appendChild() {},
  }]));
  for (const id of ['status','version','promoStatus','bridgeStatus','checkBridge','copySetup','copyStatus','promoForm','promoCode','promoSubmit','promoLocked','promoActivated','ukrainianSources','communityResources','communityLinks']) controls[id] = { addEventListener(_, fn) { this.change = fn; }, appendChild() {} };
  controls.promoCode.value = 'a'.repeat(32);
  let count = 0;
  let fetchCalls = 0;
  const context = {
    document: { getElementById: id => controls[id], createElement: () => ({}), querySelectorAll: () => [], documentElement: {} }, navigator: { language: 'uk' },
    chrome: { runtime: { getManifest: () => ({ version: '0.2.5' }), sendMessage: message => message.type === 'redeem-trophy' ? new Promise(() => {}) : Promise.resolve({ error: true }) }, storage: { local: { get: async defaults => defaults, set: async () => {} } } },
    crypto: { getRandomValues: bytes => bytes }, btoa: value => Buffer.from(value, 'binary').toString('base64'),
    setTimeout: (callback, delay) => { if (++count === 3 || count === 4) { queueMicrotask(callback); return 0; } return setTimeout(callback, delay); }, clearTimeout, fetch: () => { fetchCalls++; return new Promise(() => {}); },
  };
  vm.runInNewContext(fs.readFileSync('languages.js', 'utf8') + '\n' + fs.readFileSync('translations.js', 'utf8') + '\n' + fs.readFileSync('options.js', 'utf8'), context);
  await new Promise(resolve => setImmediate(resolve));
  await controls.promoForm.change({ preventDefault() {} });
  assert.equal(fetchCalls, 1);
  assert.equal(controls.promoSubmit.disabled, false);
  assert.match(controls.promoStatus.textContent, /Не вдалося/);
});

test('trophy settings use trophy-language copy instead of English', async () => {
  const controls = Object.fromEntries(['showPages','showTiles','enableKuli','showLbk','tilePosition','badgeType','targetLanguage'].map(id => [id, {
    type: id.startsWith('show') || id === 'enableKuli' ? 'checkbox' : 'select-one', addEventListener(_, fn) { this.change = fn; }, appendChild() {},
  }]));
  for (const id of ['status','version','promoStatus','bridgeStatus','checkBridge','copySetup','copyStatus','promoForm','promoCode','promoSubmit','promoLocked','promoActivated','ukrainianSources','communityResources','communityLinks']) controls[id] = { addEventListener(_, fn) { this.change = fn; }, appendChild() {} };
  const copy = [{ dataset: { copy: 'heroTitle' }, textContent: 'Ігри вашою мовою' }, { dataset: { copy: 'setupPython' }, textContent: 'Встановіть Python' }];
  const context = {
    document: { getElementById: id => controls[id], createElement: () => ({}), querySelectorAll: selector => selector === '[data-copy]' ? copy : [], documentElement: {} }, navigator: { language: 'uk' },
    chrome: { runtime: { getManifest: () => ({ version: '0.2.5' }), sendMessage: async () => ({ error: true }) }, storage: { local: { get: async defaults => ({ ...defaults, targetLanguage: 'ru', trophyUnlocked: true }), set: async () => {} } } },
  };
  vm.runInNewContext(fs.readFileSync('languages.js', 'utf8') + '\n' + fs.readFileSync('translations.js', 'utf8') + '\n' + fs.readFileSync('options.js', 'utf8'), context);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(copy[0].textContent, 'Игры на вашем языке');
  assert.match(copy[1].textContent, /^Установите Python/);
});

test('reopening settings keeps the promo form hidden and displays unlocked status', async () => {
  const controls = Object.fromEntries(['showPages','showTiles','enableKuli','showLbk','tilePosition','badgeType','targetLanguage'].map(id => [id, {
    type: id.startsWith('show') || id === 'enableKuli' ? 'checkbox' : 'select-one', addEventListener(_, fn) { this.change = fn; }, appendChild() {},
  }]));
  for (const id of ['status','version','promoStatus','bridgeStatus','checkBridge','copySetup','copyStatus','promoForm','promoCode','promoSubmit','promoLocked','promoActivated','ukrainianSources','communityResources','communityLinks']) controls[id] = { addEventListener(_, fn) { this.change = fn; }, appendChild() {} };
  const context = {
    document: { getElementById: id => controls[id], createElement: () => ({}), querySelectorAll: () => [], documentElement: {} }, navigator: { language: 'uk' },
    chrome: { runtime: { getManifest: () => ({ version: '0.2.6' }), sendMessage: async () => ({ error: true }) }, storage: { local: { get: async defaults => ({ ...defaults, targetLanguage: 'ru', trophyUnlocked: true }), set: async () => {} } } },
  };
  vm.runInNewContext(fs.readFileSync('languages.js', 'utf8') + '\n' + fs.readFileSync('translations.js', 'utf8') + '\n' + fs.readFileSync('options.js', 'utf8'), context);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(controls.promoLocked.hidden, true);
  assert.equal(controls.promoActivated.hidden, false);
  assert.equal(controls.promoStatus.textContent, '');
});

test('Ukrainian source settings follow selected or detected language without losing preferences', async () => {
  async function setup(locale, target) {
    const controls = Object.fromEntries(['showPages','showTiles','enableKuli','showLbk','tilePosition','badgeType','targetLanguage'].map(id => [id, {
      type: id.startsWith('show') || id === 'enableKuli' ? 'checkbox' : 'select-one', addEventListener(_, fn) { this.change = fn; }, appendChild() {},
    }]));
    for (const id of ['status','version','promoStatus','bridgeStatus','checkBridge','copySetup','copyStatus','promoForm','promoCode','promoSubmit','promoLocked','promoActivated','ukrainianSources','communityResources','communityLinks']) controls[id] = { addEventListener(_, fn) { this.change = fn; }, appendChild() {} };
    const saved = { targetLanguage: target, trophyUnlocked: true, enableKuli: false, showLbk: true };
    const calls = [];
    const context = {
      document: { getElementById: id => controls[id], createElement: () => ({}), querySelectorAll: () => [], documentElement: {} }, navigator: { language: locale },
      chrome: { runtime: { getManifest: () => ({ version: '0.2.8' }), sendMessage: async message => { calls.push(message.type); return { error: true }; } }, storage: { local: { get: async defaults => ({ ...defaults, ...saved }), set: async value => Object.assign(saved, value) } } },
    };
    vm.runInNewContext(fs.readFileSync('languages.js', 'utf8') + '\n' + fs.readFileSync('translations.js', 'utf8') + '\n' + fs.readFileSync('options.js', 'utf8'), context);
    await new Promise(resolve => setImmediate(resolve));
    return { controls, saved, calls };
  }
  const manual = await setup('uk-UA', 'de');
  assert.equal(manual.controls.ukrainianSources.hidden, true);
  assert.equal(manual.calls.includes('lbk-lookup'), false);
  manual.controls.targetLanguage.value = 'uk';
  await manual.controls.targetLanguage.change();
  assert.equal(manual.controls.ukrainianSources.hidden, false);
  assert.equal(manual.controls.enableKuli.checked, false);
  assert.equal(manual.controls.showLbk.checked, true);
  assert.equal(manual.calls.filter(type => type === 'lbk-lookup').length, 1);
  manual.controls.targetLanguage.value = 'ru';
  await manual.controls.targetLanguage.change();
  assert.equal(manual.controls.ukrainianSources.hidden, true);
  assert.equal(manual.saved.enableKuli, false);
  const autoUk = await setup('uk-UA', 'auto');
  assert.equal(autoUk.controls.ukrainianSources.hidden, false);
  const autoPl = await setup('pl-PL', 'auto');
  assert.equal(autoPl.controls.ukrainianSources.hidden, true);
  assert.equal(autoPl.calls.includes('lbk-lookup'), false);
});

test('language-specific community links follow the selected language', async () => {
  const controls = Object.fromEntries(['showPages','showTiles','enableKuli','showLbk','tilePosition','badgeType','targetLanguage'].map(id => [id, {
    type: id.startsWith('show') || id === 'enableKuli' ? 'checkbox' : 'select-one', addEventListener(_, fn) { this.change = fn; }, appendChild() {},
  }]));
  for (const id of ['status','version','promoStatus','bridgeStatus','checkBridge','copySetup','copyStatus','promoForm','promoCode','promoSubmit','promoLocked','promoActivated','ukrainianSources','communityResources','communityLinks']) controls[id] = { addEventListener(_, fn) { this.change = fn; }, appendChild() {} };
  const links = [];
  controls.communityLinks.appendChild = link => links.push(link);
  const context = {
    document: { getElementById: id => controls[id], createElement: () => ({}), querySelectorAll: () => [], documentElement: {} }, navigator: { language: 'de' },
    chrome: { runtime: { getManifest: () => ({ version: '0.2.9' }), sendMessage: async () => ({ error: true }) }, storage: { local: { get: async defaults => ({ ...defaults, targetLanguage: 'de' }), set: async () => {} } } },
  };
  vm.runInNewContext(fs.readFileSync('languages.js', 'utf8') + '\n' + fs.readFileSync('translations.js', 'utf8') + '\n' + fs.readFileSync('options.js', 'utf8'), context);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(controls.communityResources.hidden, false);
  assert.equal(links[0].href, 'https://www.schote.biz/');
  assert.equal(links[0].rel, 'noopener noreferrer');
  controls.targetLanguage.value = 'uk';
  await controls.targetLanguage.change();
  assert.equal(controls.communityResources.hidden, true);
  assert.equal(controls.ukrainianSources.hidden, false);
});
