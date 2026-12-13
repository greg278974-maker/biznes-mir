/* Запись bm-session: куда вернуться после обрыва или перезагрузки. Хранит код комнаты и место, секретов нет (кто вы, определяет uid).
   В sessionStorage копия этой вкладки, в localStorage последняя (для закрытой вкладки). */
import {rawGet,rawSet,rawDel} from '../state/storage.js';
export const NET_TTL=12*3600e3;
const parse=s=>{try{const r=JSON.parse(s);return r&&/^[A-Z2-9]{4}$/.test(r.code)?r:null}catch(e){return null}};
export function sessionForget(code){rawDel('bm-session','session');const l=parse(rawGet('bm-session'));if(!l||l.code===code)rawDel('bm-session')}
export function sessionSaved(isLocal){const r=parse(rawGet('bm-session','session'))||parse(rawGet('bm-session'));
 if(!r||!!r.local!==isLocal)return null;if(!(Date.now()-r.savedAt<NET_TTL)){sessionForget(r.code);return null}return r}
export function sessionRemember(code,host,seat,isLocal){const v=JSON.stringify({code,host,seat,savedAt:Date.now(),local:isLocal});rawSet('bm-session',v,'session');rawSet('bm-session',v)}
