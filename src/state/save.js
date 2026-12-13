/* Автосейв партии (bm-save) и скрытый архив партий (bm-arch). Формат записей прежний. */
import {rawDel,rawSet,jsonGet,jsonSet} from './storage.js';
export const saveRead=()=>jsonGet('bm-save',null);
/* snap: состояние партии S, список клеток и признак «пародийные названия» (кладёт main.js) */
export function saveWrite(S,cells,pub){rawSet('bm-save',JSON.stringify({v:1,pub,t:Date.now(),S,cells:cells.map(c=>{const b=c.b||c;return[b.n,c.rn,c.pn,b.rv,!!c.fresh]})}))}
export const saveClear=()=>{rawDel('bm-save')};
export const archRead=()=>jsonGet('bm-arch',[]);
/* новая запись в начало, не больше 25; при переполнении хранилища отрезает хвост */
export function archPush(rec,extra){try{let arr=archRead();arr=arr.filter(x=>x.id!==rec.id);arr.unshift(Object.assign({},rec,extra));
  for(;;){try{localStorage.setItem('bm-arch',JSON.stringify(arr.slice(0,25)));break}catch(e){if(arr.length<=1)break;arr=arr.slice(0,Math.max(1,Math.min(arr.length,25)-1))}}}catch(e){}}
