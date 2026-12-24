const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');

test('loads settings and saves the changed field', async () => {
  const controls = Object.fromEntries(['showPages', 'showTiles', 'enableKuli', 'showLbk', 'tilePosition', 'badgeType', 'targetLanguage'].map(id => [id, {
    type: id.startsWith('show') || id === 'enableKuli' ? 'checkbox' : 'select-one',
    addEventListener(_, fn) { this.change = fn; }, appendChild() {},
  }]));
  for (const id of ['status','version','extensionId','promoStatus','bridgeStatus','checkBridge','copySetup','copyStatus','promoForm','promoCode','promoSubmit','promoLocked','promoActivated','ukrainianSources','communityResources','communityLinks','openSteamSetup','steam-setup','bridge-setup','panelDisplay','panelSteam','panelInfo']) controls[id] = { addEventListener(_, fn) { this.change = fn; }, appendChild() {} };
  let saved, copied;
  vm.runInNewContext(fs.readFileSync('languages.js', 'utf8') + '\n' + fs.readFileSync('translations.js', 'utf8') + '\n' + fs.readFileSync('options.js', 'utf8'), { AbortController,
    document: { getElementById: id => controls[id], createElement: () => ({}), querySelectorAll: () => [], documentElement: {} }, navigator: { language: 'uk', clipboard: { writeText: async value => { copied = value; } } },
    chrome: { runtime: { id: 'a'.repeat(32), getManifest: () => ({ version: '0.2.0' }), sendMessage: async () => ({ error: true }) }, storage: { local: { get: async defaults => ({ ...defaults, dataConsentVersion: 1, showTiles: false }), set: async value => { saved = value; } } } },
  });
  await new Promise(resolve => setImmediate(resolve));
  controls.openSteamSetup.change({ preventDefault() {} });
  assert.equal(controls['panelSteam'].hidden, false);
  assert.equal(controls['panelDisplay'].hidden, true);
  assert.equal(controls['steam-setup'].open, true);
  assert.equal(controls['bridge-setup'].open, true);
  assert.equal(controls.extensionId.textContent, 'a'.repeat(32));
  await controls.copySetup.change();
  assert.equal(copied, 'a'.repeat(32));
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
  for (const id of ['status','version','extensionId','promoStatus','bridgeStatus','checkBridge','copySetup','copyStatus','promoForm','promoCode','promoSubmit','promoLocked','promoActivated','ukrainianSources','communityResources','communityLinks']) controls[id] = { addEventListener(_, fn) { this.change = fn; }, appendChild() {} };
  controls.promoCode.value = 'a'.repeat(32);
  const saved = [];
  let count = 0;
  let fetchCalls = 0;
  const context = {
    AbortController, document: { getElementById: id => controls[id], createElement: () => ({}), querySelectorAll: () => [], documentElement: {} }, navigator: { language: 'uk' },
    chrome: { runtime: { getManifest: () => ({ version: '0.2.5' }), sendMessage: message => message.type === 'redeem-trophy' ? new Promise(() => {}) : Promise.resolve({ error: true }) }, storage: { local: { get: async defaults => ({ ...defaults, dataConsentVersion: 1 }), set: async value => saved.push(value) } } },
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

test('every settings copy and message key is translated across all 30 languages', () => {
  const html = fs.readFileSync('options.html', 'utf8');
  const source = fs.readFileSync('options.js', 'utf8');
  const langCtx = {};
  vm.runInNewContext(fs.readFileSync('languages.js', 'utf8') + '\n' + fs.readFileSync('translations.js', 'utf8'), langCtx);
  const allLangs = Object.keys(langCtx.SLB_LANGUAGES);
  assert.equal(allLangs.length, 30);

  const copyMatch = source.match(/const copyByLang = \{([\s\S]*?)\n\};/);
  const msgMatch = source.match(/const messages = \{([\s\S]*?)\n\};/);
  assert.ok(copyMatch && msgMatch);
  const ctx = {};
  vm.runInNewContext(`copyByLang = {${copyMatch[1]}}; messages = {${msgMatch[1]}};`, ctx);

  const copyKeys = new Set([...html.matchAll(/data-copy="([^"]+)"/g)].map(m => m[1]));
  const msgKeys = Object.keys(ctx.messages.en);
  for (const lang of allLangs) {
    assert.ok(ctx.copyByLang[lang], `Missing copyByLang.${lang}`);
    for (const key of copyKeys) {
      assert.equal(typeof ctx.copyByLang[lang][key], 'string', `Missing copyByLang.${lang}.${key}`);
      assert.ok(ctx.copyByLang[lang][key].trim().length > 0, `Empty copyByLang.${lang}.${key}`);
      assert.equal(ctx.copyByLang[lang][key].includes('\u2014'), false, `Em-dash in copyByLang.${lang}.${key}`);
    }
    assert.ok(ctx.messages[lang], `Missing messages.${lang}`);
    for (const key of msgKeys) {
      assert.equal(typeof ctx.messages[lang][key], 'string', `Missing messages.${lang}.${key}`);
      assert.ok(ctx.messages[lang][key].trim().length > 0, `Empty messages.${lang}.${key}`);
    }
  }
});

test('promo activation stops waiting when both message and direct request hang', async () => {
  const controls = Object.fromEntries(['showPages','showTiles','enableKuli','showLbk','tilePosition','badgeType','targetLanguage'].map(id => [id, {
    type: id.startsWith('show') || id === 'enableKuli' ? 'checkbox' : 'select-one', addEventListener(_, fn) { this.change = fn; }, appendChild() {},
  }]));
  for (const id of ['status','version','extensionId','promoStatus','bridgeStatus','checkBridge','copySetup','copyStatus','promoForm','promoCode','promoSubmit','promoLocked','promoActivated','ukrainianSources','communityResources','communityLinks']) controls[id] = { addEventListener(_, fn) { this.change = fn; }, appendChild() {} };
  controls.promoCode.value = 'a'.repeat(32);
  let count = 0;
  let fetchCalls = 0;
  const context = {
    AbortController, document: { getElementById: id => controls[id], createElement: () => ({}), querySelectorAll: () => [], documentElement: {} }, navigator: { language: 'uk' },
    chrome: { runtime: { getManifest: () => ({ version: '0.2.5' }), sendMessage: message => message.type === 'redeem-trophy' ? new Promise(() => {}) : Promise.resolve({ error: true }) }, storage: { local: { get: async defaults => ({ ...defaults, dataConsentVersion: 1 }), set: async () => {} } } },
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
  for (const id of ['status','version','extensionId','promoStatus','bridgeStatus','checkBridge','copySetup','copyStatus','promoForm','promoCode','promoSubmit','promoLocked','promoActivated','ukrainianSources','communityResources','communityLinks']) controls[id] = { addEventListener(_, fn) { this.change = fn; }, appendChild() {} };
  const copy = [{ dataset: { copy: 'tabDisplay' }, textContent: 'Відображення' }, { dataset: { copy: 'setupPython' }, textContent: 'Встановіть Python' }];
  const context = {
    AbortController, document: { getElementById: id => controls[id], createElement: () => ({}), querySelectorAll: selector => selector === '[data-copy]' ? copy : [], documentElement: {} }, navigator: { language: 'uk' },
    chrome: { runtime: { getManifest: () => ({ version: '0.2.5' }), sendMessage: async () => ({ error: true }) }, storage: { local: { get: async defaults => ({ ...defaults, dataConsentVersion: 1, targetLanguage: 'ru', trophyUnlocked: true }), set: async () => {} } } },
  };
  vm.runInNewContext(fs.readFileSync('languages.js', 'utf8') + '\n' + fs.readFileSync('translations.js', 'utf8') + '\n' + fs.readFileSync('options.js', 'utf8'), context);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(copy[0].textContent, 'Отображение');
  assert.match(copy[1].textContent, /^Установите Python/);
});

test('translations.js defines all keys across all 30 languages without em-dashes', () => {
  const ctx = {};
  vm.runInNewContext(fs.readFileSync('translations.js', 'utf8'), ctx);
  const enKeys = Object.keys(ctx.SLB_TEXT.en);
  assert.equal(Object.keys(ctx.SLB_TEXT).length, 30);
  for (const [lang, dict] of Object.entries(ctx.SLB_TEXT)) {
    for (const key of enKeys) {
      assert.equal(typeof dict[key], 'string', `Missing SLB_TEXT.${lang}.${key}`);
      assert.ok(dict[key].trim().length > 0, `Empty SLB_TEXT.${lang}.${key}`);
      assert.equal(dict[key].includes('\u2014'), false, `Em-dash in SLB_TEXT.${lang}.${key}`);
    }
  }
});

test('reopening settings keeps the promo form hidden and displays unlocked status', async () => {
  const controls = Object.fromEntries(['showPages','showTiles','enableKuli','showLbk','tilePosition','badgeType','targetLanguage'].map(id => [id, {
    type: id.startsWith('show') || id === 'enableKuli' ? 'checkbox' : 'select-one', addEventListener(_, fn) { this.change = fn; }, appendChild() {},
  }]));
  for (const id of ['status','version','extensionId','promoStatus','bridgeStatus','checkBridge','copySetup','copyStatus','promoForm','promoCode','promoSubmit','promoLocked','promoActivated','ukrainianSources','communityResources','communityLinks']) controls[id] = { addEventListener(_, fn) { this.change = fn; }, appendChild() {} };
  const context = {
    AbortController, document: { getElementById: id => controls[id], createElement: () => ({}), querySelectorAll: () => [], documentElement: {} }, navigator: { language: 'uk' },
    chrome: { runtime: { getManifest: () => ({ version: '0.2.6' }), sendMessage: async () => ({ error: true }) }, storage: { local: { get: async defaults => ({ ...defaults, dataConsentVersion: 1, targetLanguage: 'ru', trophyUnlocked: true }), set: async () => {} } } },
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
    for (const id of ['status','version','extensionId','promoStatus','bridgeStatus','checkBridge','copySetup','copyStatus','promoForm','promoCode','promoSubmit','promoLocked','promoActivated','ukrainianSources','communityResources','communityLinks']) controls[id] = { addEventListener(_, fn) { this.change = fn; }, appendChild() {} };
    const saved = { targetLanguage: target, trophyUnlocked: true, enableKuli: false, showLbk: true };
    const calls = [];
    const context = {
      AbortController, document: { getElementById: id => controls[id], createElement: () => ({}), querySelectorAll: () => [], documentElement: {} }, navigator: { language: locale },
      chrome: { runtime: { getManifest: () => ({ version: '0.2.8' }), sendMessage: async message => { calls.push(message.type); return { error: true }; } }, storage: { local: { get: async defaults => ({ ...defaults, dataConsentVersion: 1, ...saved }), set: async value => Object.assign(saved, value) } } },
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
  await new Promise(resolve => setImmediate(resolve));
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
  for (const id of ['status','version','extensionId','promoStatus','bridgeStatus','checkBridge','copySetup','copyStatus','promoForm','promoCode','promoSubmit','promoLocked','promoActivated','ukrainianSources','communityResources','communityLinks']) controls[id] = { addEventListener(_, fn) { this.change = fn; }, appendChild() {} };
  const links = [];
  controls.communityLinks.appendChild = link => links.push(link);
  const context = {
    AbortController, document: { getElementById: id => controls[id], createElement: () => ({}), querySelectorAll: () => [], documentElement: {} }, navigator: { language: 'de' },
    chrome: { runtime: { getManifest: () => ({ version: '0.2.9' }), sendMessage: async () => ({ error: true }) }, storage: { local: { get: async defaults => ({ ...defaults, dataConsentVersion: 1, targetLanguage: 'de' }), set: async () => {} } } },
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

test('options tabs hide inactive grid/stack panels via CSS and toggle aria-selected', async () => {
  const css = fs.readFileSync('options.css', 'utf8');
  assert.match(css, /\[hidden\]\s*\{\s*display:\s*none\s*!important;\s*\}/);

  const controls = Object.fromEntries(['showPages','showTiles','enableKuli','showLbk','tilePosition','badgeType','targetLanguage'].map(id => [id, {
    type: id.startsWith('show') || id === 'enableKuli' ? 'checkbox' : 'select-one', addEventListener(_, fn) { this.change = fn; }, appendChild() {},
  }]));
  for (const id of ['status','version','extensionId','promoStatus','bridgeStatus','checkBridge','copySetup','copyStatus','promoForm','promoCode','promoSubmit','promoLocked','promoActivated','ukrainianSources','communityResources','communityLinks','openSteamSetup','steam-setup','bridge-setup','panelDisplay','panelSteam','panelInfo']) {
    controls[id] = { hidden: id !== 'panelDisplay', addEventListener(_, fn) { this.change = fn; }, appendChild() {} };
  }
  const tabs = ['display', 'steam', 'info'].map((tab, idx) => ({
    dataset: { tab },
    attrs: { 'aria-selected': String(idx === 0) },
    focused: false,
    handlers: {},
    setAttribute(k, v) { this.attrs[k] = v; },
    focus() { this.focused = true; },
    addEventListener(type, fn) { this.handlers[type] = fn; },
  }));
  vm.runInNewContext(fs.readFileSync('languages.js', 'utf8') + '\n' + fs.readFileSync('translations.js', 'utf8') + '\n' + fs.readFileSync('options.js', 'utf8'), { AbortController,
    document: {
      getElementById: id => controls[id],
      createElement: () => ({}),
      querySelectorAll: sel => sel === '[role="tab"]' ? tabs : [],
      documentElement: {},
    },
    navigator: { language: 'uk' },
    chrome: {
      runtime: { id: 'a'.repeat(32), getManifest: () => ({ version: '0.3.1' }), sendMessage: async () => ({ error: true }) },
      storage: { local: { get: async defaults => ({ ...defaults, dataConsentVersion: 1 }), set: async () => {} } },
    },
  });
  await new Promise(resolve => setImmediate(resolve));

  tabs[1].handlers.click();
  assert.equal(controls.panelDisplay.hidden, true);
  assert.equal(controls.panelSteam.hidden, false);
  assert.equal(controls.panelInfo.hidden, true);
  assert.equal(tabs[1].attrs['aria-selected'], 'true');
  assert.equal(tabs[0].attrs['aria-selected'], 'false');

  tabs[1].handlers.keydown({ key: 'ArrowRight' });
  assert.equal(controls.panelSteam.hidden, true);
  assert.equal(controls.panelInfo.hidden, false);
  assert.equal(tabs[2].attrs['aria-selected'], 'true');
  assert.equal(tabs[2].focused, true);
});

test('switching language updates header copy, tabs, hero flag, and custom language picker', async () => {
  const controls = Object.fromEntries(['showPages','showTiles','enableKuli','showLbk','tilePosition','badgeType','targetLanguage'].map(id => [id, {
    type: id.startsWith('show') || id === 'enableKuli' ? 'checkbox' : 'select-one', addEventListener(_, fn) { this.change = fn; }, appendChild() {},
  }]));
  for (const id of ['status','version','extensionId','promoStatus','bridgeStatus','checkBridge','copySetup','copyStatus','promoForm','promoCode','promoSubmit','promoLocked','promoActivated','ukrainianSources','communityResources','communityLinks','heroFlag','langPicker','langPickerBtn','langPickerIcon','langPickerText','langPickerMenu']) {
    controls[id] = {
      hidden: id === 'langPickerMenu',
      children: [],
      addEventListener(_, fn) { this.change = fn; },
      appendChild(node) { this.children.push(node); },
      setAttribute() {},
      contains() { return false; },
    };
  }
  const copyNodes = [
    { dataset: { copy: 'heroIntro' }, textContent: '' },
    { dataset: { copy: 'tabDisplay' }, textContent: '' },
    { dataset: { copy: 'tabSteam' }, textContent: '' },
    { dataset: { copy: 'tabInfo' }, textContent: '' },
  ];
  vm.runInNewContext(fs.readFileSync('languages.js', 'utf8') + '\n' + fs.readFileSync('translations.js', 'utf8') + '\n' + fs.readFileSync('options.js', 'utf8'), { AbortController,
    document: {
      getElementById: id => controls[id],
      createElement: tag => ({ tag, dataset: {}, children: [], setAttribute() {}, addEventListener() {}, appendChild(c) { this.children.push(c); this.lastChild = c; } }),
      querySelectorAll: sel => sel === '[data-copy]' ? copyNodes : [],
      addEventListener() {},
      documentElement: {},
    },
    navigator: { language: 'uk' },
    chrome: {
      runtime: { id: 'a'.repeat(32), getManifest: () => ({ version: '0.3.3' }), sendMessage: async () => ({ error: true }) },
      storage: { local: { get: async defaults => ({ ...defaults, dataConsentVersion: 1 }), set: async () => {} } },
    },
  });
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(controls.heroFlag.src, 'flags/ua.svg');
  assert.match(copyNodes[1].textContent, /Відображення/);

  controls.targetLanguage.value = 'pl';
  await controls.targetLanguage.change();
  assert.equal(controls.heroFlag.src, 'flags/pl.svg');
  assert.equal(controls.langPickerText.textContent, 'Polski');
  assert.equal(copyNodes[0].textContent, 'Odznaki lokalizacji dla Steam Store i Steam Community.');
  assert.equal(copyNodes[1].textContent, 'Wyświetlanie');
  assert.equal(copyNodes[2].textContent, 'Klient Steam i LBK');
  assert.equal(copyNodes[3].textContent, 'Informacje i wsparcie');
});
