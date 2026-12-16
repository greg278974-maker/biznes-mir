// Этап 13: адаптер GamePush на поддельном SDK (tests/gp-mock.js), правила рекламы, облачное сохранение «bm», язык. Запуск: node tests/rules/gp.test.mjs
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {makeGp}=createRequire(import.meta.url)('../gp-mock.js');
const A=await import('../../src/ui/ads.js');
const {interstitialWhy,rewardWhy,adGap}=await import('../../src/state/adpolicy.js');
const C=await import('../../src/state/cloud.js');
const {LANG,langSet}=await import('../../src/data/lang.js');
let n=0;const t=async(name,f)=>{A.GP.gp=null;A.GP.ready=false;A.GP.started=false;A.GP.playing=false;A.GP.listeners={};A.GP.late=null;A.GP.preloaded=false;await f();n++;console.log('ОК',name)};
const connect=async(o,timeout)=>{const gp=makeGp(o),win={};const g=await A.gpInit({win,timeout:timeout||500,inject:()=>setTimeout(()=>win.onGPInit(gp),5)});return{gp,g}};

await t('запуск: onGPInit, затем player.ready, только потом gameStart, один раз',async()=>{
 const {gp,g}=await connect({cfg:{readyMs:30}});assert.equal(g,gp);assert.ok(gp.log.includes('player.ready'),'gpInit дождался player.ready');assert.ok(!gp.log.includes('gameStart'),'gameStart ещё не вызван');
 assert.equal(await A.gpGameStart(),true);assert.equal(await A.gpGameStart(),false);assert.equal(gp.log.filter(x=>x==='gameStart').length,1);
 assert.ok(gp.log.indexOf('player.ready')<gp.log.indexOf('gameStart'))});
await t('SDK не пришёл: через таймаут null, все методы безопасны и мгновенны',async()=>{
 const t0=Date.now(),g=await A.gpInit({win:{},timeout:60,inject:()=>{}});assert.equal(g,null);assert.ok(Date.now()-t0<400);
 assert.equal(A.isAvailable('rewarded'),false);assert.equal(await A.showInterstitial(),false);assert.equal(await A.showRewarded(),false);assert.equal(await A.gpGameStart(),false);
 assert.equal(A.gameplay(true),false);assert.equal(A.hasNoAds(),false);assert.equal(await A.buyNoAds(),false);assert.equal(A.cloudGet(),null);assert.equal(await A.cloudSet('x'),false);assert.equal(A.soundSet(false),false);assert.equal(A.shareSupported(),false)});
await t('первый адрес SDK не открылся: пробуется следующий',async()=>{const tried=[],gp=makeGp(),win={};
 const g=await A.gpInit({win,timeout:500,hosts:['https://a/x.js','https://b/y.js'],inject:(src,ok,fail)=>{tried.push(src);if(tried.length===1)setTimeout(fail,3);else setTimeout(()=>win.onGPInit(gp),3)}});
 assert.equal(g,gp);assert.equal(tried.length,2);assert.ok(tried[0].includes('projectId=35361&publicToken=')&&tried[0].endsWith('&callback=onGPInit'))});
await t('gameplayStart и gameplayStop без повторов подряд',async()=>{const {gp}=await connect();
 assert.equal(A.gameplay(true),true);assert.equal(A.gameplay(true),false);assert.equal(A.gameplay(false),true);assert.equal(A.gameplay(false),false);assert.equal(A.gameplay(true),true);
 assert.deepEqual(gp.log.filter(x=>x.startsWith('gameplay')),['gameplayStart','gameplayStop','gameplayStart'])});
await t('награда: при неудачном показе false, при успешном true; недоступная реклама не запрашивается',async()=>{const {gp}=await connect();
 gp.cfg.rewardOk=false;assert.equal(await A.showRewarded(),false);gp.cfg.rewardOk=true;assert.equal(await A.showRewarded(),true);
 gp.cfg.rewarded=false;const k=gp.log.length;assert.equal(A.isAvailable('rewarded'),false);assert.equal(await A.showRewarded(),false);assert.equal(gp.log.length,k,'без доступной рекламы SDK не вызывается');
 gp.cfg.fullscreen=false;assert.equal(await A.showInterstitial(),false)});
