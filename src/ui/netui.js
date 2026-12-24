/* Игра по сети: снимки и ходы гостей, окна комнаты, меню, приглашения, возврат в партию. */
import {S,NET,UI,set as setS} from '../state/store.js';
import {$,esc} from './dom.js';
import {sessionSaved,sessionForget,sessionRemember} from '../net/session.js';
import {netIsLocal,netTransport,netRandom} from '../net/transport.js';
import {seatOf,seatLeave,seatJoin,seatValid} from '../net/seats.js';
import {NETWORK_ENABLED,PLATFORM} from '../data/flags.js';
import {cells,OWN} from '../data/cells.js';
import {auStep} from '../rules/auction.js';
import {value,titleIdx,stageOf,alive,cur} from '../rules/math.js';
import {teleTargets,roll} from '../rules/land.js';
import {canBuild} from '../rules/actions.js';
import {buyCost} from '../rules/crisis.js';
import {seedOf} from '../rules/rng.js';
import {gameExtras,crisisPref} from '../state/options.js';
import {BLITZ_MODE,isBlitz} from '../data/rules.js';
import {tradable} from '../rules/trade.js';
import {isFace,avatarNo,isTok,tokenOf,facePic,COS,pickFace,cosSave,drawSlots,tokPic,pickToken,giveTokens,giveAvatars} from './cosmetics.js';
import {render} from './render.js';
import {resign,over} from './end.js';
import {throwDice} from './dice.js';
import {buildBoard} from './layout.js';
import {tradeUI,tradeAsk} from './trade.js';
import {debtUI} from './debt.js';
import {auDraw,auNext} from './auction.js';
import {askOwner,teleUI} from './dialogs.js';
import {fxBusy} from './fx.js';
import {nameLoad,nameSave} from '../state/settings.js';
import {MQ,TL} from './common.js';
import {PC} from '../data/game.js';
import {fameOf,isNewbie} from '../state/fame.js';
import {rawGet,rawSet} from '../state/storage.js';
import {HOWTO_TEXT} from '../data/howto.js';
import {infoBox} from './dialogs.js';
import {titleNo} from './fame.js';
import {newPlayer,startGame} from '../rules/start.js';
import {hooks} from '../rules/hooks.js';
import {netFill,netBeatSec,netStaleSec,netLostSec,netWaitSec,netClaimSec,netClaimStep,netClaimRetrySec,netAbsentSec,netPingSec,netNewbieExtra,MISS_MAX} from '../net/timing.js';
import {wakeOn,wakeOff} from '../net/wake.js';
import {turnLimit,actorOf,decisionKey,safeAction,pickBotNames} from '../net/watch.js';
import {BOT_NAMES} from '../data/botnames.js';
import {log} from '../rules/actions.js';
import {drawHome} from './home.js';
import {shareInvite,shareSupported} from './ads.js';
import {evStart,evEnd,evExit,evRematch,evRoom} from './events.js';
import {platBeforeGame} from './platform.js';
import {cleanName} from '../data/badwords.js';
/* ===== сетевая игра по комнатам. Ведущий (создатель комнаты) считает правила и ботов, гости шлют действия и рисуют снимок ===== */
/* транспорт, места и запись сеанса: src/net/ */
export const NET_BOTS=['Бот Вера','Бот Алия','Бот Арман','Бот Дана'];
export const roundText=()=>S.over||S.limit&&S.round>S.limit?'Партия окончена':'Круг '+S.round+(S.limit?' из '+S.limit:'');
export function netLabel(){return NET.on?' · комната '+NET.code+' · '+NET.status:''}
export function netSetStatus(s){if(NET.status===s)return;NET.status=s;const a=$('netStat');if(a)a.textContent=s;if(S&&$('rnd'))$('rnd').textContent=roundText()+netLabel()}
export const netSaved=()=>sessionSaved(netIsLocal());
export const netForget=sessionForget;
export function netRemember(){if(!NET.on||NET.gone||!NET.seats)return;if(S&&S.over)return netForget(NET.code);
 const seat=seatOf(NET.seats.list,NET.uid);if(seat<0)return;sessionRemember(NET.code,NET.host,seat,netIsLocal())}
/* открыта ли уже вкладка этого игрока в этом браузере: два ведущих одной комнаты быть не должно */
export const netPeer=NETWORK_ENABLED&&window.BroadcastChannel?new BroadcastChannel('bm-alive'):null;
if(netPeer)netPeer.onmessage=e=>{const m=e.data;if(m&&m.ask&&NET.on&&!NET.gone&&m.ask===NET.code&&m.uid===NET.uid)netPeer.postMessage({here:m.uid,code:NET.code})};
export function netAlive(code,uid){return new Promise(ok=>{if(!netPeer)return ok(false);const c=new BroadcastChannel('bm-alive');const done=v=>{clearTimeout(t);c.close();ok(v)};const t=setTimeout(()=>done(false),300);
 c.onmessage=e=>{if(e.data&&e.data.here===uid&&e.data.code===code)done(true)};c.postMessage({ask:code,uid})})}

/* ведущий: снимок состояния в комнату */
let netBeatT=null,netWatchT=null,netTickT=null,netQId=0,netPingT=null,netTurnT=null,netQListT=null;
let netTimer=null,netBusy=false,netAgain=false,netLast='';
export function netSnapshot(){if(!S)return null;return JSON.parse(JSON.stringify(Object.assign({},S,{cells:cells.map(c=>{const b=c.b||c;return[b.n,c.rn,c.pn,b.rv,!!c.fresh]})}),(k,v)=>k==='an'||k==='fameDone'||k[0]==='_'?undefined:v))}
/* таймеры сетевой игры заводятся только когда начался сетевой сеанс: локальная партия и тесты с поддельными часами их не видят */
export function netTimersStart(){if(netTurnT)return;netTurnT=setInterval(netTurnTick,250);netPingT=setInterval(netPing,netPingSec()*1000)}
export function netPublish(){netTimersStart();if(!NET.host||netTimer)return;netTimer=setTimeout(netFlush,60)}
export async function netFlush(){netTimer=null;if(!NET.on||!NET.t)return;if(netBusy){netAgain=true;return}
 const state=netSnapshot(),json=JSON.stringify([state,NET.seats]);if(json===netLast)return;netBusy=true;let wait=0;
 try{await NET.t.update(NET.code,Object.assign({state,seats:NET.seats,version:++NET.ver},netPubPatch(state)));netLast=json;netSetStatus('в сети');netRemember()}catch(e){if(e&&e.notHost){netBusy=false;return netDisplaced()}netSetStatus('переподключение');netAgain=true;wait=2000}
 netBusy=false;if(netAgain){netAgain=false;if(!netTimer)netTimer=setTimeout(netFlush,wait)}}

/* ведущий уходит со страницы: дописываем то, что ещё ждёт отправки */
export function netLastWord(){if(!NET.host||NET.gone||!NET.seats)return;const state=netSnapshot();if(JSON.stringify([state,NET.seats])===netLast)return;NET.t.update(NET.code,{state,seats:NET.seats,version:++NET.ver}).catch(()=>{})}

