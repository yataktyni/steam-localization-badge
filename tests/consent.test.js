const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const source = name => fs.readFileSync('languages.js','utf8') + '\n' + fs.readFileSync('translations.js','utf8') + '\n' + fs.readFileSync(name,'utf8').replace("importScripts('languages.js');", '');
const settle = () => new Promise(resolve => setImmediate(resolve));
function storage(initial) {
  const data = { ...initial };
  const listeners = [];
  return {
    data,
    api: { local: { get: async defaults => ({ ...defaults, ...data }), set: async values => {
      const changes = {};
      for (const [key,value] of Object.entries(values)) {
        changes[key] = { oldValue: data[key], newValue: value }; data[key] = value;
      }
      for (const fn of listeners) fn(changes, 'local');
    } }, onChanged: { addListener: fn => listeners.push(fn) } },
  };
}
const globals = { AbortController, AbortSignal, URL, Date, setTimeout, clearTimeout };
for (const script of ['content.js','tiles.js','library.js']) {
  test(script + ': no pathname, DOM, fetch or runtime data before exact affirmative choice', async () => {
    for (const value of [undefined,0,false,true,'1',2,null]) {
      const state = storage(value === undefined ? {} : { dataConsentVersion: value });
      let touches = 0;
      const trap = () => { touches++; throw new Error('Unexpected user-page access'); };
      const context = { ...globals, chrome: { storage: state.api, runtime: { sendMessage: trap } }, fetch: trap };
      Object.defineProperty(context,'location',{get:trap});
      Object.defineProperty(context,'document',{get:trap});
      Object.defineProperty(context,'window',{get:trap});
      vm.runInNewContext(source(script), context);
      await settle();
      assert.equal(touches,0);
    }
  });
}
function background(initial, fetcher) {
  const state=storage(initial), listeners=[], calls=[], native=[];
  vm.runInNewContext(source('background.js'), { ...globals,
    chrome: { storage:state.api, action:{onClicked:{addListener(){}}}, runtime:{
      id:'testid',getURL:p=>'chrome-extension://testid/'+p,
      onMessage:{addListener:fn=>listeners.push(fn)},
      sendNativeMessage:async (host,req)=>{native.push({host,req});return {installed:true};},
    }},
    fetch:async (url,options)=>{calls.push({url,options});return fetcher(url,options);},
  });
  const request = (message, sender={url:'https://store.steampowered.com/app/730/'}) => new Promise(resolve=>{
    if (!listeners.some(fn=>fn(message,sender,resolve))) resolve(undefined);
  });
  return {state,calls,native,request};
}
test('background accepts no data operation before consent, and exact requests resume only after affirmative',async()=>{
  const b=background({},async url=>({ok:true,status:200,json:async()=>url.includes('/redeem')?{activated:true}:{730:{success:true,data:{name:'Game',supported_languages:'English, Ukrainian'}}},text:async()=>'<h1 class="product-title-name">Game</h1><div class="product-essential">'}));
  const messages=[{type:'find-kuli',name:'Game'},{type:'steam-languages',id:'730',language:'uk'},{type:'prystanok-lookup',id:'730'},{type:'lbk-lookup',id:'730'},{type:'lbk-open',id:'730',slug:'a',team:'b'},{type:'trophy-lookup',id:'730',name:'Game'},{type:'redeem-trophy',code:'a'.repeat(32),claim:'b'.repeat(32)}];
  for (const msg of messages) assert.equal((await b.request(msg)).error,'consent_required');
  assert.equal(b.calls.length,0);assert.equal(b.native.length,0);
  await b.state.api.local.set({dataConsentVersion:true});
  assert.equal((await b.request(messages[1])).error,'consent_required');
  await b.state.api.local.set({dataConsentVersion:1});
  assert.equal((await b.request(messages[1])).official,true);
  assert.equal(b.calls[0].url,'https://store.steampowered.com/api/appdetails?appids=730&l=en&filters=basic');
  assert.equal((await b.request(messages[3])).installed,true);
  assert.equal(b.native[0].req.appId,'730');
  const promo=await b.request(messages[6],{id:'testid',url:'chrome-extension://testid/options.html'});
  assert.equal(promo.activated,true);
  assert.equal(b.calls[1].url,'https://decky-promo.hungryrabbitjam.workers.dev/redeem');
  assert.deepEqual(JSON.parse(b.calls[1].options.body),{code:'a'.repeat(32),claim:'b'.repeat(32)});
  await b.state.api.local.set({dataConsentVersion:0});
  for (const msg of messages) assert.equal((await b.request(msg)).error,'consent_required');
  assert.equal(b.calls.length,2);assert.equal(b.native.length,1);
  await b.state.api.local.set({dataConsentVersion:1});
  assert.equal((await b.request(messages[1])).official,true);
  assert.equal(b.calls.length,3); // prior cached game result was cleared
});
test('revoking during a lookup aborts the active fetch and blocks all subsequent dependent fetches',async()=>{
  let finish;
  const b=background({dataConsentVersion:1},()=>new Promise(resolve=>{finish=resolve;}));
  const result=b.request({type:'find-kuli',name:'Game'});
  await settle();assert.equal(b.calls.length,1);
  const signal=b.calls[0].options.signal;
  await b.state.api.local.set({dataConsentVersion:0});
  assert.equal(signal.aborted,true);
  // Re-enable before stale network response. It must not start another lookup.
  await b.state.api.local.set({dataConsentVersion:1});
  finish({ok:false,status:404});
  assert.equal((await result).error,'consent_required');
  assert.equal(b.calls.length,1);
});
function setupOptions(locale, initial={}, reply=null) {
  const state=storage(initial),calls=[],fetches=[];
  const controls=Object.fromEntries(['showPages','showTiles','enableKuli','showLbk','tilePosition','badgeType','targetLanguage'].map(id=>[id,{type:id.startsWith('show')||id==='enableKuli'?'checkbox':'select-one',addEventListener(_,fn){this.change=fn;},appendChild(){}}]));
  for(const id of ['status','version','extensionId','promoStatus','bridgeStatus','checkBridge','copySetup','copyStatus','promoForm','promoCode','promoSubmit','promoLocked','promoActivated','ukrainianSources','communityResources','communityLinks','consentEnable','consentDecline','consentRevoke','consentStatus','consentHeading']) controls[id]={id,addEventListener(_,fn){this.change=fn;},appendChild(){}};
  controls.consentHeading.dataset={consentCopy:'title'};
  controls.consentStatus.dataset={consentCopy:'disabled'};
  controls.promoCode.value='a'.repeat(32);
  vm.runInNewContext(source('options.js'),{
    ...globals,navigator:{language:locale},crypto:{getRandomValues:a=>a},btoa:s=>Buffer.from(s,'binary').toString('base64'),
    document:{documentElement:{},getElementById:id=>controls[id],createElement:()=>({}),querySelectorAll:s=>s==='[data-consent-copy]'?[controls.consentStatus,controls.consentHeading]:[]},
    chrome:{storage:state.api,runtime:{id:'testid',getManifest:()=>({version:'0.5.1'}),sendMessage:async message=>{calls.push(message);return reply ? reply(message) : message.type==='redeem-trophy'?{activated:true}:{error:true};}}},
    fetch:async (...args)=>{fetches.push(args);throw new Error('Unexpected fallback');},
  });
  return {state,controls,calls,fetches};
}
test('Options default and decline disable lookup/promo, explicit enable and revoke preserve preferences',async()=>{
  const o=setupOptions('en-US',{showLbk:true,targetLanguage:'uk',showTiles:false});
  await settle();
  assert.equal(o.controls.consentHeading.textContent,'Privacy and badge activation');
  assert.match(o.controls.consentStatus.textContent,/disabled/);
  assert.equal(o.controls.promoSubmit.disabled,true);
  await o.controls.promoForm.change({preventDefault(){}});
  await o.controls.checkBridge.change();
  await o.controls.consentDecline.change();
  assert.equal(o.calls.length,0);assert.equal(o.fetches.length,0);
  assert.equal(o.state.data.dataConsentVersion,0);
  await o.controls.consentEnable.change();await settle();
  assert.equal(o.state.data.dataConsentVersion,1);
  assert.equal(o.controls.promoSubmit.disabled,false);
  assert.equal(o.calls[0].type,'lbk-lookup');
  await o.controls.promoForm.change({preventDefault(){}});
  assert.equal(o.calls[1].type,'redeem-trophy');
  assert.equal(o.state.data.trophyUnlocked,true);
  await o.controls.consentRevoke.change();
  assert.equal(o.state.data.dataConsentVersion,0);
  assert.equal(o.state.data.showTiles,false);
  assert.equal(o.state.data.trophyUnlocked,true);
  await o.controls.checkBridge.change();
  await o.controls.promoForm.change({preventDefault(){}});
  assert.equal(o.calls.length,2);
  assert.equal(o.fetches.length,0);
});
test('Ukrainian browser gets Ukrainian disclosure; other locales receive readable English fallback',async()=>{
  for(const [locale,wanted] of [['uk-UA','Конфіденційність і ввімкнення бейджів'],['pl-PL','Privacy and badge activation']]) {
    const o=setupOptions(locale);
    await settle();
    assert.equal(o.controls.consentHeading.textContent,wanted);
    assert.equal(o.calls.length,0);
  }
});
test('revoking while a Steam bundle fetch is pending aborts it and stops DOM parsing and later requests',async()=>{
  const state=storage({dataConsentVersion:1});
  let calls=0,fetches=0,parse=0,finish,signal,mutation,visible,scans=0;
  const target={style:{},dataset:{},getBoundingClientRect:()=>({width:200,height:100}),appendChild(){throw new Error('Unexpected stale badge');}};
  const img={isConnected:true,parentElement:target,currentSrc:'https://shared.fastly.steamstatic.com/store_item_assets/steam/bundles/900/header.jpg',matches:()=>true};
  vm.runInNewContext(source('tiles.js'),{
    ...globals,location:{pathname:'/bundle/900/',href:'https://store.steampowered.com/bundle/900/'},
    chrome:{storage:state.api,runtime:{sendMessage:async()=>{calls++;return {official:true};}}},
    getComputedStyle:()=>({position:'relative'}),
    fetch:async (_url,opts)=>{fetches++;signal=opts.signal;return new Promise(resolve=>{finish=resolve;});},
    DOMParser:class{parseFromString(){parse++;throw new Error('Unexpected stale parse');}},
    document:{body:{},querySelectorAll:s=>{scans++;return s.startsWith('img.package_header')?[img]:[];},createElement(){throw new Error('Unexpected stale element');}},
    IntersectionObserver:class{constructor(fn){visible=fn;}observe(){}unobserve(){}disconnect(){}},
    MutationObserver:class{constructor(fn){mutation=fn;}observe(){}disconnect(){}},
  });
  await settle();assert.equal(fetches,1);
  await state.api.local.set({dataConsentVersion:0});assert.equal(signal.aborted,true);
  const before=scans;
  finish({ok:true,text:async()=>'<html/>'});
  await settle();
  mutation([{type:'attributes'}]);visible([{target:img,isIntersecting:true}]);
  await settle();
  assert.equal(scans,before);assert.equal(fetches,1);assert.equal(calls,0);assert.equal(parse,0);
});
test('durable revoke suppresses pending Steam response before delayed storage event',async()=>{
  let finish;
  const b=background({dataConsentVersion:1},()=>new Promise(resolve=>{finish=resolve;}));
  const query=b.request({type:'steam-languages',id:'730',language:'uk'});
  await settle(); assert.equal(b.calls.length,1);
  // Persist value without delivering storage.onChanged, matching the real asynchronous race.
  b.state.data.dataConsentVersion=0;
  finish({ok:true,status:200,json:async()=>({730:{success:true,data:{name:'Should not disclose',supported_languages:'Ukrainian'}}})});
  const result=await query;
  assert.equal(result.error,'consent_required');
  assert.equal(result.official,undefined);
  assert.equal(b.calls[0].options.signal.aborted,true);
  assert.equal((await b.request({type:'steam-languages',id:'730',language:'uk'})).error,'consent_required');
  assert.equal(b.calls.length,1);
});
test('durable revoke suppresses pending content runtime result before delayed storage event',async()=>{
  const state=storage({dataConsentVersion:1,showLbk:false,enableKuli:false});
  let finish, badge, calls=0;
  const node=()=>({dataset:{},setAttribute(){},remove(){this.removed=true;},appendChild(){}});
  vm.runInNewContext(source('content.js'),{
    ...globals,location:{pathname:'/app/730/'},navigator:{language:'uk'},
    chrome:{storage:state.api,runtime:{sendMessage:()=>{calls++;return new Promise(resolve=>{finish=resolve;});}}},
    document:{querySelector:()=>({appendChild:b=>{badge=b;}}),createElement:node},
  });
  await settle();
  assert.equal(calls,1);assert.ok(badge);
  state.data.dataConsentVersion=0;
  finish({official:true,name:'Do not display'});
  await settle();
  assert.equal(calls,1);assert.equal(badge.removed,true);
  assert.notEqual(badge.dataset.status,'official');
});
test('durable revoke suppresses pending Options native bridge result before delayed storage event',async()=>{
  let finish;
  const o=setupOptions('en-US',{dataConsentVersion:1,targetLanguage:'uk',showLbk:true},
      ()=>new Promise(resolve=>{finish=resolve;}));
  await settle();assert.equal(o.calls.length,1);
  o.state.data.dataConsentVersion=0;
  finish({installed:true,catalog:'available'});
  await settle();
  assert.match(o.controls.bridgeStatus.textContent,/disabled/);
  assert.equal(o.controls.promoSubmit.disabled,true);
  await o.controls.checkBridge.change();assert.equal(o.calls.length,1);
});
