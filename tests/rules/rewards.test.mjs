// Проверки наград 9р: жетоны, подвиги, медали подвигов, запись зала славы. Без DOM. Запуск: node tests/rules/rewards.test.mjs
import assert from 'node:assert/strict';
const mem=new Map();globalThis.localStorage={getItem:k=>mem.has(k)?mem.get(k):null,setItem:(k,v)=>{mem.set(k,String(v))},removeItem:k=>{mem.delete(k)}};
globalThis.sessionStorage={getItem:k=>mem.has('s'+k)?mem.get('s'+k):null,setItem:(k,v)=>{mem.set('s'+k,String(v))},removeItem:k=>{mem.delete('s'+k)}};
const {set}=await import('../../src/state/store.js');set({own:{},ps:[]});
const T=await import('../../src/state/tokens.js'),F=await import('../../src/state/fame.js'),{medalsOf}=await import('../../src/rules/medals.js'),E=await import('../../src/rules/feats.js');
let n=0;const t=(name,f)=>{f();n++;console.log('ОК',name)};
const got=r=>medalsOf(r).filter(m=>m.got).map(m=>m.id).join(',');
const D1='2026-12-15',D2='2026-12-16';
/* жетоны */
t('жетоны за партию: люди 30 и 12, боты треть вниз (10 и 4)',()=>{assert.deepEqual([T.tokensFor(true,true),T.tokensFor(false,true),T.tokensFor(true,false),T.tokensFor(false,false)],[30,12,10,4])});
t('начисление: баланс и суточный счётчик растут вместе',()=>{let r=T.tokNorm(null,D1);let g=T.tokGrant(r,30,D1);assert.deepEqual([g.rec.n,g.rec.dayGot,g.got],[30,30,30]);g=T.tokGrant(g.rec,10,D1);assert.deepEqual([g.rec.n,g.rec.dayGot,g.got],[40,40,10])});
t('общий суточный предел 120: партии с людьми и с ботами вместе',()=>{assert.equal(T.TOKENS_DAY_CAP,120);let r=T.tokNorm(null,D1),s=0;for(const x of[30,30,30,10,4,30]){const g=T.tokGrant(r,x,D1);r=g.rec;s+=g.got}assert.equal(s,120);assert.equal(r.n,120);assert.equal(T.tokGrant(r,30,D1).got,0)});
t('урезание в одной партии: остаток меньше начисления',()=>{const g=T.tokGrant({n:100,day:D1,dayGot:100},30,D1);assert.deepEqual([g.got,g.rec.n,g.rec.dayGot],[20,120,120])});
t('предел действует и для партий с людьми',()=>{assert.equal(T.tokGrant({n:0,day:D1,dayGot:120},30,D1).got,0)});
t('смена даты сбрасывает суточный счётчик, баланс остаётся',()=>{const g=T.tokGrant({n:120,day:D1,dayGot:120},30,D2);assert.deepEqual([g.got,g.rec.n,g.rec.dayGot,g.rec.day],[30,150,30,D2])});
t('контрольная сумма: запись и чтение',()=>{mem.clear();assert.equal(T.tokAdd(30,D1),30);assert.equal(T.tokLoad(D1).n,30);assert.equal(T.tokAdd(10,D1),10);assert.equal(T.tokLoad(D1).n,40)});
t('случайная правка баланса сбрасывает его в 0',()=>{const r=JSON.parse(mem.get('bm-tokens'));r.n=99999;mem.set('bm-tokens',JSON.stringify(r));assert.equal(T.tokLoad(D1).n,0);mem.set('bm-tokens','{мусор');assert.equal(T.tokLoad(D1).n,0)});
t('нет записи: баланс 0',()=>{mem.clear();assert.deepEqual(T.tokLoad(D1),{n:0,day:D1,dayGot:0})});
/* подвиги */
const an=(o)=>Object.assign({st:[{trades:0},{trades:0}],au:[],mono:{},b5:{},min:{}},o);
t('подвиги: сектора, пятые филиалы, дешёвые аукционы, сделки',()=>{const a=an({mono:{'0:g1':1,'0:g2':1,'1:g3':1},b5:{3:0,5:0,9:1},au:[[2,5,200,100,0],[3,6,200,130,0],[4,7,200,0,-1],[5,8,100,59,1]],st:[{trades:4},{trades:0}]});
 const f=E.featsOf({id:0},1,a,18);assert.deepEqual([f.monopolies,f.build5,f.bargains,f.deals],[2,2,1,4])});
