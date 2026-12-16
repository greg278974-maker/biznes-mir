/* Язык интерфейса (этап 13). Площадка сообщает язык игрока (gp.language, ISO 639-1); сейчас интерфейс только русский,
   поэтому любой язык показывается русским. Когда появится перевод, он подписывается на LANG.hooks и читает LANG.code. */
export const LANG={code:'ru',ui:'ru',hooks:[]};
export function langSet(code){const c=String(code||'ru').toLowerCase().slice(0,2)||'ru';LANG.code=c;LANG.ui='ru';LANG.hooks.forEach(f=>{try{f(LANG)}catch(e){}})}
