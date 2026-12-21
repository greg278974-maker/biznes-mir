/* Этап 23: ведущий держит экран включённым, пока идёт сетевая партия или лобби (navigator.wakeLock). Нет поддержки или отказ: молча игнорируем. */
let want=false,lock=null,bound=false;
const req=async()=>{try{if(!want||lock||typeof navigator==='undefined'||!navigator.wakeLock||!navigator.wakeLock.request)return;
 const l=await navigator.wakeLock.request('screen');if(!want){try{await l.release()}catch(e){}return}
 lock=l;try{l.addEventListener('release',()=>{if(lock===l)lock=null})}catch(e){}}catch(e){lock=null}};
export function wakeOn(){try{want=true;if(!bound&&typeof document!=='undefined'){bound=true;document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')req()})}req()}catch(e){}}
export function wakeOff(){try{want=false;const l=lock;lock=null;if(l&&l.release)l.release().catch(()=>{})}catch(e){}}
export const wakeWanted=()=>want;
