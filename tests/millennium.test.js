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
