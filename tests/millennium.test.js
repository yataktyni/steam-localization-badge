const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');

test('Millennium index.js and webkit.js compile cleanly and provide full 30-language UI translations', () => {
  const indexSrc = fs.readFileSync('millennium-plugin/.millennium/Dist/index.js', 'utf8');
  const webkitSrc = fs.readFileSync('millennium-plugin/.millennium/Dist/webkit.js', 'utf8');
  new vm.Script(indexSrc);
  new vm.Script(webkitSrc);

  const uiBase = vm.runInNewContext(`(${indexSrc.match(/const UI_BASE = (\{[\s\S]*?\});/)[1]})`);
  const uiExtra = vm.runInNewContext(`(${indexSrc.match(/const UI_EXTRA = (\{[\s\S]*?\n  \});/)[1]})`);
  const uiWeb = vm.runInNewContext(`(${webkitSrc.match(/const UI_STRINGS = (\{[\s\S]*?\n  \});/)[1]})`);

  const langs = Object.keys(uiBase);
  assert.equal(langs.length, 30);
  const extraKeys = Object.keys(uiExtra.en);
  const webKeys = Object.keys(uiWeb.en);

  for (const lang of langs) {
    assert.ok(uiExtra[lang], `Missing UI_EXTRA for ${lang}`);
    for (const k of extraKeys) {
      assert.equal(typeof uiExtra[lang][k], 'string', `Missing UI_EXTRA.${lang}.${k}`);
      assert.ok(uiExtra[lang][k].trim().length > 0, `Empty UI_EXTRA.${lang}.${k}`);
    }
    assert.ok(uiWeb[lang], `Missing UI_STRINGS for ${lang}`);
    for (const k of webKeys) {
      assert.equal(typeof uiWeb[lang][k], 'string', `Missing UI_STRINGS.${lang}.${k}`);
      assert.ok(uiWeb[lang][k].trim().length > 0, `Empty UI_STRINGS.${lang}.${k}`);
    }
  }
});

test('all badges across Chrome extension and Millennium use uniform 6px border-radius', () => {
  const css = fs.readFileSync('content.css', 'utf8');
  const indexSrc = fs.readFileSync('millennium-plugin/.millennium/Dist/index.js', 'utf8');
  const webkitSrc = fs.readFileSync('millennium-plugin/.millennium/Dist/webkit.js', 'utf8');

  assert.match(css, /\.apphub_AppName \.steam-localization-badge\s*\{[\s\S]*?border-radius:\s*6px\s*!important;/);
  assert.match(css, /\.steam-localization-tile\s*\{[\s\S]*?border-radius:\s*6px\s*!important;/);
  assert.match(indexSrc, /badge\.style\.cssText\s*=[\s\S]*?padding:4px 6px;[\s\S]*?border-radius:\s*6px\s*!important;[\s\S]*?line-height:1;/);
  assert.match(indexSrc, /appendFlagDom\(badge,\s*doc,\s*targetLang\.flagAsset,\s*20,\s*13\)/);
  assert.match(indexSrc, /btn\.style\.cssText\s*=[\s\S]*?border-radius:\s*6px\s*!important;/);
  assert.match(webkitSrc, /badge\.style\.cssText\s*=\s*"[^"]*border-radius:\s*6px\s*!important;/);
  assert.match(webkitSrc, /badge\.style\.cssText\s*=\s*`[^`]*padding:\$\{isCompact \? "2px 4px" : "4px 6px"\};border-radius:\s*6px\s*!important;[^`]*line-height:1;/);
  assert.match(webkitSrc, /appendFlagImg\(badge,\s*targetLang\.flagAsset,\s*isCompact \? 16 : 20,\s*isCompact \? 11 : 13\)/);
  assert.match(indexSrc, /else if \(lbk\) \{\s*suffix = "LBK";/);
  assert.match(webkitSrc, /else if \(lbk\?\.translations\?\.length\) \{\s*badge = \{ suffix: "LBK", bg: "rgba\(255,193,7,0\.94\)", fg: "#000000" \};/);
  assert.match(webkitSrc, /\$\{vertCss\}\$\{horizCss\}/);
  assert.match(webkitSrc, /settings\.coverPosition \|\| "top-right"/);
  assert.match(webkitSrc, /a\.search_result_row[\s\S]*?\.search_capsule/);
  assert.match(webkitSrc, /capsule_image_ctn/);
  assert.match(webkitSrc, /data-ds-appid/);
});

test('Millennium index.js keeps SteamClient.Apps bound and refreshes Workshop status', () => {
  const indexSrc = fs.readFileSync('millennium-plugin/.millennium/Dist/index.js', 'utf8');
  assert.doesNotMatch(indexSrc, /\bconst\s+getWs\s*=|\bgetWs\(/);
  assert.match(indexSrc, /appsApi\.GetDownloadedWorkshopItems\(Number\(appId\)\)/);
  assert.match(indexSrc, /LBK_TTL_MS\s*=\s*30000/);
  assert.match(indexSrc, /RegisterForWorkshopItemInstalled/);
});

test('user-facing docs and extension UI contain zero em-dashes', () => {
  const files = [
    'README.md',
    'PRIVACY.md',
    'millennium-plugin/README.md',
    'options.html',
    'options.js',
    'translations.js',
    'millennium-plugin/.millennium/Dist/index.js',
    'millennium-plugin/.millennium/Dist/webkit.js',
  ];
  for (const file of files) {
    assert.equal(fs.readFileSync(file, 'utf8').includes('\u2014'), false, `Em-dash found in ${file}`);
  }
});

test('Millennium webkit.js allows Wishlist role=presentation covers and skips bundle backgrounds', () => {
  const webkitSrc = fs.readFileSync('millennium-plugin/.millennium/Dist/webkit.js', 'utf8');
  const ignoreStart = webkitSrc.indexOf('    function isIgnoredImg(');
  const ignoreEnd = webkitSrc.indexOf('    function getCoverImage(', ignoreStart);
  const isIgnoredImg = vm.runInNewContext(`(${webkitSrc.slice(ignoreStart, ignoreEnd).trim()})`);

  assert.equal(isIgnoredImg({
    getAttribute: k => (k === 'role' ? 'presentation' : k === 'src' ? 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2835570/header.jpg' : null),
    classList: { contains: () => false },
    closest: () => null,
  }), false);
  assert.equal(isIgnoredImg({
    getAttribute: k => (k === 'role' ? 'presentation' : k === 'src' ? 'https://store.akamai.steamstatic.com/public/images/blank.gif' : null),
    classList: { contains: () => false },
    closest: () => null,
  }), true);

  const bundleStart = webkitSrc.indexOf('  function bundleIdForImage(');
  const bundleEnd = webkitSrc.indexOf('  async function bundleHasLanguage(', bundleStart);
  const bundleFnSrc = webkitSrc.slice(bundleStart, bundleEnd);

  const makeCtx = pathname => ({
    location: { href: `https://store.steampowered.com${pathname}`, pathname },
    URL,
  });
  const onBundlePage = vm.runInNewContext(`${bundleFnSrc}\nbundleIdForImage`, makeCtx('/bundle/99682/Test/'));
  assert.equal(onBundlePage({
    currentSrc: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/bundles/99682/hash/page_bg_raw.jpg',
    classList: { contains: c => c === 'gameColor' },
    closest: () => ({}),
    matches: () => false,
    getAttribute: () => null,
  }), null);
  assert.equal(onBundlePage({
    currentSrc: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/bundles/99682/hash/header.jpg',
    classList: { contains: () => false },
    closest: () => null,
    matches: sel => sel === 'img.package_header',
    getAttribute: () => null,
  }), '99682');

  const onCartPage = vm.runInNewContext(`${bundleFnSrc}\nbundleIdForImage`, makeCtx('/cart/'));
  assert.equal(onCartPage({
    currentSrc: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/bundles/99682/hash/capsule_231x87.jpg',
    classList: { contains: () => false },
    closest: () => null,
    matches: () => false,
    getAttribute: () => null,
  }), '99682');
});

