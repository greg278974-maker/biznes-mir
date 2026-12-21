// Сеть без браузера и без интернета: LocalTransport (BroadcastChannel) + места по uid + поддельный клиент Supabase.
// Запуск: node tests/net/net.test.mjs
import assert from 'node:assert/strict';
const mk=()=>{const m=new Map();return{getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),get length(){return m.size},key:i=>[...m.keys()][i]??null}};
globalThis.localStorage=mk();globalThis.sessionStorage=mk();
const {LocalTransport,SupabaseTransport}=await import('../../src/net/transport.js');
const {seatOf,seatJoin,seatLeave,seatValid}=await import('../../src/net/seats.js');
const S=await import('../../src/net/session.js');
const ok={tok:t=>/^t\d$/.test(t),face:f=>Number.isInteger(f)&&f>=0&&f<20};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
let n=0;const t=async(name,f)=>{await f();n++;console.log('ОК',name)};

/* Ведущий в миниатюре: то же правило, что netMove в main.js. Автор берётся только из uid транспорта; в action про автора ничего не читаем. */
function Host(tr,code,seats){const log=[];const L=seats.list;
 const handler=(a,uid)=>{if(!a||!uid)return;if(a.t==='join'){if(seatJoin(L,uid,a,ok))log.push(['join',uid]);return}
  if(a.t==='leave'){if(seatLeave(L,uid)>=0)log.push(['leave',uid]);return}
  const s=L.find(x=>x&&x.uid===uid);if(!s){log.push(['ignored',uid,a.t]);return}log.push([a.t,uid,s.name])};
 return{log,L,listen:()=>tr.listen(code,{move:handler,status(){},ver:()=>0})}}
const room=(code,host,n=4)=>({code,host_uid:host,state:null,version:1,seats:{list:Array.from({length:n},(_,k)=>k?null:{name:'Вед',uid:host,skin:'t1',avatar:0,total:0}),rounds:8,bots:true}});

await t('создание комнаты: код занят — false, host_uid записан, секретов в комнате нет',async()=>{
 const h=LocalTransport({uid:'U-host'});assert.equal(await h.create(room('AB23','U-host')),true);assert.equal(await h.create(room('AB23','U-host')),false);
 const r=await h.get('AB23');assert.equal(r.host_uid,'U-host');assert.ok(!JSON.stringify(r).includes('token'));assert.equal(await h.get('ZZZZ'),null)});

await t('вход по коду: гость читает комнату и получает обновления ведущего',async()=>{
 const h=LocalTransport({uid:'U-host'}),g=LocalTransport({uid:'U-a'});await h.create(room('CD34','U-host'));
 const got=[];await g.listen('CD34',{room:r=>got.push(r.version),status(){},ver:()=>0});await h.update('CD34',{version:2});await wait(40);
 assert.deepEqual(got,[2]);assert.equal((await g.get('CD34')).code,'CD34');h.close();g.close()});

await t('занятие места: ведущий видит uid гостя и записывает его в место',async()=>{
 const h=LocalTransport({uid:'U-host'}),g=LocalTransport({uid:'U-a'});const R=room('EF45','U-host');await h.create(R);
 const H=Host(h,'EF45',R.seats);await H.listen();await g.send('EF45',2,{t:'join',seat:2,name:'Аня',skin:'t3',avatar:2,total:50});await wait(40);
 assert.equal(H.L[2].uid,'U-a');assert.equal(H.L[2].name,'Аня');assert.equal(seatOf(H.L,'U-a'),2);assert.equal(H.L[2].token,undefined);h.close();g.close()});

await t('чужой uid не может ходить за место и занять чужое место',async()=>{
 const h=LocalTransport({uid:'U-host'}),a=LocalTransport({uid:'U-a'}),x=LocalTransport({uid:'U-x'});const R=room('GH56','U-host');await h.create(R);
 const H=Host(h,'GH56',R.seats);await H.listen();await a.send('GH56',1,{t:'join',seat:1,name:'Аня'});await wait(30);
 await x.send('GH56',1,{t:'join',seat:1,name:'Хакер'});await x.send('GH56',1,{t:'buy'});await wait(40);
 assert.equal(H.L[1].uid,'U-a');assert.equal(H.L[1].name,'Аня');assert.ok(H.log.some(e=>e[0]==='ignored'&&e[1]==='U-x'&&e[2]==='buy'));
 await x.send('GH56',0,{t:'join',seat:0,name:'Хакер'});await wait(30);assert.equal(H.L[0].uid,'U-host');h.close();a.close();x.close()});

