/* Экономика: N партий ботов, считает сделки, аукционы, филиалы, налоги, неравенство, банкротства. node tools/sim-econ.mjs [партий] [игроков] [режим bankrupt|12|18] [зерно] [места игрока-человека через запятую или none, по умолчанию 0] */
import {runGame} from '../src/engine/headless.js';
import {S as getS} from '../src/state/store.js';
import * as store from '../src/state/store.js';
const N=+process.argv[2]||1000,P=+process.argv[3]||4,MODE=process.argv[4]||'bankrupt',S0=+process.argv[5]||1;
const PX=process.argv[6]==='none'?[]:(process.argv[6]||'0').split(',').map(Number);
const mode=MODE==='bankrupt'?'bankrupt':+MODE;
const avg=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:0;
const pct=(a,q)=>{if(!a.length)return 0;const b=[...a].sort((x,y)=>x-y);return b[Math.min(b.length-1,Math.floor(q*b.length))]};
const gini=a=>{const b=[...a].sort((x,y)=>x-y),n=b.length,s=b.reduce((x,y)=>x+y,0);if(!s)return 0;let c=0;b.forEach((v,i)=>c+=(i+1)*v);return (2*c)/(n*s)-(n+1)/n};
const A={games:0,unfinished:0,rounds:[],trades:[],tradesAsk:[],tradesNo:[],px:{asked:0,accepted:0,declined:0},auc:[],aucSold:[],aucRatio:[],buys:[],takes:[],tax:[],rentPaid:[],branches:[],brTurn3:0,brTurnAll:0,out:[],gini:[],winShare:[],winCap:[],wins:Array(P).fill(0),firstOut:[],carry:[]};
const t0=Date.now();
for(let s=S0;s<S0+N;s++){
  const r=runGame({seed:s,players:P,mode,maxRounds:400,record:false,proxy:PX});
  const R=r.result;A.px.asked+=R.trades.asked;A.px.accepted+=R.trades.accepted;A.px.declined+=R.trades.declined;const an=store.S&&store.S.an;A.games++;if(!R.finished)A.unfinished++;A.rounds.push(R.rounds);
  const ord=[...R.players].sort((a,b)=>a.place-b.place);A.wins[ord[0].id]++;A.winCap.push(ord[0].worth);
  const tot=R.players.reduce((x,p)=>x+p.worth,0);A.winShare.push(tot?ord[0].worth/tot:0);A.gini.push(gini(R.players.map(p=>p.worth)));
  const f=R.players.map(p=>p.outRound).filter(x=>x>0);if(f.length)A.firstOut.push(Math.min(...f));A.out.push(f.length);
  if(!an)continue;
  const L=an.L;let ask=0,done=0,no=0;
  const perTurn={};
  for(const l of L){const t=l.split('|')[1]||'';
    if(/предлагает/.test(t))ask++;if(/^Сделка:/.test(t))done++;if(/отказывается|отклоня/.test(t))no++;
    const m=t.match(/^(.+?) открывает филиал/);if(m){const k=l.split('|')[0]+'|'+m[1];perTurn[k]=(perTurn[k]||0)+1}}
  A.tradesAsk.push(ask);A.trades.push(done);A.tradesNo.push(no);
  const byTurn={};for(const k of Object.keys(perTurn)){const g=k;byTurn[g]=perTurn[k]}
  A.branches.push(R.players.reduce((x,p)=>x+p.branches,0));
  A.auc.push(an.au.length);A.aucSold.push(an.au.filter(x=>x[4]>=0).length);
  for(const x of an.au)if(x[4]>=0&&x[2])A.aucRatio.push(x[3]/x[2]);
  A.buys.push(an.buys.filter(b=>b[4]==='b'||b[4]===undefined).length);A.takes.push(an.buys.filter(b=>b[4]==='t').length);
  A.tax.push(an.st.reduce((x,p)=>x+p.tax,0));A.rentPaid.push(an.st.reduce((x,p)=>x+p.rentPaid,0));
}
const dt=(Date.now()-t0)/1000;
console.log(`режим ${MODE}, игроков ${P}, партий ${N}, ${dt.toFixed(1)} с, не закончились: ${A.unfinished}`);
console.log('круги: ср',avg(A.rounds).toFixed(1),'мед',pct(A.rounds,.5),'p10',pct(A.rounds,.1),'p90',pct(A.rounds,.9),'макс',Math.max(...A.rounds));
console.log('первое банкротство, круг: ср',avg(A.firstOut).toFixed(1),'мед',pct(A.firstOut,.5),'| банкротств на партию',avg(A.out).toFixed(2));
console.log('победы по местам:',A.wins.map((x,i)=>`#${i} ${(100*x/N).toFixed(1)}%`).join(' '));
console.log('капитал победителя, тыс.: ср',Math.round(avg(A.winCap)),'мед',Math.round(pct(A.winCap,.5)),'| доля победителя в общем капитале',(100*avg(A.winShare)).toFixed(0)+'%','| Джини',avg(A.gini).toFixed(2));
console.log('сделок предложено на партию',avg(A.tradesAsk).toFixed(1),'заключено',avg(A.trades).toFixed(1),'отказов',avg(A.tradesNo).toFixed(1),'| аукционов',avg(A.auc).toFixed(1),'продано на аукционе',avg(A.aucSold).toFixed(1),'цена/стоимость',avg(A.aucRatio).toFixed(2),'(p10',pct(A.aucRatio,.1).toFixed(2)+', p90',pct(A.aucRatio,.9).toFixed(2)+')');
console.log('филиалов у всех в конце',avg(A.branches).toFixed(1),'| налогов/штрафов на партию, тыс.',Math.round(avg(A.tax)),'| выплачено аренды на партию, тыс.',Math.round(avg(A.rentPaid)));
console.log('игрок-человек (прокси) на местах',PX.join(',')||'нет','| сделки бот->игрок: предложено',(A.px.asked/N).toFixed(2),'на партию, принято',(A.px.asked?100*A.px.accepted/A.px.asked:0).toFixed(0)+'%','отклонено',(A.px.asked?100*A.px.declined/A.px.asked:0).toFixed(0)+'%');