t('железные нервы: победа и минимум ниже 100K',()=>{assert.equal(E.featsOf({id:0},0,an({min:{0:60}}),18).grit,1);assert.equal(E.featsOf({id:0},0,an({min:{0:100}}),18).grit,0);assert.equal(E.featsOf({id:0},1,an({min:{0:10}}),18).grit,0)});
t('скоростник: победа в партии до 12 кругов; до банкротства и 18 кругов не считаются',()=>{assert.equal(E.featsOf({id:0},0,an(),12).fast,1);assert.equal(E.featsOf({id:0},0,an(),8).fast,1);assert.equal(E.featsOf({id:0},0,an(),18).fast,0);assert.equal(E.featsOf({id:0},0,an(),0).fast,0);assert.equal(E.featsOf({id:0},1,an(),12).fast,0)});
t('чистая игра: победа без сделок',()=>{assert.equal(E.featsOf({id:0},0,an(),18).clean,1);assert.equal(E.featsOf({id:0},0,an({st:[{trades:1},{}]}),18).clean,0);assert.equal(E.featsOf({id:0},1,an(),18).clean,0)});
t('без статистики партии: нули',()=>{assert.deepEqual(E.featsOf({id:0},0,null,18),E.zeroFeats())});
/* медали подвигов */
t('старая запись без feats: подвигов нет, прежние медали те же',()=>{assert.equal(got({games:1,wins:0,total:0}),'g1,l0');assert.equal(medalsOf({games:1,wins:0,total:0}).some(m=>m.kind==='feat'||m.kind==='bot'),false)});
t('нулевые подвиги: все медали закрыты',()=>{const ms=medalsOf({games:0,wins:0,total:0,feats:E.zeroFeats(),botWin:0});assert.equal(ms.filter(m=>m.kind==='feat').length,21);assert.equal(ms.filter(m=>m.kind==='feat'&&m.got).length,0)});
t('пороги: Монополист 1/5/20, Дипломат 3/15/50',()=>{const f=E.zeroFeats();f.monopolies=5;f.deals=2;const ids=medalsOf({feats:f}).filter(m=>m.got&&m.kind==='feat').map(m=>m.id);assert.deepEqual(ids,['f_monopolies_1','f_monopolies_5']);f.deals=3;assert.ok(medalsOf({feats:f}).find(m=>m.id==='f_deals_3').got);f.monopolies=20;assert.ok(medalsOf({feats:f}).find(m=>m.id==='f_monopolies_20').tier==='gold')});
t('победа над ботом отдельной медалью',()=>{assert.equal(medalsOf({botWin:1,feats:E.zeroFeats()}).find(m=>m.id==='bot').got,true);assert.equal(medalsOf({botWin:0,feats:E.zeroFeats()}).find(m=>m.id==='bot').got,false)});
t('у соперника по сети только лиги',()=>{assert.equal(medalsOf({total:0}).some(m=>m.kind==='feat'),false)});
/* запись в зал славы */
const mk=(id,name,bot,o)=>Object.assign({id,name,bot,out:false,cash:100,sh:{},cards:[],pos:0},o);
const rec=(...a)=>F.fameRecord(...a);
t('партия двух людей с ботом: накопленное, подвиги, жетоны, победа над ботом',()=>{mem.clear();globalThis.__w=0;const r=[mk(0,'Аня',false),mk(1,'Боб',false),mk(2,'Бот',true)];
 const rows=rec(r,null,0,{an:an({st:[{trades:2},{trades:0},{trades:0}],mono:{'0:g1':1}}),limit:12});
 assert.equal(rows.length,2);assert.equal(rows[0].tok,30);assert.equal(rows[1].tok,12);assert.equal(rows[0].botWin,1);assert.equal(rows[0].feats.monopolies,1);assert.equal(rows[0].feats.deals,2);
 const a=F.fameOf('Аня');assert.equal(a.games,1);assert.equal(a.wins,1);assert.equal(a.feats.monopolies,1);assert.equal(a.botWin,1);assert.equal(T.tokLoad().n,42)});
