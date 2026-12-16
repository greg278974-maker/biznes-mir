/* Адаптер площадки (этап 13, GamePush). Игра зовёт SDK только через этот файл. Без SDK (обычная сборка, блокировщик, офлайн, таймаут)
   все методы возвращают безопасные значения и сразу отдают управление, ошибки глотаются. SDK подключается только в сборке PLATFORM (src/entry-platform.js).
   Методы SDK по документации docs.gamepush.com: gp.player.ready/get/set/sync, gp.gameStart/gameplayStart/gameplayStop, gp.isPaused и события pause/resume,
   gp.sounds.isMuted/isSFXMuted/isMusicMuted/mute/unmute и события mute*, gp.ads.isFullscreenAvailable/isRewardedAvailable/showFullscreen/showRewardedVideo,
   gp.payments.isAvailable/has/purchase, gp.language, gp.socials.isSupportsShare/isSupportsNativeShare/share.
   Старый вход window.__bmAds ({isAvailable, showInterstitial, showRewarded, share}) оставлен для тестов и других площадок. */
const legacy=()=>{try{return typeof window!=='undefined'&&window.__bmAds||null}catch(e){return null}};

export const GP_PROJECT=35361,GP_TOKEN='g4CEHyVHPhcxdYij0oc9k2tX7MLlz557'; /* публичные данные проекта; секретного ключа в игре нет */
/* адреса SDK из документации: пробуем по порядку, пока один не загрузится */
export const GP_HOSTS=['https://gs.eponesh.com/sdk/game-score.js','https://s3.gamepush.com/files/gs/sdk/game-score.js','https://s3-eu.gamepush.com/sdk/game-score.js','https://gamepush.com/sdk/game-score.js'];
export const GP_TIMEOUT=4000;
export const gpUrl=host=>host+'?projectId='+GP_PROJECT+'&publicToken='+GP_TOKEN+'&callback=onGPInit';

export const GP={gp:null,ready:false,started:false,playing:false,late:null,listeners:{}};
export const gpListen=(evt,fn)=>{(GP.listeners[evt]=GP.listeners[evt]||[]).push(fn)};
const emit=evt=>{(GP.listeners[evt]||[]).slice().forEach(f=>{try{f()}catch(e){}})};
const on=(o,e,f)=>{try{if(o&&typeof o.on==='function')o.on(e,f)}catch(x){}};
const wire=g=>{on(g,'pause',()=>emit('pause'));on(g,'resume',()=>emit('resume'));
 for(const e of ['mute','unmute','mute:sfx','unmute:sfx','mute:music','unmute:music'])on(g.sounds,e,()=>emit('sound'));
 on(g,'change:language',()=>emit('lang'));on(g,'language',()=>emit('lang'))};
const defaultInject=(src,ok,fail)=>{const s=document.createElement('script');s.async=true;s.src=src;s.onload=ok;s.onerror=fail;document.head.appendChild(s)};

/* Подключение SDK: onGPInit -> await gp.player.ready -> gp (или null через 4 с, если SDK не появился). opt: timeout, hosts, inject, win (для тестов). */
export function gpInit(opt){opt=opt||{};const ms=opt.timeout||GP_TIMEOUT,inject=opt.inject||defaultInject,hosts=opt.hosts||GP_HOSTS,win=opt.win||window;
 return new Promise(done=>{let fin=false;const finish=g=>{if(fin)return false;fin=true;clearTimeout(tm);done(g);return true};
  const tm=setTimeout(()=>finish(null),ms);
  win.onGPInit=async g=>{try{await g.player.ready}catch(e){}GP.gp=g;GP.ready=true;wire(g);if(!finish(g)&&GP.late)try{GP.late(g)}catch(e){}};
  let i=0;const next=()=>{if(fin)return;if(i>=hosts.length)return void finish(null);const src=gpUrl(hosts[i++]);try{inject(src,()=>{},next)}catch(e){next()}};next()})}
/* gameStart: один раз, только когда меню уже нарисовано (зовёт entry-platform после загрузки main.js) */
export async function gpGameStart(){const g=GP.gp;if(!g||GP.started)return false;GP.started=true;try{await g.gameStart();return true}catch(e){return false}}
/* gameplayStart/Stop без повторов подряд */
export function gameplay(on){const g=GP.gp;on=!!on;if(!g||GP.playing===on)return false;GP.playing=on;try{if(on)g.gameplayStart();else g.gameplayStop()}catch(e){}return true}
export const gpPaused=()=>{try{return !!(GP.gp&&GP.gp.isPaused)}catch(e){return false}};
export const gpLang=()=>{try{return GP.gp&&GP.gp.language?String(GP.gp.language):''}catch(e){return ''}};

