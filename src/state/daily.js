/* Ежедневный подарок (этап 11): только каркас. Ключ bm-daily {last:'ГГГГ-ММ-ДД', streak}. Показ и награды подключим после магазина. */
import {jsonGet,jsonSet} from './storage.js';
export const DAILY_KEY='bm-daily';
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const dayNo=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||'');return m?Math.floor(Date.UTC(+m[1],+m[2]-1,+m[3])/864e5):null};
/* чистая часть: rec - запись из хранилища (или пусто), today - строка даты. day 1..7, после седьмого дня снова 1 */
export function dailyCalc(rec,today){const a=rec&&dayNo(rec.last),b=dayNo(today),s=rec&&Number.isInteger(rec.streak)&&rec.streak>0?rec.streak:0;
 if(a===null||b===null||!s)return{available:true,day:1};
 const gap=b-a;if(gap<=0)return{available:false,day:(s-1)%7+1};
 return{available:true,day:gap===1?s%7+1:1}}
export function daily(now){const t=ymd(now||new Date());return dailyCalc(jsonGet(DAILY_KEY,null),t)}
/* отметить получение подарка за сегодня; возвращает {available,day} после отметки */
export function dailyClaim(now){const t=ymd(now||new Date()),c=dailyCalc(jsonGet(DAILY_KEY,null),t);if(!c.available)return c;jsonSet(DAILY_KEY,{last:t,streak:c.day});return{available:false,day:c.day}}
