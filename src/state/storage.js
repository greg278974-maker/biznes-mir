/* Тонкая обёртка над localStorage/sessionStorage: ошибки доступа (приватный режим, переполнение) проглатываются, как и раньше. Форматы ключей не менять: старые сохранения должны открываться. */
const area=name=>{try{return name==='session'?sessionStorage:localStorage}catch(e){return null}};
export function rawGet(key,where){try{return area(where).getItem(key)}catch(e){return null}}
/* storageHook.fn: слушатель записи постоянных ключей (облачное сохранение площадки, этап 13); пусто в обычной сборке */
export const storageHook={fn:null};
export function rawSet(key,val,where){try{area(where).setItem(key,val);if(!where&&storageHook.fn)try{storageHook.fn(key)}catch(e){}return true}catch(e){return false}}
export function rawDel(key,where){try{area(where).removeItem(key);if(!where&&storageHook.fn)try{storageHook.fn(key)}catch(e){}}catch(e){}}
export function jsonGet(key,def,where){try{const v=rawGet(key,where);if(v===null)return def;return JSON.parse(v)}catch(e){return def}}
export function jsonSet(key,val,where){return rawSet(key,JSON.stringify(val),where)}
