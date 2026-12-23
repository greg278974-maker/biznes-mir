/* Тайные цели. Выдаются по зерну партии, выполнение запоминается по ходу игры, бонус начисляется только в конце,
   иначе по деньгам и журналу соперники угадали бы цель. */
import {S} from '../state/store.js';
import {hooks} from './hooks.js';
import {seeded} from './rng.js';
import {G} from '../data/board.js';
import {cells} from '../data/cells.js';
import {GOALS,GOAL_BONUS} from '../data/goals.js';
import {brCount,alive} from './math.js';
import {BLITZ} from '../data/rules.js';
export const NEED_GROUP=3,NEED_TRADES=3,NEED_HOUSES=4,RICH_ROUND=20;
/* пороги партии: в Блице свои, из таблицы BLITZ */
export const goalNeeds=()=>S&&S.blitz?{group:BLITZ.goalGroup,trades:BLITZ.goalTrades,houses:BLITZ.goalHouses}:{group:NEED_GROUP,trades:NEED_TRADES,houses:NEED_HOUSES};
/* players целей по кругу из перемешанного списка; limit - длина партии в кругах, 0 = до банкротства */
export function goalsAssign(seed,players,limit){const r=seeded(seed^0x5f3759df),pool=GOALS.map(g=>g.k).filter(k=>k!=='rich20'||!limit||limit>=RICH_ROUND);
 for(let k=pool.length-1;k>0;k--){const j=Math.floor(r()*(k+1));[pool[k],pool[j]]=[pool[j],pool[k]]}
 return Array.from({length:players},(_,k)=>({k:pool[k%pool.length]}))}
const hasGroup=p=>Object.keys(G).some(g=>cells.filter(c=>c.g===g&&S.own[c.i]&&S.own[c.i].o===p.id).length>=goalNeeds().group);
export function goalsCheck(){if(!S||!S.goals)return;for(const p of S.ps){const q=S.goals[p.id];if(!q||q.done||p.out)continue;
 if(q.k==='group'&&hasGroup(p)||q.k==='houses'&&brCount(p)>=goalNeeds().houses||q.k==='trades'&&(q.trades||0)>=goalNeeds().trades)q.done=true}}
export function goalTrade(p,r){if(!S.goals)return;for(const x of[p,r]){const q=S.goals[x.id];if(q)q.trades=(q.trades||0)+1}}
export function goalMortgage(p){const q=S.goals&&S.goals[p.id];if(q)q.mort=true}
/* в начале каждого круга */
export function goalsRound(){if(!S.goals||S.round!==RICH_ROUND)return;const top=Math.max(...alive().map(p=>p.cash)),best=alive().filter(p=>p.cash===top);
 if(best.length===1){const q=S.goals[best[0].id];if(q&&q.k==='rich20')q.done=true}}
/* конец партии: один раз, только у ведущего или в одиночной игре */
export function goalsFinish(){if(!S||!S.goals||S.goalsPaid||hooks.net.on&&!hooks.net.host)return;S.goalsPaid=true;goalsCheck();
 for(const p of alive()){const q=S.goals[p.id];if(!q)continue;if(q.k==='nomort'&&!q.mort)q.done=true;if(q.done)p.cash+=GOAL_BONUS}}