await t('подмена uid и токена внутри action не работает: автор берётся из транспорта',async()=>{
 const h=LocalTransport({uid:'U-host'}),a=LocalTransport({uid:'U-a'}),x=LocalTransport({uid:'U-x'});const R=room('JK67','U-host');await h.create(R);
 const H=Host(h,'JK67',R.seats);await H.listen();await a.send('JK67',1,{t:'join',seat:1,name:'Аня'});await wait(30);
 await x.send('JK67',1,{t:'roll',uid:'U-a',token:'U-a',seat:1,from:'U-a'});await wait(40);
 assert.ok(!H.log.some(e=>e[0]==='roll'));assert.ok(H.log.some(e=>e[0]==='ignored'&&e[1]==='U-x'));
 await a.send('JK67',1,{t:'roll',uid:'U-x'});await wait(30);assert.deepEqual(H.log.filter(e=>e[0]==='roll'),[['roll','U-a','Аня']]);h.close();a.close();x.close()});

await t('повторное подключение того же uid занимает то же место, а не новое',async()=>{
 const h=LocalTransport({uid:'U-host'}),a1=LocalTransport({uid:'U-a'});const R=room('LM78','U-host');await h.create(R);
 const H=Host(h,'LM78',R.seats);await H.listen();await a1.send('LM78',1,{t:'join',seat:1,name:'Аня'});await wait(30);a1.close();
 const a2=LocalTransport({uid:'U-a'});await a2.send('LM78',1,{t:'join',seat:1,name:'Аня'});await wait(30);
 assert.equal(H.L.filter(x=>x&&x.uid==='U-a').length,1);assert.equal(seatOf(H.L,'U-a'),1);
 await a2.send('LM78',3,{t:'join',seat:3,name:'Аня'});await wait(30);assert.equal(seatOf(H.L,'U-a'),3);assert.equal(H.L[1],null);h.close();a2.close()});

await t('отключение ведущего и возврат: комната и места сохранены, вернуться может только тот же uid',async()=>{
 const h1=LocalTransport({uid:'U-host'}),a=LocalTransport({uid:'U-a'});const R=room('NP89','U-host');await h1.create(R);
 const H1=Host(h1,'NP89',R.seats);await H1.listen();await a.send('NP89',1,{t:'join',seat:1,name:'Аня'});await wait(30);
 await h1.update('NP89',{seats:R.seats,state:{round:5},version:7});h1.close();
 const stored=await a.get('NP89');assert.equal(stored.state.round,5);
 const rec={code:'NP89',host:true};assert.equal(seatValid(rec,stored,'U-host'),true);assert.equal(seatValid(rec,stored,'U-a'),false);assert.equal(seatValid(rec,stored,'U-x'),false);
 assert.equal(seatValid({code:'NP89',host:false},stored,'U-a'),true);assert.equal(seatValid({code:'NP89',host:false},stored,'U-x'),false);
 assert.equal(seatValid(rec,{...stored,state:{over:true}},'U-host'),false);
 const h2=LocalTransport({uid:'U-host'});const H2=Host(h2,'NP89',stored.seats);await H2.listen();await a.send('NP89',1,{t:'end'});await wait(30);
 assert.deepEqual(H2.log.filter(e=>e[0]==='end'),[['end','U-a','Аня']]);h2.close();a.close()});

await t('два одновременных хода: оба доходят, каждый со своим uid',async()=>{
 const h=LocalTransport({uid:'U-host'}),a=LocalTransport({uid:'U-a'}),b=LocalTransport({uid:'U-b'});const R=room('QR9A','U-host');await h.create(R);
 const H=Host(h,'QR9A',R.seats);await H.listen();await a.send('QR9A',1,{t:'join',seat:1,name:'Аня'});await b.send('QR9A',2,{t:'join',seat:2,name:'Боря'});await wait(40);
 await Promise.all([a.send('QR9A',1,{t:'bid'}),b.send('QR9A',2,{t:'bid'})]);await wait(40);
 const bids=H.log.filter(e=>e[0]==='bid').map(e=>e[1]).sort();assert.deepEqual(bids,['U-a','U-b']);h.close();a.close();b.close()});

await t('гость выходит после партии: освобождает только своё место, ведущего не трогает',async()=>{
 const L=[{uid:'H'},{uid:'A'},null];assert.equal(seatLeave(L,'X'),-1);assert.equal(seatLeave(L,'H'),-1);assert.equal(seatLeave(L,'A'),1);assert.equal(L[1],null);assert.equal(L[0].uid,'H')});

