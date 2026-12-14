/* Симулятор баланса: тысячи партий ботов на настоящих правилах (src/engine/headless.js).
   Запуск: node tools/sim.mjs [партий=2000] [игроков=4] [режим=bankrupt|12|18] [первое зерно=1] [csv-файл]
   Здесь все игроки боты. Место за столом = id игрока (0 ходит первым). */
import {runGame} from '../src/engine/headless.js';
import fs from 'node:fs';
const N=+process.argv[2]||2000, P=+process.argv[3]||4, MODE=process.argv[4]||'bankrupt', S0=+process.argv[5]||1, CSV=process.argv[6];
const mode=MODE==='bankrupt'?'bankrupt':+MODE;
const avg=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:0;
const pct=(a,q)=>{if(!a.length)return 0;const b=[...a].sort((x,y)=>x-y);return b[Math.min(b.length-1,Math.floor(q*b.length))]};
const win=Array(P).fill(0),rounds=[],firstOut=[],winCap=[],loseCap=[],winCo=[],winBr=[],seatCap=Array.from({length:P},()=>[]);
const lead20=[],lead40=[],leadHeld=[];let unfinished=0,rows=['seed,rounds,winner,winCap,winCompanies,winBranches,firstOutRound'];
const t0=Date.now();
for(let s=S0;s<S0+N;s++){
  const r=runGame({seed:s,players:P,mode,maxRounds:300,record:true});
  const R=r.result;if(!R.finished)unfinished++;
  rounds.push(R.rounds);
  const order=[...R.players].sort((a,b)=>a.place-b.place),w=order[0];
  win[w.id]++;winCap.push(w.worth);winCo.push(w.companies);winBr.push(w.branches);
  order.slice(1).forEach(p=>loseCap.push(p.worth));
  R.players.forEach(p=>seatCap[p.id].push(p.worth));
  const fo=R.players.map(p=>p.outRound).filter(x=>x>0);const f=fo.length?Math.min(...fo):0;if(f)firstOut.push(f);
  /* доля лидера по капитану на кругах 20 и 40: капитал = наличные + стоимость компаний, берём из снимков цен */
  for(const [rr,arr] of [[20,lead20],[40,lead40]]){const sn=r.rounds.find(x=>x.round>=rr);if(sn){const caps=sn.ps.filter(p=>!p.out).map(p=>p.cash+p.own.reduce((a,i)=>a+(sn.price[i]||0)*10,0));if(caps.length>1)arr.push(Math.max(...caps)/avg(caps))}}
  /* победитель на круге 20 уже лидер? */
  const sn20=r.rounds.find(x=>x.round>=20);if(sn20){const caps=sn20.ps.map(p=>p.out?-1:p.cash+p.own.reduce((a,i)=>a+(sn20.price[i]||0)*10,0));leadHeld.push(caps.indexOf(Math.max(...caps))===w.id?1:0)}
  rows.push([s,R.rounds,w.id,Math.round(w.worth),w.companies,w.branches,f].join(','));
}
const dt=(Date.now()-t0)/1000;
console.log(`режим ${MODE}, игроков ${P}, партий ${N}, зерна ${S0}..${S0+N-1}, ${dt.toFixed(1)} с, не закончились: ${unfinished}`);
console.log('длина партии, круги: средняя',avg(rounds).toFixed(1),'медиана',pct(rounds,.5),'p10',pct(rounds,.1),'p90',pct(rounds,.9));
console.log('первое банкротство, круг: среднее',avg(firstOut).toFixed(1),'медиана',pct(firstOut,.5),'(партий с банкротством',firstOut.length,')');
console.log('победы по месту за столом (0 ходит первым):',win.map((x,i)=>`#${i} ${(100*x/N).toFixed(1)}%`).join('  '),' ожидалось',(100/P).toFixed(1)+'% каждому');
console.log('капитал победителя, тыс.: средний',Math.round(avg(winCap)),'медиана',Math.round(pct(winCap,.5)),'| проигравших средний',Math.round(avg(loseCap)));
console.log('у победителя компаний',avg(winCo).toFixed(1),'филиалов',avg(winBr).toFixed(1));
console.log('лидер/средний капитал на круге 20:',avg(lead20).toFixed(2),'на круге 40:',avg(lead40).toFixed(2),'| лидер круга 20 побеждает в',(100*avg(leadHeld)).toFixed(0)+'% партий');
console.log('средний итоговый капитал по месту за столом, тыс.:',seatCap.map((a,i)=>`#${i} ${Math.round(avg(a))}`).join('  '));
if(CSV)fs.writeFileSync(CSV,rows.join('\n'));
