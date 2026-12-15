// Этап 11: правило показа подсказок, ежедневный подарок (каркас), справка, режим «Быстрая» (8 кругов). Запуск: node tests/rules/tutorial.test.mjs
import assert from 'node:assert/strict';
import {tutReady,tutMarkOf,TUT_N} from '../../src/state/tutorial.js';
import {dailyCalc} from '../../src/state/daily.js';
import {HOWTO,HOWTO_TEXT} from '../../src/data/howto.js';
import {runGame} from '../../src/engine/headless.js';
import {readFileSync} from 'node:fs';
let n=0;const t=(name,f)=>{f();n++;console.log('ОК',name)};
const st=(o={})=>Object.assign({phase:'roll',round:1,turn:0,over:false},o);
t('обучение: пять шагов, первый только на броске в свой ход',()=>{assert.equal(TUT_N,5);assert.ok(tutReady(0,st(),true,-1));assert.ok(!tutReady(0,st(),false,-1));assert.ok(!tutReady(0,st({phase:'end'}),true,-1));assert.ok(!tutReady(0,st({over:true}),true,-1));assert.ok(!tutReady(5,st(),true,-1))});
t('обучение: не больше одной подсказки за ход, «покупка» сразу при покупке',()=>{const s=st({round:1,turn:0}),m=tutMarkOf(s);assert.ok(!tutReady(2,s,true,m));assert.ok(tutReady(2,st({round:1,turn:2}),true,m));assert.ok(tutReady(1,st({phase:'buy'}),true,m));assert.ok(!tutReady(1,st(),true,m));assert.ok(tutReady(1,st({round:2}),true,m))});
t('ежедневный подарок: первый день, тот же день, следующий, пропуск, после седьмого',()=>{
 assert.deepEqual(dailyCalc(null,'2026-12-15'),{available:true,day:1});
 assert.deepEqual(dailyCalc({last:'2026-12-15',streak:1},'2026-12-15'),{available:false,day:1});
 assert.deepEqual(dailyCalc({last:'2026-12-15',streak:1},'2026-12-16'),{available:true,day:2});
 assert.deepEqual(dailyCalc({last:'2026-12-15',streak:4},'2026-12-17'),{available:true,day:1});
 assert.deepEqual(dailyCalc({last:'2026-12-31',streak:7},'2027-01-01'),{available:true,day:1});
 assert.deepEqual(dailyCalc({last:'мусор',streak:3},'2026-12-15'),{available:true,day:1})});
t('справка: 5 пунктов, весь текст до 1000 знаков',()=>{assert.equal(HOWTO.length,5);assert.ok(HOWTO_TEXT.length<=1000,String(HOWTO_TEXT.length));assert.ok(HOWTO.every(x=>x.h&&x.t))});
t('режим «Быстрая»: вариант 8 кругов в выборе, партия кончается после 8 кругов, победитель по капиталу',()=>{
 assert.match(readFileSync(new URL('../../index.html',import.meta.url),'utf8'),/<option value="8">Быстрая: 8 кругов/);
 const r=runGame({seed:3,players:4,mode:8,record:false}).result;assert.equal(r.finished,true);assert.equal(r.rounds,9);
 const best=[...r.players].sort((a,b)=>b.worth-a.worth)[0];assert.equal(r.winner,best.id)});
console.log('всего проверок',n);
