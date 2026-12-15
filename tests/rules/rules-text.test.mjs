// Этап 11б: числа в текстах правил совпадают с tests/rules-facts.md, а факты с кодом. Запуск: node tests/rules/rules-text.test.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {S,set} from '../../src/state/store.js';
import * as R from '../../src/rules/index.js';
import {installBots} from '../../src/bots/install.js';installBots();
import {RULES,TUTOR} from '../../src/data/rules.js';
import {HOWTO_TEXT} from '../../src/data/howto.js';
import {G,D} from '../../src/data/board.js';
import {cells,OWN} from '../../src/data/cells.js';
import {CARDS} from '../../src/data/events.js';
import {TRADE_LIMIT} from '../../src/data/game.js';
import {ROTATE_EVERY} from '../../src/data/companies.js';
import {newPlayer} from '../../src/rules/start.js';
const facts=readFileSync(new URL('../rules-facts.md',import.meta.url),'utf8'),rows={};
for(const l of facts.split('\n')){const m=/^\| (\w+) \| (.*?) \| (.*) \|$/.exec(l);if(m)rows[m[1]]=m[2]}
const read=f=>readFileSync(new URL('../../'+f,import.meta.url),'utf8');
const body=RULES.map(r=>r.b+' '+r.t).join('\n'),all=body+'\n'+RULES.map(r=>r.s).join('\n');
let n=0;const t=(name,f)=>{f();n++;console.log('ОК',name)};
const fact=(k,...nums)=>{assert.ok(rows[k],'нет факта '+k);for(const x of nums)assert.ok(rows[k].includes(x),k+': в факте нет '+x+' ('+rows[k]+')')};
const has=(...xs)=>{for(const x of xs)assert.ok(body.includes(x),'в текстах правил нет «'+x+'»')};
const mk=(ps)=>{const price={},ipo={},prev={};OWN.forEach(i=>{ipo[i]=price[i]=prev[i]=cells[i].cost/10});set({ps,turn:0,round:3,price,ipo,prev,own:{},log:[],msg:'',phase:'roll',again:false,dbl:0,offer:null,built:{}});R.hooks.render=()=>{}};
const P=(id,o={})=>Object.assign(newPlayer(id,'И'+id,false,'#fff'),o);
t('стартовые деньги и Старт: факт, код и текст',()=>{fact('cash_start','1500');assert.equal(newPlayer(0,'a',true,'#fff').cash,1500);
 fact('pass_start','200');fact('pass_start_low','300');mk([P(0),P(1)]);R.passStart(S.ps[0]);assert.equal(S.ps[0].cash,1500+200);
 mk([P(0,{cash:100}),P(1)]);R.passStart(S.ps[0]);assert.equal(S.ps[0].cash,100+300);has('$200 000','$300 000')});
t('аренда: x2 за отрасль, множители филиалов, потолок',()=>{fact('rent_group','x2');fact('rent_by_branches','x5','x12','x28','x36','x44');fact('rent_cap','2000');
 const c=cells.find(x=>x.t==='p'&&x.g==='g1');assert.deepEqual(c.rent.map(v=>v/c.rent[0]),[1,5,12,28,36,44]);has('удвоится')});
t('филиалы: цены отраслей, до 5 на компанию, один на отрасль за ход',()=>{fact('branch_cost_min','25');fact('branch_cost_max','125');fact('branch_max','5');fact('branch_per_turn','один');
 const bs=Object.entries(G).filter(([k])=>/^g\d/.test(k)).map(([,g])=>g.b);assert.equal(Math.min(...bs),25);assert.equal(Math.max(...bs),125);has('$25 000-$125 000','до 5 на компанию','Не больше одного филиала на отрасль за ход');
 const g2=cells.filter(x=>x.g==='g2').map(x=>x.i),own={};g2.forEach(i=>{own[i]={o:0,br:0}});mk([P(0,{cash:1000})]);S.own=own;const p=S.ps[0];assert.ok(R.canBuild(p,g2[0]));R.build(p,g2[0]);assert.ok(!R.canBuild(p,g2[1]));
 S.built={};S.own[g2[0]].br=5;assert.ok(!R.canBuild(p,g2[0]))});
