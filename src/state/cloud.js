/* Облачное сохранение (этап 13): один JSON-ключ «bm» в поле игрока площадки, копия остаётся в localStorage.
   Метка времени bm-ts (когда локальные данные менялись). При старте берём более свежее; запись с задержкой не чаще раза в 10 с и при скрытии/выходе;
   не больше 10 КБ; ошибки SDK глотаем. Сохраняются настройки, зал славы (прогресс лиг), жетоны, покупки, обучение; сессия сети, сохранение партии, архив нет. */
import {rawGet,rawSet,rawDel,storageHook} from './storage.js';
import {cloudGet,cloudSet} from '../ui/ads.js';
export const CLOUD_KEYS=['bm-fame','bm-name','bm-snd','bm-anim','bm-auto','bm-cos','bm-theme','bm-pace','bm-tut','bm-tokens','bm-daily','bm-noads','bm-howto','bm-crisis'];
export const CLOUD_MAX=10240,CLOUD_GAP=10000,TS_KEY='bm-ts';
/* упаковка: {v:1,t,d:{ключ:строка}}; если больше 10 КБ, в зале славы остаются самые сильные записи */
export function cloudPack(read,ts,max=CLOUD_MAX){const d={};for(const k of CLOUD_KEYS){const v=read(k);if(v!==null&&v!==undefined)d[k]=v}
 let s=JSON.stringify({v:1,t:ts,d});
 if(s.length>max&&d['bm-fame']){let f;try{f=JSON.parse(d['bm-fame'])}catch(e){f=null}
  if(f&&typeof f==='object'){const names=Object.keys(f).sort((a,b)=>((f[b]&&f[b].total)||0)-((f[a]&&f[a].total)||0));
   for(let keep=Math.min(names.length,40);keep>=1;keep=keep>8?keep-8:keep-1){const o={};names.slice(0,keep).forEach(n=>{o[n]=f[n]});d['bm-fame']=JSON.stringify(o);s=JSON.stringify({v:1,t:ts,d});if(s.length<=max)break}}}
 return s.length<=max?s:JSON.stringify({v:1,t:ts,d:{}})}
export function cloudParse(str){try{const o=JSON.parse(str);return o&&o.v===1&&o.d&&typeof o.d==='object'&&Number.isFinite(o.t)?o:null}catch(e){return null}}
/* что делать при старте: pull (облако свежее), push (локальное свежее или облако пустое), none */
export function cloudDecide(localTs,remote,hasLocal){if(!remote)return hasLocal||localTs>0?'push':'none';if(remote.t>(localTs||0))return 'pull';if(remote.t<(localTs||0))return 'push';return 'none'}

/* фабрика с подставляемыми зависимостями (в Node-тестах: поддельное хранилище, часы и таймеры) */
export function createCloud(dep){dep=dep||{};
 const read=dep.read||(k=>rawGet(k)),write=dep.write||((k,v)=>rawSet(k,v)),del=dep.del||(k=>rawDel(k)),now=dep.now||Date.now,
  get=dep.get||cloudGet,set=dep.set||cloudSet,setT=dep.setTimer||setTimeout,clrT=dep.clearTimer||clearTimeout;
 const st={enabled:false,dirty:false,timer:null,last:0,applying:false,busy:false};
 const ts=()=>{const v=+read(TS_KEY);return Number.isFinite(v)?v:0};
 const hasLocal=()=>CLOUD_KEYS.some(k=>read(k)!==null);
 async function flush(){clrT(st.timer);st.timer=null;if(!st.enabled||!st.dirty||st.busy)return false;st.dirty=false;st.busy=true;
  try{const ok=await set(cloudPack(read,ts()||now()));st.last=now();if(!ok)st.dirty=true;return ok}catch(e){st.dirty=true;return false}finally{st.busy=false;/* пока шла отправка, данные могли измениться: последнее состояние уйдёт следующей записью */if(st.dirty&&st.enabled&&!st.timer)st.timer=setT(()=>{st.timer=null;flush()},CLOUD_GAP)}}
 return{st,flush,
  /* старт: сравнить метки времени и применить или отправить; true, если локальные данные заменены облачными */
  async load(){const raw=get(),remote=raw?cloudParse(raw):null,act=cloudDecide(ts(),remote,hasLocal());let pulled=false;
   if(act==='pull'){st.applying=true;try{for(const k of CLOUD_KEYS)if(typeof remote.d[k]==='string')write(k,remote.d[k]);write(TS_KEY,String(remote.t));pulled=true}finally{st.applying=false}}
   st.enabled=true;
   if(act==='push'){if(!ts())write(TS_KEY,String(now()));st.dirty=true;await flush()}
   return pulled},
  /* запись локального ключа: новая метка времени и отложенная отправка */
  touch(key){if(st.applying||!CLOUD_KEYS.includes(key))return;write(TS_KEY,String(now()));st.dirty=true;if(!st.enabled||st.timer)return;
   const wait=Math.max(0,CLOUD_GAP-(now()-st.last));st.timer=setT(()=>{st.timer=null;flush()},wait)},
  disable(){st.enabled=false;clrT(st.timer);st.timer=null}}}
export const cloud=createCloud();
export const cloudAttach=()=>{storageHook.fn=k=>cloud.touch(k)};