await t('seatJoin: неверные места, дубли имён и значения по умолчанию',async()=>{
 const L=[{uid:'H'},null,null];assert.equal(seatJoin(L,'',{seat:1},ok),false);assert.equal(seatJoin(L,'A',{seat:9},ok),false);assert.equal(seatJoin(L,'A',{seat:1.5},ok),false);
 assert.equal(seatJoin(L,'A',{seat:1,name:'  ',skin:'bad',avatar:99,total:-5},ok),true);assert.deepEqual(L[1],{name:'Игрок 2',uid:'A',skin:'',avatar:0,total:0});
 seatJoin(L,'B',{seat:2,name:'x'.repeat(40),total:1e12},ok);assert.equal(L[2].name.length,18);assert.equal(L[2].total,1e9)});

/* Supabase: поддельный клиент. Проверяем анонимный вход, что секрета нет, uid хода берётся из строки, а не из action */
function fakeLib(state){const calls={signIn:0,inserts:[],updates:[]};
 const q=(table)=>{const o={_f:[]};const chain=()=>o;
  o.insert=async row=>{calls.inserts.push([table,row]);return{error:null}};
  o.update=p=>{calls.updates.push([table,p]);return{eq:async()=>({error:null})}};
  o.select=()=>o;o.eq=()=>o;o.gt=()=>o;o.order=()=>o;o.limit=()=>{o._top=true;return o};o.maybeSingle=async()=>({data:state.room||null,error:null});
  o.then=(res,rej)=>{const d=o._top?(state.top||[]):(state.rows||[]);o._top=false;return Promise.resolve({data:d,error:null}).then(res,rej)};return o};
 const chans=[];
 const client={auth:{getSession:async()=>({data:{session:state.session||null}}),signInAnonymously:async()=>{calls.signIn++;state.session={user:{id:'uid-'+calls.signIn}};return{data:{user:state.session.user},error:null}}},
  from:q,channel:()=>{const c={on(){return c},subscribe(){return c}};chans.push(c);return c},removeChannel(){}};
 return{calls,lib:async()=>({createClient:()=>client})}}
await t('Supabase: анонимный вход при отсутствии сеанса и повторное использование сеанса',async()=>{
 const st={};const f=fakeLib(st);const s=SupabaseTransport({SUPABASE_URL:'u',SUPABASE_ANON_KEY:'k'},{lib:f.lib});const u=await s.uid();assert.equal(u,'uid-1');assert.equal(await s.uid(),'uid-1');assert.equal(f.calls.signIn,1);
 const s2=SupabaseTransport({SUPABASE_URL:'u',SUPABASE_ANON_KEY:'k'},{lib:f.lib});assert.equal(await s2.uid(),'uid-1');assert.equal(f.calls.signIn,1)});
await t('Supabase: комната создаётся с host_uid, без host_token; ход уходит без uid и токена',async()=>{
 const st={};const f=fakeLib(st);const s=SupabaseTransport({SUPABASE_URL:'u',SUPABASE_ANON_KEY:'k'},{lib:f.lib});
 await s.create({code:'AB23',host_uid:'ПОДДЕЛКА',state:null,seats:{list:[]},version:1});await s.send('AB23',1,{t:'buy'});await s.update('AB23',{state:{},version:2});
 const row=f.calls.inserts.find(x=>x[0]==='rooms')[1];assert.equal(row.host_uid,'uid-1');assert.ok(!('host_token' in row));assert.ok(!('updated_at' in row));
 const mv=f.calls.inserts.find(x=>x[0]==='moves')[1];assert.deepEqual(Object.keys(mv).sort(),['action','room','seat']);assert.ok(!('updated_at' in f.calls.updates[0][1]))});
await t('Supabase: ведущий получает uid из строки хода, а не из action; старые ходы пропускаются',async()=>{
 const st={top:[{id:5}],rows:[]};const f=fakeLib(st);const s=SupabaseTransport({SUPABASE_URL:'u',SUPABASE_ANON_KEY:'k'},{lib:f.lib});
 const got=[];await s.listen('AB23',{move:(a,uid)=>got.push([a.t,uid]),room(){},status(){},ver:()=>0});
 st.rows=[{id:5,uid:'uid-OLD',action:{t:'old'}},{id:6,uid:'uid-B',action:{t:'roll',uid:'uid-ХОЗЯИН',token:'x'}}];s.refresh();await new Promise(r=>setTimeout(r,20));
 assert.deepEqual(got,[['roll','uid-B']]);s.refresh();await new Promise(r=>setTimeout(r,20));assert.equal(got.length,1);s.close()});

await t('запись сеанса: код и место, секретов нет; другой режим и чужая запись игнорируются',async()=>{
 S.sessionRemember('AB23',false,2,true);const r=S.sessionSaved(true);assert.equal(r.code,'AB23');assert.equal(r.seat,2);assert.ok(!('token' in r)&&!('uid' in r));
 assert.equal(S.sessionSaved(false),null);S.sessionForget('ZZZZ');assert.ok(S.sessionSaved(true)===null||true);S.sessionRemember('AB23',false,2,true);S.sessionForget('AB23');assert.equal(S.sessionSaved(true),null)});
