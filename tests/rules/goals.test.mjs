// Тайные цели: выдача по seed, проверка, бонус в конце. node tests/rules/goals.test.mjs
import assert from 'node:assert/strict';
import {S,set} from '../../src/state/store.js';
import * as R from '../../src/rules/index.js';
import {installBots} from '../../src/bots/install.js';installBots();
import {cells,OWN} from '../../src/data/cells.js';
import {GOALS,GOAL_BONUS} from '../../src/data/goals.js';
Object.assign(R.hooks,{render:()=>{},botNext:()=>{},over:()=>{S.over=true},anArchive:()=>{}});
const P=(id,o={})=>Object.assign({id,name:'И'+id,bot:false,cash:1000,pos:0,jail:0,out:false,sh:{},cards:[],x2:false,shield:false,frozen:false},o);
const mk=(kinds,o={})=>{const price={},ipo={},prev={};OWN.forEach(i=>{ipo[i]=price[i]=prev[i]=cells[i].cost/10});
  set(Object.assign({ps:[P(0),P(1,{bot:true}),P(2)],turn:0,round:1,limit:0,price,ipo,prev,own:{},log:[],msg:'',phase:'end',again:false,dbl:0,blk:{},hot:{},surge:0,dice:[1,2],goals:kinds.map(k=>({k}))},o))};
const g=id=>S.goals[id];
let n=0;const t=(name,f)=>{f();n++;console.log('ОК',name)};

t('пять целей с названием и текстом, бонус небольшой',()=>{assert.deepEqual(GOALS.map(x=>x.k),['group','trades','nomort','rich20','houses']);for(const x of GOALS)assert.ok(x.text);assert.ok(GOAL_BONUS>0&&GOAL_BONUS<=200)});
t('выдача: по seed одинаковая, у каждого одна, без общего генератора',()=>{const was=Math.random;let calls=0;Math.random=()=>{calls++;return .5};let a,b,c;try{a=R.goalsAssign(5,6,0);b=R.goalsAssign(5,6,0);c=R.goalsAssign(6,6,0)}finally{Math.random=was}assert.equal(calls,0);assert.equal(a.length,6);assert.deepEqual(a,b);assert.notDeepEqual(a,c);assert.equal(new Set(a.slice(0,5).map(x=>x.k)).size,5)});
t('цель «20-й круг» выдаётся, только если до него можно дожить',()=>{for(let s=1;s<80;s++){assert.ok(!R.goalsAssign(s,6,18).some(x=>x.k==='rich20'));assert.ok(!R.goalsAssign(s,6,8).some(x=>x.k==='rich20'))}
  let seen=false;for(let s=1;s<30;s++)seen=seen||R.goalsAssign(s,6,0).some(x=>x.k==='rich20')&&R.goalsAssign(s,6,20).some(x=>x.k==='rich20');assert.ok(seen)});
t('startGame: цели только по опции, расклад повторяется по seed',()=>{const start=o=>{R.startGame([R.newPlayer(0,'А',false,'#000'),R.newPlayer(1,'Б',true,'#111')],12,true,o);return S.goals&&S.goals.map(x=>x.k).join()};
  Object.assign(R.hooks,{gameBoard:()=>{},fameTotal:()=>0});assert.equal(start(),undefined);const a=start({goals:true,seed:9});assert.equal(a,start({goals:true,seed:9}));assert.equal(S.seed,9)});

t('три бренда одной группы',()=>{mk(['group','group','group']);const list=cells.filter(c=>c.g==='g2').map(c=>c.i);assert.equal(list.length,3);list.slice(0,2).forEach(i=>S.own[i]={o:0,br:0});R.goalsCheck();assert.ok(!g(0).done);S.own[list[2]]={o:0,br:0};R.goalsCheck();assert.equal(g(0).done,true);assert.ok(!g(1).done);
  delete S.own[list[2]];R.goalsCheck();assert.equal(g(0).done,true,'выполнено однажды и запомнено')});
t('цель отмечается сама при покупке',()=>{mk(['group','group','group']);const list=cells.filter(c=>c.g==='g2').map(c=>c.i);list.slice(0,2).forEach(i=>S.own[i]={o:0,br:0});S.phase='buy';S.offer=list[2];R.buy(true);assert.equal(g(0).done,true)});
t('провести 3 обмена: считаются обоим участникам',()=>{mk(['trades','trades','group']);for(let k=0;k<3;k++){assert.ok(!g(0).done);R.doTrade(S.ps[0],S.ps[1],{a:[],b:[],ma:0,mb:10})}assert.equal(g(0).done,true);assert.equal(g(1).done,true);assert.ok(!g(2).done)});
t('ни разу не заложить: залог проваливает навсегда, считается в конце',()=>{mk(['nomort','nomort','nomort']);S.own[1]={o:0,br:0};R.mortgage(S.ps[0],1);R.unmortgage(S.ps[0],1);S.ps[2].out=true;R.goalsFinish();assert.ok(!g(0).done);assert.equal(g(1).done,true);assert.ok(!g(2).done,'банкроту не засчитывается')});
t('больше всех денег на 20-м круге',()=>{mk(['rich20','rich20','rich20'],{round:19,turn:2});S.ps[1].cash=1500;R.nextTurn();assert.equal(S.round,20);assert.equal(g(1).done,true);assert.ok(!g(0).done&&!g(2).done);
  mk(['rich20','rich20','rich20'],{round:19,turn:2});R.nextTurn();assert.ok(![0,1,2].some(i=>g(i).done),'при равенстве никому')});
t('построить 4 филиала',()=>{mk(['houses','houses','houses']);S.own[1]={o:0,br:2};S.own[3]={o:0,br:1};R.goalsCheck();assert.ok(!g(0).done);S.own[3].br=2;R.goalsCheck();assert.equal(g(0).done,true)});
t('конец партии: бонус выполнившим, один раз',()=>{mk(['houses','trades','houses']);S.own[1]={o:0,br:4};R.goalsCheck();assert.equal(S.ps[0].cash,1000,'до конца партии деньги не меняются: цель тайная');R.goalsFinish();R.goalsFinish();assert.equal(S.ps[0].cash,1000+GOAL_BONUS);assert.equal(S.ps[1].cash,1000)});
t('гость по сети сам ничего не начисляет',()=>{mk(['houses','houses','houses']);S.own[1]={o:0,br:4};R.goalsCheck();R.hooks.net={on:true,host:false,me:1};try{R.goalsFinish()}finally{R.hooks.net={on:false,host:false,me:null}}assert.equal(S.ps[0].cash,1000)});
t('без целей все вызовы молчат',()=>{mk([]);delete S.goals;R.goalsCheck();R.goalsFinish();assert.equal(S.goals,undefined)});
console.log('всего проверок',n);
