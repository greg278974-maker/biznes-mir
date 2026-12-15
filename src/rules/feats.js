/* Подвиги партии (этап 9р). Только счётчики для наград: на ход игры и golden не влияют.
   featSample() дёшево отмечает в S.an (monos, b5, min), что случилось на столе; featsOf() превращает отметки и статистику партии в счётчики одного человека. */
import {S} from '../state/store.js';
import {cells} from '../data/cells.js';
export const FEAT_KEYS=['monopolies','build5','bargains','deals','grit','fast','clean'];
export const GRIT_CASH=100;      /* тысячи: победа при минимуме денег ниже 100K */
export const FAST_LIMIT=12;      /* быстрая партия: до 12 кругов включительно */
export const BARGAIN=0.6;        /* аукцион выигран дешевле 60% стоимости */
export const zeroFeats=()=>({monopolies:0,build5:0,bargains:0,deals:0,grit:0,fast:0,clean:0});
/* отметка состояния стола: вызывается в начале каждого хода и при итоге; идемпотентна */
export function featSample(){const a=S&&S.an;if(!a)return;const mono=a.mono||(a.mono={}),b5=a.b5||(a.b5={}),min=a.min||(a.min={}),grp={};
 for(const c of cells){const o=S.own[c.i];if(o&&c.t==='p'&&o.br===5&&!(c.i in b5))b5[c.i]=o.o;if(c.g===undefined)continue;const g=grp[c.g]||(grp[c.g]={o:o?o.o:-1,all:true});if(!o||o.o!==g.o)g.all=false}
 for(const k in grp)if(grp[k].all&&grp[k].o>=0)mono[grp[k].o+':'+k]=1;
 for(const q of S.ps)if(!q.bot&&!q.out&&!(q.id in min&&min[q.id]<=q.cash))min[q.id]=q.cash}
/* счётчики человека q за одну партию: k - место (0 - победитель), an - S.an, limit - число кругов (0 - до банкротства) */
export function featsOf(q,k,an,limit){const f=zeroFeats();if(!an)return f;const id=q.id,win=k===0&&!q.out,st=an.st&&an.st[id]||{};
 f.monopolies=Object.keys(an.mono||{}).filter(x=>x.split(':')[0]===String(id)).length;
 f.build5=Object.values(an.b5||{}).filter(o=>o===id).length;
 f.bargains=(an.au||[]).filter(x=>x[4]===id&&x[3]<BARGAIN*x[2]).length;
 f.deals=st.trades||0;
 f.grit=win&&an.min&&id in an.min&&an.min[id]<GRIT_CASH?1:0;
 f.fast=win&&limit>0&&limit<=FAST_LIMIT?1:0;
 f.clean=win&&!st.trades?1:0;
 return f}