t('залог и выкуп: 50% и 55%',()=>{fact('mortgage_pct','50');fact('redeem_pct','55');mk([P(0)]);const i=OWN[0];assert.equal(R.mgVal(i),Math.round(R.value(i)/2));assert.equal(R.umVal(i),Math.round(R.value(i)*.55));has('половину её цены','55% цены')});
t('выкуп чужой компании: x1.5 в коде, текст «полторы цены»',()=>{fact('takeover_x','1.5');assert.match(read('src/rules/land.js'),/value\(i\)\*1\.5/);has('полторы цены')});
t('аукцион: старт 70%, шаг $10 000',()=>{fact('auction_start_pct','70');fact('auction_step','10');mk([P(0,{cash:1e6}),P(1,{cash:1e6})]);S.phase='roll';R.startAuction(1);assert.equal(S.au.bid+R.auStep(),Math.max(10,Math.round(R.value(1)*.7/10)*10));assert.equal(R.auStep(),10);has('70% цены','$10 000')});
t('сделки: лимит 2 за ход',()=>{fact('trade_limit','2');assert.equal(TRADE_LIMIT,2);has('не больше 2 предложений за ход')});
t('налоги: $200 000 и $100 000',()=>{fact('tax_income','200');fact('tax_luxury','100');const tx=D.filter(d=>d[0]==='tax').map(d=>d[2]);assert.deepEqual(tx.sort((a,b)=>b-a),[200,100]);has('$200 000 и $100 000')});
t('Проверка 10%, Донос 15% (не меньше $20 000), Мальдивы 12 клеток',()=>{fact('check_cell','10%');fact('donos_pct','15%','20');fact('maldives','12');
 assert.match(read('src/rules/land.js'),/r\.cash\*\.1/);mk([P(0),P(1,{cash:1000})]);R.audit(S.ps[0],S.ps[1]);assert.equal(S.ps[1].cash,1000-150);mk([P(0),P(1,{cash:50})]);R.audit(S.ps[0],S.ps[1]);assert.equal(S.ps[1].cash,50-20);
 assert.match(read('src/rules/land.js'),/12 случайных клеток/);has('10% наличных','15% наличных','12 клеток')});
t('приёмы: три вида, цена 10% наличных не меньше $20 000',()=>{fact('card_cost','10%','20');assert.equal(R.cardCost({cash:1000}),100);assert.equal(R.cardCost({cash:50}),20);assert.deepEqual(Object.values(CARDS).map(c=>c[0]),['Двойная аренда','Заморозка','Юрист']);has('«Двойная аренда»','«Заморозка»','«Юрист»','10% наличных','$20 000')});
t('события рынка: каждые 6 кругов; режимы 8, 12, 18',()=>{fact('rotate_every','6');assert.equal(ROTATE_EVERY,6);has('каждые 6 кругов');
 const html=read('index.html');for(const v of ['8','12','18','0'])assert.match(html,new RegExp('<option value="'+v+'"'));fact('rounds_modes','8','12','18');has('Быстрая 8 кругов','Короткая 12','Обычная 18')});
t('победа и банкротство описаны',()=>{fact('win_rounds','капитал');fact('win_bankrupt','последний');fact('bankrupt','кредитор');has('побеждает тот, у кого капитал больше','последний, кто остался','вы банкрот')});
t('длина текстов: раздел до 350 знаков, подсказка до 110, справка платформы до 1000, без эмодзи',()=>{
 assert.equal(RULES.length,7);for(const r of RULES){assert.ok((r.b+' '+r.t).length<=350,r.h+': '+(r.b+' '+r.t).length);assert.ok(r.b&&r.t&&r.s)}
 for(const [k,v] of Object.entries(TUTOR))assert.ok(v.t.length<=110,k+': '+v.t.length);assert.ok(HOWTO_TEXT.length<=1000);
 assert.ok(!/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}]/u.test(all+Object.values(TUTOR).map(v=>v.t).join('')))});
console.log('всего проверок',n);
