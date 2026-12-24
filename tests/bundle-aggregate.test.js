const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = ['languages.js', 'translations.js', 'tiles.js'].map(file => fs.readFileSync(file, 'utf8')).join('\n');

async function check(route, responses, bundleItems = [{m_rgIncludedAppIDs:[1]}, {m_rgIncludedAppIDs:[2]}], community = {}) {
  const badges = [];
  const target = { style: {}, dataset: {}, getBoundingClientRect: () => ({width:250, top:0, right:250, bottom:100, left:0}), appendChild: badge => badges.push(badge) };
  const img = { isConnected: true, parentElement: target, currentSrc:'https://shared.fastly.steamstatic.com/store_item_assets/steam/bundles/99682/header.jpg', matches: () => true, getBoundingClientRect: target.getBoundingClientRect };
  const requested = [];
  const context = {
    AbortController, URL, location: {pathname: route, href:`https://store.steampowered.com${route}`}, setTimeout, clearTimeout,
    chrome: {storage: {local: {get: async defaults => ({ ...defaults, dataConsentVersion: 1 })}}, runtime: {sendMessage: async message => {
      if (message.type === 'steam-languages') { requested.push(message.id); return responses[message.id]; }
      if (message.type === 'lbk-lookup') return community.lbk?.[message.id] || {error:'host_unavailable'};
      if (message.type === 'find-kuli') return community.kuli?.[message.name] || {result:null};
      return {error:'host_unavailable'};
    }}},
    getComputedStyle: () => ({position:'relative'}),
    fetch: async () => ({ok: true, text: async () => 'bundle html'}),
    DOMParser: class { parseFromString() { return {querySelector: () => ({getAttribute: () => JSON.stringify({m_rgItems: bundleItems})})}; } },
    document: {body: {}, querySelectorAll: selector => selector.startsWith('img.package_header') ? [img] : [], createElement: () => ({dataset:{}, style:{}, setAttribute(){}})},
    IntersectionObserver: class {observe() {} unobserve() {}}, MutationObserver: class {observe() {}},
  };
  vm.runInNewContext(source, context);
  await new Promise(resolve => setTimeout(resolve, 10));
  return {count: badges.length, status: badges[0]?.dataset.status, requested};
}

test('bundle page and cart show a flag only after all included apps are confirmed', async () => {
  const yes = {'1':{official:true}, '2':{official:true}};
  assert.equal((await check('/bundle/99682/', yes)).count, 1);
  assert.equal((await check('/cart/', yes)).count, 1);
  assert.equal((await check('/cart/', {'1':{official:true}, '2':{official:false}})).count, 0);
  assert.equal((await check('/cart/', {'1':{official:true}, '2':{error:true}})).count, 0);
  assert.equal((await check('/cart/', yes, [{m_rgIncludedAppIDs:[1]}, {}])).count, 0);
});


test('community and mixed bundles use yellow only when every game is covered', async () => {
  const responses = { '1': {official:false, name:'First'}, '2': {official:false, name:'Second'} };
  const sources = { lbk: { '1': {catalog:'available', translations:[{slug:'first'}]} }, kuli: { Second:{result:{status:'community'}} } };
  const all = await check('/cart/', responses, undefined, sources);
  assert.equal(all.count, 1);
  assert.equal(all.status, 'community');
  const mixed = await check('/cart/', { '1':{official:true}, '2':responses['2'] }, undefined, sources);
  assert.equal(mixed.status, 'community');
  assert.equal((await check('/cart/', responses, undefined, {lbk:sources.lbk})).count, 0);
});

test('Millennium aggregates official, LBK, and Kuli results without treating unknown as support', async () => {
  const webkit = fs.readFileSync('millennium-plugin/.millennium/Dist/webkit.js', 'utf8');
  const body = webkit.slice(webkit.indexOf('  async function bundleHasLanguage(id)'), webkit.indexOf('  function scanBundles()', webkit.indexOf('  async function bundleHasLanguage(id)')));
  const items = [{m_rgIncludedAppIDs:[1]}, {m_rgIncludedAppIDs:[2]}];
  const context = {
    fetch: async () => ({ok:true, text:async () => ''}),
    DOMParser: class {parseFromString() {return {querySelector: () => ({getAttribute: () => JSON.stringify({m_rgItems:items})})};}},
    targetLang: {ukCommunity:true}, settings:{enableLbk:true}, lbkGames:{'1':{translations:[{}]}},
    fetchSteam: async id => ({official:false, name:`Game ${id}`}),
    fetchCommunity: async id => ({status:id === '2' ? 'COMMUNITY' : null}),
  };
  const run = vm.runInNewContext(`${body}\nbundleHasLanguage`, context);
  assert.equal(await run('99682'), 'community');
  context.fetchCommunity = async () => ({error:true});
  assert.equal(await run('99682'), null);
  context.fetchSteam = async () => ({official:true});
  assert.equal(await run('99682'), 'official');
});
