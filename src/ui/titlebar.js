/* Полоса до следующего титула. Отдельный файл, чтобы окно выбора игроков (cosmetics.js) и зал славы (fame.js) не ссылались друг на друга. */
import {fmt,titleIdx} from '../rules/math.js';
import {TITLES,TITLE_TO} from '../data/game.js';
/* полоса до следующего титула */
export function titleBar(total){const n=titleIdx(total),next=TITLES[n+1],k=next?(total-TITLES[n][0])/(next[0]-TITLES[n][0]):1;
 return{n,bar:'<span class="tbar"><i style="transform:scaleX('+Math.max(0,Math.min(1,k)).toFixed(3)+')"></i></span>',to:next?'до '+TITLE_TO[n+1]+' '+fmt(next[0]-total):'высший титул'}}
