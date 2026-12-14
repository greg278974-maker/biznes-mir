import {D} from './board.js';
import {PUB} from './companies.js';
import {PUBLIC_NAMES} from './flags.js';
/* Клетки поля, собранные из D: названия по режиму (настоящие или пародийные), цены, аренда. OWN: номера клеток-компаний.
   Объекты клеток изменяются в ходе игры (смена названий, ротация), поэтому это не константа в строгом смысле. */
const rentT=p=>{const b=Math.max(2,Math.round(p*(0.06+p/32000)));return[b,b*5,b*12,b*28,b*36,b*44]};
export const cells=D.map((d,i)=>{const[rn,pn,rv]=String(d[1]).split('|');const c={i,t:d[0],n:rn,rn,pn:pn||rn,rv:rv||'',rn0:rn,pn0:pn||rn,rv0:rv||''};if(c.t==='p'){c.g=d[2];c.cost=d[3];c.rent=rentT(d[3])}if(c.t==='tr'){c.g='tr';c.cost=200}if(c.t==='ut'){c.g='ut';c.cost=150}if(c.t==='tax')c.amt=d[2];return c});
if(PUBLIC_NAMES)cells.forEach(c=>{if(!c.g)return;const n=PUB[c.rn][0];c.n=c.rn=c.pn=c.rn0=c.pn0=n;c.rv=c.rv0=''});
export const OWN=cells.filter(c=>c.g).map(c=>c.i);
