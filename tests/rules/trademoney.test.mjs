// Этап 9щ: ввод денег в окне сделки и итоговая фраза. Запуск: node tests/rules/trademoney.test.mjs
import assert from 'node:assert/strict';
import {parseMoney,overMax,plainMoney,step,summary} from '../../src/ui/trademoney.js';
let n=0;const t=(name,f)=>{f();n++;console.log('ОК',name)};
const fm=k=>'$'+String(k*1000).replace(/\B(?=(\d{3})+(?!\d))/g,' ');
t('ввод «150000», «150 000», «$150 000» даёт 150 тысяч',()=>{for(const s of ['150000','150 000','$150 000','150 000 '])assert.equal(parseMoney(s,1e6),150)});
t('«150000.5» округляется до 150; буквы и пусто дают 0; отрицательные 0',()=>{assert.equal(parseMoney('150000.5',1e6),150);for(const s of ['abc','','  ','-5000','-150000',null,undefined,'.'])assert.equal(parseMoney(s,1e6),0)});
t('округление до 10 000',()=>{assert.equal(parseMoney('14999',1e6),10);assert.equal(parseMoney('15000',1e6),20);assert.equal(parseMoney('4999',1e6),0);assert.equal(parseMoney('94 000',1e6),90)});
t('предел наличных: не больше доступного, кратно 10',()=>{assert.equal(parseMoney('900000',250),250);assert.equal(parseMoney('900000',255),250);assert.equal(parseMoney('100000',250),100);assert.equal(overMax('900000',250),true);assert.equal(overMax('250000',250),false);assert.equal(overMax('-9',250),false)});
t('показ с пробелами',()=>{assert.equal(plainMoney(150),'150 000');assert.equal(plainMoney(1731),'1 731 000');assert.equal(plainMoney(0),'0')});
t('кнопки: +10 000, -10 000 не ниже нуля, +50/+100, не выше наличных',()=>{assert.equal(step(0,10,500),10);assert.equal(step(0,-10,500),0);assert.equal(step(150,-10,500),140);assert.equal(step(400,100,450),450-0>450?0:450);assert.equal(step(400,100,450),450);assert.equal(step(0,50,1731),50);assert.equal(step(1700,100,1731),1730)});
t('итог: плюс',()=>{const r=summary(140,150,396,0,fm);assert.equal(r.tone,'plus');assert.equal(r.txt,'Вы отдаёте на $290 000 (компании $140 000 и деньги $150 000), получаете на $396 000. По ценам банка вы в плюсе на $106 000.')});
t('итог: минус и поровну',()=>{const m=summary(200,0,100,0,fm);assert.equal(m.tone,'minus');assert.match(m.txt,/в минусе на \$100 000/);const e=summary(100,50,150,0,fm);assert.equal(e.tone,'eq');assert.match(e.txt,/поровну/);assert.equal(summary(0,0,0,0,fm).txt,'Вы отдаёте ничего, получаете ничего. По ценам банка поровну.')});
console.log('всего проверок',n);