await t('межстраничная: показ идёт без платформенного отсчёта',async()=>{const {gp}=await connect();assert.equal(await A.showInterstitial(),true);assert.ok(gp.log.includes('ads.showFullscreen'))});

await t('политика межстраничной: первая в сессии, интервал 3 минуты, партия, сеть, NO_ADS, недоступность',()=>{
 const ok={now:1e6,lastAt:0,starts:2,noAds:false,inGame:false,netOn:false,available:true};
 assert.equal(interstitialWhy(ok),'');assert.equal(interstitialWhy({...ok,starts:1}),'first');
 assert.equal(interstitialWhy({...ok,lastAt:ok.now-60000}),'gap');assert.equal(interstitialWhy({...ok,lastAt:ok.now-adGap()-1}),'');assert.equal(adGap(),180000);
 assert.equal(interstitialWhy({...ok,inGame:true}),'game');assert.equal(interstitialWhy({...ok,netOn:true}),'net');
 assert.equal(interstitialWhy({...ok,noAds:true}),'noads');assert.equal(interstitialWhy({...ok,available:false}),'unavail');
 assert.equal(rewardWhy({available:true,now:100000,lastAt:95000,lastKind:'interstitial'}),'recent');assert.equal(rewardWhy({available:true,now:100000,lastAt:50000,lastKind:'interstitial'}),'');
 assert.equal(rewardWhy({available:false,now:1,lastAt:0,lastKind:''}),'unavail')});

await t('NO_ADS: постоянный товар покупается через purchase({tag}), consume не вызывается, has() после покупки',async()=>{
 const {gp}=await connect();assert.equal(A.paymentsOn(),true);assert.equal(A.hasNoAds(),false);assert.equal(await A.buyNoAds(),true);assert.ok(gp.log.includes('payments.purchase:NO_ADS'));
 assert.ok(!gp.log.some(x=>x.startsWith('payments.consume')));assert.equal(A.hasNoAds(),true);
 const b=await connect({purchases:['NO_ADS']});assert.equal(A.hasNoAds(),true);b.gp.cfg.payments=false;assert.equal(A.paymentsOn(),false);assert.equal(await A.buyNoAds(),false)});

await t('пауза и звук: события SDK доходят до слушателей, состояние звука читается, кнопка выставляет mute/unmute',async()=>{const {gp}=await connect();
 const got=[];A.gpListen('pause',()=>got.push('pause'));A.gpListen('resume',()=>got.push('resume'));A.gpListen('sound',()=>got.push('sound'));
 gp.pause();gp.resume();gp.__emit('mute:sfx','sounds');gp.__emit('mute:music','sounds');gp.__emit('mute','sounds');gp.__emit('unmute','sounds');
 assert.deepEqual(got,['pause','resume','sound','sound','sound','sound']);assert.equal(A.gpPaused(),false);gp.isPaused=true;assert.equal(A.gpPaused(),true);
 assert.equal(A.soundMuted(),false);gp.sounds.isSFXMuted=true;assert.equal(A.soundMuted(),true);gp.sounds.isSFXMuted=false;gp.sounds.isMusicMuted=true;assert.equal(A.soundMuted(),false,'музыки в игре нет');
 assert.equal(A.soundSet(false),true);assert.equal(A.soundSet(true),true);assert.deepEqual(gp.log.filter(x=>x.startsWith('sounds.')),['sounds.mute','sounds.unmute'])});

await t('приглашение: socials.share, если платформа поддерживает, иначе false (игра копирует код)',async()=>{const {gp}=await connect();
 assert.equal(A.shareSupported(),true);assert.equal(await A.shareInvite('код'),true);assert.ok(gp.log.includes('socials.share'));gp.cfg.share=false;assert.equal(A.shareSupported(),false);assert.equal(await A.shareInvite('код'),false)});

await t('язык: любой язык показывается русским, подписчики получают код',async()=>{const seen=[];LANG.hooks.push(l=>seen.push(l.code));
 langSet('en-US');assert.equal(LANG.code,'en');assert.equal(LANG.ui,'ru');langSet('');assert.equal(LANG.code,'ru');assert.deepEqual(seen,['en','ru']);
 const {gp}=await connect({language:'de'});assert.equal(A.gpLang(),'de');gp.language='fr';assert.equal(A.gpLang(),'fr')});

