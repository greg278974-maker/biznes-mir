// Покупка, отказ, перекупка в Node. Запуск: node tests/rules/buy.test.mjs
import assert from 'node:assert/strict';
import {S,set} from '../../src/state/store.js';
import * as R from '../../src/rules/index.js';
import {cells,OWN} from '../../src/data/cells.js';
const calls=[];Object.assign(R.hooks,{render:()=>calls.push('render'),botNext:ms=>calls.push('bot'+ms),over:()=>calls.push('over'),auNext:()=>{R.auNextStep()},askOwner:()=>calls.push('ask'),closeModal:()=>calls.push('close')});
const P=(id,o={})=>Object.assign({id,name:'И'+id,bot:false,cash:1000,out:false,sh:{},cards:[]},o);
const mk=(ps,o={})=>{const price={},ipo={},prev={};OWN.forEach(i=>{ipo[i]=price[i]=prev[i]=cells[i].cost/10});
  set(Object.assign({ps,turn:0,round:1,price,ipo,prev,own:{},log:[],msg:'',phase:'buy',again:false,dbl:0,offer:1},o));calls.length=0};
let n=0;const t=(name,f)=>{f();n++;console.log('ОК',name)};
t('покупка: деньги списываются, компания записывается',()=>{mk([P(0),P(1)]);R.buy(true);assert.equal(S.ps[0].cash,940);assert.deepEqual(S.own[1],{o:0,br:0});assert.equal(S.phase,'end')});
t('покупка при нехватке денег ничего не делает',()=>{mk([P(0,{cash:10}),P(1)]);R.buy(true);assert.equal(S.own[1],undefined);assert.equal(S.phase,'buy')});
t('отказ: начинается аукцион',()=>{mk([P(0),P(1)]);R.buy(false);assert.equal(S.phase,'auction');assert.equal(S.au.i,1);assert.equal(S.own[1],undefined)});
t('отказ, когда торговаться некому: ход заканчивается',()=>{mk([P(0),P(1,{cash:5})].map(p=>(p.cash=Math.min(p.cash,5),p)));R.buy(false);assert.equal(S.phase,'end')});
t('перекупка: владелец-человек получает вопрос',()=>{mk([P(0),P(1)],{own:{1:{o:1,br:0}},phase:'take',tk:90});R.take(true);assert.equal(S.phase,'offer');assert.ok(calls.includes('ask'))});
t('перекупка: бот-владелец соглашается, деньги и компания переходят',()=>{mk([P(0),P(1,{bot:true,cash:100})],{own:{1:{o:1,br:0}},phase:'take',tk:90});R.take(true);assert.equal(S.own[1].o,0);assert.equal(S.ps[0].cash,910);assert.equal(S.ps[1].cash,190)});
t('перекупка: бот не отдаёт, если без неё не собрать отрасль',()=>{mk([P(0),P(1,{bot:true,cash:100})],{own:{1:{o:1,br:0},3:{o:1,br:0}},phase:'take',tk:90});R.take(true);assert.equal(S.own[1].o,1);assert.equal(S.ps[0].cash,1000)});
t('отказ от перекупки просто заканчивает ход',()=>{mk([P(0),P(1)],{own:{1:{o:1,br:0}},phase:'take',tk:90});R.take(false);assert.equal(S.phase,'end');assert.equal(S.own[1].o,1)});
console.log('всего проверок',n);
