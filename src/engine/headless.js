/* Безголовый движок: партия ботов без браузера и без DOM. Те же правила (rules/) и решения ботов (bots/), что в игре.
   Вместо setTimeout здесь виртуальные часы: те же задержки (ход бота 750 мс, бросок 60 мс, конец хода 650 мс, торги 120/350 мс),
   выполняются по очереди в порядке времени, без реального ожидания. Так порядок событий и моменты снимков (раз в 500 мс) совпадают с браузером.
   Случайность: Math.random подменяется генератором mulberry32 с зерном seed (тем же, что в golden), поэтому партия
   с зерном N совпадает с партией, записанной в браузере. */
import {S,set} from '../state/store.js';
import {hooks} from '../rules/hooks.js';
import {rnd} from '../rules/rng.js';
import {cells,OWN} from '../data/cells.js';
import {PC,BOT_NAMES} from '../data/game.js';
import {worth,cur} from '../rules/math.js';
import {anSnap} from '../rules/actions.js';
import {startGame,newPlayer} from '../rules/start.js';
import {nextTurn} from '../rules/turn.js';
import {goalsFinish} from '../rules/goals.js';
import {tradeAnswer} from '../rules/trade.js';
import {auNextStep,auRaise,auPass} from '../rules/auction.js';
import {installBots} from '../bots/install.js';
import {isBlitz} from '../data/rules.js';
import {botStep,botRoll,botJudge} from '../bots/bot.js';