/* реклама */
export function isAvailable(kind){try{const g=GP.gp;if(g){const a=g.ads;if(!a)return false;return kind==='rewarded'?!!a.isRewardedAvailable:!!a.isFullscreenAvailable}
 const s=legacy();return !!(s&&typeof s.isAvailable==='function'&&s.isAvailable(kind))}catch(e){return false}}
/* показать обычную рекламу: true, если реклама была показана (экран отсчёта рисует игра, платформенный отсчёт выключен) */
export async function showInterstitial(){try{const g=GP.gp;if(g){if(!g.ads||!g.ads.isFullscreenAvailable)return false;return (await g.ads.showFullscreen({showCountdownOverlay:false}))!==false}
 const s=legacy();if(!s||typeof s.showInterstitial!=='function')return false;await s.showInterstitial();return true}catch(e){return false}}
/* реклама за награду: true только если игрок досмотрел и награда положена */
export async function showRewarded(){try{const g=GP.gp;if(g){if(!g.ads||!g.ads.isRewardedAvailable)return false;return !!(await g.ads.showRewardedVideo({showFailedOverlay:false}))}
 const s=legacy();if(!s||typeof s.showRewarded!=='function')return false;return !!(await s.showRewarded())}catch(e){return false}}

/* приглашение друга: true, если платформа приняла; иначе игра копирует код комнаты */
export function shareSupported(){try{const g=GP.gp;if(g)return !!(g.socials&&(g.socials.isSupportsShare||g.socials.isSupportsNativeShare));return !!(legacy()&&typeof legacy().share==='function')}catch(e){return false}}
export async function shareInvite(text){try{const g=GP.gp;if(g){if(!shareSupported())return false;return (await g.socials.share({text}))!==false}
 const s=legacy();if(!s||typeof s.share!=='function')return false;return !!(await s.share(text))}catch(e){return false}}

/* покупка «Убрать рекламу»: постоянный товар с тегом NO_ADS, consume не вызывается */
export const NO_ADS_TAG='NO_ADS';
export const paymentsOn=()=>{try{return !!(GP.gp&&GP.gp.payments&&GP.gp.payments.isAvailable)}catch(e){return false}};
/* куплено ли: gp.payments.has(tag) и список покупок игрока (если SDK его отдаёт); consume не вызывается */
export const hasNoAds=()=>{try{const p=GP.gp&&GP.gp.payments;if(!p)return false;if(typeof p.has==='function'&&p.has(NO_ADS_TAG))return true;
 return Array.isArray(p.purchases)&&p.purchases.some(x=>x&&(x.tag===NO_ADS_TAG||x.productTag===NO_ADS_TAG))}catch(e){return false}};
/* прелоадер: один раз за сессию, только если платформа его даёт; ждём не дольше таймаута, ошибки глотаем. true, если показан */
export async function gpPreloader(ms){const g=GP.gp;if(!g||GP.preloaded)return false;const a=g.ads;if(!a||!a.isPreloaderAvailable||typeof a.showPreloader!=='function')return false;GP.preloaded=true;
 try{await Promise.race([a.showPreloader(),new Promise(ok=>setTimeout(ok,ms||8000))]);return true}catch(e){return false}}
export async function buyNoAds(){try{if(!paymentsOn())return false;const r=await GP.gp.payments.purchase({tag:NO_ADS_TAG});return !!(r&&(r.purchase||r.product))||hasNoAds()}catch(e){return false}}

/* звук площадки: заглушён целиком или эффекты (музыки в игре нет) */
export const soundMuted=()=>{try{const s=GP.gp&&GP.gp.sounds;return !!(s&&(s.isMuted||s.isSFXMuted))}catch(e){return false}};
/* наша кнопка «Звук» выставляет то же через SDK; false, если метода нет и надо хранить локально */
export function soundSet(on){try{const s=GP.gp&&GP.gp.sounds;if(!s)return false;const f=on?s.unmute:s.mute;if(typeof f!=='function')return false;f.call(s);return true}catch(e){return false}}

/* поле игрока «bm» (строка JSON): облачное сохранение */
export const CLOUD_FIELD='bm';
export function cloudGet(){try{const g=GP.gp;if(!g)return null;const v=g.player.get(CLOUD_FIELD);return typeof v==='string'&&v?v:null}catch(e){return null}}
export async function cloudSet(str){try{const g=GP.gp;if(!g)return false;g.player.set(CLOUD_FIELD,str);await g.player.sync();return true}catch(e){return false}}

export const ads={isAvailable,showInterstitial,showRewarded,shareInvite,shareSupported,paymentsOn,hasNoAds,buyNoAds,gameplay};
