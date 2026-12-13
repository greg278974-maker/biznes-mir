// Аукцион в Node. Запуск: node tests/rules/auction.test.mjs
import assert from 'node:assert/strict';
import {S,set} from '../../src/state/store.js';
import * as R from '../../src/rules/index.js';
import {cells,OWN} from '../../src/data/cells.js';
const calls=[];Object.assign(R.hooks,{render:()=>{},botNext:ms=>calls.push('bot'+ms),over:()=>calls.push('over'),auNext:()=>{R.auNextStep()}});
const P=(id,o={})=>Object.assign({id,name:'И'+id,bot:false,cash:1000,out:false,sh:{},cards:[]},o);
const mk=(ps)=>{const price={},ipo={},prev={};OWN.forEach(i=>{ipo[i]=price[i]=prev[i]=cells[i].cost/10});
  set({ps,turn:0,round:1,price,ipo,prev,own:{},log:[],msg:'',phase:'auction',again:false,dbl:0,offer:1});calls.length=0};
let n=0;const t=(name,f)=>{f();n++;console.log('ОК',name)};
t('старт: 50% цены, округление до 10, ставка на шаг ниже старта',()=>{mk([P(0),P(1),P(2)]);assert.equal(R.startAuction(1),true);assert.equal(S.phase,'auction');assert.equal(S.au.bid,30-10);assert.equal(R.auStep(),10);assert.deepEqual(S.au.act,[1,2,0]);assert.equal(S.au.cur,1)});
t('в торги идут только те, у кого денег больше старта',()=>{mk([P(0),P(1,{cash:20}),P(2,{cash:31})]);R.startAuction(1);assert.deepEqual(S.au.act,[2,0])});
t('никто не может платить: аукцион не начинается',()=>{mk([P(0,{cash:10}),P(1,{cash:10})]);assert.equal(R.startAuction(1),false);assert.equal(S.au,undefined)});
t('ставки, пас и победитель платит и получает компанию',()=>{mk([P(0),P(1),P(2)]);R.startAuction(1);R.auRaise(1,30);assert.equal(S.au.lead,1);R.auRaise(2,40);R.auPass(0);R.auPass(1);
  assert.equal(S.au,null);assert.equal(S.own[1].o,2);assert.equal(S.ps[2].cash,960);assert.ok(S.log.some(x=>x.startsWith('Продано!')))});
t('никто не купил: компания остаётся банку, ход идёт дальше',()=>{mk([P(0),P(1)]);R.startAuction(1);R.auPass(1);R.auPass(0);assert.equal(S.au,null);assert.equal(S.own[1],undefined);assert.ok(S.log.some(x=>x.includes('никто не купил')));assert.equal(S.phase,'end')});
t('auMax бота не превышает наличные за вычетом запаса',()=>{mk([P(0,{bot:true,cash:300}),P(1)]);const v=R.auMax(S.ps[0],1);assert.ok(v<=300-120&&v>=0)});
console.log('всего проверок',n);
