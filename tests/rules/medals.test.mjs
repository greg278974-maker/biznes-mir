// Проверки rules/medals.js: чистая функция без DOM. Запуск: node tests/rules/medals.test.mjs
import assert from 'node:assert/strict';
import {medalsOf} from '../../src/rules/medals.js';
let n=0;const t=(name,f)=>{f();n++;console.log('ОК',name)};
const got=(r)=>medalsOf(r).filter(m=>m.got).map(m=>m.id).join(',');
t('пустая запись: только первая лига',()=>assert.equal(got({games:0,wins:0,total:0}),'l0'));
t('1 партия, 0 побед',()=>assert.equal(got({games:1,wins:0,total:0}),'g1,l0'));
t('10 партий, 1 победа',()=>assert.equal(got({games:10,wins:1,total:0}),'g1,g10,w1,l0'));
t('50 партий и 50 побед: все медали партий и побед',()=>assert.equal(got({games:50,wins:50,total:0}),'g1,g10,g50,w1,w10,w50,l0'));
t('9 партий: серебра ещё нет',()=>assert.equal(got({games:9,wins:9,total:0}),'g1,w1,l0'));
t('лиги по накопленному: 14999 и 15000, 1100000',()=>{assert.equal(got({games:0,wins:0,total:14999}),'l0');assert.equal(got({games:0,wins:0,total:15000}),'l0,l1');assert.equal(got({games:0,wins:0,total:1100000}),'l0,l1,l2,l3,l4,l5')});
t('соперник по сети: только лиги (games и wins неизвестны)',()=>{const m=medalsOf({total:60000});assert.equal(m.length,6);assert.ok(m.every(x=>x.kind==='league'));assert.equal(m.filter(x=>x.got).length,3)});
t('всего 12 медалей, у закрытых есть подсказка',()=>{const m=medalsOf({games:0,wins:0,total:0});assert.equal(m.length,12);assert.ok(m.every(x=>x.hint&&x.label))});
t('склонения подписей',()=>{const m=medalsOf({games:0,wins:0,total:0});assert.equal(m[0].label,'1 партия');assert.equal(m[1].label,'10 партий');assert.equal(m[3].label,'1 победа');assert.equal(m[4].label,'10 побед')});
console.log('medals: '+n+' проверок');
