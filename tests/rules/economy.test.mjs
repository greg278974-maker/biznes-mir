// Экономика этапа 7а: потолок аренды, бросок на первый ход, доплата на Старте, новые числа. Запуск: node tests/rules/economy.test.mjs
import assert from 'node:assert/strict';
import {S,set} from '../../src/state/store.js';
import * as R from '../../src/rules/index.js';
import {installBots} from '../../src/bots/install.js';installBots();
import {cells,OWN} from '../../src/data/cells.js';
import {G} from '../../src/data/board.js';
import {RENT_CAP} from '../../src/data/events.js';
import {fmt} from '../../src/rules/math.js';
import {startGame} from '../../src/rules/start.js';
const noop=()=>{};
Object.assign(R.hooks,{render:noop,botNext:noop,over:noop,gameBoard:noop,fameTotal:()=>0,anArchive:noop,auNext:()=>{R.auNextStep()}});
const P=(id,o={})=>Object.assign({id,name:'И'+id,bot:true,cash:1000,pos:0,jail:0,jt:0,out:false,sh:{},cards:[],x2:false,shield:false,frozen:false},o);
const mk=(ps,o={})=>{const price={},ipo={},prev={};OWN.forEach(i=>{ipo[i]=price[i]=prev[i]=cells[i].cost/10});
  set(Object.assign({ps,turn:0,round:1,price,ipo,prev,own:{},log:[],msg:'',phase:'roll',again:false,dbl:0,dice:[2,3],blk:{},hot:{},surge:0},o))};
let n=0;const t=(name,f)=>{f();n++;console.log('ОК',name)};
const withRandom=(seq,f)=>{const old=Math.random;let k=0;Math.random=()=>k<seq.length?seq[k++]:0.3;try{f()}finally{Math.random=old}};
const dear=OWN.filter(i=>cells[i].t==='p').sort((a,b)=>cells[b].cost-cells[a].cost)[0];

t('новая аренда: Мудрец (цена 480) 36, 180, 432, 1008, 1296, 1584',()=>{const c=cells[dear];assert.equal(c.cost,480);assert.deepEqual(c.rent,[36,180,432,1008,1296,1584])});
t('филиалы вдвое дешевле: 25, 25, 50, 50, 75, 75, 100, 100, 125, 125',()=>{assert.deepEqual(['g1','g2','g3','g4','g5','g6','g7','g8','g9','g10'].map(g=>G[g].b),[25,25,50,50,75,75,100,100,125,125])});
t('потолок аренды: все множители вместе дают не больше RENT_CAP, в журнале строка',()=>{
  mk([P(0,{cash:10000,pos:dear-1}),P(1,{x2:true})],{surge:1,hot:{[dear]:1},own:{[dear]:{o:1,br:5,m:false}}});
  S.price[dear]=S.ipo[dear]*2.5;const before=S.ps[0].cash;R.land(Object.assign(S.ps[0],{pos:dear}));
  assert.equal(before-S.ps[0].cash,RENT_CAP);assert.equal(RENT_CAP,2000);assert.ok(S.log.includes('Аренда ограничена '+fmt(2000)));assert.equal(S.ps[1].cash,1000+RENT_CAP)});
t('потолок не трогает обычную аренду',()=>{mk([P(0,{cash:10000}),P(1)],{own:{[dear]:{o:1,br:2,m:false}}});const before=S.ps[0].cash;R.land(Object.assign(S.ps[0],{pos:dear}));
  assert.equal(before-S.ps[0].cash,432);assert.ok(!S.log.some(x=>x.includes('ограничена')))});
t('первый ход: воспроизводим при одинаковых случайных числах, в журнале одна строка',()=>{
  const run=()=>{let r;withRandom([0,0,0,0,.5,.5,.99,.99,.2,.2],()=>{startGame([P(0),P(1),P(2)],18,true)});return[S.first,S.turn,S.log.filter(x=>x.startsWith('Бросок на первый ход')).slice()]};
  const a=run(),b=run();assert.deepEqual(a,b);assert.equal(a[0],1);assert.equal(a[1],1);assert.equal(a[2].length,1);assert.equal(a[2][0],'Бросок на первый ход: И0 8, И1 12, И2 4. Первым ходит И1')});
t('первый ход: ничья, перебрасывают только равные',()=>{
  withRandom([0,0,0,0,.5,.5,.5,.5,0,0,0,0,.99,0],()=>{startGame([P(0),P(1),P(2)],18,true)});
  const l=S.log.find(x=>x.startsWith('Бросок на первый ход'));assert.equal(l,'Бросок на первый ход: И0 8, И1 8, И2 2 (переброс: И0 2, И1 7). Первым ходит И1');assert.equal(S.turn,1)});
t('первый ход: порядок по кругу от первого, круг растёт, когда ход возвращается к первому',()=>{
  mk([P(0),P(1),P(2)],{turn:1,first:1});R.nextTurn();assert.equal(S.turn,2);assert.equal(S.round,1);R.nextTurn();assert.equal(S.turn,0);assert.equal(S.round,1);R.nextTurn();assert.equal(S.turn,1);assert.equal(S.round,2)});
t('Старт: отстающий по капиталу получает 300 с пометкой, лидер 200',()=>{
  mk([P(0,{cash:500}),P(1,{cash:2000})]);R.passStart(S.ps[0]);assert.equal(S.ps[0].cash,800);assert.ok(S.log.some(x=>x==='И0 проходит Старт: +'+fmt(300)+' (доплата)'));
  R.passStart(S.ps[1]);assert.equal(S.ps[1].cash,2200);assert.ok(S.log.some(x=>x==='И1 проходит Старт: +'+fmt(200)))});
t('Старт: равный среднему капитал получает 200, выбывшие в среднее не входят',()=>{
  mk([P(0,{cash:1000}),P(1,{cash:1000}),P(2,{cash:0,out:true})]);R.passStart(S.ps[0]);assert.equal(S.ps[0].cash,1200);
  mk([P(0,{cash:900}),P(1,{cash:1100}),P(2,{cash:-5000,out:true})]);R.passStart(S.ps[0]);assert.equal(S.ps[0].cash,1200)});
t('закрытие филиала: возврат целый, округление вниз (25 -> 12, 75 -> 37, 125 -> 62)',()=>{
  for(const [g,b,back] of [['g1',25,12],['g5',75,37],['g9',125,62]]){const i=OWN.find(x=>cells[x].g===g);mk([P(0,{cash:100})],{own:{[i]:{o:0,br:3,m:false}}});R.sellBr(S.ps[0],i);assert.equal(G[g].b,b);assert.equal(S.ps[0].cash,100+back);assert.ok(Number.isInteger(S.ps[0].cash))}});
t('liquid считает возврат за филиалы так же, как они продаются (по штуке, вниз)',()=>{const i=OWN.find(x=>cells[x].g==='g5');mk([P(0,{cash:0})],{own:{[i]:{o:0,br:3,m:false}}});assert.equal(R.liquid(S.ps[0])-R.mgVal(i),3*37);const before=S.ps[0].cash;R.sellBr(S.ps[0],i);R.sellBr(S.ps[0],i);R.sellBr(S.ps[0],i);assert.equal(S.ps[0].cash-before,3*37)});
console.log('всего проверок',n);
