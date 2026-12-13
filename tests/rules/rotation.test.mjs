// Ротация компаний и новости в Node. Запуск: node tests/rules/rotation.test.mjs
import assert from 'node:assert/strict';
import {S,set} from '../../src/state/store.js';
import * as R from '../../src/rules/index.js';
import {cells,OWN} from '../../src/data/cells.js';
const P=(id,o={})=>Object.assign({id,name:'И'+id,bot:false,cash:1000,out:false,sh:{},cards:[]},o);
const mk=(own={},ps=[P(0),P(1)])=>{const price={},ipo={},prev={};OWN.forEach(i=>{ipo[i]=price[i]=prev[i]=cells[i].cost/10});
  set({ps,turn:0,round:6,price,ipo,prev,own,log:[],hot:{},blk:{}})};
const withRand=(v,f)=>{const o=Math.random;Math.random=typeof v==='function'?v:()=>v;try{return f()}finally{Math.random=o}};
let n=0;const t=(name,f)=>{f();n++;console.log('ОК',name)};
t('rotAllowed: нельзя при филиалах и собранной отрасли',()=>{mk({1:{o:0,br:1}});assert.equal(R.rotAllowed(1),false);mk({1:{o:0,br:0},3:{o:0,br:0}});assert.equal(R.rotAllowed(1),false);mk({1:{o:0,br:0}});assert.equal(R.rotAllowed(1),true);assert.equal(R.rotAllowed(0),false)});
t('rotReplace: владелец получает стоимость, акции выкупаются',()=>{mk({1:{o:0,br:0}},[P(0),P(1,{sh:{1:2}})]);const v=R.value(1),pr=S.price[1];const r=withRand(0,()=>R.rotReplace(1));
  assert.equal(S.ps[0].cash,1000+v);assert.equal(S.own[1],undefined);assert.equal(S.ps[1].cash,1000+R.money(2*pr));assert.equal(S.ps[1].sh[1],undefined);assert.ok(S.rot[1].n&&S.used.includes(S.rot[1].n));assert.ok(r.text.includes('Владелец получает'))});
t('rotReplace: цена и аренда нового в пределах 10%',()=>{mk();const was=cells[1].cost;withRand(0.99,()=>R.rotReplace(1));const c=S.rot[1].cost;assert.ok(c>=was*0.9-5&&c<=was*1.1+5,'cost '+c);assert.equal(S.ipo[1],c/10);assert.equal(S.price[1],S.ipo[1])});
t('rotateRound: одна замена, запись для окна новостей',()=>{mk();withRand(0.3,()=>R.rotateRound());assert.equal(S.rotNews.list.length,1);assert.equal(S.rotNews.id,1)});
t('newsAdd: курс меняется в пределах 0.25..4 от стартового, лента растёт',()=>{mk();const before=JSON.stringify(S.price);withRand(0.5,()=>R.newsAdd());assert.notEqual(JSON.stringify(S.price),before);assert.equal(S.feed.length,1);assert.equal(S.feedN,1);assert.ok(S.log[0].startsWith('Новости: '));for(const i of OWN)assert.ok(S.price[i]>=S.ipo[i]*.25&&S.price[i]<=S.ipo[i]*4)});
t('newsAdd не ведёт себя как ведущий у гостя сети',()=>{mk();R.hooks.net.on=true;R.hooks.net.host=false;const b=JSON.stringify(S.price);R.newsAdd();R.hooks.net.on=false;assert.equal(JSON.stringify(S.price),b)});
t('applyNews: ограничение курса',()=>{mk();R.applyNews({all:1000});for(const i of OWN)assert.equal(S.price[i],S.ipo[i]*4)});
console.log('всего проверок',n);
