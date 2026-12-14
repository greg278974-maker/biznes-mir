// Проверки rules/math.js в Node, без браузера. Запуск: node tests/rules/math.test.mjs
import assert from 'node:assert/strict';
import {S,set} from '../../src/state/store.js';
import * as M from '../../src/rules/math.js';
const nb=s=>s.replace(/\s/g,' ');
const mk=(own={})=>{const price={},ipo={};for(let i=0;i<48;i++){price[i]=ipo[i]=0}
  [1,3,5,14,17,22,32,6].forEach(i=>{ipo[i]=price[i]={1:6,3:6,5:20,14:15,17:20,22:15,32:15,6:10}[i]});
  set({ps:[{id:0,cash:1000,sh:{},out:false},{id:1,cash:500,sh:{},out:true}],turn:0,price,ipo,own,rot:null});return};
let n=0;const t=(name,f)=>{f();n++;console.log('ОК',name)};
mk();
t('fmt и money',()=>{assert.equal(nb(M.fmt(60)),'$60 000');assert.equal(nb(M.fmt(-5)),'−$5 000');assert.equal(M.money(2.4),2)});
t('value = цена x10',()=>{assert.equal(M.value(1),60);assert.equal(M.value(5),200)});
t('factor в пределах 0.5..2.5',()=>{const S=mk();assert.equal(M.factor(1),1)});
t('cur и alive',()=>{assert.equal(M.cur().id,0);assert.deepEqual(M.alive().map(p=>p.id),[0])});
t('аренда компании: 0 филиалов, отрасль собрана вдвое',()=>{mk({1:{o:0,br:0},3:{o:0,br:0}});assert.equal(M.rentOf(1,0),8)});
t('аренда: отрасль не собрана, 2 филиала',()=>{mk({1:{o:0,br:2}});assert.equal(M.rentOf(1,0),48)});
t('аренда зависит от курса (x2)',()=>{mk({1:{o:0,br:0},3:{o:0,br:0}});S.price[1]=12;assert.equal(M.rentOf(1,0),16)});
t('аренда заложенной = 0',()=>{mk({1:{o:0,br:0,m:1}});assert.equal(M.rentOf(1,0),0)});
t('аренда сервисов: 2 штуки = 50',()=>{mk({5:{o:0,br:0},17:{o:0,br:0}});assert.equal(M.rentOf(5,0),50);assert.equal(M.TR_RENT(1),25);assert.equal(M.TR_RENT(3),100)});
t('аренда инфраструктуры: кубики x4',()=>{mk({14:{o:0,br:0}});assert.equal(M.rentOf(14,7),28)});
t('залог и выкуп',()=>{mk();assert.equal(M.mgVal(1),30);assert.equal(M.umVal(1),33)});
t('капитал: наличные + компания + филиалы',()=>{mk({1:{o:0,br:2}});assert.equal(M.worth({id:0,cash:1000,sh:{}}),1000+60+2*25)});
t('капитал: заложенная идёт за половину',()=>{mk({1:{o:0,br:0,m:1}});assert.equal(M.worth({id:0,cash:1000,sh:{}}),1030)});
t('brCount и groupOwned',()=>{mk({1:{o:0,br:2},3:{o:0,br:1}});const p={id:0};assert.equal(M.brCount(p),3);assert.equal(M.groupOwned(p,'g1'),true);assert.equal(M.groupOwned(p,'g2'),false)});
t('liquid: филиалы за полцены и залог',()=>{mk({1:{o:0,br:2}});assert.equal(M.liquid({id:0,sh:{}}),Math.floor(2*25/2+30))});
t('clampPrice 0.25..4 от стартовой',()=>{mk();assert.equal(M.clampPrice(1,100),24);assert.equal(M.clampPrice(1,0),1.5);assert.equal(M.clampPrice(1,7),7)});
t('звания и стадии',()=>{assert.equal(M.titleOf(0),'Стартапер');assert.equal(M.titleOf(5000),'Бизнесмен');assert.equal(M.titleIdx(14999),1);assert.equal(M.titleIdx(1e6),5);assert.equal(M.stageOf(5000),1);assert.equal(M.stageOf(10000),2);assert.equal(M.stageOf(1e7),3);assert.equal(M.nextTitle(0)[1],'Бизнесмен')});
t('cellInfo без ротации',()=>{mk();const c=M.cellInfo(1);assert.equal(c.cost,60);assert.equal(c.rent[0],4)});
console.log('всего проверок',n);