/* можно ли игроку номер from выполнить действие a прямо сейчас */
export function can(a,from){if(!S||S.over||UI.rolling||!a)return false;const q=S.ps[from];if(!q||q.bot||q.out)return false;
 const own=i=>!!S.own[i]&&S.own[i].o===from;
 if(S.debts&&S.debts.length){if(S.debts[0]!==from)return false;return a.t==='bankrupt'||a.t==='dsh'&&!!q.sh[a.i]||a.t==='dmg'&&own(a.i)&&!S.own[a.i].m&&!S.own[a.i].br||a.t==='dbr'&&own(a.i)&&S.own[a.i].br>0}
 if(S.phase==='auction'){const A=S.au;if(!A||A.cur!==from||!A.act.includes(from))return false;const nb=A.bid+auStep();if(q.cash<nb)return false;return a.t==='pass'||a.t==='bid'&&(a.amt===nb||a.amt===nb+40)&&q.cash>=a.amt}
 if(S.phase==='offer'){if(S.trq)return a.t==='tradeAns'&&S.trq.to===from;return a.t==='offer'&&!!S.own[S.offer]&&S.own[S.offer].o===from}
 if(from!==S.turn)return false;
 const ph=S.phase,manage=ph==='buy'||ph==='roll'||ph==='end',calm=ph==='roll'||ph==='end',rival=id=>{const r=S.ps[id];return!!r&&r!==q&&!r.out};
 switch(a.t){
  case'roll':return ph==='roll'&&!(a.one&&q.jail);
  case'bail':return ph==='roll'&&!!q.jail;
  case'card':return ph==='roll'&&!!q.jail&&q.free>0;
  case'buy':return ph==='buy'&&q.cash>=buyCost(S.offer);
  case'skip':return ph==='buy';
  case'take':case'notake':return ph==='take';
  case'stay':return ph==='tele';
  case'tele':return ph==='tele'&&teleTargets(q).includes(a.i);
  case'audit':return ph==='audit'&&rival(a.id);
  case'end':return ph==='end';
  case'mg':return manage&&own(a.i)&&!S.own[a.i].m&&!S.own[a.i].br;
  case'um':return manage&&own(a.i)&&!!S.own[a.i].m;
  case'build':return manage&&!!canBuild(q,a.i);
  case'sellbr':return manage&&own(a.i)&&S.own[a.i].br>0;
  case'sellco':return manage&&own(a.i);
  case'shares':{if(!manage||!Number.isInteger(a.n)||a.n===0||!OWN.includes(a.i))return false;return a.n>0?q.cash>=S.price[a.i]:(q.sh[a.i]||0)>0}
  case'use':return calm&&q.cards.includes(a.k)&&(a.k!=='frz'||rival(a.id));
  case'trade':{const T=a.T,r=S.ps[a.to];if(!calm||!rival(a.to)||!T||!Array.isArray(T.a)||!Array.isArray(T.b))return false;const sum=(v,max)=>Number.isInteger(v)&&v>=0&&v<=Math.max(0,max);
    return T.a.every(i=>tradable(r,i))&&T.b.every(i=>tradable(q,i))&&sum(T.ma,r.cash)&&sum(T.mb,q.cash)&&!!(T.a.length||T.b.length||T.ma||T.mb)}
 }
 return false}

/* ведущий: действия гостей */
/* uid: автор хода из строки moves (JWT) или id вкладки; содержимому action про автора не верим */
export function netMove(a,uid,id){if(!a||!NET.host||!uid)return;NET.seen[uid]=Date.now();if(a.t==='ping')return;
 /* Этап 24: действие применяется один раз (его id mid ставит отправитель) и номер последней строки moves уходит в снимок: новый ведущий начнёт с неё */
 if(a.mid){const D=NET.done||(NET.done=new Set());if(D.has(a.mid))return;D.add(a.mid);if(D.size>400)D.delete(D.values().next().value)}
 if(Number.isInteger(id)&&NET.seats&&!(NET.seats.lastMove>=id))NET.seats.lastMove=id;if(a.t==='join')return netSeat(a,uid);
 if(a.t==='leave'){if(S&&!S.over)return;if(seatLeave(NET.seats.list,uid)<0)return;if($('rmSeats'))$('rmSeats').textContent=netTable();netPublish();if(!S)netLobby();return}
 const s=NET.seats.list.find(x=>x&&x.uid===uid);if(!s||s.pid===undefined)return;
 if(a.t==='face'){if(S&&isFace(a.avatar)&&!S.ps.some(q=>q.id!==s.pid&&avatarNo(q)===a.avatar)){s.avatar=S.ps[s.pid].avatar=a.avatar;render();netPublish()}return}
 if(a.t==='skin'){if(S&&isTok(a.skin)&&!S.ps.some(q=>q.id!==s.pid&&tokenOf(q)===a.skin)){s.skin=S.ps[s.pid].token=a.skin;render();netPublish()}return}if(a.t==='resign'){resign(s.pid);return netPublish()}if(!can(a,s.pid))return netPublish();hooks.apply(a);netPublish()}
export function netSeat(a,uid){if(S||!seatJoin(NET.seats.list,uid,a,{tok:isTok,face:isFace}))return;netPublish();netLobby()}

/* гость: отправка действия и приём снимков */
export function netSend(a){if(NET.me===null)return;const m=$('modal');if(m.dataset.kind){m.querySelectorAll('button').forEach(b=>b.disabled=true);clearTimeout(netSend.t);netSend.t=setTimeout(()=>{NET.mkey='';netModal()},6000)}
 NET.t.send(NET.code,NET.me,Object.assign({mid:String(NET.uid||'').slice(-6)+Date.now().toString(36)+(netSend.n=(netSend.n||0)+1)},a)).catch(()=>netSetStatus('переподключение'))}
export function netRoom(r){netTimersStart();if(r&&r.seats){const hu=r.host_uid||(r.seats.host&&r.seats.host.uid)||'';if(hu)NET.hostUid=hu;else if(!NET.hostUid&&r.seats.list&&r.seats.list[0])NET.hostUid=r.seats.list[0].uid||''}
 if(!r||!r.seats||r.version<=NET.ver)return;NET.ver=r.version;NET.seats=r.seats;
 const s=r.seats.list.find(x=>x&&x.uid===NET.uid);NET.me=s&&s.pid!==undefined?s.pid:null;
 if(!r.state){netLobby();return}
 netRemember();if(r.state.over)netForget(NET.code);
 if(NET.me===null){netForget(NET.code);netOpen(`<h2>Партия уже началась</h2><p>В этой комнате для вас нет места.</p><button class="alt" id="netBack">Назад</button>`);$('netBack').onclick=netLeave;return}
 NET.next=r.state;netTake()}
export function netTake(){if(NET.anim||!NET.next)return;const st=NET.next;
 if(S&&(st.gid||0)!==(S.gid||0))netFresh();
 if(S&&st.spin&&st.spin.n>NET.spin){NET.spin=st.spin.n;NET.anim=true;throwDice(st.spin.one,st.spin.a,st.spin.b,()=>{NET.anim=false;netTake()});return}
 NET.next=null;netApply(st)}
export function netApply(st){const first=!S,keep=S?S.ps.map(q=>[q._last,q._d,q._t]):null;
 st.cells.forEach(([n,rn,pn,rv,fr],i)=>Object.assign(cells[i],{n,rn,pn,rv,fresh:fr}));delete st.cells;
 if(st.over)st.fameDone=[];
 if(first){setS(st);NET.spin=st.spin?st.spin.n:0;if(!NET.host)evStart('online_guest')}else{for(const k of Object.keys(S))if(!(k in st))delete S[k];Object.assign(S,st)}
 if(keep)S.ps.forEach((q,i)=>{if(keep[i])[q._last,q._d,q._t]=keep[i]});
 if(first){$('setup').hidden=true;$('netov').hidden=true;buildBoard();NET.trN=S.trRes?S.trRes.n:0;netRemember();if(!NET.host)netNewbieHint()}
 render();
 const R=S.trRes;if(R&&R.n!==NET.trN){NET.trN=R.n;const P=NET.pend;if(R.to===NET.me&&P){NET.pend=null;if(R.ok)$('modal').hidden=true;else tradeUI(S.ps[NET.me],S.ps[P.q],Object.assign(P.T,{msg:R.msg}))}}}

