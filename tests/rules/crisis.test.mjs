// Кризисы рынка: расписание по seed и эффекты. node tests/rules/crisis.test.mjs
import assert from 'node:assert/strict';
import {S,set} from '../../src/state/store.js';
import * as R from '../../src/rules/index.js';
import {installBots} from '../../src/bots/install.js';installBots();
import {buyChoice,botManage} from '../../src/bots/bot.js';
import {cells,OWN} from '../../src/data/cells.js';
import {CRISES} from '../../src/data/crisis.js';
import {runGame} from '../../src/engine/headless.js';
Object.assign(R.hooks,{render:()=>{},botNext:()=>{},over:()=>{S.over=true},anArchive:()=>{}});
const P=(id,o={})=>Object.assign({id,name:'И'+id,bot:false,cash:1000,pos:0,jail:0,out:false,sh:{},cards:[],x2:false,shield:false,frozen:false},o);
const mk=(o={})=>{const price={},ipo={},prev={};OWN.forEach(i=>{ipo[i]=price[i]=prev[i]=cells[i].cost/10});
  set(Object.assign({ps:[P(0),P(1,{bot:true}),P(2)],turn:0,round:1,limit:0,price,ipo,prev,own:{},log:[],msg:'',phase:'end',again:false,dbl:0,blk:{},hot:{},surge:0,dice:[1,2],seed:7,crisisOn:true},o))};
/* первый круг, на котором при этом seed идёт нужный кризис */
const find=kind=>{for(let seed=1;seed<500;seed++){const e=R.crisisPlan(seed,1)[0];if(e.k===kind)return{seed,round:e.start,g:e.g}}throw new Error('нет '+kind)};
const on=(kind,o={})=>{const f=find(kind);mk(Object.assign({seed:f.seed,round:f.round},o));return f};
let n=0;const t=(name,f)=>{f();n++;console.log('ОК',name)};

t('пять событий, у каждого название и текст эффекта',()=>{assert.deepEqual(CRISES.map(c=>c.k),['currency','boom','sanctions','tax','meme']);for(const c of CRISES)assert.ok(c.name&&c.text)});
t('расписание: одинаково для одного seed, разное для разных',()=>{assert.deepEqual(R.crisisPlan(123,10),R.crisisPlan(123,10));assert.notDeepEqual(R.crisisPlan(123,10),R.crisisPlan(124,10))});
t('расписание: промежуток 8-10 кругов, длится 3, выпадают все пять',()=>{const seen=new Set();for(let s=1;s<60;s++){let prev=0;for(const e of R.crisisPlan(s,6)){assert.ok(e.start-prev>=8&&e.start-prev<=10,e.start-prev);prev=e.start;seen.add(e.k);assert.ok(/^g([1-9]|10)$/.test(e.g))}}assert.equal(seen.size,5)});
t('расписание не берёт числа из общего генератора',()=>{const was=Math.random;let calls=0;Math.random=()=>{calls++;return .5};try{R.crisisPlan(5,5);mk();R.crisisAt(20)}finally{Math.random=was}assert.equal(calls,0)});
t('crisisAt: ровно три круга, потом тишина',()=>{const e=R.crisisPlan(7,1)[0];mk();assert.equal(R.crisisAt(e.start-1),null);for(let k=0;k<3;k++){const c=R.crisisAt(e.start+k);assert.equal(c.k,e.k);assert.equal(c.left,3-k)}assert.equal(R.crisisAt(e.start+3),null)});
t('выключатель: без crisisOn кризисов нет',()=>{const e=R.crisisPlan(7,1)[0];mk({crisisOn:false,round:e.start});assert.equal(R.crisisAt(S.round),null)});

