/* Тайные цели: по одной на игрока. Бонус в тысячах, начисляется в конце партии. */
import {BLITZ} from './rules.js';
export const GOAL_BONUS=100;
export const GOALS=[
 {k:'group',text:'Соберите 3 бренда одной группы'},
 {k:'trades',text:'Проведите 3 обмена с соперниками'},
 {k:'nomort',text:'Ни разу не закладывайте компанию и доиграйте до конца'},
 {k:'rich20',text:'Имейте больше всех денег на 20-м круге'},
 {k:'houses',text:'Постройте 4 филиала'}];
/* текст цели: в Блице пороги свои (таблица BLITZ в data/rules.js) */
const plural=(n,one,few,many)=>n%10===1&&n%100!==11?one:n%10>=2&&n%10<=4&&(n%100<12||n%100>14)?few:many;
const BLITZ_TEXT={
 group:`Соберите ${BLITZ.goalGroup} ${plural(BLITZ.goalGroup,'бренд','бренда','брендов')} одной группы`,
 trades:`Проведите ${BLITZ.goalTrades} ${plural(BLITZ.goalTrades,'обмен','обмена','обменов')} с соперниками`,
 houses:`Постройте ${BLITZ.goalHouses} ${plural(BLITZ.goalHouses,'филиал','филиала','филиалов')}`};
export const goalText=(k,blitz)=>blitz&&BLITZ_TEXT[k]||(GOALS.find(x=>x.k===k)||{}).text||'';
