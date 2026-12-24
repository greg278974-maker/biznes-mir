/* Статистика для админки (admin/, sql/stat.sql): заходы, партии по кругам, ошибки. Без имён: браузер обозначен случайным номером.
   Модуль только смотрит на состояние партии раз в секунду и ничего в игре не меняет; любая неудача отправки молча пропускается.
   Не пишет: площадка, автотесты, localhost (кроме window.BM_STAT_TEST) и браузер с отметкой bm-nostat (ставится в админке).
   main.js импортирует его первым, чтобы ловить ошибки остальных модулей. */
import {S,NET} from '../state/store.js';
import {PLATFORM} from '../data/flags.js';
import {worth} from '../rules/math.js';
import {rawGet,rawSet} from '../state/storage.js';

const uuid=()=>{const b=crypto.getRandomValues(new Uint8Array(16));b[6]=b[6]&15|64;b[8]=b[8]&63|128;
 return Array.from(b,x=>x.toString(16).padStart(2,'0')).join('').replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/,'$1-$2-$3-$4-$5')};
const cfg=window.BM_CONFIG||{},test=!!window.BM_STAT_TEST;
const on=!PLATFORM&&!!cfg.SUPABASE_URL&&!!cfg.SUPABASE_ANON_KEY&&(test||!navigator.webdriver&&!/^(localhost|127\.|192\.168\.|\[::1\]|$)/.test(location.hostname))&&rawGet('bm-nostat')!=='1';
const device=()=>!matchMedia('(pointer:coarse)').matches?'pc':Math.min(screen.width,screen.height)<600?'phone':'tablet';
const clip=(s,n)=>String(s||'').slice(0,n);
let vid='',sid='',ver='';
function put(k,o){if(!on)return;try{fetch(cfg.SUPABASE_URL+'/rest/v1/rpc/stat_put',{method:'POST',keepalive:true,headers:{apikey:cfg.SUPABASE_ANON_KEY,'content-type':'application/json'},
 body:JSON.stringify({p:Object.assign({k,vid,sid,device:device(),ver},o)})}).catch(()=>{})}catch(e){}}

/* откуда пришли: метка ссылки ?utm_source=, приглашение в комнату или сайт-источник (только имя сайта) */
function source(){const q=new URLSearchParams(location.search);if(q.get('utm_source'))return clip(q.get('utm_source'),60);if(q.get('room'))return'приглашение в комнату';
 try{const h=new URL(document.referrer).hostname;return h===location.hostname?'лендинг':h}catch(e){return''}}

/* время на странице считается, только пока вкладка открыта на экране */
let seen=0,since=0;
const secs=()=>Math.round((seen+(since?Date.now()-since:0))/1000);
const visit=()=>put('visit',{page:'game',sec:secs(),src:source(),lang:clip(navigator.language,10)});

/* ошибки: каждая один раз за заход, не больше десяти; чужие скрипты (расширения браузера) не считаются */
const errs=new Set();
const short=u=>clip(String(u||'').replace(location.origin,'').replace(/[?#].*$/,''),140);
function err(msg,src){msg=clip(msg,300);if(!msg||/ResizeObserver loop|^Script error/.test(msg)||errs.has(msg+src)||errs.size>=10)return;errs.add(msg+src);put('error',{msg,src})}
function onError(e){const t=e.target;
 if(t&&t!==window&&t.tagName){const u=t.src||t.href||'';if(u.startsWith(location.origin))err('Не загрузился файл',short(u));return}
 if(e.filename&&!e.filename.startsWith(location.origin))return;err(e.message,short(e.filename)+':'+(e.lineno||0)+':'+(e.colno||0))}
function onReject(e){const r=e.reason,st=String(r&&r.stack||'');if(/-extension:\/\//.test(st))return;const m=/(https?:[^\s()]+?):(\d+):(\d+)/.exec(st);
 err(r&&r.message||r,m?short(m[1])+':'+m[2]+':'+m[3]:'')}

/* партия: строка при старте, на каждом новом круге, в конце и при уходе со страницы.
   finish: доиграна, ended: завершена досрочно кнопкой, surrender: игрок сдался, bust: игрок разорился, а партия идёт дальше.
   Кто закрыл страницу, остаётся со статусом playing: админка считает такого ушедшим через полчаса тишины. */
let g=null;
const hash=t=>{let a=5381,b=52711;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);a=Math.imul(a,33)^c;b=Math.imul(b,31)^c}return(a>>>0).toString(36).padStart(7,'0')+(b>>>0).toString(36).padStart(7,'0')};
/* у всех участников сетевой партии номер одинаковый, код комнаты наружу не уходит */
const gameId=()=>NET.on?'n'+hash(NET.code+'|'+(S.gid||0)+'|'+(S.seed||0)):S.an?S.an.id:'';
const mode=()=>NET.on?(NET.host?'online_host':'online_guest'):S.ps.filter(q=>!q.bot).length>1?'hot':'bot';
function begin(id){const n=S.ps.filter(q=>!q.bot).length,m=mode();
 g={id,s:S,me:NET.on&&NET.me!==null?NET.me:Math.max(0,S.ps.findIndex(q=>!q.bot)),t:secs(),key:'',
  base:{gid:id,mode:m,lim:S.blitz?-1:S.limit||0,humans:n,bots:S.ps.length-n,crisis:!!S.crisisOn,league:S.league||0}}}
function gameNow(){const s=g.s,me=s.ps[g.me],o=Object.assign({},g.base,{round:Math.max(1,Math.min(s.round,s.limit||999)),sec:secs()-g.t,status:'playing'});
 const gaveUp=me&&me.out&&s.log.some(t=>String(t).includes(me.name+' сдаётся'));
 if(gaveUp&&(s.over||g.base.mode!=='hot'))o.status='surrender';else if(s.over)o.status=s.log.some(t=>String(t).startsWith('Партия завершена досрочно'))?'ended':'finish';else if(me&&me.out&&g.base.mode!=='hot')o.status='bust';
 if(s.over){const r=[...s.ps].sort((a,b)=>(a.out-b.out)||worth(b)-worth(a));if(o.status==='finish')o.won=r[0].bot?'bot':'human';if(me)o.place=r.indexOf(me)+1}
 return o}
function sendGame(force){if(!g)return;const o=gameNow(),key=o.status+o.round;if(!force&&key===g.key)return;g.key=key;put('game',o)}
function tick(){try{const id=S&&S.ps&&S.ps.length?gameId():'';
 if(g&&id===g.id)g.s=S;else{if(g&&g.s.over)sendGame();g=null;if(id&&!S.over)begin(id)}
 sendGame()}catch(e){}}

if(on){
 vid=rawGet('bm-vid')||'';if(!/^[0-9a-f-]{36}$/.test(vid)){vid=uuid();rawSet('bm-vid',vid)}
 sid=uuid();const js=document.querySelector('script[type=module][src]');ver=js?clip(short(js.src).split('/').pop(),40):'';
 if(!document.hidden)since=Date.now();
 addEventListener('error',onError,true);addEventListener('unhandledrejection',onReject);
 const hide=()=>{if(!since)return;seen+=Date.now()-since;since=0;visit();try{sendGame(true)}catch(e){}};
 document.addEventListener('visibilitychange',()=>{if(document.hidden)hide();else if(!since)since=Date.now()});
 addEventListener('pagehide',hide);addEventListener('pageshow',()=>{if(!since&&!document.hidden)since=Date.now()});
 visit();setInterval(tick,1000);setInterval(()=>{if(since)visit()},120000)}