/* окна по снимку: каждое устройство видит только то, что адресовано ему */
export function netModal(){if(!NET.on||!S)return;const m=$('modal'),me=NET.me,q=S.ps[me];let want='',draw=null;
 if(S.over){want='over';draw=over}
 else if(S.debts&&S.debts[0]===me&&q&&q.cash<0&&!q.out){want='debt:'+q.cash;draw=debtUI}
 else if(S.phase==='auction'&&S.au&&S.au.cur!==undefined){const A=S.au;want='au:'+[A.i,A.bid,A.cur,A.lead,A.feed.length];draw=auDraw}
 else if(S.phase==='offer'){if(S.trq){if(S.trq.to===me){want='trq:'+JSON.stringify(S.trq);draw=()=>tradeAsk(S.ps[S.trq.from],q,S.trq.T)}}
   else if(S.own[S.offer]&&S.own[S.offer].o===me){want='offer:'+S.offer+':'+S.tk;draw=askOwner}}
 else if(S.phase==='tele'&&S.turn===me&&q&&!q.bot&&!fxBusy()){want='tele:'+S.round+':'+teleTargets(q);draw=teleUI}
 if(want){if(want!==NET.mkey||NET.hid!==want&&(m.hidden||$('mbody').firstChild!==NET.node)){NET.mkey=want;NET.hid='';m.dataset.kind=want;draw();NET.node=$('mbody').firstChild}}
 else if(NET.mkey){NET.mkey='';if(m.dataset.kind){m.dataset.kind='';m.hidden=true}}}
export function netActs(p){if(!NET.on||p.bot||p.id===NET.me)return;const a=$('acts');
 if(S.phase==='tele'||S.phase==='audit')a.innerHTML='<span class="hint wait">Ходит '+esc(p.name)+'…</span>';else a.querySelectorAll('button:not([data-a=auback])').forEach(b=>b.disabled=true);
 $('hint').textContent='Сейчас ходит '+p.name+'. Ваши кнопки станут активны в ваш ход.'}

/* меню и комната ожидания */
export function netOpen(html){const b=$('netbody'),head=()=>(b.querySelector('h2')||{}).textContent,was=head();b.innerHTML=html;$('netov').hidden=false;
 /* новый экран начинается сверху; перерисовка того же экрана прокрутку не сбивает */
 if(head()!==was)for(let e=b;e&&e!==document.body;e=e.parentElement)e.scrollTop=0}
/* выход в меню внутри страницы (без перезагрузки: страница может быть iframe площадки) */
export function netLeave(){evExit();wakeOff();netWaitNote(0);NET.gone=true;netForget(NET.code);clearInterval(netBeatT);clearInterval(netWatchT);clearInterval(netTickT);netQId++;
 try{if(NET.t)NET.t.close()}catch(e){}
 Object.assign(NET,{on:false,host:false,me:null,code:'',uid:'',t:null,seats:null,ver:0,status:'',mkey:'',spin:0,anim:false,next:null,pend:null,trN:0,pub:false,dead:false,gone:false,beatAt:0,seen:{},miss:{},tk:'',rep:false,hostUid:'',done:null,claimNext:0});clearInterval(netPingT);clearInterval(netTurnT);netPingT=null;netTurnT=null;netQuickStop();setTimeout(netCounter,300);
 netLast='';netAgain=false;clearTimeout(netTimer);netTimer=null;
 netFresh();$('netov').hidden=true;$('setup').hidden=false;drawHome()}
export const netSavedName=nameLoad;
export function netKeepName(v){nameSave(v)}
/* Этап 20: тексты ошибок сети. На площадке адрес сервера и технические сообщения не показываем: сетевой сбой = спокойное «Онлайн сейчас недоступен» */
export const NET_OFF='Онлайн сейчас недоступен';
export function netErrMsg(e){const m=String(e&&e.message||e||'');if(!PLATFORM)return m;
 if(/fetch|network|load failed|timeout|нет связи|не удалось войти|auth|supabase|https?:|wss?:|jwt|tls|ssl|cors|abort|socket/i.test(m))return NET_OFF;
 return m.replace(/(https?|wss?):\/\/\S+/gi,'').replace(/[a-z0-9-]+\.supabase\.(co|in)/gi,'').trim()}
export const netFail=e=>{const m=netErrMsg(e);return m===NET_OFF?m:'Не получилось: '+m};
export function netError(t){const e=$('netErr');if(e)e.textContent=t}
export function netMenu(code){netOpen(`<h2>Игра по сети</h2>
 <label class="nl">Ваше имя<input id="netName" maxlength="18" placeholder="Игрок" value="${esc(netSavedName())}"></label>
 <div class="nl">Ваша фишка<button type="button" class="pickb" id="netTk"></button></div>
 <h3>Создать комнату</h3>
 <label class="nl">Мест за столом<select id="netN"><option>2</option><option>3</option><option selected>4</option></select></label>
 <label class="nl">Длина партии<select id="netRounds">${$('rounds').innerHTML}</select></label>
 <label class="nc"><input type="checkbox" id="netBots" checked> Свободные места займут боты</label>
 <label class="nc"><input type="checkbox" id="netCrisis"${crisisPref()?' checked':''}> Кризисы рынка</label>
 <button class="gold" id="netCreate">Создать комнату</button>
 <h3>Войти по коду</h3>
 <label class="nl">Код комнаты<input id="netCode" maxlength="4" autocomplete="off" autocapitalize="characters" placeholder="4 символа" value="${esc(code||'')}"></label>
 <button class="gold" id="netFind">Войти</button>
 <p class="hint" id="netErr">${netIsLocal()?'Проверочный режим: комнаты видны только во вкладках этого браузера.':''}</p>
 <button class="alt" id="netOpenRooms">Открытые комнаты</button>
 <button class="alt" id="netBack">Назад</button>`);
 $('netOpenRooms').onclick=netQuickMenu;
 $('netRounds').value=$('rounds').value;netTkDraw();
 $('netBack').onclick=()=>{$('netov').hidden=true};$('netCreate').onclick=netCreate;$('netFind').onclick=netJoin}
export function netTkDraw(){const b=$('netTk');if(!b)return;
 if(!MQ.matches){b.innerHTML=facePic(COS.faces[0]);b.setAttribute('aria-label','Выбрать аватар');b.parentNode.firstChild.textContent='Ваш аватар';
  b.onclick=()=>pickFace(COS.faces[0],[],n=>{COS.faces[0]=n;cosSave();netTkDraw();drawSlots();const L=NET.on&&NET.seats&&NET.seats.list,k=L?seatOf(L,NET.uid):-1;if(k<0)return;
   if(NET.host){L[k].avatar=n;netPublish()}else NET.t.send(NET.code,k,{t:'join',seat:k,name:L[k].name,skin:COS.slots[0],avatar:n,total:L[k].total}).catch(()=>{})});return}
b.innerHTML=tokPic(COS.slots[0],PC[0]);b.setAttribute('aria-label','Выбрать фишку');b.onclick=()=>pickToken(COS.slots[0],[],t=>{COS.slots[0]=t;cosSave();netTkDraw();drawSlots();
 /* уже сидим за столом: сообщаем новый выбор ведущему */
 const L=NET.on&&NET.seats&&NET.seats.list,k=L?seatOf(L,NET.uid):-1;if(k<0)return;if(NET.host){L[k].skin=t;netPublish()}else NET.t.send(NET.code,k,{t:'join',seat:k,name:L[k].name,skin:t,avatar:COS.faces[0],total:L[k].total}).catch(()=>{})})}
export function netName(){let v=($('netName')?$('netName').value:'').trim().slice(0,18);if(PLATFORM)v=cleanName(v);if(v)netKeepName(v);return v}
export async function netCreate(){const btn=$('netCreate'),n=+$('netN').value,name=netName()||'Игрок 1',t=netTransport();
 btn.disabled=true;netError('Создаём комнату…');
 let uid;try{uid=await t.uid()}catch(e){btn.disabled=false;return netError(netFail(e))}
 const seats={list:Array.from({length:n},(_,k)=>k?null:{name,uid,skin:COS.slots[0],avatar:COS.faces[0],total:fameOf(name).total}),rounds:+$('netRounds').value,bots:$('netBots').checked,crisis:$('netCrisis').checked,real:$('names').value==='real'};

 try{for(let k=0;k<5;k++){const code=netRandom(4);if(!await t.create({code,host_uid:uid,state:null,seats,version:1}))continue;
   Object.assign(NET,{on:true,host:true,code,uid,t,seats,ver:1,status:'подключение',pub:false,gone:false,dead:false});await t.listen(code,{move:netMove,status:netSetStatus,ver:()=>NET.ver});netBeatStart();wakeOn();netLobby();evRoom('create');return}
  throw new Error('не удалось подобрать свободный код')}catch(e){btn.disabled=false;netError(netFail(e))}}
