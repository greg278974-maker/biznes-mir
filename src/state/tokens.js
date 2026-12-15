/* Жетоны (этап 9р): награда за партии, хранится на устройстве в bm-tokens {n,day,dayGot,ck}. Тратить пока нельзя (магазин позже).
   Контрольная сумма ck: случайная правка localStorage обнуляет баланс. Это не защита от взлома, только от случайной порчи.
   Чистые функции (без хранилища) - tokSign, tokNorm, tokGrant, tokensFor; запись и чтение - tokLoad, tokAdd. */
import {jsonGet,jsonSet} from './storage.js';
export const TOK_WIN=30,TOK_PLAY=12,TOK_BOT_DIV=3;
/* общий суточный предел на устройство: партии с людьми и с ботами вместе (9ф) */
export const TOKENS_DAY_CAP=120;
/* сколько жетонов за партию: counted - партия засчитывается в лигу (два и более человека), иначе партия с ботами, треть вниз */
export const tokensFor=(won,counted)=>{const v=won?TOK_WIN:TOK_PLAY;return counted?v:Math.floor(v/TOK_BOT_DIV)};
export const dayKey=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
export function tokSign(n,day,dayGot){const s='bm|'+n+'|'+day+'|'+dayGot+'|tok';let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0).toString(36)}
/* запись из хранилища -> нормальная: неверная подпись или мусор дают ноль, новая дата сбрасывает суточный счётчик */
export function tokNorm(rec,today){const ok=rec&&Number.isInteger(rec.n)&&rec.n>=0&&Number.isInteger(rec.dayGot)&&rec.dayGot>=0&&typeof rec.day==='string'&&rec.ck===tokSign(rec.n,rec.day,rec.dayGot);
 const r=ok?{n:rec.n,day:rec.day,dayGot:rec.dayGot}:{n:0,day:today,dayGot:0};if(r.day!==today){r.day=today;r.dayGot=0}return r}
/* начисление: общий суточный предел TOKENS_DAY_CAP на все партии устройства; одна партия может дать меньше. Возвращает {rec,got} */
export function tokGrant(rec,amount,today){const r={n:rec.n,day:rec.day,dayGot:rec.dayGot};if(r.day!==today){r.day=today;r.dayGot=0}let got=Math.max(0,Math.floor(amount||0));
 got=Math.min(got,Math.max(0,TOKENS_DAY_CAP-r.dayGot));r.n+=got;r.dayGot+=got;return{rec:r,got}}
export function tokLoad(today=dayKey()){return tokNorm(jsonGet('bm-tokens',null),today)}
export function tokAdd(amount,today=dayKey()){const g=tokGrant(tokLoad(today),amount,today);jsonSet('bm-tokens',Object.assign({},g.rec,{ck:tokSign(g.rec.n,g.rec.day,g.rec.dayGot)}));return g.got}
