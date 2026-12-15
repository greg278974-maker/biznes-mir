// Игрок-человек (прокси) в headless и цена выкупа от бота. Запуск: node tests/rules/proxy.test.mjs
import assert from 'node:assert/strict';
import {runGame} from '../../src/engine/headless.js';
import {S,set} from '../../src/state/store.js';
import {cells,OWN} from '../../src/data/cells.js';
import {coVal} from '../../src/rules/math.js';
import {installBots} from '../../src/bots/install.js';
import {botJudge} from '../../src/bots/bot.js';
installBots();
let n=0;const t=(name,f)=>{f();n++;console.log('ОК',name)};
const J=r=>JSON.stringify(r);
t('прокси: одно зерно и те же места дают тот же итог и те же счётчики сделок',()=>{
  const a=runGame({seed:5,players:4,mode:18,record:false,proxy:[0]}).result,b=runGame({seed:5,players:4,mode:18,record:false,proxy:[0]}).result;
  assert.equal(J(a),J(b));assert.equal(a.trades.asked,a.trades.accepted+a.trades.declined)});
t('без прокси боты людям сделок не предлагают',()=>{
  let asked=0;for(let s=1;s<=12;s++)asked+=runGame({seed:s,players:4,mode:18,record:false}).result.trades.asked;assert.equal(asked,0)});
t('с прокси предложения бывают, часть принимается, часть отклоняется (30 партий)',()=>{
  let q=0,ok=0;for(let s=1;s<=30;s++){const r=runGame({seed:s,players:4,mode:'bankrupt',maxRounds:400,record:false,proxy:[0]}).result.trades;q+=r.asked;ok+=r.accepted}
  assert.ok(q>20,'предложений мало: '+q);const share=ok/q;assert.ok(share>.25&&share<.6,'доля принятия '+share.toFixed(2))});
/* порог botJudge для проксита-владельца: чужая последняя компания отрасли у покупателя, платят price */
const mk=(grp)=>{const ids=cells.filter(x=>x.g===grp).map(x=>x.i),miss=ids[0],price={},ipo={},prev={};OWN.forEach(i=>{ipo[i]=price[i]=prev[i]=cells[i].cost/10});
  const own={};ids.slice(1).forEach(i=>{own[i]={o:1,br:0}});own[miss]={o:0,br:0};
  set({ps:[{id:0,name:'Прокси',bot:true,proxy:true,cash:1000,out:false,sh:{},cards:[]},{id:1,name:'Бот',bot:true,cash:5000,out:false,sh:{},cards:[]}],turn:1,round:3,price,ipo,prev,own,log:[],msg:''});return miss};
t('обычная компания: 2.0 стоимости мало, 2.6 достаточно (порог 2.53)',()=>{const m=mk('g5');const cv=coVal(m);
  assert.equal(botJudge(S.ps[0],S.ps[1],{a:[m],b:[],ma:0,mb:Math.round(2.0*cv)}).ok,false);
  assert.equal(botJudge(S.ps[0],S.ps[1],{a:[m],b:[],ma:0,mb:Math.round(2.6*cv)}).ok,true)});
console.log('всего проверок',n);
