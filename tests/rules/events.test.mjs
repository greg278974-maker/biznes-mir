// События EV и CASES: тексты символ в символ и суммы из одной таблицы. Запуск: node tests/rules/events.test.mjs
import assert from 'node:assert/strict';
import {S,set} from '../../src/state/store.js';
import * as R from '../../src/rules/index.js';
import {installBots} from '../../src/bots/install.js';installBots();
import {SUM,CELL_AT,EV_TEXT,CASES_TEXT} from '../../src/data/events.js';
import {cells,OWN} from '../../src/data/cells.js';
Object.assign(R.hooks,{render:()=>{},botNext:()=>{},over:()=>{}});
const nb=s=>s.replace(/\s/g,' ');
const P=(id,o={})=>Object.assign({id,name:'И'+id,bot:false,cash:1000,pos:0,jail:0,out:false,sh:{},cards:[]},o);
const mk=(own={})=>{const price={},ipo={},prev={};OWN.forEach(i=>{ipo[i]=price[i]=prev[i]=cells[i].cost/10});set({ps:[P(0),P(1)],turn:0,round:1,price,ipo,prev,own,log:[],msg:'',phase:'end',blk:{},hot:{}})};
let n=0;const t=(name,f)=>{f();n++;console.log('ОК',name)};
t('тексты событий дословно как раньше',()=>{assert.deepEqual(R.EV.map(e=>nb(e[0])),[
 'Смена состава на рынке','Смена состава на рынке','Экономический бум: все получают $100 000','Кризис: каждый теряет 10% наличных','Ажиотаж на рынке: до конца круга вся аренда двойная',
 'Антимонопольная служба: самый богатый продаёт банку свою самую дешёвую компанию без филиалов','ИИ-бум: владельцы ИИ и бигтеха получают по $150 000','Вирусный тренд: владельцы соцсетей и стриминга получают по $100 000',
 'Слияние рынков: каждый игрок получает приём','@CO: скандал в совете директоров, гендиректора отстранили. До конца круга аренда за компанию не платится','@CO выпускает хит-продукт: до конца круга аренда за компанию тройная',
 'Утечка данных в @CO: владелец платит штраф $100 000','@CO поглощает модный стартап: владелец получает $150 000','Гендиректор @CO вернулся после скандала: акционеры ликуют, владелец получает $100 000'])});
t('тексты случаев дословно как раньше',()=>{assert.deepEqual(R.CASES.map(e=>nb(e[0])),[
 'Венчурные инвестиции: +$150 000','Штраф регулятора: −$100 000','Деловая встреча в @47','Срочный перелёт: можно переместиться на любую из 12 клеток впереди','Хакерская атака: $30 000 за каждый филиал','Краудфандинг: каждый игрок платит вам $30 000',
 'Инвестор дарит новый приём','Отступите на 3 клетки назад','Бесплатный филиал','Вернитесь на Старт','Презентация в @44','Конференция в @46','Переговоры в @40'])});
t('сумма в тексте и в действии одна и та же',()=>{mk();R.CASES[0][1](S.ps[0]);assert.equal(S.ps[0].cash,1000+SUM.venture);R.CASES[1][1](S.ps[0]);assert.equal(S.ps[0].cash,1000+SUM.venture-SUM.fine);
  mk();R.EV[2][1](S.ps[0]);assert.equal(S.ps[1].cash,1000+SUM.boom);mk({1:{o:1,br:0}});R.EV[12][1](S.ps[0],1);assert.equal(S.ps[1].cash,1000+SUM.startup);R.EV[11][1](S.ps[0],1);assert.equal(S.ps[1].cash,1000+SUM.startup-SUM.leak);
  mk({1:{o:0,br:2}});R.CASES[4][1](S.ps[0]);assert.equal(S.ps[0].cash,1000-SUM.hack*2);mk();R.CASES[5][1](S.ps[0]);assert.equal(S.ps[1].cash,1000-SUM.crowd);assert.equal(S.ps[0].cash,1000+SUM.crowd)});
t('клетки: встреча в 47, перелёт на 44, 46, 40',()=>{for(const [k,i] of [[2,CELL_AT.meet],[10,CELL_AT.present],[11,CELL_AT.conf],[12,CELL_AT.talks]]){mk();S.ps[0].pos=5;R.CASES[k][1](S.ps[0]);assert.equal(S.ps[0].pos,i)}});
t('бесплатный филиал без собранной отрасли даёт деньги',()=>{mk();R.CASES[8][1](S.ps[0]);assert.equal(S.ps[0].cash,1000+SUM.freeBranch);assert.ok(S.log[0].includes('+$100'))});
console.log('всего проверок',n);
