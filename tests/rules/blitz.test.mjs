// Режим «Блиц»: раздача по зерну, кризис, аукцион, срок хода, полные партии ботов. node tests/rules/blitz.test.mjs
import assert from 'node:assert/strict';
import {S} from '../../src/state/store.js';
import * as R from '../../src/rules/index.js';
import {installBots} from '../../src/bots/install.js';installBots();
import {blitzDeal,blitzSets} from '../../src/rules/blitz.js';
import {BLITZ,BLITZ_MODE,isBlitz} from '../../src/data/rules.js';
import {cells} from '../../src/data/cells.js';
import {goalText} from '../../src/data/goals.js';
import {turnLimit} from '../../src/net/watch.js';
import {runGame} from '../../src/engine/headless.js';
Object.assign(R.hooks,{render:()=>{},botNext:()=>{},over:()=>{S.over=true},anArchive:()=>{},gameBoard:()=>{},fameTotal:()=>0});
let n=0;const t=(name,f)=>{f();n++;console.log('ОК',name)};
const start=(seed,players=4,rounds=BLITZ_MODE,opts={seed,crisis:true,goals:true})=>R.startGame(Array.from({length:players},(_,k)=>R.newPlayer(k,'И'+k,true,'#000')),rounds,true,opts);
const hands=()=>S.ps.map(p=>Object.keys(S.own).filter(i=>S.own[i].o===p.id).map(Number).sort((a,b)=>a-b));

t('признак режима не зависит от длины',()=>{assert.ok(isBlitz(BLITZ_MODE)&&isBlitz(String(BLITZ_MODE)));for(const r of [6,8,12,18,0])assert.ok(!isBlitz(r))});
t('раздача: поровну по цене, разные отрасли, компании не повторяются, на 2-4 игроков',()=>{for(let players=2;players<=4;players++){assert.ok(blitzSets(players).length);for(let seed=1;seed<60;seed++){
  const h=blitzDeal(seed,players),all=h.flat();assert.equal(h.length,players);assert.equal(new Set(all).size,all.length);
  for(const x of h){assert.equal(x.length,BLITZ.companies);assert.equal(new Set(x.map(i=>cells[i].g)).size,x.length);assert.ok(x.every(i=>cells[i].cost<=BLITZ.companyMax))}
  assert.equal(new Set(h.map(x=>x.reduce((s,i)=>s+cells[i].cost,0))).size,1)}}});
t('раздача: один seed даёт одно и то же, разные seed различаются, общий генератор не тронут',()=>{const was=Math.random;let calls=0;Math.random=()=>{calls++;return .5};let a,b;try{a=blitzDeal(5,4);b=blitzDeal(5,4)}finally{Math.random=was}assert.equal(calls,0);assert.deepEqual(a,b);
  assert.ok(new Set(Array.from({length:30},(_,s)=>JSON.stringify(blitzDeal(s,4)))).size>5)});
t('startGame: в Блице компании выданы одинаково для одного seed; в других длинах ничего не выдаётся',()=>{start(9);assert.equal(S.blitz,true);const a=JSON.stringify(hands());assert.equal(hands().flat().length,8);start(9);assert.equal(JSON.stringify(hands()),a);
  start(9,4,8);assert.ok(!S.blitz);assert.equal(Object.keys(S.own).length,0);
  start(9,4,BLITZ_MODE,{seed:9});assert.equal(hands().flat().length,8);assert.ok(!S.crisisOn&&!S.goals,'без механик на столе раздача остаётся')});
t('кризис: ровно один за партию и целиком начинается внутри неё; выключатель работает',()=>{for(let seed=1;seed<200;seed++){start(seed);const starts=new Set();for(let r=1;r<=BLITZ.rounds;r++){const c=R.crisisAt(r);if(c)starts.add(c.start)}
  assert.equal(starts.size,1,'seed '+seed);const s=[...starts][0];assert.ok(s>=BLITZ.crisisFrom&&s<=BLITZ.crisisTo&&s+BLITZ.crisisLen-1<=BLITZ.rounds)}
  start(3,4,BLITZ_MODE,{seed:3,crisis:false,goals:true});for(let r=1;r<=6;r++)assert.equal(R.crisisAt(r),null)});
t('число кругов меняется в таблице без слияния с другими режимами',()=>{const was=BLITZ.rounds;BLITZ.rounds=12;try{start(5);assert.ok(S.blitz&&S.limit===12);start(5,4,12);assert.ok(!S.blitz)}finally{BLITZ.rounds=was}});
t('пороги целей в Блице ниже, в обычной партии прежние; тексты совпадают с порогами',()=>{
  const own=(list)=>list.forEach(i=>{S.own[i]={o:0,br:0}}),g2=cells.filter(c=>c.g==='g2').map(c=>c.i);
  for(const[mode,group,trades,houses]of[[BLITZ_MODE,2,1,2],[8,3,3,4]]){start(1,4,mode);const done=(k,set)=>{S.own={};S.goals[0]={k};set(S.goals[0]);R.goalsCheck();return!!S.goals[0].done};
    assert.ok(!done('group',()=>own(g2.slice(0,group-1))));assert.ok(done('group',()=>own(g2.slice(0,group))));
    assert.ok(!done('trades',q=>{q.trades=trades-1}));assert.ok(done('trades',q=>{q.trades=trades}));
    assert.ok(!done('houses',()=>{S.own[g2[0]]={o:0,br:houses-1}}));assert.ok(done('houses',()=>{S.own[g2[0]]={o:0,br:houses}}));
    assert.ok(goalText('group',!!S.blitz).includes(String(group)));assert.ok(goalText('trades',!!S.blitz).includes(String(trades)));assert.ok(goalText('houses',!!S.blitz).includes(String(houses)))}
  assert.equal(goalText('trades',true),'Проведите 1 обмен с соперниками');assert.equal(goalText('houses',true),'Постройте 2 филиала');assert.equal(goalText('nomort',true),goalText('nomort',false))});
t('цель есть у каждого',()=>{start(4);assert.equal(S.goals.length,4);assert.ok(S.goals.every(g=>g.k&&g.k!=='rich20'))});
t('аукцион: старт 70% цены, шаг Блица; в обычной партии прежний',()=>{start(2);assert.equal(R.auStep(),BLITZ.auctionStep);S.phase='roll';const i=39;R.startAuction(i);assert.equal(S.au.bid+R.auStep(),Math.max(10,Math.round(R.value(i)*.7/10)*10));start(2,4,8);assert.equal(R.auStep(),10)});
t('срок: ход без добавки, ставка короче',()=>{start(2);S.phase='roll';assert.equal(turnLimit(S),BLITZ.turnSec);S.phase='buy';assert.equal(turnLimit(S),BLITZ.turnSec);S.phase='auction';assert.equal(turnLimit(S),BLITZ.auctionSec);assert.ok(BLITZ.auctionSec<BLITZ.turnSec)});
t('партии ботов в Блице: кончаются после 6 кругов, повторяются по seed',()=>{for(let seed=1;seed<=30;seed++){const players=2+seed%3,run=()=>runGame({seed,players,mode:BLITZ_MODE,opts:{crisis:true,goals:true,seed},record:false});
  const a=run(),b=run();assert.equal(a.result.finished,true);assert.equal(a.result.rounds,BLITZ.rounds+1);assert.deepEqual(a.result,b.result)}
  assert.equal(runGame({seed:1,mode:BLITZ_MODE,record:false}).result.finished,true,'без опций')});
console.log('всего проверок',n);
