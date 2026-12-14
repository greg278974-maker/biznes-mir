/* Смена состава компаний и новости: курс компаний, лента, замена по расписанию. Без DOM. */
import {S} from '../state/store.js';
import {hooks} from './hooks.js';
import {rand01} from './rng.js';
import {G} from '../data/board.js';
import {cells,OWN} from '../data/cells.js';
import {PUBLIC_NAMES} from '../data/flags.js';
import {PUB,PUB_CODE,BENCH,POOL,ROTATE_PRICE_VAR,ROTATE_COUNT} from '../data/companies.js';
import {NEWS_T,NEWS_PCT,NEWS_KEEP,NEWS_OWNED} from '../data/news.js';
import {money,fmt,coVal,cellInfo,clampPrice} from './math.js';
import {log,gain} from './actions.js';
/* какой набор названий в этой партии */
export const rotName=(c,real,typo)=>PUBLIC_NAMES?PUB[real][0]:c.b.n===c.b.rn?real:typo;
/* единственное место, где решается, какая компания сейчас стоит на клетке */
export function rotSet(i,e){S.rot=S.rot||{};S.used=S.used||[];S.rot[i]=e;S.used.push(e.n);S.ipo[i]=e.cost/10;S.price[i]=S.prev[i]=S.ipo[i];if(S.feed)S.feed=S.feed.filter(e=>e.i!==i)}
export const rotUsed=n=>!!(S.used&&S.used.includes(n));
export const rotPool=g=>(POOL[g]||[]).filter(([real,typo])=>!rotUsed(rotName(cells.find(c=>c.g===g),real,typo)));
/* заменять можно обычную компанию без филиалов, если отрасль не собрана одним игроком */
export function rotAllowed(i){const c=cells[i];if(c.t!=='p')return false;const o=S.own[i];if(o&&o.br)return false;
 const gc=cells.filter(x=>x.g===c.g),f=S.own[gc[0].i];return!(f&&gc.every(x=>S.own[x.i]&&S.own[x.i].o===f.o))}
export function rotReplace(i){const c=cells[i],list=rotPool(c.g),[real,typo,realCode]=list[Math.floor(rand01()*list.length)],name=rotName(c,real,typo);
 const old=c.n.replace(/\u00ad/g,''),o=S.own[i];let text='Уходит с рынка: '+old+'. Вместо неё: '+name+'. ';
 /* владелец получает стоимость компании; coVal у заложенной уже за вычетом долга банку */
 if(o){const ow=S.ps[o.o],sum=coVal(i);gain(ow,sum);delete S.own[i];text+='Владелец получает '+fmt(sum)+' ('+ow.name+')'}else text+='Владельца не было';
 for(const q of S.ps){const n=q.sh[i];if(!n)continue;const sum=money(n*S.price[i]);q.cash+=sum;delete q.sh[i];log(q.name+' получает '+fmt(sum)+' за акции '+old)}
 /* цена и аренда нового отличаются от ушедшего не больше чем на ROTATE_PRICE_VAR */
 const V=ROTATE_PRICE_VAR,was=c.cost,lo=Math.ceil(was*(1-V)/5-1e-9),hi=Math.floor(was*(1+V)/5+1e-9),cost=5*(lo+Math.floor(rand01()*(hi-lo+1)));
 const rent=c.rent.map(r=>Math.min(Math.floor(r*(1+V)+1e-9),Math.max(Math.ceil(r*(1-V)-1e-9),Math.round(r*cost/was))));
 rotSet(i,{n:name,code:PUBLIC_NAMES?PUB[real][1]:realCode,cost,rent});if(S.hot)delete S.hot[i];if(S.blk)delete S.blk[i];
 log(text);return{i,text}}
/* конец круга: считает только ведущий (или одиночная игра) */
export function rotateRound(){const done=[];for(let k=0;k<ROTATE_COUNT;k++){
  const can=cells.filter(c=>rotAllowed(c.i)&&rotPool(c.g).length&&!done.some(d=>d.i===c.i));if(!can.length)break;
  done.push(rotReplace(can[Math.floor(rand01()*can.length)].i))}
 if(done.length)S.rotNews={id:((S.rotNews&&S.rotNews.id)||0)+1,list:done}}
export function rotate(){const free=g=>cells.filter(c=>c.g===g).slice(0,-1).filter(c=>!S.own[c.i]&&!(S.rot&&S.rot[c.i]));
 const next=g=>BENCH[g].find(([rn,pn])=>{const c=cells.find(x=>x.g===g);return!rotUsed(c.b.n===c.b.rn?rn:pn)});
 const gs=Object.keys(BENCH).filter(g=>free(g).length&&next(g));if(!gs.length){log('Смена состава: все компании уже заняты, состав прежний');return}
 const g=gs[Math.floor(rand01()*gs.length)],c=free(g)[0],[rn,pn]=next(g),name=c.b.n===c.b.rn?rn:pn,old=c.n;
 rotSet(c.i,{n:name,code:PUBLIC_NAMES&&PUB_CODE[name]||'',cost:c.cost,rent:c.rent});log('Смена состава: '+name+' выходит на поле вместо '+old+' (отрасль «'+G[g].n+'»)')}
export function newsEff(i,pOld){const pNew=S.price[i],r=[],o=S.own[i];if(o&&S.ps[o.o]){const d=(money(pNew*10)-money(pOld*10))*(o.m?.5:1);if(d)r.push(S.ps[o.o].name+' '+(d>0?'+':'')+fmt(d))}for(const q of S.ps){const n=q.sh&&q.sh[i];if(!n||q.out)continue;const d=money(n*pNew)-money(n*pOld);if(d)r.push(q.name+' (акции) '+(d>0?'+':'')+fmt(d))}return r.length?' → '+r.join(', '):' → никого не касается'}
export function newsAdd(){if(hooks.net.on&&!hooks.net.host)return;const last=S.lastNews||{},pool=OWN.filter(i=>i!==last.i),w=pool.map(i=>S.own[i]?NEWS_OWNED:1);
 let r=rand01()*w.reduce((a,b)=>a+b,0),k=0;while(k<pool.length-1&&(r-=w[k])>=0)k++;
 const i=pool[k],g=cells[i].g,full=S.price[i]>=S.ipo[i]*3.99,low=S.price[i]<=S.ipo[i]*.2501;
 const list=NEWS_T[g].map((t,j)=>[t,g+':'+j]).filter(([[lv],id])=>id!==last.t&&!(full&&lv>0)&&!(low&&lv<0));
 const[[lv,body],id]=list[Math.floor(rand01()*list.length)],[lo,hi]=NEWS_PCT[Math.abs(lv)],pc=Math.sign(lv)*(lo+Math.floor(rand01()*(hi-lo+1)));
 const name=cellInfo(i).n.replace(/­/g,'');
 const pOld=S.price[i];S.price[i]=Math.round(clampPrice(i,S.price[i]*(1+pc/100))*100)/100;const eff=newsEff(i,pOld);S.lastNews={i,t:id};S.feedN=(S.feedN||0)+1;
 S.feed=[{n:S.feedN,i,pc,text:name+': '+body,round:S.round},...(S.feed||[])].slice(0,NEWS_KEEP);
 log('Новости: '+name+' '+(pc>0?'+':'−')+Math.abs(pc)+'%: '+body+eff)}
export function applyNews(fx){for(const i of OWN){const c=cells[i];let pct=(fx.all||0)+(fx[c.g]||0)+(fx[i]||0);if(pct)S.price[i]=clampPrice(i,S.price[i]*(1+pct/100))}}