export async function netJoin(){const btn=$('netFind'),code=$('netCode').value.trim().toUpperCase(),t=netTransport();netName();
 if(!/^[A-Z2-9]{4}$/.test(code))return netError('Код состоит из 4 букв и цифр.');
 btn.disabled=true;netError('Ищем комнату…');
 try{const uid=await t.uid();const room=await t.get(code);if(!room||!room.seats)throw new Error('комната '+code+' не найдена');
  if(room.state&&seatOf(room.seats.list,uid)<0)throw new Error('партия в этой комнате уже началась');
  Object.assign(NET,{on:true,host:false,code,uid,t,me:null,ver:0,status:'подключение',pub:false,gone:false,dead:false});await t.listen(code,{room:netRoom,status:netSetStatus,ver:()=>NET.ver,beat:netBeatSeen});netWatchStart();netRoom(room);evRoom('join_code')}
 catch(e){btn.disabled=false;netError(netFail(e))}}
export const netLink=()=>location.href.split(/[?#]/)[0]+'?room='+NET.code+(netIsLocal()?'&local':'');
export const netInvite=()=>'Играем в Бизнес Мир. Код комнаты: '+NET.code;
/* копирование: буфер обмена, а где его нет, временное поле и execCommand */
export async function netCopyText(text){try{await navigator.clipboard.writeText(text);return true}catch(e){}
 const i=document.createElement('input');i.value=text;i.readOnly=true;i.style.cssText='position:fixed;top:0;left:0;opacity:0';document.body.appendChild(i);i.select();i.setSelectionRange(0,text.length);
 let ok=false;try{ok=document.execCommand('copy')}catch(e){}i.remove();return ok}
/* надпись «скопирована» держится 2 секунды и переживает перерисовку комнаты */
let netCopied={id:'',until:0};
export function netShareLabels(){for(const[id,text]of[['netShare','Поделиться'],['netCopy',PLATFORM?'Скопировать код':'Скопировать ссылку']]){const b=$(id);if(b)b.textContent=netCopied.id===id&&Date.now()<netCopied.until?(PLATFORM?'Код скопирован':'Ссылка скопирована'):text}}
export async function netCopyLink(id){if(!await netCopyText(PLATFORM?NET.code:netLink()))return netError(PLATFORM?'Не удалось скопировать. Назовите код комнаты другу вслух или перепишите его.':'Не удалось скопировать. Выделите ссылку ниже и скопируйте вручную.');
 netCopied={id,until:Date.now()+2000};netShareLabels();setTimeout(netShareLabels,2050)}
export async function netShare(){if(PLATFORM){if(!await shareInvite(netInvite()))netCopyLink('netShare');return}if(!navigator.share)return netCopyLink('netShare');
 try{await navigator.share({text:netInvite(),url:netLink()})}catch(e){if(!e||e.name!=='AbortError')netCopyLink('netShare')}}
export function netShareHtml(){const link=netLink(),u=encodeURIComponent(link),t=encodeURIComponent(netInvite());
 return`<div class="nshare">${PLATFORM&&!shareSupported()?'':'<button class="gold" id="netShare">Поделиться</button>'}<button class="alt" id="netCopy">Скопировать ссылку</button>${PLATFORM?'':`<a id="netTg" href="https://t.me/share/url?url=${u}&amp;text=${t}" target="_blank" rel="noopener">Telegram</a><a id="netWa" href="https://wa.me/?text=${encodeURIComponent(netInvite()+' '+link)}" target="_blank" rel="noopener">WhatsApp</a>`}</div>`}
export function netLobbyPub(){const L=NET.seats.list,extra=NET.seats.extra||0,mine=seatOf(L,NET.uid),left=Math.max(0,Math.ceil((NET.seats.deadline-Date.now())/1000));
 netOpen(`<h2>Ищем игроков</h2><p class="hint">Партия начнётся через <b id="netCount">${left}</b> с или когда ${extra?'придёт второй игрок':'соберутся четверо'}. Свободные места займут боты.</p>
 <div id="netSeats">${L.map((s,k)=>`<div class="ns"><i style="background:${PC[k]}"></i><span>${s?esc(s.name)+(k===mine?' (вы)':k===0?' (создатель)':''):'ждём игрока'}</span></div>`).join('')}${Array.from({length:extra},(_,k)=>`<div class="ns"><i style="background:${PC[L.length+k]}"></i><span>бот</span></div>`).join('')}</div>
 ${NET.host?'<button class="gold" id="netStart">Начать сейчас</button>':''}<p class="hint" id="netErr"></p><p class="hint">Связь: <span id="netStat">${esc(NET.status)}</span></p><button class="alt" id="netBack">Выйти из комнаты</button>`);
 $('netBack').onclick=NET.host?netLeave:netExit;if($('netStart'))$('netStart').onclick=netStart}
export function netLobby(){if(S)return;netRemember();if(NET.pub)return netLobbyPub();const L=NET.seats.list,mine=seatOf(L,NET.uid),typed=$('netSeatName')?$('netSeatName').value:netSavedName();
 const link=netLink();
 netOpen(`<h2>Комната <span id="netRoomCode">${esc(NET.code)}</span></h2>
 ${netShareHtml()}
 ${PLATFORM?'<p class="hint">Код комнаты для друзей: <b>'+esc(NET.code)+'</b>. Друг вводит его в окне «С друзьями».</p>':`<p class="hint">Код или ссылка для остальных: <a href="${esc(link)}" target="_blank" rel="noopener">${esc(link)}</a></p>`}
 ${NET.host?'':`<label class="nl">Ваше имя<input id="netSeatName" maxlength="18" placeholder="Игрок" value="${esc(typed)}"></label>`}
 ${NET.host?'':'<div class="nl">Ваша фишка<button type="button" class="pickb" id="netTk"></button></div>'}
 <div id="netSeats">${L.map((s,k)=>`<div class="ns"><i style="background:${PC[k]}"></i><span>${s?esc(s.name)+(k===mine?' (вы)':k===0?' (ведущий)':''):'свободно'}</span>${!s&&!NET.host?`<button class="sb" data-seat="${k}">${mine<0?'Занять':'Пересесть'}</button>`:''}</div>`).join('')}</div>
 ${NET.host?`<p class="hint">Партию считает ваше устройство: не закрывайте и не сворачивайте вкладку. ${NET.seats.bots?'Свободные места займут боты.':''}</p><button class="gold" id="netStart">Начать игру</button>`:`<p class="hint">${mine<0?'Выберите свободное место.':'Место занято за вами. Ждём, пока ведущий начнёт.'}</p>`}
 <p class="hint" id="netErr"></p><p class="hint">Связь: <span id="netStat">${esc(NET.status)}</span></p><button class="alt" id="netBack">Выйти из комнаты</button>`);
 $('netBack').onclick=NET.host?netLeave:netExit;if($('netStart'))$('netStart').onclick=netStart;netTkDraw();
 if($('netShare'))$('netShare').onclick=netShare;$('netCopy').onclick=()=>netCopyLink('netCopy');netShareLabels();
 $('netbody').querySelectorAll('[data-seat]').forEach(b=>b.onclick=()=>{let name=$('netSeatName').value.trim().slice(0,18);if(PLATFORM)name=cleanName(name);if(name)netKeepName(name);b.disabled=true;
  NET.t.send(NET.code,+b.dataset.seat,{t:'join',seat:+b.dataset.seat,name,skin:COS.slots[0],total:fameOf(name||'Игрок '+(+b.dataset.seat+1)).total,avatar:COS.faces[0]}).catch(e=>netError(netFail(e)))})}
/* кто сядет за стол в новой партии */
export const netTable=()=>{const L=NET.seats.list,men=L.filter(Boolean).map(s=>s.name),free=L.length-men.length,bots=(NET.seats.bots?free:0)+(NET.seats.extra||0);return'За столом: '+men.join(', ')+(bots?' и боты: '+bots:'')+(free&&!NET.seats.bots?'. Свободных мест: '+free:'')};
export function netStart(){const L=NET.seats.list,ps=[],used=new Set(),seatOf=[],bot=NET.seats.bot||{};
 const extra=NET.seats.extra||0,botNames=pickBotNames(L.filter(x=>!x).length+extra,L.filter(Boolean).map(x=>x.name),BOT_NAMES,Math.random);
 /* extra: боты сверх мест для людей (стол новичков) */
 Array.from({length:L.length+extra},(_,k)=>L[k]||null).forEach((s,k)=>{if(s)delete s.pid;if(!s&&!NET.seats.bots)return;let name=s?s.name:botNames.shift();while(used.has(name))name=name.slice(0,16)+' 2';used.add(name);const p=newPlayer(ps.length,name,!s,PC[k]);if(s){s.pid=p.id;const total=k?s.total||0:fameOf(name).total;p.title=titleIdx(total);p.stage=stageOf(total)}seatOf.push(k);ps.push(p)});
 if(ps.length<2)return netError('Нужно минимум 2 игрока: дождитесь второго или включите ботов.');
 giveTokens(ps,Object.fromEntries(ps.map(p=>[p.id,L[seatOf[p.id]]?L[seatOf[p.id]].skin:bot[seatOf[p.id]]])));
 {const was=NET.seats.botFace||{};giveAvatars(ps,Object.fromEntries(ps.map(p=>[p.id,L[seatOf[p.id]]?L[seatOf[p.id]].avatar:was[seatOf[p.id]]])))}
 NET.seats.bot={};NET.seats.botFace={};ps.forEach(p=>{const k=seatOf[p.id];if(L[k]){L[k].skin=p.token;L[k].avatar=p.avatar}else{NET.seats.bot[k]=p.token;NET.seats.botFace[k]=p.avatar}});
 NET.me=L.find(x=>x&&x.uid===NET.uid).pid;$('netov').hidden=true;$('setup').hidden=true;startGame(ps,NET.seats.rounds,NET.seats.real,gameExtras(NET.seats.crisis!==false,seedOf(NET.code+':'+(NET.seats.gid||0))));S.league=Math.max(0,titleNo(S.ps[NET.me]));
 /* номер партии в комнате: по нему гости понимают, что началась новая */
 S.gid=NET.seats.gid||0;NET.seats.tm=null;NET.miss={};NET.seen={};NET.tk='';NET.rep=false;netPublish();wakeOn();evStart('online_host');netHostHint();netNewbieHint()}
/* убрать всё от прошлой партии перед новой */
export function netFresh(){setS(null);UI.rolling=false;clearTimeout(hooks.botAct.w);clearTimeout(hooks.botAct.end);hooks.botAct.end=0;Object.assign(NET,{anim:false,spin:0,mkey:'',hid:'',pend:null,trN:0});$('modal').dataset.kind='';$('modal').hidden=true;$('peek').hidden=true;$('board').innerHTML='';if($('psum')){$('psum').innerHTML='';$('psum')._h=''}}
export function netRematch(rounds){if(!NET.host||!S||!S.over)return;const L=NET.seats.list;
 if(L.filter(Boolean).length<2&&!NET.seats.bots)return $('rmSeats').textContent='Нужно минимум 2 игрока: за столом никого не осталось.';
 NET.seats.rounds=rounds;NET.seats.gid=(NET.seats.gid||0)+1;evRematch();netFresh();netStart()}
/* «Выйти»: гость сообщает ведущему, чтобы тот освободил место */
export async function netExit(){if(!NET.host&&(NET.me!==null||NET.seats&&seatOf(NET.seats.list,NET.uid)>=0)){try{await Promise.race([NET.t.send(NET.code,NET.me,{t:'leave'}),new Promise(ok=>setTimeout(ok,1200))])}catch(e){}}netLeave()}
/* ===== публичные комнаты: быстрый поиск, сигнал хозяина, потеря хозяина ===== */
const NEWBIE_ROUNDS=8;
const netFree=()=>NET.seats.list.filter(x=>!x).length;
const netSleep=ms=>new Promise(ok=>setTimeout(ok,ms));
/* поля публичной комнаты для записи в базу; обычным комнатам их не пишем (колонок может не быть) */
export const netHumans=()=>NET.seats?NET.seats.list.filter(x=>x&&!x.rep).length:0;
export const netPubPatch=state=>Object.assign(NET.pub?{free_seats:netFree(),started:!!state}:{},NET.hum?{humans:netHumans()}:{});
/* хозяин: раз в несколько секунд обновляет комнату, база сдвигает updated_at; так гости видят, что он жив (в ожидании и в партии) */
export function netBeatStart(){clearInterval(netBeatT);if(!NET.host)return;
 netBeatT=setInterval(()=>{if(!NET.on||NET.gone||!NET.host||!NET.seats)return;NET.t.update(NET.code,Object.assign({seats:NET.seats},netPubPatch(S)))
  .catch(e=>{if(e&&e.notHost)netDisplaced()})},netBeatSec()*1000)}
export const netBeatSeen=()=>{NET.beatAt=Date.now();NET.claimNext=0};
/* гость: хозяин молчит слишком долго */
export function netWatchStart(){clearInterval(netWatchT);if(NET.host)return;NET.beatAt=Date.now();
 netWatchT=setInterval(()=>{if(!NET.on||NET.gone||NET.host||NET.dead)return;const age=(Date.now()-NET.beatAt)/1000;
  const lim=!S?netStaleSec():netLostSec();
  if(!S&&age>netStaleSec())netDead('Комната закрыта','Создатель комнаты не отвечает.');
  else if(S&&!S.over&&age>netLostSec())netDead('Партия завершена','Создатель партии не отвечает. Партия завершена.');
  else{const k=S&&!S.over?netClaimRank():-1,tried=(NET.claimNext||0)>0;
   netWaitNote(!(S&&S.over)&&age>netWaitSec()?(k>=0&&!tried?{kind:'pass',n:Math.max(0,Math.ceil(netClaimSec()+k*netClaimStep()-age))}:{kind:k>=0?'wait':'none',n:Math.max(1,Math.ceil(lim-age))}):0);
   if(S&&!S.over){const k=netClaimRank();if(k>=0&&age>netClaimSec()+k*netClaimStep()&&Date.now()>=(NET.claimNext||0))netClaim()}}},1000)}
/* Этап 24: перехват хоста. Очередь: первый человек по порядку мест ждёт netClaimSec, следующие на netClaimStep дольше. Заменённые ботом и сам хост в очереди не стоят. */
let netClaiming=false;
export function netClaimRank(){if(!NET.seats||NET.me===null||!S||!S.ps[NET.me]||S.ps[NET.me].bot||NET.rep)return -1;const L=NET.seats.list,hu=NET.hostUid||(L[0]&&L[0].uid);
 return L.filter(x=>x&&x.uid&&!x.rep&&x.pid!==undefined&&x.uid!==hu).findIndex(x=>x.uid===NET.uid)}
export async function netClaim(){if(netClaiming||NET.host||!NET.on||NET.gone||NET.dead||!S||S.over||!NET.t)return;netClaiming=true;
 try{const room=await NET.t.get(NET.code);if(!room||!room.seats||!NET.on||NET.host)return;
  const hu=room.host_uid||(room.seats.host&&room.seats.host.uid)||'';
  /* ведущий уже сменился: вызова нет, ждём снимков нового */
  if(hu&&NET.hostUid&&hu!==NET.hostUid){NET.hostUid=hu;NET.beatAt=Date.now();netRoom(room);return}
  if(!room.state||room.state.over)return;
  if(await NET.t.claimHost(NET.code))await netBecomeHost();else NET.claimNext=Date.now()+netClaimRetrySec()*1000}
 catch(e){NET.claimNext=Date.now()+netClaimRetrySec()*1000}finally{netClaiming=false}}
/* гость стал ведущим: берём последний снимок и места, место прежнего ведущего отдаём боту, запускаем ведущие механизмы */
async function netBecomeHost(){const t=NET.t,room=await t.get(NET.code);if(!room||!room.state||room.state.over||!room.seats)return;
 const L=room.seats.list,oldUid=NET.hostUid||(L[0]&&L[0].uid),old=L.findIndex(x=>x&&x.uid===oldUid),mine=L.findIndex(x=>x&&x.uid===NET.uid);if(mine<0)return;
 clearInterval(netWatchT);netWaitNote(0);
 const oldPid=old>=0?L[old].pid:undefined;
 room.seats.host={uid:NET.uid,seat:mine};
 Object.assign(NET,{host:true,hostUid:NET.uid,seats:room.seats,ver:Math.max(NET.ver,room.version)+5,miss:{},seen:{},tk:'',rep:false,done:new Set(),gone:false,dead:false});
 NET.seats.tm=null;netLast='';
 await t.listen(NET.code,{move:netMove,status:netSetStatus,ver:()=>NET.ver,since:room.seats.lastMove});
 netBeatStart();wakeOn();netRestore(room.state);
 log('Создатель комнаты ушёл, ведущим стал '+S.ps[NET.me].name+'.');
 if(oldPid!==undefined)netReplace(oldPid,'создатель комнаты ушёл');else{render();netPublish()}
 netHostHint()}
/* прежний ведущий вернулся после перехвата: запись отклонена, больше не публикуем, показываем «Вас заменил бот» */
export function netDisplaced(){if(!NET.host||NET.rep)return;NET.host=false;clearInterval(netBeatT);clearTimeout(netTimer);netTimer=null;NET.hostUid='';netReplacedNote()}
/* Этап 23: неблокирующая плашка у гостя, пока ведущий молчит дольше 15 с; пропадает сама, когда снимок пришёл. Без кнопок, клики проходят сквозь неё. */
/* тексты плашки в одном месте: pass - гость сам попытается стать ведущим, wait - попытка сделана, ждём, none - перехват невозможен; n - секунды */
export const netWaitText=(kind,n)=>(kind==='pass'?'Создатель комнаты не отвечает. Передаём управление... (ещё '+n+' с)':kind==='wait'?'Создатель комнаты не отвечает. Ждём... (ещё '+n+' с)':'Нет связи с создателем комнаты. Ждём... (ещё '+n+' с)');
export function netWaitNote(left){let e=$('netWait');if(!left){if(e)e.classList.remove('on');return}
 if(!e){e=document.createElement('div');e.id='netWait';e.setAttribute('role','status');document.body.appendChild(e)}
 e.textContent=netWaitText(left.kind,left.n);e.classList.add('on')}
/* Этап 23: подсказка ведущему, один раз за партию, не модальная */
export function netHostHint(){if(!NET.host||!S||!(MQ.matches||TL.matches)||NET.hintGid===(S.gid||0)+':'+NET.code)return;NET.hintGid=(S.gid||0)+':'+NET.code;
 let e=$('netHostHint');if(!e){e=document.createElement('div');e.id='netHostHint';e.setAttribute('role','status');document.body.appendChild(e)}
 e.textContent='Вы ведущий. Не сворачивайте игру надолго, иначе гости потеряют связь.';e.classList.add('on');clearTimeout(netHostHint.w);netHostHint.w=setTimeout(()=>e.classList.remove('on'),7000)}
function netDead(h,t){netWaitNote(0);if(S&&!S.over)evEnd('host_lost');NET.dead=true;$('modal').hidden=true;netOpen('<h2>'+h+'</h2><p>'+t+'</p><button class="gold" id="netBack">В меню</button>');$('netBack').onclick=netLeave}
/* экран ожидания публичной комнаты: обратный отсчёт; хозяин по окончании или при полном столе сам начинает партию */
export function netTickStart(){clearInterval(netTickT);if(!NET.pub)return;
 netTickT=setInterval(()=>{if(!NET.on||NET.gone||S||!NET.seats){clearInterval(netTickT);return}
  const left=Math.ceil((NET.seats.deadline-Date.now())/1000),el=$('netCount');if(el)el.textContent=Math.max(0,left);
  if(NET.host&&(left<=0||NET.seats.list.every(Boolean))){clearInterval(netTickT);netStart()}},300)}
export function netQuickMenu(){netOpen(`<h2>Открытые комнаты</h2><p class="hint">Найдём игроков без кода. Если никого нет, создадим комнату и подождём немного: пустые места займут боты.</p>
 <label class="nl">Ваше имя<input id="netName" maxlength="18" placeholder="Игрок" value="${esc(netSavedName())}"></label>
 <button class="gold" id="netQGo">Искать игроков</button><p class="hint" id="netErr"></p><div id="netRooms" hidden></div><button class="alt" id="netBack">Назад</button>`);
 $('netBack').onclick=()=>{netQuickStop();$('netov').hidden=true};$('netQGo').onclick=()=>{netQuickStop();platBeforeGame(netQuick)};
 netQuickStop();netListDraw();netQListT=setInterval(netListDraw,5000)}
function netQuickScreen(msg){netOpen('<h2>Ищем игроков</h2><p class="hint" id="netQMsg">'+esc(msg)+'</p><button class="alt" id="netBack">Отмена</button>');$('netBack').onclick=netLeave}
/* вход гостем в найденную комнату: свободное место берём случайное, ждём, пока хозяин подтвердит посадку; false, если не вышло (гонка за место) */
async function netTryJoin(code,name,q){const t=netTransport();
 try{const uid=await t.uid(),room=await t.get(code);if(q!==netQId||!room||!room.seats||room.state)return false;
  const fr=room.seats.list.map((x,k)=>x?-1:k).filter(k=>k>=0);if(!fr.length)return false;const k=fr[Math.floor(Math.random()*fr.length)];
  Object.assign(NET,{on:true,host:false,code,uid,t,me:null,ver:0,seats:null,status:'подключение',pub:true,gone:false,dead:false});
  await t.listen(code,{room:netRoom,status:netSetStatus,ver:()=>NET.ver,beat:netBeatSeen});netWatchStart();
  await t.send(code,k,{t:'join',seat:k,name,skin:COS.slots[0],avatar:COS.faces[0],total:fameOf(name).total});
  netRoom(room);
  for(let i=0;i<40;i++){if(q!==netQId)return false;if(NET.seats&&seatOf(NET.seats.list,uid)>=0){netTickStart();evRoom('quick_search');return true}await netSleep(100)}}catch(e){}
 clearInterval(netWatchT);try{t.close()}catch(e){}Object.assign(NET,{on:false,code:'',seats:null,ver:0,pub:false});return false}
/* создать свою публичную комнату: обычная на 4 места; стол новичков на 2 человека и 2 ботов, 8 кругов */
async function netPublicCreate(name,newbie,blitz){const t=netTransport(),uid=await t.uid();
 const n=newbie?2:4,seats={list:Array.from({length:n},(_,k)=>k?null:{name,uid,skin:COS.slots[0],avatar:COS.faces[0],total:fameOf(name).total}),rounds:newbie?NEWBIE_ROUNDS:blitz?BLITZ_MODE:+$('rounds').value||12,bots:true,crisis:true,real:$('names').value==='real',deadline:Date.now()+netFill()*1000,...(newbie?{newbie:true,extra:2}:{})};
 for(let k=0;k<5;k++){const code=netRandom(4);if(!await t.create({code,host_uid:uid,state:null,seats,version:1,is_public:true,free_seats:n-1,started:false,...(NET.hum?{humans:1}:{})}))continue;
  Object.assign(NET,{on:true,host:true,code,uid,t,seats,ver:1,status:'подключение',pub:true,gone:false,dead:false});
  await t.listen(code,{move:netMove,status:netSetStatus,ver:()=>NET.ver});netBeatStart();wakeOn();netLobby();netTickStart();evRoom('quick_search');return}
 throw new Error('не удалось подобрать свободный код')}
/* новичку подходит только стол новичков: в чужую большую и долгую партию его не сажаем */
async function netNewbieRoom(code){try{const r=await netTransport().get(code);return!!(r&&r.seats&&r.seats.newbie)}catch(e){return false}}
export async function netQuick(wantBlitz){const name=(netName()||netSavedName()||'Игрок').slice(0,18),q=++netQId,blitz=wantBlitz===true||!isNewbie()&&isBlitz($('rounds').value),newbie=!blitz&&isNewbie();netQuickScreen('Ищем открытую комнату…');
 /* на площадке счётчик при запуске не спрашивается: проверяем функции базы здесь, чтобы комната писала число людей */
 if(PLATFORM&&!NET.hum){try{const t=netTransport();await t.uid();if(await t.onlinePlayers()!==null)NET.hum=true}catch(e){}if(q!==netQId)return}
 for(let a=0;a<3;a++){let code=null;try{code=await netFindRoom(netTransport(),blitz);if(code&&newbie&&!await netNewbieRoom(code))code=null}catch(e){}if(q!==netQId)return;
  if(code){if(await netTryJoin(code,name,q))return;if(q!==netQId)return;netQuickScreen('Место уже занято, ищем заново…')}
  if(a<2)await netSleep(500);if(q!==netQId)return}
 netQuickScreen('Подходящих комнат нет, создаём свою…');
 try{await netPublicCreate(name,newbie,blitz)}catch(e){if(q===netQId){netOpen('<h2>Не получилось</h2><p class="hint">'+esc(netErrMsg(e))+'</p><button class="alt" id="netBack">В меню</button>');$('netBack').onclick=netLeave}}}
/* режим комнаты читается из её seats (без изменения базы); Блиц и обычные партии быстрый поиск не смешивает */
const roomModes=new Map();
async function netRoomBlitz(t,code){const r=await t.get(code);if(!r||!r.seats)return null;const b=isBlitz(r.seats.rounds);roomModes.set(code,b);return b}
async function netFindRoom(t,blitz){const best=await t.findPublicRoom();if(!best||await netRoomBlitz(t,best)===blitz)return best;
 for(const r of await t.listPublicRooms()||[])if(r.code!==best&&await netRoomBlitz(t,r.code)===blitz)return r.code;
 return null}
/* правила новичку: один раз на устройстве, в начале первой партии из быстрого старта (текст из data/howto.js) */
export function netNewbieHint(){if(!NET.pub||!isNewbie()||rawGet('bm-howto')==='1')return;rawSet('bm-howto','1');
 infoBox('<h2>Коротко о правилах</h2><div class="rl how">'+HOWTO_TEXT.split(/ (?=\d\) )/).map(x=>'<p>'+esc(x)+'</p>').join('')+'</div>')}
/* можно ли вернуться по записи: комната есть, партия не окончена, uid подходит (seatValid в net/seats.js) */
export async function netOffer(rec){const t=netTransport();let uid='';try{uid=await t.uid()}catch(e){}
 if(uid&&await netAlive(rec.code,uid))return false;
 try{if(!seatValid(rec,await t.get(rec.code),uid)){netForget(rec.code);return false}}catch(e){/* нет связи: всё равно предложим, проверим при нажатии */}
 if(S||NET.on)return true;
 netOpen(`<h2>Вернуться в комнату <span id="netRoomCode">${esc(rec.code)}</span>?</h2><p class="hint">${rec.host?'Вы вели эту партию: она продолжится с того же места.':'Ваше место за столом сохранено.'}</p><p class="hint" id="netErr"></p><button class="gold" id="netYes">Вернуться</button><button class="alt" id="netBack">Нет</button>`);
 $('netBack').onclick=()=>{netForget(rec.code);$('netov').hidden=true};$('netYes').onclick=()=>netReturn(rec);return true}
export async function netReturn(rec){const btn=$('netYes'),t=netTransport();btn.disabled=true;netError('Подключаемся…');
 try{const uid=await t.uid(),room=await t.get(rec.code);if(!seatValid(rec,room,uid)){netForget(rec.code);btn.remove();return netError('Этой комнаты больше нет или партия окончена.')}
  const base={on:true,host:!!rec.host,code:rec.code,uid,t,status:'подключение'};
  if(!rec.host){Object.assign(NET,base,{me:null,ver:0,pub:false,gone:false,dead:false});await t.listen(rec.code,{room:netRoom,status:netSetStatus,ver:()=>NET.ver,beat:netBeatSeen});netWatchStart();return netRoom(room)}
  /* ведущий. Версию берём с запасом: запись, отправленная перед перезагрузкой, могла ещё не дойти */
  Object.assign(NET,base,{seats:room.seats,ver:room.version+5,pub:!!room.is_public,gone:false,dead:false});await t.listen(rec.code,{move:netMove,status:netSetStatus,ver:()=>NET.ver});netBeatStart();wakeOn();
  netLast='';if(!room.state){netLobby();return netPublish()}
  netRestore(room.state)}
 catch(e){NET.on=false;if(btn.isConnected)btn.disabled=false;netError(netFail(e))}}
export function netRestore(st){st.cells.forEach(([n,rn,pn,rv,fr],i)=>Object.assign(cells[i],{n,rn,pn,rv,fresh:fr}));delete st.cells;if(st.over)st.fameDone=[];
 setS(st);UI.rolling=false;const s=NET.seats.list.find(x=>x&&x.uid===NET.uid);NET.me=s&&s.pid!==undefined?s.pid:0;
 $('setup').hidden=true;$('netov').hidden=true;buildBoard();render();netPublish();
 /* возобновляем то, что держалось на таймерах */
 if(S.debts&&S.debts.length)debtUI();
 else if(S.phase==='auction'&&S.au)auNext();
 else if(S.phase==='roll'&&S.spin&&!S.spin.done){const{one,a,b}=S.spin;S.spin.done=true;roll(one,a,b);if(alive().length<2)return over();render();if(cur().bot)hooks.botNext(750)}
 else if(S.phase!=='offer'&&cur().bot)hooks.botNext(750)}
/* вкладка вернулась из фона или появилась связь: переподписываемся и берём свежий снимок */
let netSyncing=false;
export async function netSync(){if(!NET.on||NET.gone||netSyncing)return;netSyncing=true;
 try{NET.beatAt=Date.now();NET.t.refresh();if(NET.host){netLast='';netPublish()}else{const room=await NET.t.get(NET.code);if(room)netRoom(room);netSetStatus('в сети')}}catch(e){netSetStatus('переподключение')}netSyncing=false}
export async function netBoot(link){const rec=netSaved();if(rec&&(!link||rec.code===link)&&await netOffer(rec))return;if(link&&!S&&!NET.on)netMenu(link)}
/* ===== таймер хода, замена ушедшего, сигнал гостя (этап 17) ===== */
/* гость раз в 15 с сообщает ведущему «я здесь»; ведущий по этому сигналу и по ходам видит, кто ушёл */
export function netPing(){if(!NET.on||NET.gone||NET.host||NET.me===null||!S||S.over||!NET.t)return;NET.t.send(NET.code,NET.me,{t:'ping'}).catch(()=>{})}
const mmss=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
/* надпись «Время» у всех: конец хода записывает ведущий в seats.tm, последние 10 секунд красные */
export function netTmDraw(){const e=$('netTm');if(!e)return;const tm=NET.on&&S&&!S.over&&NET.seats&&NET.seats.tm,q=tm&&S.ps[tm.pid];
 if(!q){e.hidden=true;return}const left=Math.max(0,Math.ceil((tm.end-Date.now())/1000));
 e.hidden=false;e.textContent=(tm.pid===NET.me?'Ваше время: ':'Время ('+q.name+'): ')+mmss(left);e.classList.toggle('warn',left<=10);e.classList.toggle('mine',tm.pid===NET.me)}
/* ведущий: игрок заменён ботом. Если он ждал ответа, сначала выполняем безопасное действие; долг заканчивается банкротством */
export function netReplace(pid,why){const q=S&&S.ps[pid];if(!q||q.bot||q.out)return;
 if(actorOf(S)===pid){const a=safeAction(S,pid)||{t:'bankrupt'};if(can(a,pid))hooks.apply(a)}
 if(q.out){NET.seats.tm=null;NET.tk='';return netPublish()}
 q.bot=true;const s=NET.seats.list.find(x=>x&&x.pid===pid);if(s)s.rep=true;
 log(q.name+': место перешло боту ('+why+')');NET.seats.tm=null;NET.tk='';render();netPublish();
 if(S.phase==='auction'&&S.au&&S.ps[S.au.cur]&&S.ps[S.au.cur].bot)auNext();else hooks.botNext(750)}
/* время вышло: безопасное действие тем же путём, что ход гостя; второй пропуск подряд отдаёт место боту */
export function netTimeout(pid){const q=S.ps[pid],a=safeAction(S,pid);NET.miss[pid]=(NET.miss[pid]||0)+1;NET.auto=true;
 if(NET.miss[pid]>=MISS_MAX)return netReplace(pid,'два пропуска хода подряд');
 log(q.name+' не успел: выполнено действие по умолчанию');
 if(a&&can(a,pid))hooks.apply(a);else NET.tk='';
 netPublish()}
function netReplacedNote(){evEnd('timeout');NET.rep=true;$('modal').hidden=true;
 if(NET.host){netOpen('<h2>Вас заменил бот</h2><p class="hint">Бот играет за вас. Не закрывайте вкладку: партию для остальных игроков считает ваше устройство.</p><button class="gold" id="netBack">Понятно</button>');$('netBack').onclick=()=>{$('netov').hidden=true}}
 else{netOpen('<h2>Вас заменил бот</h2><p class="hint">Вы долго не отвечали, поэтому за вас играет бот. Можно вернуться в меню.</p><button class="gold" id="netBack">В меню</button>');$('netBack').onclick=netLeave}}
/* каждые 250 мс у всех; решения принимает только ведущий */
export function netTurnTick(){if(!NET.on||NET.gone)return;netTmDraw();if(!S||S.over||!NET.seats)return;
 if(NET.me!==null&&S.ps[NET.me]&&S.ps[NET.me].bot&&!NET.rep&&!NET.dead)netReplacedNote();
 if(!NET.host||UI.rolling)return;const now=Date.now();
 for(const s of NET.seats.list){if(!s||s.pid===undefined||s.uid===NET.uid||s.rep)continue;const q=S.ps[s.pid];if(!q||q.bot||q.out)continue;
  if(NET.seen[s.uid]===undefined)NET.seen[s.uid]=now;if(now-NET.seen[s.uid]>netAbsentSec()*1000)return netReplace(s.pid,'нет связи')}
 const pid=actorOf(S),tm=NET.seats.tm;
 if(pid<0){if(tm){NET.seats.tm=null;NET.tk='';netPublish()}return}
 const key=decisionKey(S)+'|'+pid;
 if(key!==NET.tk){if(!NET.auto&&tm&&NET.miss[tm.pid])NET.miss[tm.pid]=0;NET.auto=false;NET.tk=key;NET.seats.tm={pid,end:now+(turnLimit(S)+(NET.seats.newbie&&S.round===1?netNewbieExtra():0))*1000};netPublish();return}
 if(tm&&now>=tm.end)netTimeout(pid)}
/* ===== открытые комнаты и счётчик игроков (этап 17) ===== */
export function netQuickStop(){clearInterval(netQListT);netQListT=null}
const secText=n=>n>0?'до старта '+n+' с':'скоро старт';
export async function netListDraw(){const box=$('netRooms');if(!box)return;let rooms=null,n=null,off=false;
 try{const t=netTransport();if(PLATFORM)await t.uid();rooms=await t.listPublicRooms();n=await t.onlinePlayers()}catch(e){off=PLATFORM}
 if(rooms){const t=netTransport();for(const r of rooms)if(!roomModes.has(r.code))try{await netRoomBlitz(t,r.code)}catch(e){}}
 const b=$('netRooms');if(!b)return;const onl=$('onl');
 if(off){b.hidden=true;if(onl)onl.hidden=true;netError(NET_OFF);return}
 if(rooms===null){b.hidden=true;if(onl)onl.hidden=true;return}NET.hum=true;
 if(PLATFORM&&onl&&n!==null){onl.hidden=false;onl.textContent='Сейчас играют: '+n}
 b.hidden=false;b.innerHTML='<h3>Открытые комнаты</h3>'+(n===null?'':'<p class="hint">Сейчас играют: <b>'+n+'</b></p>')+(rooms.length?rooms.map(r=>'<div class="nr"><span>'+(roomModes.get(r.code)?'<b class="bz">Блиц</b> ':'')+'Комната '+esc(r.code)+': людей '+(r.humans|0)+', свободно '+(r.free_seats|0)+'</span><span class="nt">'+secText(r.seconds_left|0)+'</span><button class="alt" data-room="'+esc(r.code)+'">Войти</button></div>').join(''):'<p class="hint">Открытых комнат пока нет: нажмите «Искать игроков», мы создадим свою.</p>');
 b.querySelectorAll('[data-room]').forEach(x=>x.onclick=()=>netJoinListed(x.dataset.room))}
async function netJoinListed(code){const name=(netName()||'Игрок').slice(0,18),q=++netQId;netQuickStop();netQuickScreen('Входим в комнату '+code+'…');
 if(await netTryJoin(code,name,q))return;if(q!==netQId)return;netQuickMenu();netError('Не получилось войти: место уже занято.')}
/* строка «Сейчас играют: N» в меню; нет функций в базе: строка прячется */
export async function netCounter(){const e=$('onl');if(!e)return;if(PLATFORM)return;/* Этап 20: на площадке вход в Supabase откладывается до первого сетевого действия, строка в меню появляется после открытия окна поиска (netListDraw) *//* автотесты не ходят в настоящий Supabase: библиотека берёт Math.random и сбила бы эталонный генератор */if(navigator.webdriver&&!netIsLocal())return;if(!$('setup')||$('setup').hidden)return;let n=null;try{n=await netTransport().onlinePlayers()}catch(e2){}
 if(n===null){e.hidden=true;return}NET.hum=true;e.hidden=false;e.textContent='Сейчас играют: '+n}
if(NETWORK_ENABLED){$('netBtn').hidden=false;$('netBtn').onclick=()=>netMenu();$('netQuick').hidden=false;$('netQuick').onclick=()=>platBeforeGame(netQuick);$('blitz').onclick=()=>platBeforeGame(()=>netQuick(true));$('setup').querySelector('.sdlg').classList.add('qs');$('go').className='alt';
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')netSync()});
 addEventListener('online',netSync);addEventListener('offline',()=>{if(NET.on)netSetStatus('переподключение')});
 addEventListener('pageshow',e=>{if(e.persisted)netSync()});netCounter();document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')netCounter()});addEventListener('pagehide',()=>{netRemember();netLastWord()});
 netBoot((new URLSearchParams(location.search).get('room')||'').toUpperCase().slice(0,4))}
else{if($('onl'))$('onl').remove();$('netBtn').remove();$('netQuick').remove();$('netov').remove()}