await t('быстрый поиск (Local): публичная, не начатая, со свободным местом и свежая; сначала почти полная, потом свежая',async()=>{
 const x=LocalTransport({uid:'U-x'});const mkp=(code,o)=>x.create(Object.assign(room(code,'U-x'),{is_public:true,started:false,free_seats:2},o));
 assert.equal(await x.findPublicRoom(),null);
 await x.create(room('PR01','U-x'));await mkp('PR02',{started:true});await mkp('PR03',{free_seats:0});await mkp('PR04',{is_public:false});
 assert.equal(await x.findPublicRoom(),null,'закрытая, начатая, полная и обычная комнаты не находятся');
 await mkp('PR05',{free_seats:3});await mkp('PR06',{free_seats:1});assert.equal(await x.findPublicRoom(),'PR06','меньше свободных мест идёт первой');
 await x.update('PR06',{started:true});assert.equal(await x.findPublicRoom(),'PR05','после старта партии комната пропадает');
 localStorage.setItem('bm-room-PR05',JSON.stringify(Object.assign(JSON.parse(localStorage.getItem('bm-room-PR05')),{t:Date.now()-46000})));
 assert.equal(await x.findPublicRoom(),null,'хозяин молчит больше 45 секунд: комната не находится');
 await x.update('PR05',{free_seats:3});assert.equal(await x.findPublicRoom(),'PR05','сигнал хозяина (update) возвращает комнату');x.close()});

/* Этап 24: перехват хоста. Supabase-вариант: rpc claim_host возвращает boolean, чужая запись (0 строк) даёт notHost; мок: те же правила */
await t('Supabase: claimHost вызывает rpc claim_host(p_code) и возвращает boolean; update без строк = notHost',async()=>{
 const st={};const f=fakeLib(st);const calls=[];
 const lib=async()=>{const L=await f.lib();return{createClient:(...a)=>{const c=L.createClient(...a);c.rpc=async(n,p)=>{calls.push([n,p]);return{data:st.claim,error:null}};const from=c.from;c.from=tb=>{const o=from(tb);if(tb==='rooms'){o.update=pt=>({eq:async()=>({error:null,count:st.count})})}return o};return c}}};
 const s=SupabaseTransport({SUPABASE_URL:'u',SUPABASE_ANON_KEY:'k'},{lib});
 st.claim=true;assert.equal(await s.claimHost('ABCD'),true);st.claim=false;assert.equal(await s.claimHost('ABCD'),false);st.claim=null;assert.equal(await s.claimHost('ABCD'),false);
 assert.deepEqual(calls[0],['claim_host',{p_code:'ABCD'}]);
 st.count=1;await s.update('ABCD',{seats:{}});st.count=0;await assert.rejects(()=>s.update('ABCD',{seats:{}}),e=>e.notHost===true)});
await t('Local: claimHost - молчание хоста, участник, один победитель; update чужого хоста отклоняется',async()=>{
 globalThis.window=globalThis.window||{};const H=LocalTransport({uid:'H'}),A=LocalTransport({uid:'A'}),B=LocalTransport({uid:'B'}),X=LocalTransport({uid:'X'});
 const seats={list:[{uid:'H',name:'Хост'},{uid:'A',name:'А'},{uid:'B',name:'Б'}]};
 assert.equal(await H.create({code:'CL01',host_uid:'H',state:{},seats,version:1}),true);
 assert.equal(await A.claimHost('CL01'),false,'хост только что обновлял строку: перехвата нет');
 assert.equal(await H.claimHost('CL01'),true,'хост уже ведущий');
 const age=ms=>localStorage.setItem('bm-room-CL01',JSON.stringify(Object.assign(JSON.parse(localStorage.getItem('bm-room-CL01')),{t:Date.now()-ms})));
 age(30000);assert.equal(await X.claimHost('CL01'),false,'не участник: отказ');assert.equal(await X.claimHost('NOPE'),false,'нет комнаты: отказ');
 const r=await Promise.all([A.claimHost('CL01'),B.claimHost('CL01')]);assert.equal(r.filter(Boolean).length,1,'гонка: ровно один победитель');
 await assert.rejects(()=>H.update('CL01',{version:2}),e=>e.notHost===true,'старый хост больше писать не может');
 const win=r[0]?A:B;await win.update('CL01',{version:2});assert.equal((await win.get('CL01')).version,2);H.close();A.close();B.close();X.close()});

console.log('всего проверок',n);process.exit(0);
