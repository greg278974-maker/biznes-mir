/* Кризисы рынка. Расписание - чистая функция от зерна партии (S.seed) и номера круга, поэтому хост, гости и новый ведущий
   после перехвата видят одно и то же без отдельной передачи. Разовые эффекты применяет тот, кто считает правила (crisisRound). */
import {S} from '../state/store.js';
import {seeded} from './rng.js';
import {G} from '../data/board.js';
import {cells} from '../data/cells.js';
import {CRISES,CRISIS_GAP_MIN,CRISIS_GAP_MAX,CRISIS_LEN,CRISIS_RENT,CRISIS_BUY,CRISIS_TAX,CRISIS_START_CUT} from '../data/crisis.js';
import {money,value,alive} from './math.js';
import {log,pay} from './actions.js';
import {blitzCrisis} from './blitz.js';
import {BLITZ} from '../data/rules.js';
const SECTORS=Object.keys(G).filter(g=>/^g\d+$/.test(g));
/* первые n событий партии с этим зерном: {k, start, g} */
export function crisisPlan(seed,n){const r=seeded(seed),out=[];let start=0;for(let j=0;j<n;j++){start+=CRISIS_GAP_MIN+Math.floor(r()*(CRISIS_GAP_MAX-CRISIS_GAP_MIN+1));
  out.push({start,k:CRISES[Math.floor(r()*CRISES.length)].k,g:SECTORS[Math.floor(r()*SECTORS.length)]})}return out}
/* что идёт на круге round: {k,g,start,left,name,text} или null */
export function crisisAt(round){if(!S||!S.crisisOn)return null;
 /* в Блице кризис ровно один и внутри партии */
 const len=S.blitz?BLITZ.crisisLen:CRISIS_LEN,plan=S.blitz?[blitzCrisis(S.seed,CRISES.map(c=>c.k),SECTORS)]:crisisPlan(S.seed,Math.floor(round/CRISIS_GAP_MIN)+1);
 const e=plan.find(x=>round>=x.start&&round<x.start+len);if(!e)return null;
 const c=CRISES.find(x=>x.k===e.k);return{k:e.k,g:e.g,start:e.start,left:e.start+len-round,name:c.name,text:c.text.replace('@G',G[e.g].n)}}
export const crisis=()=>S?crisisAt(S.round):null;
const is=k=>{const c=crisis();return!!c&&c.k===k?c:null};
export const sanctioned=i=>{const c=is('sanctions');return!!c&&cells[i].g===c.g};
export const crisisRent=(i,r)=>sanctioned(i)?0:is('currency')?money(r*CRISIS_RENT):r;
/* цена свободной компании в банке */
export const buyCost=i=>is('boom')?money(value(i)*CRISIS_BUY):value(i);
export const startCut=()=>is('meme')?CRISIS_START_CUT:0;
/* во время валютного кризиса боты держат в полтора раза больше денег */
export const botReserve=v=>is('currency')?Math.round(v*CRISIS_RENT):v;
/* начало нового круга: объявить начало или конец события, разовые эффекты */
export function crisisRound(){const c=crisis(),was=crisisAt(S.round-1);
 if(was&&!c)log('Кризис закончился: '+was.name);
 if(!c||c.start!==S.round)return;
 log('Кризис: '+c.name+'. '+c.text);
 if(c.k==='tax')alive().forEach(q=>pay(q,Math.round(Math.max(0,q.cash)*CRISIS_TAX),null,true))}