/* генератор случайности: тот же mulberry32, что в tests/golden/run.js */
function mulberry32(seed){let a=seed;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

/* имена как в окне старта у партии из ботов: первый слот «Игрок», затем боты */
const SLOT_NAMES=['Игрок','Бот Алия','Бот Арман',''];
function botNames(n){const typed=SLOT_NAMES.slice(0,n);const out=[];for(let k=0;k<n;k++){let nm=typed[k];if(!nm){nm=BOT_NAMES.find(x=>!typed.includes(x));typed[k]=nm}out.push(nm)}return out}

/* снимок круга в формате golden (tests/golden/expected-*.json) */
function snap(){return{round:S.round,over:!!S.over,
  ps:S.ps.map(p=>({id:p.id,name:p.name,cash:p.cash,pos:p.pos,out:!!p.out,own:Object.keys(S.own).filter(i=>S.own[i].o===p.id).map(Number).sort((a,b)=>a-b)})),
  price:{...S.price},branches:Object.keys(S.own).map(Number).sort((a,b)=>a-b).map(i=>[i,S.own[i].br||0,!!S.own[i].m]),
  feed:(S.feed||[]).map(e=>({n:e.n,i:e.i,pc:e.pc,text:e.text,round:e.round}))}}

function standings(){const r=[...S.ps].sort((a,b)=>(a.out-b.out)||worth(b)-worth(a));return r}

export function runGame({seed=1,players=4,mode='bankrupt',maxRounds=300,hooks:extra={},record=true,maxEvents=5e6,pollMs=500,proxy=[],opts}={}){
  /* proxy: номера мест «игрока-человека». Он играет как бот, но боты предлагают ему сделки (botOffer), а отвечает он тем же botJudge через хук tradeAsk, как ответил бы человек. */
  const trades={asked:0,accepted:0,declined:0};
  const saved={},savedRandom=Math.random;
  /* то, чего в браузере касается интерфейс: звук кубиков и «сделки» берут числа из общего генератора, поэтому берём столько же */
  const draw=n=>{for(let k=0;k<n;k++)Math.random()};
  /* виртуальные часы: очередь событий по времени, при равном времени по порядку постановки (как у setTimeout) */
  const Q=[];let now=0,seq=0,rolling=false,endPending=false;
  const sched=(ms,fn)=>{Q.push({t:now+ms,s:seq++,fn})};
  const runTo=T=>{for(;;){let bi=-1;for(let i=0;i<Q.length;i++){const e=Q[i];if(e.t<=T&&(bi<0||e.t<Q[bi].t||(e.t===Q[bi].t&&e.s<Q[bi].s)))bi=i}
    if(bi<0)break;const e=Q.splice(bi,1)[0];now=e.t;if(++events>maxEvents)throw new Error('headless: партия не заканчивается');e.fn()}now=T};
  let events=0;
  /* ход бота: то же, что botAct в main.js, без ожидания анимаций */
  const botTick=()=>{if(!S||S.over||S.phase==='offer'||S.phase==='auction'||(S.debts&&S.debts.length))return;const p=cur();if(!p||!p.bot||rolling)return;
    if(endPending)return;
    const r=botStep(p);
    if(r==='again')return sched(750,botTick);
    if(r==='spin'){rolling=true;draw(9);const a=rnd(6),b=rnd(6);
      sched(60,()=>{rolling=false;if(S&&!S.over){if(botRoll(a,b))sched(750,botTick)}});return}
    if(r==='end'){endPending=true;sched(650,()=>{endPending=false;if(S)nextTurn()})}};
  /* торги: то же, что auNext в main.js (участник думает 120 мс, без денег пасует через 350 мс) */
  const auNext=()=>{const w=auNextStep();if(!w)return;const{A,id,q,nb}=w;
    if(q.cash<nb){const A0=A;return sched(350,()=>{if(S&&S.au===A0&&A0.cur===id)auPass(id)})}
    if(q.bot){const fast=!S.ps.some(x=>!x.bot&&!x.out);if(!fast)throw new Error('headless: в партии только боты');sched(120,()=>{if(!S||S.au!==A)return;(nb<=A.max[id])?auRaise(id,nb):auPass(id)})}
    else throw new Error('headless: в партии только боты')};
  const mine={tradeAsk(p,q,T){if(!q.proxy)return;const j=botJudge(q,p,T);trades.asked++;if(j.ok)trades.accepted++;else trades.declined++;tradeAnswer(j.ok)},sfx(name){if(name==='dice')draw(9);else if(name==='deal')draw(5)},sfxLater(name){if(name==='deal')draw(5)},
    over(){S.over=true;goalsFinish();anSnap()},auNext,botNext(ms){sched(ms,botTick)}};
  for(const k of Object.keys({...mine,...extra}))saved[k]=hooks[k];
  Object.assign(hooks,mine,extra);
  Math.random=mulberry32(seed);
  try{
    installBots();
    const names=botNames(players);
    const ps=names.map((n,k)=>newPlayer(k,n,true,PC[k]));
    proxy.forEach(k=>{ps[k].proxy=true});
    startGame(ps,mode==='bankrupt'?0:mode,true,opts||(isBlitz(mode)?{seed}:undefined));
    const rounds=[];let last=-1,seen=0;
    /* снимок раз в pollMs, как опрос в браузере; запись, когда круг сменился или партия кончилась */
    for(;;){runTo(now+pollMs);
      if(record&&(S.round!==last||S.over)){last=S.round;const j=snap();
        const fresh=j.feed.filter(e=>e.n>seen);seen=Math.max(seen,...j.feed.map(e=>e.n),0);
        rounds.push({round:j.round,over:j.over,ps:j.ps,price:j.price,branches:j.branches,feedNew:fresh.reverse()})}
      if(S.over||S.round>maxRounds)break}
    const order=standings();
    const result={finished:!!S.over,rounds:S.round,first:S.first,winner:S.over?order[0].id:null,leader:order[0].id,virtualMs:now,trades,
      players:S.ps.map(p=>({id:p.id,name:p.name,out:!!p.out,outRound:S.an&&S.an.st[p.id].outR||0,cash:p.cash,worth:p.out?0:worth(p),
        companies:Object.values(S.own).filter(o=>o.o===p.id).length,branches:Object.values(S.own).filter(o=>o.o===p.id).reduce((s,o)=>s+o.br,0),place:order.indexOf(p)+1}))};
    return{rounds,result}
  }finally{Math.random=savedRandom;for(const k of Object.keys(saved))hooks[k]=saved[k]}
}