t('валютный кризис: аренда x1.5',()=>{const i=OWN.find(i=>cells[i].t==='p');mk({seed:find('currency').seed});S.own[i]={o:1,br:0};const base=R.rentOf(i,7);S.round=find('currency').round;assert.equal(R.rentOf(i,7),Math.round(base*1.5))});
t('санкции: только выбранная группа без аренды',()=>{const f=on('sanctions'),a=cells.find(c=>c.g===f.g).i,b=cells.find(c=>c.t==='p'&&c.g!==f.g).i;S.own[a]={o:1,br:0};S.own[b]={o:1,br:0};assert.equal(R.rentOf(a,7),0);assert.ok(R.rentOf(b,7)>0);
  S.ps[0].pos=a;R.land(S.ps[0]);assert.equal(S.ps[0].cash,1000);assert.ok(S.log.some(x=>x.includes('санкции')),S.log.join(';'))});
t('бум стартапов: покупка из банка на 20% дешевле',()=>{on('boom');const i=1;assert.equal(R.buyCost(i),Math.round(R.value(i)*.8));S.phase='buy';S.offer=i;const was=S.ps[0].cash,c=R.buyCost(i);R.buy(true);assert.equal(S.ps[0].cash,was-c);assert.equal(S.own[i].o,0);
  mk({crisisOn:false});assert.equal(R.buyCost(i),R.value(i))});
t('бум стартапов: денег ровно на скидочную цену хватает (бот и человек)',()=>{on('boom');const i=1;S.turn=1;S.ps[1].cash=R.buyCost(i);S.ps[1].pos=i;R.land(S.ps[1]);assert.equal(S.phase,'buy')});
t('налоговая проверка: 5% денег один раз, в начале события',()=>{const f=find('tax');mk({seed:f.seed,round:f.round-1,turn:2});S.ps[2].cash=400;R.nextTurn();assert.equal(S.round,f.round);assert.deepEqual(S.ps.map(p=>p.cash),[950,950,380]);assert.ok(S.log.some(x=>x.includes('Налоговая проверка')));
  S.turn=2;R.nextTurn();assert.deepEqual(S.ps.map(p=>p.cash),[950,950,380])});
t('мемный дефолт: за Старт на $50 000 меньше',()=>{on('meme');S.ps[0].cash=1000;R.passStart(S.ps[0]);const got=S.ps[0].cash-1000;mk({crisisOn:false});R.passStart(S.ps[0]);assert.equal(S.ps[0].cash-1000-got,50)});
t('конец события пишется в журнал',()=>{const f=find('meme');mk({seed:f.seed,round:f.round+2,turn:2});R.nextTurn();assert.ok(S.log.some(x=>/закончил/.test(x)),S.log.join(';'))});

t('бот: в бум покупает то, на что без скидки не решился бы',()=>{const i=1;mk({crisisOn:false,turn:1,offer:i});S.ps[1].cash=R.value(i)+140;assert.equal(buyChoice(S.ps[1]),false);on('boom',{turn:1,offer:i});S.ps[1].cash=R.value(i)+140;assert.equal(buyChoice(S.ps[1]),true)});
t('бот: при валютном кризисе держит больше денег',()=>{const i=1;mk({crisisOn:false,turn:1,offer:i});S.ps[1].cash=R.value(i)+170;assert.equal(buyChoice(S.ps[1]),true);on('currency',{turn:1,offer:i});S.ps[1].cash=R.value(i)+170;assert.equal(buyChoice(S.ps[1]),false)});
t('бот: не строит в группе под санкциями',()=>{const f=on('sanctions',{turn:1});cells.filter(c=>c.g===f.g).forEach(c=>S.own[c.i]={o:1,br:0});S.ps[1].cash=2000;botManage(S.ps[1]);assert.equal(R.brCount(S.ps[1]),0)});

t('партии ботов с кризисами: доигрываются и повторяются по seed',()=>{for(let seed=1;seed<=25;seed++){const run=()=>runGame({seed,players:4,mode:40,opts:{crisis:true,goals:true,seed},record:false});const a=run(),b=run();assert.equal(a.result.finished,true);assert.deepEqual(a.result,b.result)}});
console.log('всего проверок',n);
