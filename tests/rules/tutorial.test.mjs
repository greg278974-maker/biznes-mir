// Этапы 11 и 11б: правило показа подсказок по событиям, ежедневный подарок (каркас), справка, режим «Быстрая» (8 кругов). Запуск: node tests/rules/tutorial.test.mjs
import assert from 'node:assert/strict';
import {tutNext,tutMarkOf,tutEnabled} from '../../src/state/tutorial.js';
import {TUTOR,TUTOR_ORDER} from '../../src/data/rules.js';
import {dailyCalc} from '../../src/state/daily.js';
import {HOWTO_TEXT} from '../../src/data/howto.js';
import {runGame} from '../../src/engine/headless.js';
import {readFileSync} from 'node:fs';
let n=0;const t=(name,f)=>{f();n++;console.log('ОК',name)};
const O=TUTOR_ORDER,st=(o={})=>Object.assign({phase:'roll',round:1,turn:0,over:false},o),F=(o={})=>Object.assign({roll:false,buy:false,rent:false,branch:false,debt:false,trade:false,win:false},o);
t('семь подсказок в заданном порядке, у каждой есть заголовок, текст и цель',()=>{assert.deepEqual(O,['roll','buy','rent','branch','debt','trade','win']);for(const k of O){assert.ok(TUTOR[k].h&&TUTOR[k].t&&TUTOR[k].to.length)}});
t('бросок: только в свой ход и на фазе броска',()=>{assert.equal(tutNext(O,{},F({roll:true}),st(),true,-1),'roll');assert.equal(tutNext(O,{},F({roll:true}),st(),false,-1),null);assert.equal(tutNext(O,{},F({roll:true}),st({phase:'end'}),true,-1),null)});
t('никогда посреди хода бота и в торгах, долге, предложении и Мальдивах',()=>{for(const ph of ['auction','offer','tele','audit'])assert.equal(tutNext(O,{},F({rent:true,roll:true}),st({phase:ph}),true,-1),null);assert.equal(tutNext(O,{},F({rent:true}),st(),false,-1),null)});
t('покупка: сразу, когда игрок встал на свободную компанию, даже в тот же ход',()=>{const s=st({phase:'buy'});assert.equal(tutNext(O,{roll:true},F({buy:true}),s,true,tutMarkOf(s)),'buy');assert.equal(tutNext(O,{},F({buy:false}),s,true,-1),null)});
t('аренда: только после первой уплаты или получения и не чаще одной за ход',()=>{const s=st({round:2,turn:1});assert.equal(tutNext(O,{roll:true,buy:true},F({rent:true}),s,true,-1),'rent');assert.equal(tutNext(O,{roll:true,buy:true},F({rent:true}),s,true,tutMarkOf(s)),null);assert.equal(tutNext(O,{roll:true,buy:true},F(),s,true,-1),null)});
t('филиалы: когда собрана отрасль; залог: когда не хватило денег, при покупке сразу',()=>{const s=st({round:3});assert.equal(tutNext(O,{roll:true,buy:true,rent:true},F({branch:true}),s,true,-1),'branch');
 const b=st({phase:'buy'});assert.equal(tutNext(O,{roll:true,buy:true,rent:true,branch:true},F({debt:true}),b,true,tutMarkOf(b)),'debt');
 assert.equal(tutNext(O,{roll:true,buy:true,rent:true,branch:true},F({debt:true}),st({phase:'end'}),true,tutMarkOf(st({phase:'end'}))),null)});
t('выкуп и сделки: сразу, когда появилось окно выкупа',()=>{const s=st({phase:'take',round:4});assert.equal(tutNext(O,{roll:true,buy:true},F({trade:true}),s,true,tutMarkOf(s)),'trade')});
t('победа: только на экране конца партии и один раз',()=>{assert.equal(tutNext(O,{},F({win:true}),st({over:true}),false,-1),'win');assert.equal(tutNext(O,{win:true},F({win:true}),st({over:true}),false,-1),null);assert.equal(tutNext(O,{},F({win:true}),st(),true,-1),null)});
t('показанная подсказка не повторяется; без состояния ничего',()=>{assert.equal(tutNext(O,{roll:true},F({roll:true}),st(),true,-1),null);assert.equal(tutNext(O,{},F({roll:true}),null,true,-1),null)});
t('обучение под автоматизацией выключено, кроме ?tut=1',()=>{assert.equal(tutEnabled(true,''),false);assert.equal(tutEnabled(true,'?tut=1'),true);assert.equal(tutEnabled(false,''),true)});
t('ежедневный подарок: первый день, тот же день, следующий, пропуск, после седьмого',()=>{
 assert.deepEqual(dailyCalc(null,'2026-12-15'),{available:true,day:1});
 assert.deepEqual(dailyCalc({last:'2026-12-15',streak:1},'2026-12-15'),{available:false,day:1});
 assert.deepEqual(dailyCalc({last:'2026-12-15',streak:1},'2026-12-16'),{available:true,day:2});
 assert.deepEqual(dailyCalc({last:'2026-12-15',streak:4},'2026-12-17'),{available:true,day:1});
 assert.deepEqual(dailyCalc({last:'2026-12-31',streak:7},'2027-01-01'),{available:true,day:1});
 assert.deepEqual(dailyCalc({last:'мусор',streak:3},'2026-12-15'),{available:true,day:1})});
t('справка для платформы: до 1000 знаков',()=>{assert.ok(HOWTO_TEXT.length<=1000,String(HOWTO_TEXT.length))});
t('режим «Быстрая»: вариант 8 кругов в выборе, партия кончается после 8 кругов, победитель по капиталу',()=>{
 assert.match(readFileSync(new URL('../../index.html',import.meta.url),'utf8'),/<option value="8">Быстрая: 8 кругов/);
 const r=runGame({seed:3,players:4,mode:8,record:false}).result;assert.equal(r.finished,true);assert.equal(r.rounds,9);
 const best=[...r.players].sort((a,b)=>b.worth-a.worth)[0];assert.equal(r.winner,best.id)});
console.log('всего проверок',n);
