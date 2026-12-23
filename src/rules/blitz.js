/* Режим «Блиц»: раздача стартовых компаний и расписание единственного кризиса. Всё считается от зерна партии, поэтому
   у хоста, гостей и нового ведущего совпадает, а общий генератор случайности не сдвигается. Числа: BLITZ в data/rules.js. */
import {BLITZ} from '../data/rules.js';
import {cells} from '../data/cells.js';
import {seeded} from './rng.js';
/* расклады на players человек: по BLITZ.companies компаний из разных отраслей, сумма цен у всех одна и та же, компании не повторяются */
export function blitzSets(players){const pool=cells.filter(c=>c.t==='p'&&c.cost<=BLITZ.companyMax),sums=new Map();
 const sets=(from,pick)=>{if(pick.length===BLITZ.companies){const s=pick.reduce((a,c)=>a+c.cost,0);if(!sums.has(s))sums.set(s,[]);sums.get(s).push(pick.map(c=>c.i));return}
  for(let k=from;k<pool.length;k++)if(!pick.some(c=>c.g===pool[k].g))sets(k+1,[...pick,pool[k]])};sets(0,[]);
 const out=[];for(const list of sums.values()){const take=(from,got,used)=>{if(got.length===players){out.push(got);return}
   for(let k=from;k<list.length;k++)if(!list[k].some(i=>used.has(i)))take(k+1,[...got,list[k]],new Set([...used,...list[k]]))};take(0,[],new Set())}
 return out}
/* список на каждого игрока: [[i,j],...] */
export function blitzDeal(seed,players){const r=seeded(seed^0x2c1b3a59),all=blitzSets(players);if(!all.length)throw new Error('blitz: нет равного расклада на '+players);
 const hand=all[Math.floor(r()*all.length)].slice();for(let k=hand.length-1;k>0;k--){const j=Math.floor(r()*(k+1));[hand[k],hand[j]]=[hand[j],hand[k]]}return hand}
/* единственный кризис партии: круг начала внутри BLITZ.crisisFrom..crisisTo */
export function blitzCrisis(seed,kinds,sectors){const r=seeded(seed^0x1b2d4f61);
 return{start:BLITZ.crisisFrom+Math.floor(r()*(BLITZ.crisisTo-BLITZ.crisisFrom+1)),k:kinds[Math.floor(r()*kinds.length)],g:sectors[Math.floor(r()*sectors.length)]}}