test('Millennium index.js clears stale game badge when switching appId', () => {
  const indexSrc = fs.readFileSync('millennium-plugin/.millennium/Dist/index.js', 'utf8');
  assert.match(indexSrc, /existingBadge\.getAttribute\("data-slb-app-id"\)\s*!==\s*String\(appId\)/);
  assert.match(indexSrc, /btn\.setAttribute\("data-slb-app-id",\s*String\(appId\)\)/);
});


test('Millennium library hero anchor handles legacy and hashed Steam classes plus header-height fallback', () => {
  const src = fs.readFileSync('millennium-plugin/.millennium/Dist/index.js', 'utf8');
  const start = src.indexOf('  function findGamePageCapsule(doc)');
  const end = src.indexOf('  let pageRenderSeq', start);
  assert.ok(start >= 0 && end > start);
  const find = vm.runInNewContext(`${src.slice(start, end)}\nfindGamePageCapsule`);
  const legacy = 'div[class*="TopCapsule"]';
  const hashed = 'div.i9KcRmbfbvg-';
  const fallback = 'div[style*="--header-height"]';
  const element = (w, h, prop = '') => ({
    getBoundingClientRect: () => ({ width: w, height: h }),
    style: { getPropertyValue: k => k === '--header-height' ? prop : '' }
  });
  const doc = groups => ({ querySelectorAll: selector => groups[selector] || [] });
  const tiny = element(80, 40), old = element(900, 280), current = element(950, 300), future = element(950, 300, '300px');
  const falseMatch = element(950, 300, '');
  assert.equal(find(doc({ [legacy]: [old], [hashed]: [current] })), old);
  assert.equal(find(doc({ [legacy]: [tiny], [hashed]: [current], [fallback]: [future] })), current);
  assert.equal(find(doc({ [fallback]: [falseMatch, tiny, future] })), future);
  assert.equal(find(doc({ [hashed]: [tiny], [fallback]: [falseMatch] })), null);
  assert.equal(find(doc({})), null);
});
