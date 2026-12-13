/* Простые изменения состояния: журнал, деньги, долг и банкротство, залог, филиалы, приёмы. Без DOM: звук и окна через hooks. */
import {S} from '../state/store.js';
import {hooks} from './hooks.js';
import {rand01} from './rng.js';
import {G} from '../data/board.js';
import {cells} from '../data/cells.js';
import {CARDS} from '../data/events.js';
import {money,fmt,value,liquid,mgVal,umVal,groupOwned,worth} from './math.js';
export function anLog(t){const a=hooks.an();if(!a)return;a.L.push(S.round+'|'+t);if(a.L.length>4000)a.L.splice(0,a.L.length-4000)}
export function log(t){anLog(t);S.log.unshift(t);S.log.length=Math.min(S.log.length,200);S.msg=t}
export function gain(p,a){p.cash+=a}
export function mvAdd(p,from,to,k){if(from===to)return;S.mvN=(S.mvN||0)+1;S.mv=[...(S.mv||[]),{n:S.mvN,id:p.id,from,to,k}].slice(-8)}
export function raise(p,amt){
 for(const i of Object.keys(p.sh)){if(p.cash>=amt)return;p.cash+=money(p.sh[i]*S.price[i]);log(p.name+' продаёт акции '+cells[i].n.replace('­','')+' для оплаты');delete p.sh[i]}
 const mine=()=>Object.entries(S.own).filter(([,o])=>o.o===p.id).map(([i,o])=>[+i,o]);
 const full=i=>{const c=cells[i];return c.t==='p'&&groupOwned(p,c.g)};
 for(const[i,o]of mine().filter(([i,o])=>!o.m&&!o.br&&!full(i)).sort((x,y)=>value(x[0])-value(y[0]))){if(p.cash>=amt)return;mortgage(p,i)}
 for(const[i,o]of mine().sort((x,y)=>y[1].br-x[1].br)){while(o.br>0&&p.cash<amt){o.br--;p.cash+=G[cells[i].g].b/2;log(p.name+' закрывает филиал '+cells[i].n.replace('­','')+' для оплаты')}}
 for(const[i,o]of mine().filter(([i,o])=>!o.m).sort((x,y)=>value(x[0])-value(y[0]))){if(p.cash>=amt)return;mortgage(p,i)}}
export function goBust(p,to,why){if(to)to.cash+=Math.max(0,p.cash);p.cash=0;p.out=true;{const a=hooks.an();if(a)a.st[p.id].outR=S.round}hooks.sfx('bust');p.sh={};for(const[i,o]of Object.entries(S.own))if(o.o===p.id)delete S.own[i];log(p.name+(why||' обанкротился и выбывает'))}
export function pay(p,amt,to,quiet){amt=Math.round(amt);if(amt<=0||p.out)return;if(!p.bot&&!quiet)hooks.sfx('pay');
 if(!p.bot&&p.cash<amt){if(p.cash+liquid(p)>=amt){p.cash-=amt;if(to)to.cash+=amt;S.debts=S.debts||[];if(!S.debts.includes(p.id))S.debts.push(p.id);log(p.name+': не хватает '+fmt(-p.cash)+', нужно продать или заложить имущество');setTimeout(()=>hooks.debtUI(),50);return}return goBust(p,to)}
 if(p.cash<amt)raise(p,amt);
 if(p.cash>=amt){p.cash-=amt;if(to)to.cash+=amt}else goBust(p,to)}
export function mortgage(p,i){const o=S.own[i];if(!o||o.o!==p.id||o.m||o.br)return;o.m=1;p.cash+=mgVal(i);log(p.name+' закладывает '+cells[i].n.replace('­','')+' в банк за '+fmt(mgVal(i)))}
export function unmortgage(p,i){const o=S.own[i];if(!o||o.o!==p.id||!o.m||p.cash<umVal(i))return;p.cash-=umVal(i);o.m=0;log(p.name+' выкупает '+cells[i].n.replace('­','')+' из залога за '+fmt(umVal(i)))}
export function passStart(p){p.cash+=200;log(p.name+' проходит Старт: +'+fmt(200));giveCard(p)}
export function toJail(p){mvAdd(p,p.pos,12,'fly');p.pos=12;p.jail=1;{const a=hooks.an();if(a)a.st[p.id].jail++}p.jt=0;S.again=false;log(p.name+' отправляется на налоговую проверку')}
export function giveCard(p){if(p.cards.length>=3)return;const k=Object.keys(CARDS)[Math.floor(rand01()*3)];p.cards.push(k);log(p.name+' получает приём «'+CARDS[k][0]+'»')}
export function cardCost(p){return Math.max(20,Math.round(p.cash*.1))}
export function useCard(p,k,target){const j=p.cards.indexOf(k);if(j<0)return;const cc=cardCost(p);if(p.cash<cc){log(p.name+': не хватает денег на приём');return}p.cash-=cc;{const a=hooks.an();if(a)a.st[p.id].cards++}hooks.sfx('card');log(p.name+' платит '+fmt(cc)+' за приём');p.cards.splice(j,1);if(k==='x2'){p.x2=true;log(p.name+' включает «Двойную аренду»')}if(k==='law'){p.shield=true;log(p.name+' нанимает юриста: следующая аренда бесплатно')}if(k==='frz'){const t=S.ps[target];t.frozen=true;log(p.name+' замораживает '+t.name+': тот пропустит ход')}hooks.clearPick()}
export function canBuild(p,i){const o=S.own[i],c=cells[i];return o&&o.o===p.id&&c.t==='p'&&o.br<5&&groupOwned(p,c.g)&&!cells.some(x=>x.g===c.g&&S.own[x.i]&&S.own[x.i].m)&&!(S.built&&S.built[i])&&p.cash>=G[c.g].b}
export function build(p,i){const c=cells[i];S.built=S.built||{};if(S.built[i])return;S.built[i]=1;p.cash-=G[c.g].b;S.own[i].br++;log(p.name+(S.own[i].br===5?' строит штаб-квартиру ':' открывает филиал ')+c.n.replace('­',''))}
export function sellBr(p,i){const c=cells[i];if(!S.own[i]||!S.own[i].br)return;S.own[i].br--;p.cash+=G[c.g].b/2;log(p.name+' закрывает филиал '+c.n.replace('­',''))}
export function sellCo(p,i){p.cash+=money(value(i)/2);delete S.own[i];log(p.name+' продаёт '+cells[i].n.replace('­','')+' банку')}
export function anSnap(){const a=hooks.an();if(!a)return;a.wr.push(S.ps.map(q=>q.out?0:worth(q)))}
export function trade(p,i,n){const pr=S.price[i];if(n>0){n=Math.min(n,Math.floor(money(p.cash)/pr));if(n<=0)return;p.cash-=money(n*pr);p.sh[i]=(p.sh[i]||0)+n}else{n=Math.min(-n,p.sh[i]||0);if(!n)return;p.cash+=money(n*pr);p.sh[i]-=n;if(!p.sh[i])delete p.sh[i]}}