/* облачное сохранение: поддельное хранилище, часы и таймеры */
const rig=(local,remote,t0=1000)=>{const ls=new Map(Object.entries(local||{}));const sets=[];let now=t0;const timers=[];
 const c=C.createCloud({read:k=>ls.has(k)?ls.get(k):null,write:(k,v)=>{ls.set(k,v)},del:k=>ls.delete(k),now:()=>now,get:()=>remote.v,set:async s=>{sets.push(s);remote.v=s;return true},
  setTimer:(f,ms)=>{const e={f,ms,at:now+ms};timers.push(e);return e},clearTimer:e=>{if(e){const i=timers.indexOf(e);if(i>=0)timers.splice(i,1)}}});
 return{c,ls,sets,timers,adv:ms=>{now+=ms;for(const e of timers.slice())if(e.at<=now){timers.splice(timers.indexOf(e),1);e.f()}},clock:()=>now}};

await t('сохранение: перенос из localStorage при первом запуске (облако пустое)',async()=>{
 const r=rig({'bm-name':'Гриша','bm-snd':'0','bm-tokens':'{"n":5}','bm-session':'СЕКРЕТ','bm-save':'{"партия":1}','bm-arch':'[]'},{v:''});
 assert.equal(await r.c.load(),false);assert.equal(r.sets.length,1);const o=C.cloudParse(r.sets[0]);assert.ok(o&&o.t>0);
 assert.equal(o.d['bm-name'],'Гриша');assert.equal(o.d['bm-snd'],'0');assert.ok(!('bm-session' in o.d)&&!('bm-save' in o.d)&&!('bm-arch' in o.d),'сессия сети, партия и архив не сохраняются');assert.ok(!r.sets[0].includes('СЕКРЕТ'));
 assert.equal(r.ls.get('bm-ts'),String(o.t))});
await t('сохранение: конфликт по метке времени, свежее побеждает',async()=>{
 const remote={v:JSON.stringify({v:1,t:5000,d:{'bm-name':'Облако','bm-tokens':'{"n":50}'}})};
 const a=rig({'bm-name':'Локально','bm-ts':'3000'},remote);assert.equal(await a.c.load(),true);assert.equal(a.ls.get('bm-name'),'Облако');assert.equal(a.ls.get('bm-tokens'),'{"n":50}');assert.equal(a.ls.get('bm-ts'),'5000');assert.equal(a.sets.length,0,'облачное свежее: ничего не отправляем');
 const b=rig({'bm-name':'Локально','bm-ts':'9000'},{v:remote.v});assert.equal(await b.c.load(),false);assert.equal(b.ls.get('bm-name'),'Локально');assert.equal(b.sets.length,1);assert.equal(C.cloudParse(b.sets[0]).d['bm-name'],'Локально');
 const e=rig({'bm-name':'X','bm-ts':'5000'},{v:remote.v});await e.c.load();assert.equal(e.sets.length,0,'метки равны: тишина');
 const bad=rig({'bm-name':'X'},{v:'не json'});await bad.c.load();assert.equal(bad.sets.length,1,'мусор в облаке: заменяем локальным')});
await t('сохранение: запись не чаще раза в 5 с, при скрытии сразу',async()=>{
 const r=rig({'bm-name':'А'},{v:''});await r.c.load();r.sets.length=0;
 r.c.touch('bm-name');r.c.touch('bm-snd');r.c.touch('bm-tokens');assert.equal(r.sets.length,0,'сразу не пишем');assert.equal(r.timers.length,1,'один отложенный таймер');
 r.adv(C.CLOUD_GAP);await Promise.resolve();await Promise.resolve();assert.equal(r.sets.length,1);
 r.c.touch('bm-name');assert.equal(r.timers.length,1);assert.ok(r.timers[0].ms>0&&r.timers[0].ms<=10000,'следующая запись не раньше чем через 10 с после прошлой');assert.equal(C.CLOUD_GAP,10000);
 await r.c.flush();assert.equal(r.sets.length,2,'flush при выходе пишет сразу');r.c.touch('bm-session');r.c.touch('bm-ts');assert.equal(r.timers.length,0,'служебные ключи запись не запускают')});
