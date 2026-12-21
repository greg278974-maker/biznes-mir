/* Сетевой транспорт. Единый интерфейс (оба вида):
     uid()                   -> Promise<string>  постоянный идентификатор этого устройства (у Supabase из анонимного входа, у Local на вкладку)
     create(room)            -> Promise<bool>    новая комната {code,host_uid,state,seats,version}; false, если код занят
     get(code)               -> Promise<room|null>
     update(code,patch)      -> Promise          снимок партии и места (saveState); писать может только ведущий
     send(code,seat,action)  -> Promise          ход гостя (action без токенов: автора определяет сервер по JWT, Local по id вкладки)
     listen(code,handlers)   -> Promise          handlers.move(action,uid) только у ведущего, handlers.room(room) у гостей, status(text), ver()
     refresh(), close()
   Секретных токенов нет. Автор хода известен ТОЛЬКО по uid строки moves (Supabase) или uid сообщения (Local), содержимое action ему не верим. */
import {supaLib} from './supalib.js';
export const NET_CHARS='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const netRandom=n=>{const a=new Uint32Array(n);crypto.getRandomValues(a);return Array.from(a,v=>NET_CHARS[v%NET_CHARS.length]).join('')};
/* ?local принудительно включает проверочный режим; ?sb=test берёт config.test.js (тестовый проект, в git не входит), см. index.html */
export const netIsLocal=()=>{const c=window.BM_CONFIG;return!c||!c.SUPABASE_URL||!c.SUPABASE_ANON_KEY||new URLSearchParams(location.search).has('local')};
export const netIsTest=()=>new URLSearchParams(location.search).get('sb')==='test';
/* всё, что пришло из сети, чистим от разметки */
export const netClean=v=>JSON.parse(JSON.stringify(v===undefined?null:v),(k,x)=>typeof x==='string'?x.replace(/[<>"]/g,''):x);

/* Local: BroadcastChannel + localStorage, для проверки в двух вкладках без сети. opts.uid: свой id (в тестах); иначе id вкладки из sessionStorage */
export function LocalTransport(opts){opts=opts||{};let ch=null,h=null,code='';
 const key=c=>'bm-room-'+c;
 const read=c=>{try{return JSON.parse(localStorage.getItem(key(c)))}catch(e){return null}};
 let me=opts.uid||'';
 const myUid=()=>{if(me)return me;try{me=sessionStorage.getItem('bm-uid')||''}catch(e){}if(!me){me='L'+netRandom(14);try{sessionStorage.setItem('bm-uid',me)}catch(e){}}return me};
 const open=c=>{if(ch&&code===c)return;if(ch)ch.close();code=c;ch=new BroadcastChannel('bm-net-'+c);ch.onmessage=e=>{const m=e.data;if(!h||!m)return;if(m.k==='move'&&h.move)h.move(netClean(m.action),String(m.uid||''));if(m.k==='room'){if(h.beat)h.beat();if(h.room)h.room(netClean(m.room))}}};
 return{name:'local',
  async uid(){return myUid()},
  async create(room){const old=read(room.code);if(old&&Date.now()-old.t<864e5)return false;localStorage.setItem(key(room.code),JSON.stringify(Object.assign({t:Date.now()},room)));return true},
  async get(c){return netClean(read(c))},
  /* публичные комнаты: те же условия, что в find_public_room (sql/lobby.sql); t обновляется при каждом update, в том числе сигнале хозяина */
  async findPublicRoom(){let best=null;for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k||k.indexOf('bm-room-')!==0)continue;const r=read(k.slice(8));
   if(!r||!r.is_public||r.started||!(r.free_seats>0)||Date.now()-r.t>45000)continue;if(!best||r.free_seats<best.free_seats||r.free_seats===best.free_seats&&r.t>best.t)best=r}return best?best.code:null},
  /* список открытых комнат и счётчик игроков: те же условия, что в list_public_rooms и online_players (sql/lobby2.sql) */
  async listPublicRooms(){const out=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k||k.indexOf('bm-room-')!==0)continue;const r=read(k.slice(8));
   if(!r||!r.is_public||r.started||!(r.free_seats>0)||Date.now()-r.t>45000)continue;
   out.push({code:r.code,humans:r.humans|0,free_seats:r.free_seats|0,seconds_left:Math.max(0,Math.ceil((((r.seats&&r.seats.deadline)||0)-Date.now())/1000)),t:r.t})}
   return out.sort((a,b)=>a.free_seats-b.free_seats||b.t-a.t).slice(0,10).map(({t,...x})=>x)},
  async onlinePlayers(){let n=0;for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k||k.indexOf('bm-room-')!==0)continue;const r=read(k.slice(8));if(r&&Date.now()-r.t<=45000)n+=r.humans|0}return n},
  async update(c,patch){open(c);const cur=read(c);if(cur&&cur.host_uid&&cur.host_uid!==myUid()){const e=new Error('not host');e.notHost=true;throw e}const r=Object.assign(cur||{code:c},patch,{t:Date.now()});localStorage.setItem(key(c),JSON.stringify(r));ch.postMessage({k:'room',room:r})},
  async saveState(c,patch){return this.update(c,patch)},
  /* Этап 24: те же правила, что в sql/claim_host.sql: комната есть, вызывающий человек на месте, хост молчит дольше netHostSilentSec, строку берёт один */
  async claimHost(c){const r=read(c);if(!r||!r.seats)return false;const me=myUid();if(r.host_uid===me)return true;
   if(!(r.seats.list||[]).some(x=>x&&x.uid===me))return false;
   const quiet=(typeof window!=='undefined'&&+window.BM_HOSTSILENT_SECONDS>0?+window.BM_HOSTSILENT_SECONDS:20)*1000;if(Date.now()-r.t<quiet)return false;
   open(c);const nr=Object.assign({},r,{host_uid:me,t:Date.now()});localStorage.setItem(key(c),JSON.stringify(nr));const back=read(c);if(!back||back.host_uid!==me)return false;ch.postMessage({k:'room',room:nr});return true},
  async send(c,seat,action){open(c);ch.postMessage({k:'move',action,uid:myUid()})},
  async listen(c,handlers){open(c);h=handlers;if(h.status)h.status('в сети')},
  refresh(){if(!code)return;if(ch)ch.close();ch=null;open(code);if(h&&h.status)h.status('в сети')},
  close(){if(ch)ch.close();ch=null}}}


