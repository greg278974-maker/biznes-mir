// Этап 17: чистая часть таймера хода и замены ушедшего (src/net/watch.js), имена ботов. Запуск: node tests/rules/watch.test.mjs
import assert from 'node:assert/strict';
const W=await import('../../src/net/watch.js');const {BOT_NAMES}=await import('../../src/data/game.js');const T=await import('../../src/net/timing.js');
let n=0;const t=(name,f)=>{f();n++;console.log('ОК',name)};
const ps=[{id:0,bot:false,out:false},{id:1,bot:false,out:false},{id:2,bot:true,out:false},{id:3,bot:true,out:false}];
const S=o=>Object.assign({ps:JSON.parse(JSON.stringify(ps)),turn:0,phase:'roll',round:1,own:{},gid:0},o);
t('время хода: 40 секунд, плюс 15 при решении (аукцион, обмен, покупка, долг)',()=>{
 assert.equal(T.netTurnSec(),40);assert.equal(T.netTurnExtra(),15);assert.equal(W.turnLimit(S()),40);
 for(const p of['auction','offer','take','buy'])assert.equal(W.turnLimit(S({phase:p})),55,p);
 assert.equal(W.turnLimit(S({debts:[1]})),55);assert.equal(W.turnLimit(S({phase:'end'})),40);assert.equal(T.MISS_MAX,2)});
t('кого ждём: ход человека, аукцион, обмен, решение владельца, долг; бот и конец партии дают -1',()=>{
 assert.equal(W.actorOf(S()),0);assert.equal(W.actorOf(S({turn:2})),-1);assert.equal(W.actorOf(S({over:true})),-1);
 assert.equal(W.actorOf(S({phase:'auction',au:{cur:1}})),1);assert.equal(W.actorOf(S({phase:'auction',au:{cur:3}})),-1);
 assert.equal(W.actorOf(S({phase:'offer',trq:{to:1}})),1);assert.equal(W.actorOf(S({phase:'offer',offer:9,own:{9:{o:1}}})),1);
 assert.equal(W.actorOf(S({debts:[1],turn:0})),1);const x=S();x.ps[0].out=true;assert.equal(W.actorOf(x),-1)});
t('безопасное действие по фазам',()=>{
 const a=(o,pid=0)=>W.safeAction(S(o),pid);
 assert.deepEqual(a({phase:'roll'}),{t:'roll'});assert.deepEqual(a({phase:'buy'}),{t:'skip'});assert.deepEqual(a({phase:'take'}),{t:'notake'});
 assert.deepEqual(a({phase:'tele'}),{t:'stay'});assert.deepEqual(a({phase:'end'}),{t:'end'});assert.deepEqual(a({phase:'auction',au:{cur:1}}),{t:'pass'});
 assert.deepEqual(a({phase:'offer',trq:{to:1}}),{t:'tradeAns',ok:false});assert.deepEqual(a({phase:'offer',offer:3}),{t:'offer',ok:false});
 assert.deepEqual(a({phase:'audit'}),{t:'audit',id:1});assert.equal(a({debts:[0]}),null)});
t('признак решения меняется при ответе игрока и не меняется сам по себе',()=>{
 const k=W.decisionKey(S());assert.equal(k,W.decisionKey(S()));assert.notEqual(k,W.decisionKey(S({phase:'buy'})));assert.notEqual(k,W.decisionKey(S({spin:{n:3}})));
 assert.notEqual(W.decisionKey(S({phase:'auction',au:{bid:50,cur:1}})),W.decisionKey(S({phase:'auction',au:{bid:60,cur:2}})))});
t('имена ботов: по одному на героя, без повторов, без слова «Бот», выбор без повторов и без имён людей',()=>{
 assert.equal(BOT_NAMES.length,9);assert.equal(new Set(BOT_NAMES.map(x=>x.toLowerCase())).size,BOT_NAMES.length);assert.ok(BOT_NAMES.every(x=>/^[А-ЯЁA-Z][а-яёa-z]+$/.test(x)));
 let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 for(let i=0;i<50;i++){const got=W.pickBotNames(3,['Рейнард','эдгар'],BOT_NAMES,rnd);assert.equal(got.length,3);assert.equal(new Set(got).size,3);assert.ok(!got.includes('Рейнард')&&!got.includes('Эдгар'))}
 assert.equal(W.pickBotNames(3,[],['Вера'],Math.random).length,3)});
console.log('всего проверок',n);