await t('сохранение: не чаще раза в 10 с, а последнее состояние не теряется (запись во время отправки)',async()=>{
 const sets=[];let release;const slow=new Promise(ok=>{release=ok});let now=1000,first=false;const timers=[];const ls=new Map([['bm-name','А']]);
 const c=C.createCloud({read:k=>ls.has(k)?ls.get(k):null,write:(k,v)=>ls.set(k,v),now:()=>now,get:()=>'',set:async s=>{sets.push(s);if(first){first=false;await slow}return true},setTimer:(f,ms)=>{const e={f,ms,at:now+ms};timers.push(e);return e},clearTimer:e=>{const i=timers.indexOf(e);if(i>=0)timers.splice(i,1)}});
 await c.load();sets.length=0;first=true;ls.set("bm-name","Б");c.touch('bm-name');const p=c.flush();ls.set('bm-name','В');c.touch('bm-name');await c.flush();assert.equal(sets.length,1,'пока идёт отправка, вторая не стартует');
 release();await p;assert.ok(timers.length>=1,'после отправки поставлена следующая запись');now+=11000;timers.splice(0).forEach(e=>e.f());await new Promise(r=>setTimeout(r,5));
 assert.equal(sets.length,2);assert.equal(C.cloudParse(sets[1]).d['bm-name'],'В','ушло последнее значение')});
await t('NO_ADS: покупка находится и по списку покупок игрока, если has() её не видит',async()=>{await connect({purchases:['NO_ADS'],cfg:{hasBroken:true}});assert.equal(A.hasNoAds(),true);await connect({cfg:{hasBroken:true}});assert.equal(A.hasNoAds(),false)});
await t('прелоадер: один раз, только если доступен, с таймаутом; без SDK и без поддержки ничего не делает',async()=>{
 assert.equal(await A.gpPreloader(),false);
 const a=await connect({});assert.equal(await A.gpPreloader(),true);assert.equal(await A.gpPreloader(),false);assert.equal(a.gp.log.filter(x=>x==='ads.showPreloader').length,1);
 A.GP.preloaded=false;const b=await connect({cfg:{preloader:false}});assert.equal(await A.gpPreloader(),false);assert.ok(!b.gp.log.includes('ads.showPreloader'));
 A.GP.preloaded=false;const c=await connect({cfg:{adMs:5000}});const t0=Date.now();assert.equal(await A.gpPreloader(300),true);assert.ok(Date.now()-t0<2000,'не ждём дольше таймаута')});
await t('язык: незнакомый и пустой язык дают русский интерфейс',async()=>{for(const l of['xx','zh-CN','',undefined,null,42]){langSet(l);assert.equal(LANG.ui,'ru');assert.ok(LANG.code.length>=1)}});
await t('сохранение: не больше 10 КБ, зал славы урезается до сильнейших, ошибка SDK глотается',async()=>{
 const fame={};for(let i=0;i<300;i++)fame['Игрок'+i]={total:i*100,games:i,wins:i%3};
 const s=C.cloudPack(k=>k==='bm-fame'?JSON.stringify(fame):k==='bm-name'?'Игрок299':null,777);assert.ok(s.length<=10240,'размер '+s.length);const o=C.cloudParse(s);const f=JSON.parse(o.d['bm-fame']);assert.ok(f['Игрок299']&&!f['Игрок0'],'остались сильнейшие');assert.equal(o.d['bm-name'],'Игрок299');
 const r=rig({'bm-name':'А'},{v:''});r.c.st.enabled=true;const bad=C.createCloud({read:k=>k==='bm-name'?'А':null,write(){},now:()=>1,get:()=>'',set:async()=>{throw new Error('sdk')},setTimer:()=>0,clearTimer(){}});await bad.load();bad.touch('bm-name');assert.equal(await bad.flush(),false,'ошибка не вылетает наружу')});
await t('сохранение: применение облака не запускает обратную запись',async()=>{
 const r=rig({},{v:JSON.stringify({v:1,t:4000,d:{'bm-name':'Н','bm-snd':'1'}})});await r.c.load();assert.equal(r.sets.length,0);assert.equal(r.timers.length,0);assert.equal(r.ls.get('bm-name'),'Н')});
console.log('всего проверок',n);