/* Supabase: анонимный вход (сессию хранит библиотека, uid стабилен между перезагрузками). deps.lib() -> объект с createClient (в тестах подставляется поддельный). */
export function SupabaseTransport(cfg,deps){deps=deps||{};let db=null,ch=null,timer=null,again=null,myUid='';
 const lib=deps.lib||supaLib;
 let d0=null;const client=async()=>{if(db)return db;const L=await lib();
  /* в тестовом режиме (?sb=test) сессия живёт в sessionStorage: каждая вкладка отдельный игрок */
  const auth={persistSession:true,autoRefreshToken:true};if(deps.sessionOnly)auth.storage=sessionStorage;
  const d=d0||(d0=L.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY,{auth,global:{fetch:(u,o)=>fetch(u,o&&o.method==='PATCH'&&String(o.body).length<30000?Object.assign({},o,{keepalive:true}):o)}}));
  let s=(await d.auth.getSession()).data;s=s&&s.session;
  if(!s){const r=await Promise.race([d.auth.signInAnonymously(),new Promise((_,no)=>setTimeout(()=>no(new Error('нет связи')),12000))]);if(r.error||!r.data||!r.data.user)throw new Error('не удалось войти: '+(r.error?r.error.message:'нет сеанса'));myUid=r.data.user.id}else myUid=s.user.id;
  return db=d};
 const must=r=>{if(r.error)throw new Error(r.error.message);return r.data};
 const t={name:'supabase',got:{realtime:0,poll:0},
  async uid(){await client();return myUid},
  async create(room){const d=await client();const r=await d.from('rooms').insert(Object.assign({},room,{host_uid:myUid}));if(r.error){if(r.error.code==='23505')return false;throw new Error(r.error.message)}return true},
  async get(c){const d=await client();return netClean(must(await d.from('rooms').select('code,host_uid,state,seats,version').eq('code',c).maybeSingle()))},
  /* строка чужая (хост перехвачен): политика rooms_update не даёт обновить ни одной строки, count=0 -> notHost */
  async update(c,patch){const d=await client();const r=await d.from('rooms').update(patch,{count:'exact'}).eq('code',c);must(r);if(r.count===0){const e=new Error('not host');e.notHost=true;throw e}},
  /* Этап 24: перехват хоста через функцию базы (sql/claim_host.sql); true только если host_uid стал нашим */
  async claimHost(c){const d=await client();const r=await d.rpc('claim_host',{p_code:c});if(r.error)throw new Error(r.error.message);return r.data===true},
  async findPublicRoom(){const d=await client();return must(await d.rpc('find_public_room'))||null},
  /* null, если функций ещё нет в базе (sql/lobby2.sql не применён): экран прячет блок */
  async listPublicRooms(){try{const d=await client();const r=await d.rpc('list_public_rooms');return r.error?null:r.data||[]}catch(e){return null}},
  async onlinePlayers(){try{const d=await client();const r=await d.rpc('online_players');return r.error||typeof r.data!=='number'?null:r.data}catch(e){return null}},
  async saveState(c,patch){return t.update(c,patch)},
  /* uid в строку хода ставит база из JWT (default auth.uid()); сами его не передаём */
  async send(c,seat,action){const d=await client();must(await d.from('moves').insert({room:c,seat,action}))},
  /* основной канал realtime; раз в 2,5 с подстраховка запросом, если realtime молчит */
  async listen(c,h){const d=await client();clearInterval(timer);const seen=new Set();let cursor=0,busy=false;
   if(h.move&&Number.isInteger(h.since))cursor=h.since;
   else if(h.move){const top=must(await d.from('moves').select('id').eq('room',c).order('id',{ascending:false}).limit(1));cursor=top[0]?top[0].id:0}
   const base=cursor;
   const move=(row,via)=>{if(row.id<=base||seen.has(row.id))return;seen.add(row.id);t.got[via]++;h.move(netClean(row.action),String(row.uid||''),row.id)};
   let lastUpd=null;const beat=v=>{if(h.beat&&v!==lastUpd){lastUpd=v;h.beat()}};
   const room=(row,via)=>{if(row)beat(row.updated_at);if(row&&row.seats&&row.version>h.ver()){t.got[via]++;h.room(netClean(row))}};
   const subscribe=()=>{if(ch)d.removeChannel(ch);const mine=ch=d.channel('bm-'+c+'-'+netRandom(4));
    if(h.move)ch.on('postgres_changes',{event:'INSERT',schema:'public',table:'moves',filter:'room=eq.'+c},p=>move(p.new,'realtime'));
    if(h.room)ch.on('postgres_changes',{event:'UPDATE',schema:'public',table:'rooms',filter:'code=eq.'+c},p=>room(p.new,'realtime'));
    mine.subscribe(s=>{if(s==='SUBSCRIBED'&&ch===mine)h.status('в сети')})};
   const poll=async()=>{if(busy)return;busy=true;try{
     if(h.move){const rows=must(await d.from('moves').select('id,uid,action').eq('room',c).gt('id',cursor).order('id'));for(const r of rows){cursor=r.id;move(r,'poll')}}
     if(h.room){const hd=must(await d.from('rooms').select('version,updated_at').eq('code',c).maybeSingle());
      if(hd){beat(hd.updated_at);if(hd.version>h.ver())room(must(await d.from('rooms').select('code,host_uid,state,seats,version,updated_at').eq('code',c).gt('version',h.ver()).maybeSingle()),'poll')}}
     h.status('в сети')}catch(e){h.status('переподключение')}busy=false};
   subscribe();timer=setInterval(poll,2500);again=()=>{subscribe();poll()}},
  refresh(){if(again)again()},
  close(){clearInterval(timer);if(db&&ch)db.removeChannel(ch);ch=null}};
 return t}
/* один транспорт на страницу: у Supabase одна сессия и один клиент */
let shared=null;
export const netTransport=()=>shared||(shared=netIsLocal()?LocalTransport():SupabaseTransport(window.BM_CONFIG,{sessionOnly:netIsTest()}));
