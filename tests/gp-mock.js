// Поддельный SDK GamePush для тестов этапа 13: те же методы, что вызывает игра (см. src/ui/ads.js), журнал вызовов в gp.log.
// В Node: const {makeGp}=require('./gp-mock.js'). В браузере: sdkScript(opts) даёт текст скрипта, которым Playwright подменяет game-score.js.
function makeGp(o){
 o=o||{};const log=[],H={},cfg=Object.assign({preloader:true,fullscreen:true,rewarded:true,rewardOk:true,payments:true,share:true,adMs:30,readyMs:0},o.cfg||{});
 const fields=Object.assign({},o.fields||{}),bought=new Set(o.purchases||[]);
 const mk=()=>({on(e,f){(H[this._n+':'+e]=H[this._n+':'+e]||[]).push(f)}});
 const emit=(n,e)=>(H[n+':'+e]||[]).forEach(f=>f());
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 const gp={log,cfg,fields,isPaused:!!o.paused,language:o.language||'ru',_n:'gp',
  on(e,f){(H['gp:'+e]=H['gp:'+e]||[]).push(f)},
  __emit(e,w){if(w==='sounds')emit('sounds',e);else if(w==='gp'||!w)emit('gp',e)},
  pause(){gp.isPaused=true;emit('gp','pause')},resume(){gp.isPaused=false;emit('gp','resume')},
  async gameStart(){log.push('gameStart');gp.menuReady=!!(typeof document!=='undefined'&&document.getElementById('go')&&document.getElementById('go').onclick);log.push('menuReady:'+gp.menuReady)},
  gameplayStart(){log.push('gameplayStart')},gameplayStop(){log.push('gameplayStop')},
  player:{ready:null,get(k){log.push('player.get:'+k);return fields[k]===undefined?'':fields[k]},set(k,v){log.push('player.set:'+k);fields[k]=v},async sync(){log.push('player.sync')}},
  ads:{get isPreloaderAvailable(){return cfg.preloader},async showPreloader(){log.push('ads.showPreloader');await wait(cfg.adMs);return true},get isFullscreenAvailable(){return cfg.fullscreen},get isRewardedAvailable(){return cfg.rewarded},
   async showFullscreen(op){log.push('ads.showFullscreen');gp.isPaused=true;emit('gp','pause');emit('sounds','mute');await wait(cfg.adMs);gp.isPaused=false;emit('gp','resume');emit('sounds','unmute');return true},
   async showRewardedVideo(op){log.push('ads.showRewardedVideo');await wait(cfg.adMs);return !!cfg.rewardOk}},
  payments:{get isAvailable(){return cfg.payments},has(t){return cfg.hasBroken?false:bought.has(t)},get purchases(){return [...bought].map(tag=>({tag}))},async purchase(x){log.push('payments.purchase:'+(x&&x.tag));bought.add(x.tag);return{product:{tag:x.tag},purchase:{tag:x.tag}}},async consume(x){log.push('payments.consume:'+(x&&x.tag));return{}}},
  sounds:{isMuted:false,isSFXMuted:false,isMusicMuted:false,_n:'sounds',on(e,f){(H['sounds:'+e]=H['sounds:'+e]||[]).push(f)},
   mute(){log.push('sounds.mute');gp.sounds.isMuted=true;gp.sounds.isSFXMuted=true;emit('sounds','mute')},unmute(){log.push('sounds.unmute');gp.sounds.isMuted=false;gp.sounds.isSFXMuted=false;emit('sounds','unmute')}},
  analytics:{goal(n,v){log.push('analytics.goal:'+n+(v===undefined?'':':'+v))},hit(u){log.push('analytics.hit')}},
 socials:{get isSupportsShare(){return cfg.share},isSupportsNativeShare:false,async share(x){log.push('socials.share');return true}}};
 gp.player.ready=new Promise(r=>setTimeout(()=>{log.push('player.ready');r()},cfg.readyMs));
 return gp}
function sdkScript(o){return '(function(){var gp=('+makeGp.toString()+')('+JSON.stringify(o||{})+');window.__gp=gp;window.__gplog=gp.log;gp.log.push("init");setTimeout(function(){if(window.onGPInit)window.onGPInit(gp)},0)})();'}
if(typeof module!=='undefined')module.exports={makeGp,sdkScript};
