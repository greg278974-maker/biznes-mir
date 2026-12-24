/* Расчёты без побочных эффектов: деньги, цена и курс, аренда, залог, капитал, звания. Читают состояние через store. Без DOM. */
import {S} from '../state/store.js';
import {G} from '../data/board.js';
import {cells} from '../data/cells.js';
import {UT_X,TITLES} from '../data/game.js';
import {crisisRent} from './crisis.js';
export const money=v=>Math.round(v); /* единое округление денег до $1 000 (суммы в игре — в тысячах) */
export const fmt=n=>(n<0?'−$':'$')+(Math.abs(money(n))*1000).toLocaleString('ru-RU');
export function cellInfo(i){const c=cells[i],r=S&&S.rot&&S.rot[i],b=c.b||c;return{n:r?r.n:b.n,code:r?r.code:'',cost:r?r.cost:b.cost,rent:r?r.rent:b.rent,rv:r?'':b.rv}}
export const cur=()=>S.ps[S.turn];export const alive=()=>S.ps.filter(p=>!p.out);
export function value(i){return money(S.price[i]*10)}
export function shareVal(p){return Object.entries(p.sh).reduce((s,[i,n])=>s+n*S.price[i],0)}
export function worth(p){let w=p.cash+shareVal(p);for(const[i,o]of Object.entries(S.own))if(o.o===p.id)w+=(o.m?value(i)/2:value(i))+o.br*(G[cells[i].g].b||0);return Math.round(w)}
export function brCount(p){return Object.values(S.own).filter(o=>o.o===p.id).reduce((s,o)=>s+o.br,0)}
export function groupOwned(p,g){return cells.filter(c=>c.g===g).every(c=>S.own[c.i]&&S.own[c.i].o===p.id)}
export function factor(i){return Math.min(2.5,Math.max(.5,S.price[i]/S.ipo[i]))}
/* аренда сервисов по числу компаний у владельца, множитель кубиков у инфраструктуры, поправка на курс */
export const TR_RENT=n=>25*2**(n-1);
export const priced=(i,r)=>Math.max(1,money(r*factor(i)));
export function rentOf(i,roll){const c=cells[i],o=S.own[i],ow=S.ps[o.o];let r;if(o.m)return 0;
 if(c.t==='p'){r=c.rent[o.br];if(o.br===0&&groupOwned(ow,c.g))r*=2}
 else if(c.t==='tr'){const n=cells.filter(x=>x.t==='tr'&&S.own[x.i]&&S.own[x.i].o===o.o).length;r=TR_RENT(n)}
 else{const n=cells.filter(x=>x.t==='ut'&&S.own[x.i]&&S.own[x.i].o===o.o).length;r=roll*UT_X[n]}
 return crisisRent(i,priced(i,r))}
export const mgVal=i=>money(value(i)/2),umVal=i=>money(value(i)*.55);
export function liquid(p){let v=shareVal(p);for(const[i,o]of Object.entries(S.own))if(o.o===p.id){v+=o.br*Math.floor(((G[cells[i].g]||{}).b||0)/2);if(!o.m)v+=mgVal(i)}return Math.floor(v)||0}
export const clampPrice=(i,v)=>Math.min(S.ipo[i]*4,Math.max(S.ipo[i]*.25,v));
export function titleOf(t){let r=TITLES[0][1];for(const[x,n]of TITLES)if(t>=x)r=n;return r}
export function nextTitle(t){return TITLES.find(([x])=>x>t)}
/* номер титула по накопленной сумме; он же номер рамки assets/frames/fN.webp */
export const titleIdx=t=>TITLES.reduce((n,[x],k)=>t>=x?k:n,0);
export const stageOf=total=>{const n=titleIdx(total),next=TITLES[n+1];if(!next)return 3;const k=(total-TITLES[n][0])/(next[0]-TITLES[n][0]);return k<1/3?1:k<2/3?2:3};
export function coVal(i){return S.own[i]&&S.own[i].m?money(value(i)/2):value(i)}
/* у каждой компании: исходные данные в c.b, а n, rv, cost, rent читаются через cellInfo (с учётом смены состава в S.rot) */
cells.forEach(c=>{if(!c.g)return;c.b={n:c.n,rn:c.rn,pn:c.pn,rv:c.rv,cost:c.cost,rent:c.rent};
 for(const k of['n','rv','cost','rent'])Object.defineProperty(c,k,{enumerable:true,get:()=>cellInfo(c.i)[k],set:v=>{c.b[k]=v}})});
