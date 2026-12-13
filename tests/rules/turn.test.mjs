// Ход игры в Node. Запуск: node tests/rules/turn.test.mjs
import assert from 'node:assert/strict';
import {S,set} from '../../src/state/store.js';
import * as R from '../../src/rules/index.js';
import {cells,OWN} from '../../src/data/cells.js';
const calls=[];Object.assign(R.hooks,{render:()=>calls.push('render'),botNext:ms=>calls.push('bot'+ms),over:()=>{S.over=true;calls.push('over')},anArchive:f=>calls.push('arch')});
const P=(id,o={})=>Object.assign({id,name:'И'+id,bot:false,cash:1000,out:false,sh:{},cards:[],x2:false,frozen:false},o);
const mk=(o={})=>{const price={},ipo={},prev={};OWN.forEach(i=>{ipo[i]=price[i]=prev[i]=cells[i].cost/10});
  set(Object.assign({ps:[P(0),P(1,{bot:true}),P(2)],turn:0,round:1,limit:0,price,ipo,prev,own:{},log:[],msg:'',phase:'end',again:false,dbl:0},o));calls.length=0};
let n=0;const t=(name,f)=>{f();n++;console.log('ОК',name)};
t('nextTurn: следующий игрок, круг не растёт',()=>{mk();R.nextTurn();assert.equal(S.turn,1);assert.equal(S.round,1);assert.equal(S.phase,'roll');assert.ok(calls.includes('bot750'))});
t('nextTurn: после последнего игрока круг растёт',()=>{mk({turn:2});R.nextTurn();assert.equal(S.turn,0);assert.equal(S.round,2)});
t('nextTurn: пропуск выбывшего и замороженного',()=>{mk({turn:0});S.ps[1].out=true;S.ps[2].frozen=true;R.nextTurn();assert.equal(S.turn,0);assert.equal(S.ps[2].frozen,false);assert.ok(S.log.some(x=>x.includes('заморожен')))});
t('nextTurn: конец по лимиту кругов',()=>{mk({turn:2,limit:1});R.nextTurn();assert.ok(calls.includes('over'));assert.equal(S.over,true)});
t('nextTurn: остался один игрок = конец',()=>{mk({turn:0});S.ps[1].out=true;S.ps[2].out=true;R.nextTurn();assert.ok(calls.includes('over'))});
t('смена состава каждые 6 кругов',()=>{mk({turn:2,round:6});R.nextTurn();assert.equal(S.round,7);assert.ok(S.rot&&Object.keys(S.rot).length===1)});
t('startTurn: сброс x2, построек и сделок',()=>{mk();S.ps[0].x2=true;S.built={1:1};S.trades=2;R.startTurn();assert.equal(S.ps[0].x2,false);assert.deepEqual(S.built,{});assert.equal(S.trades,0);assert.equal(S.msg,'Ходит И0')});
t('afterLand: дубль даёт ещё бросок, иначе конец хода',()=>{mk({again:true,offer:5});R.afterLand();assert.equal(S.phase,'roll');assert.equal(S.offer,null);assert.ok(S.msg.includes('Дубль'));mk({again:false});R.afterLand();assert.equal(S.phase,'end')});
console.log('всего проверок',n);