t('партия с одним человеком: лига и счётчики не меняются, жетоны третью, победа над ботом',()=>{mem.clear();const r=[mk(0,'Аня',false),mk(1,'Бот',true),mk(2,'Бот2',true)];const rows=rec(r,null,0,{an:an(),limit:12});
 assert.equal(rows.length,1);assert.equal(rows[0].nl,true);assert.equal(rows[0].tok,10);const a=F.fameOf('Аня');assert.deepEqual([a.total,a.games,a.wins,a.botWin],[0,0,0,1]);assert.equal(a.feats.monopolies,0);assert.equal(T.tokLoad().n,10)});
t('проигрыш одного человека ботам: 4 жетона, победы над ботом нет',()=>{mem.clear();const r=[mk(1,'Бот',true),mk(0,'Аня',false)];const rows=rec(r,null,0,{an:an(),limit:12});assert.equal(rows[0].tok,4);assert.equal(F.fameOf('Аня').botWin,0)});
t('суточный предел при многих партиях с ботами: 120, последняя партия урезана',()=>{mem.clear();const cuts=[];for(let i=0;i<14;i++)cuts.push(rec([mk(0,'Аня',false),mk(1,'Бот',true)],null,0,{an:an(),limit:12})[0]);assert.equal(T.tokLoad().n,120);assert.equal(cuts.filter(r=>r.cut).length>0,true);assert.equal(cuts[0].cut,false)});
t('предел общий для партии с людьми и с ботами',()=>{mem.clear();for(let i=0;i<2;i++)rec([mk(0,'Аня',false),mk(1,'Боб',false)],null,0,{an:an(),limit:18});assert.equal(T.tokLoad().n,84);const g=()=>rec([mk(0,'Аня',false),mk(1,'Бот',true)],null,0,{an:an(),limit:12})[0];const r=[g(),g(),g(),g(),g()];assert.deepEqual(r.map(x=>x.tok),[10,10,10,6,0]);assert.deepEqual(r.map(x=>x.cut),[false,false,false,true,true]);assert.equal(T.tokLoad().n,120)});
t('старая запись без feats читается как нули и продолжает копиться',()=>{mem.clear();mem.set('bm-fame',JSON.stringify({'аня':{name:'Аня',total:500,wins:1,games:2}}));const o=F.fameOf('Аня');assert.deepEqual(o.feats,E.zeroFeats());assert.equal(o.botWin,0);
 rec([mk(0,'Аня',false),mk(1,'Боб',false)],null,0,{an:an({mono:{'0:g1':1}}),limit:18});assert.equal(F.fameOf('Аня').feats.monopolies,1);assert.equal(F.fameOf('Аня').games,3)});
t('новые медали партии попадают в строку',()=>{mem.clear();const rows=rec([mk(0,'Аня',false),mk(1,'Боб',false)],null,0,{an:an({mono:{'0:g1':1}}),limit:12});assert.ok(rows[0].nm.includes('g1')&&rows[0].nm.includes('f_monopolies_1')&&rows[0].nm.includes('f_fast_1'));assert.ok(!rows[1].nm.includes('f_fast_1'))});
t('гость записывает свою строку один раз: накопленное, подвиги, жетоны',()=>{mem.clear();const row={id:1,add:500,was:0,bonus:false,tok:12,feats:Object.assign(E.zeroFeats(),{deals:3}),botWin:0};
 assert.equal(F.fameGuest({name:'Боб'},row,false,'К:1'),true);assert.equal(F.fameGuest({name:'Боб'},row,false,'К:1'),false);const o=F.fameOf('Боб');assert.deepEqual([o.total,o.games,o.feats.deals],[500,1,3]);assert.equal(T.tokLoad().n,12);assert.ok(F.fameGuestNew('К:1').includes('f_deals_3'))});
t('сброс результата стирает и жетоны',()=>{mem.clear();T.tokAdd(30);F.resetFame('Аня');assert.equal(T.tokLoad().n,0)});
console.log('rewards: '+n+' проверок');
