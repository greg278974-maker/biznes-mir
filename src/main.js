import {netRandom,netIsLocal,netTransport} from './net/transport.js';
import {seatOf,seatJoin,seatLeave,seatValid} from './net/seats.js';
import {sessionSaved,sessionForget,sessionRemember} from './net/session.js';
import {sndLoad,sndSave,cosLoad,cosSave as cosSaveS,animLoad,animSave,autoLoad,autoSave,themeSave,viewLoad,viewSave,nameLoad,nameSave} from './state/settings.js';
import {saveRead,saveWrite,saveClear,archRead,archPush} from './state/save.js';
import {fameLoad,fkey,fameOf,fameRecord,fameGuest} from './state/fame.js';
import {AN} from './rules/stats.js';
import {startGame,newPlayer} from './rules/start.js';
import {installBots} from './bots/install.js';
import {botStep,botRoll} from './bots/bot.js';
import {debtSettle,sellShares,bankrupt,endGame as endGameRules,resign as resignRules} from './rules/debt.js';
import {tradable,tradesLeft,tradeNote,proposeTrade,tradeAnswer,tradeDesc,doTrade} from './rules/trade.js';
import {EV,CASES,richest,audit,teleAhead,teleTargets,teleRandom,teleport,moveTo,land,roll,step} from './rules/land.js';
import {buy,take,answer} from './rules/buy.js';
import {auStep,startAuction,auNextStep,auRaise,auPass,auEnd} from './rules/auction.js';
import {afterLand,nextTurn,startTurn} from './rules/turn.js';
import {rotName,rotSet,rotUsed,rotPool,rotAllowed,rotReplace,rotateRound,rotate,newsEff,newsAdd,applyNews} from './rules/rotation.js';
import {rnd} from './rules/rng.js';
import {trade,anSnap,anLog,log,gain,mvAdd,goBust,pay,mortgage,unmortgage,passStart,toJail,giveCard,cardCost,useCard,canBuild,build,sellBr,sellCo} from './rules/actions.js';
import {hooks} from './rules/hooks.js';
import {coVal,money,fmt,cellInfo,cur,alive,value,shareVal,worth,brCount,groupOwned,factor,TR_RENT,priced,rentOf,mgVal,umVal,liquid,clampPrice,titleOf,nextTitle,titleIdx,stageOf} from './rules/math.js';
import {S,NET,UI,FX,PERF,GREY,TFLY,set as setS} from './state/store.js';
import {CORNER} from './data/corner.js';
import {animMode,fxProbe} from './ui/anim.js';
import {cellPos,lanePos,side,rowOf,shade} from './ui/board.js';
import {buildBoard,cornerClip,relayout} from './ui/layout.js';
import {card,peek,peekClose} from './ui/cards.js';
import {logWindow,mePlace,newsBar,newsOpen} from './ui/panels.js';
import {render} from './ui/render.js';
import {over,endGame,resign} from './ui/end.js';
import {tapeMoving,tapeOn,tapeStop,tapeSync,tapeWait} from './ui/tape.js';
import {titleNo,stageNo,frameId,ava,emblem,leagueLine,drawFame,titleBar} from './ui/fame.js';
import {auNext,auDraw} from './ui/auction.js';
import {debtUI} from './ui/debt.js';
import {tradeUI,tradeAsk,tradeRow} from './ui/trade.js';
import {infoBox,askOwner,waiting,modalClose,teleClose,teleUI,teleSync,modalInfo,ask,gameBox} from './ui/dialogs.js';
import {anRec,anArchive,anon,anSend,devPanel} from './ui/analytics.js';
import {DROT,dRot,cubeHTML,setDie,burst,spin,throwDice} from './ui/dice.js';
import {bldBox,bldDraw,bldBuild,bldGone,bldFinish,lift} from './ui/buildings.js';
import {FX_WAIT,fxWait,fxBusy,cellName,fxCollect,fxRun,fxSkip,fxStop,fxReveal,fxTokens,fxMove,fxEffects,fxMoney,fxBust,fxHit,fxBox,fxRow,fxCaption} from './ui/fx.js';
import {$,esc} from './ui/dom.js';
import {MQ,TP,TL,LS,STILL,myTurn,viewer,rentOfSafe} from './ui/common.js';
import {COS,OPT,BAD,cosSave,sprite,tokPic,tokenOf,avatarNo,isTok,isFace,initial,facePic,piece,preloadGame,giveTokens,giveAvatars,pickToken,pickFace,drawSlots,drawOpts,autoOn} from './ui/cosmetics.js';
import {PUBLIC_NAMES} from './data/flags.js';
import {TRADE_LIMIT,PC,TOKEN_H,CAT,FIG_W,FACES,THEMES,TITLES,TITLE_TO,BOT_NAMES,UT_X} from './data/game.js';
import {M,EV_TEXT,CASES_TEXT,CARDS} from './data/events.js';
import {PUB,ROTATE_EVERY,ROTATE_COUNT,ROTATE_PRICE_VAR,BENCH,PUB_CODE,POOL} from './data/companies.js';
import {NEWS_T,NEWS_PCT,NEWS_KEEP,NEWS_OWNED,NEWS_START,NEWS_ROTATE_MS} from './data/news.js';
import {G} from './data/board.js';
import {cells,OWN} from './data/cells.js';
/* NETWORK_ENABLED: false полностью убирает сетевую игру (для сборки под Яндекс Игры) */
const NETWORK_ENABLED=true;


{
let snd=sndLoad();
let AC=null;function tone(f,d,t,v,dl){if(!snd)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();const o=AC.createOscillator(),g=AC.createGain();o.type=t||'sine';o.frequency.value=f;const st=AC.currentTime+(dl||0);g.gain.setValueAtTime(0.0001,st);g.gain.exponentialRampToValueAtTime(v||.08,st+.012);g.gain.exponentialRampToValueAtTime(.0001,st+d);o.connect(g);g.connect(AC.destination);o.start(st);o.stop(st+d+.03)}catch(e){}}
const SFX={dice:()=>{for(let k=0;k<9;k++)tone(240+Math.random()*560,.04,'square',.03,k*.06)},land:()=>{tone(180,.07,'triangle',.12);tone(140,.09,'triangle',.1,.09);tone(320,.04,'square',.03,.16)},dbl:()=>{[784,988,1175,1568].forEach((f,k)=>tone(f,.16,'triangle',.08,k*.07))},deal:()=>{tone(1047,.1,'triangle',.09);tone(1319,.1,'triangle',.09,.08);tone(1568,.3,'triangle',.1,.16);for(let k=0;k<5;k++)tone(2600+Math.random()*900,.05,'sine',.03,.2+k*.05)},coin:()=>{tone(1568,.08,'sine',.07);tone(2093,.22,'sine',.07,.07)},bid:()=>{tone(880,.06,'triangle',.06);tone(1175,.09,'triangle',.06,.05)},gavel:()=>{tone(150,.12,'square',.06);tone(110,.18,'triangle',.1,.02)},buy:()=>{tone(1318,.12,'triangle',.09);tone(1760,.28,'triangle',.09,.09)},pay:()=>{tone(233,.16,'sawtooth',.035);tone(175,.24,'sawtooth',.035,.1)},card:()=>{tone(660,.1,'sine',.07);tone(990,.16,'sine',.07,.08)},bust:()=>{[392,330,262,196].forEach((f,k)=>tone(f,.28,'triangle',.08,k*.15))},win:()=>{[523,659,784,1047].forEach((f,k)=>tone(f,.3,'triangle',.08,k*.12))}};







let tab='my',busy=false;
installBots();Object.assign(hooks,{abbr:c=>abbr(c),rentFree:(i,p)=>rentFree(i,p),cmoney:v=>cmoney(v),netSend:a=>netSend(a),autoSync:()=>autoSync(),dockFit:()=>dockFit(),netActs:p=>netActs(p),netLabel:()=>netLabel(),roundText:()=>roundText(),clearSave:()=>clearSave(),netExit:()=>netExit(),netRematch:n=>netRematch(n),netTable:()=>netTable(),relayout:()=>relayout(),iconSvg:t=>iconSvg(t),card:i=>card(i),logWindow:n=>logWindow(n),mePlace:()=>mePlace(),sndLabel:()=>sndLabel(),dispatch:a=>dispatch(a),netModal:()=>netModal(),tapeMoving:()=>tapeMoving(),netPublish:()=>netPublish(),modalClose:()=>modalClose(),tapeStop:()=>tapeStop(),net:NET,teleClose:()=>teleClose(),auDraw:()=>auDraw(),endGame:()=>endGame(),tradeAsk:(p,q,T)=>tradeAsk(p,q,T),askOwner:()=>askOwner(),auNext:()=>auNext(),saveGame:()=>saveGame(),closeModal:()=>{$('modal').hidden=true},sfxLater:(n,ms)=>setTimeout(SFX[n],ms),render:()=>render(),botNext:ms=>setTimeout(botAct,ms),over:()=>over(),anArchive:f=>anArchive(f),sfx:(n,...a)=>SFX[n](...a),anNames:()=>$('names')?$('names').value:'',fameTotal:n=>fameOf(n).total,gameBoard:()=>{$('setup').hidden=true;buildBoard()},debtUI:()=>debtUI(),clearPick:()=>{UI.pick=null}}); /* выбранный приём ждёт цель: только на этом устройстве */


/* setup */
/* окно со справкой поверх всего: правила, зал славы, приёмы */
$('rulesBtn').onclick=()=>infoBox('<h2>Правила</h2><p class="rtext">'+$('rules').innerHTML+'</p>');
$('fameBtn').onclick=()=>infoBox($('fame').innerHTML);
if(PUBLIC_NAMES){document.body.classList.add('pub');const row=$('names').closest('.row');row.nextElementSibling.nextElementSibling.remove();row.style.display='none'}
const defs=[['Игрок','h'],['Бот Алия','b'],['Бот Арман','b'],['','x']];
$('slots').innerHTML=defs.map((d,k)=>`<div class="row"><button type="button" class="pickb" id="tk${k}" style="--pc:${PC[k]}"></button><span class="nmw"><input id="nm${k}" value="${d[0]}" placeholder="Игрок ${k+1}"><span class="nmt" id="tt${k}"></span></span><select id="ty${k}"><option value="h"${d[1]==='h'?' selected':''}>Человек</option><option value="b"${d[1]==='b'?' selected':''}>Бот</option><option value="x"${d[1]==='x'?' selected':''}>Пусто</option></select></div>`).join('');
$('slots').addEventListener('change',drawSlots);$('slots').addEventListener('input',drawSlots);
$('quick').onclick=()=>{['h','b','b','x'].forEach((v,k)=>{$('ty'+k).value=v});$('rounds').value='12';drawSlots();$('go').click()};
$('setOptBtn').onclick=()=>{drawOpts();$('optov').hidden=false};
$('cardQ').onclick=e=>{e.stopPropagation();infoBox('<h2>Приёмы</h2><p>Приём можно сыграть в свой ход, он стоит 10% ваших наличных (минимум $20 000). Новый выдаётся на каждом Старте, держать можно до трёх.</p>'+Object.values(CARDS).map(([n,d])=>'<p><b>'+n+'.</b> '+d+'</p>').join(''))};
$('optBtn').onclick=e=>{e.stopPropagation();drawOpts();$('optov').hidden=false};$('optov').onclick=e=>{if(e.target.id==='optov'||e.target.id==='optX')$('optov').hidden=true};
$('slots').addEventListener('click',e=>{const b=e.target.closest('.pickb');if(!b)return;const k=+b.id.slice(2);
 if(!MQ.matches)return pickFace(COS.faces[k],[0,1,2,3].filter(j=>j!==k&&$('ty'+j).value==='h').map(j=>COS.faces[j]),n=>{COS.faces[k]=n;cosSave();drawSlots()});
 const taken=[0,1,2,3].filter(j=>j!==k&&$('ty'+j).value==='h').map(j=>COS.slots[j]);
 pickToken(COS.slots[k],taken,t=>{COS.slots[k]=t;cosSave();drawSlots()})});
drawSlots();drawOpts();
drawFame();sndLabel();$('sndBtn').onclick=()=>{snd=!snd;sndSave(snd);sndLabel();if(snd)SFX.card()};
{const sv=saveRead();
 if(sv&&sv.S&&!!sv.pub===PUBLIC_NAMES&&sv.cells&&sv.cells.length===cells.length){const b=$('resume');b.hidden=false;b.classList.replace('alt','gold');$('go').classList.replace('gold','alt');$('go').parentNode.prepend(b);$('overwrite').hidden=false;const d=new Date(sv.t);b.textContent='Продолжить партию: круг '+sv.S.round+' · '+d.toLocaleString('ru-RU',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
  b.onclick=()=>{sv.cells.forEach(([n,rn,pn,rv,fr],i)=>{Object.assign(cells[i],{n,rn,pn,rv,fresh:fr})});setS(sv.S);if(S.phase0){S.phase=S.phase0;delete S.phase0}$('setup').hidden=true;buildBoard();render();const p=cur();if(S.debts&&S.debts.length)debtUI();else if(S.phase==='offer')askOwner();else if(S.phase==='auction'&&S.au){UI.rolling=false;auNext()}else if(p.bot)setTimeout(botAct,750)}}}
$('go').onclick=()=>{const ps=[],wish={},faceWish={},typed=[0,1,2,3].map(k=>$('nm'+k).value.trim());const botName=()=>{const n=BOT_NAMES.find(x=>!typed.includes(x));typed.push(n);return n};for(let k=0;k<4;k++){const t=$('ty'+k).value;if(t==='x')continue;if(t==='h'){wish[ps.length]=COS.slots[k];faceWish[ps.length]=COS.faces[k]}ps.push(newPlayer(ps.length,($('nm'+k).value.trim()||(t==='b'?botName():'Игрок '+(k+1))).slice(0,18),t==='b',PC[k]))}
 if(ps.length<2){$('go').textContent='Нужно минимум 2 игрока';return}
 giveTokens(ps,wish);giveAvatars(ps,faceWish);startGame(ps,+$('rounds').value,$('names').value==='real')};

document.addEventListener('keydown',e=>{if(e.code==='F9'||(e.altKey&&e.shiftKey&&e.code==='KeyS')){e.preventDefault();devPanel()}});
{let n=0,t=0;document.addEventListener('click',e=>{if(!e.target.closest('.mid h1'))return;const now=Date.now();n=now-t<600?n+1:1;t=now;if(n>=5){n=0;devPanel()}})}
if(/[#?&]dev\b/.test(location.href))setTimeout(devPanel,300);
/* core */
/* новая новость: только у ведущего (или в одиночной игре), гости получают готовые вместе с состоянием */
/* кто что получил от новости: владелец компании (её стоимость) и держатели акций */
function tick(){const tr={};Object.keys(G).forEach(g=>tr[g]=(Math.random()-.5)*.06);
 for(const i of OWN){S.prev[i]=S.price[i];const o=S.own[i];const d=tr[cells[i].g]+(Math.random()-.5)*.1+(o?o.br*.005:0)+(S.ipo[i]-S.price[i])/S.ipo[i]*.03;S.price[i]=Math.max(S.ipo[i]*.25,S.price[i]*(1+d))}}

/* bots */
function botAct(){if(!S||S.over||S.phase==='offer'||S.phase==='auction'||(S.debts&&S.debts.length))return;const p=cur();if(!p||!p.bot||UI.rolling)return;
 /* после быстрого аукциона цепочек таймеров бывает две: ждём одним таймером и не передаём ход дважды */
 if(botAct.end)return;
 if(tapeWait()||fxWait()){clearTimeout(botAct.w);botAct.w=setTimeout(botAct,150);return}
 /* решения бота: src/bots/bot.js; здесь только задержки «бот думает» */
 const r=botStep(p);
 if(r==='again')return setTimeout(botAct,750);
 if(r==='spin')return spin(false,(x,y)=>{if(botRoll(x,y))setTimeout(botAct,750)});
 if(r==='end')botAct.end=setTimeout(()=>{botAct.end=0;if(S)nextTurn()},650)}

/* render */
$('mnav').onclick=e=>{const k=e.target.closest('button');if(!k||!k.dataset.tab)return;newsOpen(false);document.body.dataset.tab=k.dataset.tab;[...$('mnav').children].forEach(x=>x.classList.toggle('on',x===k));scrollTo(0,0);cornerClip()};
function sndLabel(){const b=document.getElementById('sndBtn');if(!b)return;b.setAttribute('aria-label','Звук: '+(snd?'вкл':'выкл'));
 if(matchMedia('(max-width:600px), (orientation:portrait) and (max-width:700px), (orientation:landscape) and (max-height:520px)').matches)b.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/>'+(snd?'<path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/>':'<path d="M16 9l5 6M21 9l-5 6"/>')+'</svg>';
 else b.textContent='Звук: '+(snd?'вкл':'выкл')}
function saveGame(){if(NET.on){if(NET.host)netPublish();setTimeout(netModal,0);return}try{if(S&&!S.fameDone)saveWrite(S,cells,PUBLIC_NAMES)}catch(e){}}
function clearSave(){if(NET.on)return;saveClear()}
const AB={'Starbucks':'SBX','McDonald’s':'MCD','Airbnb':'ABN','Pepsi':'PEP','Nestlé':'NES','Coca-Cola':'KO','Adidas':'ADS','Nike':'NKE','Intel':'INT','Zara':'ITX','Take-Two':'TTW','Booking':'BKG','Nintendo':'NTD','Sony':'SNY','Spotify':'SPT','AMD':'AMD','Netflix':'NFX','Meta':'MET','Mercedes-Benz':'MBG','Toyota':'TM','Tesla':'TSL','Uber':'UBR','PDD':'PDD','Alibaba':'BAB','NVIDIA':'NVD','Amazon':'AMZ','LG':'LG','Xiaomi':'XMI','Samsung':'SMS','Microsoft':'MSF','SpaceX':'SPX','Google':'GGL','Apple':'AAP','OpenAI':'OAI','Anthropic':'ANT'};
if(PUBLIC_NAMES)Object.values(PUB).forEach(([n,t])=>AB[n]=t);
const ICON={go:'<path d="M20 12H5M11 5l-7 7 7 7"/>',
 jail:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>',
 news:'<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M8 9h8M8 12h8M8 15h5"/>',
 case:'<rect x="4.5" y="4.5" width="15" height="15" rx="3"/><path d="M9 9h.01M15 9h.01M12 12h.01M9 15h.01M15 15h.01"/>',
 tax:'<path d="M6 18L18 6"/><circle cx="8" cy="8" r="2"/><circle cx="16" cy="16" r="2"/>',
 park:'<path d="M12 2.5c1 0 1.6 1 1.6 2.2V9l7.4 4.6v2.2l-7.4-2.3v4.8l2.4 1.8v1.600l-4-1.2-4 1.200v-1.600l2.4-1.8v-4.800L3 15.8v-2.200L10.400 9V4.7c0-1.200.6-2.2 1.600-2.200z"/>',
 gojail:'<path d="M4 10v4h3l9 5V5l-9 5zM7 14l1.5 6H11l-1-5.500M19.5 9.500a4 4 0 010 5"/>'};
function abbrMap(){const key=cells.map(c=>c.n).join('|');if(abbr._k===key)return abbr._m;const used=new Set(),m={};
 for(const c of cells){if(!c.g)continue;const main=c.n.replace(/\u00ad/g,'').split(' (')[0],real=PUBLIC_NAMES||c.n===c.rn0;let cand=real&&AB[main]?AB[main]:null;
  if(!cand||used.has(cand)){const L=main.replace(/[^A-Za-zА-Яа-я0-9]/g,'').toUpperCase(),opts=[L.slice(0,3),L[0]+L.slice(2,4),L[0]+L[1]+L.slice(3,4),L[0]+L.slice(-2)];cand=opts.find(x=>x.length>=2&&!used.has(x))||(L.slice(0,2)+(used.size%10))}
  used.add(cand);m[c.i]=cand}
 abbr._k=key;abbr._m=m;return m}
function abbr(c){if(!c.g)return'';return cellInfo(c.i).code||abbrMap()[c.i]||''}
function iconSvg(t){return ICON[t]?'<svg viewBox="0 0 24 24" aria-hidden="true">'+ICON[t]+'</svg>':''}
function cmoney(v){return '$'+(v>=1000?(Math.round(v/100)/10).toString().replace('.',',')+'M':v+'K')}
function rentFree(i,p){if(S.own[i])return rentOfSafe(i);S.own[i]={o:p.id,br:0,m:false};try{return rentOfSafe(i)}catch(e){return 0}finally{delete S.own[i]}}
$('modal').onclick=e=>{if(e.target.id!=='modal'||!S)return;if(modalInfo())return modalClose();if(S.over)return;
 /* окно ждёт ответа и закрывает всё поле: нажатие по затемнению над клеткой показывает её карточку */
 for(const x of document.elementsFromPoint(e.clientX,e.clientY)){const c=x.closest('.c,.lane,.tc');if(c&&c.dataset.i!==undefined)return peek(+c.dataset.i)}};
$('peek').onclick=e=>{if(e.target.id==='peek')peekClose()};
addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(!$('askov').hidden)$('askov').hidden=true;else if(!$('pickov').hidden)$('pickov').hidden=true;else if(!$('optov').hidden)$('optov').hidden=true;else if(!$('peek').hidden)peekClose();else if(!$('modal').hidden&&modalInfo())modalClose()});
$('gameActs').onclick=e=>{e.stopPropagation();const b=e.target.closest('button');if(!b||!S||S.over)return;
 if(b.dataset.end)return ask('Завершить партию сейчас? Победит самый богатый','Капитал: деньги, компании, филиалы и акции.','Завершить',endGame);
 const q=S.ps[+b.dataset.resign];ask('Сдаться, '+q.name+'?','Вы выбываете из партии, ваши компании возвращаются банку. Остальные продолжают.','Сдаться',()=>{if(S&&!S.over)dispatch({t:'resign',id:q.id})})};

/* действия игроков: всё, что меняет партию по нажатию, проходит через dispatch */
function dispatch(a){if(a.t==='resign'){if(!NET.on)return resign(a.id);if(!NET.host)return netSend(a);resign(NET.me);return netPublish()}
 if(!NET.on)return apply(a);if(!NET.host){netSend(a);return}if(!can(a,NET.me))return;const r=apply(a);netPublish();return r}
function apply(a){
 switch(a.t){
  case'roll':return spin(a.one,(x,y)=>{roll(a.one,x,y);if(alive().length<2)return over();render()});
  case'end':if(S.phase!=='end'||a.k&&a.k!==turnKey())return;return nextTurn();
  case'offer':return answer(a.ok);
  case'bid':return auRaise(S.au.cur,a.amt);
  case'pass':return auPass(S.au.cur);
  case'trade':return proposeTrade(a);
  case'tradeAns':return tradeAnswer(a.ok);
  case'dsh':sellShares(a.i);return debtUI();
  case'dbr':sellBr(S.ps[S.debts[0]],a.i);return debtUI();
  case'dmg':mortgage(S.ps[S.debts[0]],a.i);return debtUI();
  case'bankrupt':return bankrupt();
 }
 const p=cur();
 switch(a.t){
  case'tele':if(!teleTargets(p).includes(a.i)||S.phase!=='tele')return;teleClose();teleport(p,a.i);if(alive().length<2)return over();return render();
  case'stay':if(S.phase==='tele'){teleClose();log(p.name+' остаётся на Мальдивах');afterLand()}break;
  case'audit':if(S.phase==='audit'){audit(p,S.ps[a.id]);afterLand()}break;
  case'take':take(true);break;
  case'notake':take(false);break;
  case'buy':buy(true);break;
  case'skip':buy(false);break;
  case'use':useCard(p,a.k,a.id);break;
  case'bail':p.jail=0;log(p.name+' платит '+fmt(50)+' и выходит с проверки');pay(p,50);break;
  case'card':p.free--;p.jail=0;log(p.name+' использует карточку «Аудит пройден»');break;
  case'shares':trade(p,a.i,a.n);log(p.name+(a.n>0?' покупает ':' продаёт ')+Math.abs(a.n)+' акц. '+cells[a.i].n.replace('­',''));break;
  case'mg':mortgage(p,a.i);break;
  case'um':unmortgage(p,a.i);break;
  case'build':build(p,a.i);break;
  case'sellbr':sellBr(p,a.i);break;
  case'sellco':sellCo(p,a.i);break;
 }
 if(p.out&&S.phase!=='buy'){S.phase='end'}
 if(alive().length<2)return over();render()}

/* ===== сетевая игра по комнатам. Ведущий (создатель комнаты) считает правила и ботов, гости шлют действия и рисуют снимок ===== */
/* транспорт, места и запись сеанса: src/net/ */
const NET_BOTS=['Бот Вера','Бот Алия','Бот Арман','Бот Дана'];
const roundText=()=>S.over||S.limit&&S.round>S.limit?'Партия окончена':'Круг '+S.round+(S.limit?' из '+S.limit:'');
function netLabel(){return NET.on?' · комната '+NET.code+' · '+NET.status:''}
function netSetStatus(s){if(NET.status===s)return;NET.status=s;const a=$('netStat');if(a)a.textContent=s;if(S&&$('rnd'))$('rnd').textContent=roundText()+netLabel()}
const netSaved=()=>sessionSaved(netIsLocal());
const netForget=sessionForget;
function netRemember(){if(!NET.on||NET.gone||!NET.seats)return;if(S&&S.over)return netForget(NET.code);
 const seat=seatOf(NET.seats.list,NET.uid);if(seat<0)return;sessionRemember(NET.code,NET.host,seat,netIsLocal())}
/* открыта ли уже вкладка этого игрока в этом браузере: два ведущих одной комнаты быть не должно */
const netPeer=NETWORK_ENABLED&&window.BroadcastChannel?new BroadcastChannel('bm-alive'):null;
if(netPeer)netPeer.onmessage=e=>{const m=e.data;if(m&&m.ask&&NET.on&&!NET.gone&&m.ask===NET.code&&m.uid===NET.uid)netPeer.postMessage({here:m.uid,code:NET.code})};
function netAlive(code,uid){return new Promise(ok=>{if(!netPeer)return ok(false);const c=new BroadcastChannel('bm-alive');const done=v=>{clearTimeout(t);c.close();ok(v)};const t=setTimeout(()=>done(false),300);
 c.onmessage=e=>{if(e.data&&e.data.here===uid&&e.data.code===code)done(true)};c.postMessage({ask:code,uid})})}

/* ведущий: снимок состояния в комнату */
let netTimer=null,netBusy=false,netAgain=false,netLast='';
function netSnapshot(){if(!S)return null;return JSON.parse(JSON.stringify(Object.assign({},S,{cells:cells.map(c=>{const b=c.b||c;return[b.n,c.rn,c.pn,b.rv,!!c.fresh]})}),(k,v)=>k==='an'||k==='fameDone'||k[0]==='_'?undefined:v))}
function netPublish(){if(!NET.host||netTimer)return;netTimer=setTimeout(netFlush,60)}
async function netFlush(){netTimer=null;if(netBusy){netAgain=true;return}
 const state=netSnapshot(),json=JSON.stringify([state,NET.seats]);if(json===netLast)return;netBusy=true;let wait=0;
 try{await NET.t.update(NET.code,{state,seats:NET.seats,version:++NET.ver});netLast=json;netSetStatus('в сети');netRemember()}catch(e){netSetStatus('переподключение');netAgain=true;wait=2000}
 netBusy=false;if(netAgain){netAgain=false;if(!netTimer)netTimer=setTimeout(netFlush,wait)}}

/* ведущий уходит со страницы: дописываем то, что ещё ждёт отправки */
function netLastWord(){if(!NET.host||NET.gone||!NET.seats)return;const state=netSnapshot();if(JSON.stringify([state,NET.seats])===netLast)return;NET.t.update(NET.code,{state,seats:NET.seats,version:++NET.ver}).catch(()=>{})}

/* можно ли игроку номер from выполнить действие a прямо сейчас */
function can(a,from){if(!S||S.over||UI.rolling||!a)return false;const q=S.ps[from];if(!q||q.bot||q.out)return false;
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
  case'buy':return ph==='buy'&&q.cash>=value(S.offer);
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
  case'use':return calm&&q.cards.includes(a.k)&&(a.k!=='frz'||rival(a.id));
  case'trade':{const T=a.T,r=S.ps[a.to];if(!calm||!rival(a.to)||!T||!Array.isArray(T.a)||!Array.isArray(T.b))return false;const sum=(v,max)=>Number.isInteger(v)&&v>=0&&v<=Math.max(0,max);
    return T.a.every(i=>tradable(r,i))&&T.b.every(i=>tradable(q,i))&&sum(T.ma,r.cash)&&sum(T.mb,q.cash)&&!!(T.a.length||T.b.length||T.ma||T.mb)}
 }
 return false}

/* ведущий: действия гостей */
/* uid: автор хода из строки moves (JWT) или id вкладки; содержимому action про автора не верим */
function netMove(a,uid){if(!a||!NET.host||!uid)return;if(a.t==='join')return netSeat(a,uid);
 if(a.t==='leave'){if(!S||!S.over)return;if(seatLeave(NET.seats.list,uid)<0)return;if($('rmSeats'))$('rmSeats').textContent=netTable();return netPublish()}
 const s=NET.seats.list.find(x=>x&&x.uid===uid);if(!s||s.pid===undefined)return;
 if(a.t==='face'){if(S&&isFace(a.avatar)&&!S.ps.some(q=>q.id!==s.pid&&avatarNo(q)===a.avatar)){s.avatar=S.ps[s.pid].avatar=a.avatar;render();netPublish()}return}
 if(a.t==='skin'){if(S&&isTok(a.skin)&&!S.ps.some(q=>q.id!==s.pid&&tokenOf(q)===a.skin)){s.skin=S.ps[s.pid].token=a.skin;render();netPublish()}return}if(a.t==='resign'){resign(s.pid);return netPublish()}if(!can(a,s.pid))return;apply(a);netPublish()}
function netSeat(a,uid){if(S||!seatJoin(NET.seats.list,uid,a,{tok:isTok,face:isFace}))return;netPublish();netLobby()}

/* гость: отправка действия и приём снимков */
function netSend(a){if(NET.me===null)return;const m=$('modal');if(m.dataset.kind){m.querySelectorAll('button').forEach(b=>b.disabled=true);clearTimeout(netSend.t);netSend.t=setTimeout(()=>{NET.mkey='';netModal()},6000)}
 NET.t.send(NET.code,NET.me,Object.assign({},a)).catch(()=>netSetStatus('переподключение'))}
function netRoom(r){if(!r||!r.seats||r.version<=NET.ver)return;NET.ver=r.version;NET.seats=r.seats;
 const s=r.seats.list.find(x=>x&&x.uid===NET.uid);NET.me=s&&s.pid!==undefined?s.pid:null;
 if(!r.state){netLobby();return}
 netRemember();if(r.state.over)netForget(NET.code);
 if(NET.me===null){netForget(NET.code);netOpen(`<h2>Партия уже началась</h2><p>В этой комнате для вас нет места.</p><button class="alt" id="netBack">Назад</button>`);$('netBack').onclick=netLeave;return}
 NET.next=r.state;netTake()}
function netTake(){if(NET.anim||!NET.next)return;const st=NET.next;
 if(S&&(st.gid||0)!==(S.gid||0))netFresh();
 if(S&&st.spin&&st.spin.n>NET.spin){NET.spin=st.spin.n;NET.anim=true;throwDice(st.spin.one,st.spin.a,st.spin.b,()=>{NET.anim=false;netTake()});return}
 NET.next=null;netApply(st)}
function netApply(st){const first=!S,keep=S?S.ps.map(q=>[q._last,q._d,q._t]):null;
 st.cells.forEach(([n,rn,pn,rv,fr],i)=>Object.assign(cells[i],{n,rn,pn,rv,fresh:fr}));delete st.cells;
 if(st.over)st.fameDone=[];
 if(first){setS(st);NET.spin=st.spin?st.spin.n:0}else{for(const k of Object.keys(S))if(!(k in st))delete S[k];Object.assign(S,st)}
 if(keep)S.ps.forEach((q,i)=>{if(keep[i])[q._last,q._d,q._t]=keep[i]});
 if(first){$('setup').hidden=true;$('netov').hidden=true;buildBoard();NET.trN=S.trRes?S.trRes.n:0;netRemember()}
 render();
 const R=S.trRes;if(R&&R.n!==NET.trN){NET.trN=R.n;const P=NET.pend;if(R.to===NET.me&&P){NET.pend=null;if(R.ok)$('modal').hidden=true;else tradeUI(S.ps[NET.me],S.ps[P.q],Object.assign(P.T,{msg:R.msg}))}}}

/* окна по снимку: каждое устройство видит только то, что адресовано ему */
function netModal(){if(!NET.on||!S)return;const m=$('modal'),me=NET.me,q=S.ps[me];let want='',draw=null;
 if(S.over){want='over';draw=over}
 else if(S.debts&&S.debts[0]===me&&q&&q.cash<0&&!q.out){want='debt:'+q.cash;draw=debtUI}
 else if(S.phase==='auction'&&S.au&&S.au.cur!==undefined){const A=S.au;want='au:'+[A.i,A.bid,A.cur,A.lead,A.feed.length];draw=auDraw}
 else if(S.phase==='offer'){if(S.trq){if(S.trq.to===me){want='trq:'+JSON.stringify(S.trq);draw=()=>tradeAsk(S.ps[S.trq.from],q,S.trq.T)}}
   else if(S.own[S.offer]&&S.own[S.offer].o===me){want='offer:'+S.offer+':'+S.tk;draw=askOwner}}
 else if(S.phase==='tele'&&S.turn===me&&q&&!q.bot&&!tapeMoving()&&!fxBusy()){want='tele:'+S.round+':'+teleTargets(q);draw=teleUI}
 if(want){if(want!==NET.mkey||NET.hid!==want&&(m.hidden||$('mbody').firstChild!==NET.node)){NET.mkey=want;NET.hid='';m.dataset.kind=want;draw();NET.node=$('mbody').firstChild}}
 else if(NET.mkey){NET.mkey='';if(m.dataset.kind){m.dataset.kind='';m.hidden=true}}}
/* вертикальный телефон с лентой: лист всегда одной высоты, от строки игроков до новостей */
function dockFit(){const t=document.querySelector('.turn'),ps=$('psum');if(!t)return;
 if(!(tapeOn()&&TP.matches)){if(t.style.height)t.style.height=t.style.maxHeight='';return}
 if(!ps||!ps.getClientRects().length||!newsBar.getClientRects().length)return;
 const h=Math.max(200,Math.round(newsBar.getBoundingClientRect().top-ps.getBoundingClientRect().bottom-scrollY-8))+'px';
 if(t.style.height!==h){t.style.maxHeight='none';t.style.height=h}}
addEventListener('resize',()=>{if(S)dockFit()});
function netActs(p){if(!NET.on||p.bot||p.id===NET.me)return;const a=$('acts');
 if(S.phase==='tele'||S.phase==='audit')a.innerHTML='<span class="hint wait">Ходит '+esc(p.name)+'…</span>';else a.querySelectorAll('button:not([data-a=auback])').forEach(b=>b.disabled=true);
 $('hint').textContent='Сейчас ходит '+p.name+'. Ваши кнопки станут активны в ваш ход.'}

/* меню и комната ожидания */
function netOpen(html){$('netbody').innerHTML=html;$('netov').hidden=false}
function netLeave(){NET.gone=true;netForget(NET.code);location.href=location.pathname+(new URLSearchParams(location.search).has('local')?'?local':'')}
const netSavedName=nameLoad;
function netKeepName(v){nameSave(v)}
function netError(t){const e=$('netErr');if(e)e.textContent=t}
function netMenu(code){netOpen(`<h2>Игра по сети</h2>
 <label class="nl">Ваше имя<input id="netName" maxlength="18" placeholder="Игрок" value="${esc(netSavedName())}"></label>
 <div class="nl">Ваша фишка<button type="button" class="pickb" id="netTk"></button></div>
 <h3>Создать комнату</h3>
 <label class="nl">Мест за столом<select id="netN"><option>2</option><option>3</option><option selected>4</option></select></label>
 <label class="nl">Длина партии<select id="netRounds">${$('rounds').innerHTML}</select></label>
 <label class="nc"><input type="checkbox" id="netBots" checked> Свободные места займут боты</label>
 <button class="gold" id="netCreate">Создать комнату</button>
 <h3>Войти по коду</h3>
 <label class="nl">Код комнаты<input id="netCode" maxlength="4" autocomplete="off" autocapitalize="characters" placeholder="4 символа" value="${esc(code||'')}"></label>
 <button class="gold" id="netFind">Войти</button>
 <p class="hint" id="netErr">${netIsLocal()?'Проверочный режим: комнаты видны только во вкладках этого браузера.':''}</p>
 <button class="alt" id="netBack">Назад</button>`);
 $('netRounds').value=$('rounds').value;netTkDraw();
 $('netBack').onclick=()=>{$('netov').hidden=true};$('netCreate').onclick=netCreate;$('netFind').onclick=netJoin}
function netTkDraw(){const b=$('netTk');if(!b)return;
 if(!MQ.matches){b.innerHTML=facePic(COS.faces[0]);b.setAttribute('aria-label','Выбрать аватар');b.parentNode.firstChild.textContent='Ваш аватар';
  b.onclick=()=>pickFace(COS.faces[0],[],n=>{COS.faces[0]=n;cosSave();netTkDraw();drawSlots();const L=NET.on&&NET.seats&&NET.seats.list,k=L?seatOf(L,NET.uid):-1;if(k<0)return;
   if(NET.host){L[k].avatar=n;netPublish()}else NET.t.send(NET.code,k,{t:'join',seat:k,name:L[k].name,skin:COS.slots[0],avatar:n,total:L[k].total}).catch(()=>{})});return}
b.innerHTML=tokPic(COS.slots[0],PC[0]);b.setAttribute('aria-label','Выбрать фишку');b.onclick=()=>pickToken(COS.slots[0],[],t=>{COS.slots[0]=t;cosSave();netTkDraw();drawSlots();
 /* уже сидим за столом: сообщаем новый выбор ведущему */
 const L=NET.on&&NET.seats&&NET.seats.list,k=L?seatOf(L,NET.uid):-1;if(k<0)return;if(NET.host){L[k].skin=t;netPublish()}else NET.t.send(NET.code,k,{t:'join',seat:k,name:L[k].name,skin:t,avatar:COS.faces[0],total:L[k].total}).catch(()=>{})})}
function netName(){const v=($('netName')?$('netName').value:'').trim().slice(0,18);if(v)netKeepName(v);return v}
async function netCreate(){const btn=$('netCreate'),n=+$('netN').value,name=netName()||'Игрок 1',t=netTransport();
 btn.disabled=true;netError('Создаём комнату…');
 let uid;try{uid=await t.uid()}catch(e){btn.disabled=false;return netError('Не получилось: '+e.message)}
 const seats={list:Array.from({length:n},(_,k)=>k?null:{name,uid,skin:COS.slots[0],avatar:COS.faces[0],total:fameOf(name).total}),rounds:+$('netRounds').value,bots:$('netBots').checked,real:$('names').value==='real'};

 try{for(let k=0;k<5;k++){const code=netRandom(4);if(!await t.create({code,host_uid:uid,state:null,seats,version:1}))continue;
   Object.assign(NET,{on:true,host:true,code,uid,t,seats,ver:1,status:'подключение'});await t.listen(code,{move:netMove,status:netSetStatus,ver:()=>NET.ver});netLobby();return}
  throw new Error('не удалось подобрать свободный код')}catch(e){btn.disabled=false;netError('Не получилось: '+e.message)}}
async function netJoin(){const btn=$('netFind'),code=$('netCode').value.trim().toUpperCase(),t=netTransport();netName();
 if(!/^[A-Z2-9]{4}$/.test(code))return netError('Код состоит из 4 букв и цифр.');
 btn.disabled=true;netError('Ищем комнату…');
 try{const uid=await t.uid();const room=await t.get(code);if(!room||!room.seats)throw new Error('комната '+code+' не найдена');
  if(room.state&&seatOf(room.seats.list,uid)<0)throw new Error('партия в этой комнате уже началась');
  Object.assign(NET,{on:true,host:false,code,uid,t,me:null,ver:0,status:'подключение'});await t.listen(code,{room:netRoom,status:netSetStatus,ver:()=>NET.ver});netRoom(room)}
 catch(e){btn.disabled=false;netError('Не получилось: '+e.message)}}
const netLink=()=>location.href.split(/[?#]/)[0]+'?room='+NET.code+(netIsLocal()?'&local':'');
const netInvite=()=>'Играем в Бизнес Мир. Код комнаты: '+NET.code;
/* копирование: буфер обмена, а где его нет, временное поле и execCommand */
async function netCopyText(text){try{await navigator.clipboard.writeText(text);return true}catch(e){}
 const i=document.createElement('input');i.value=text;i.readOnly=true;i.style.cssText='position:fixed;top:0;left:0;opacity:0';document.body.appendChild(i);i.select();i.setSelectionRange(0,text.length);
 let ok=false;try{ok=document.execCommand('copy')}catch(e){}i.remove();return ok}
/* надпись «скопирована» держится 2 секунды и переживает перерисовку комнаты */
let netCopied={id:'',until:0};
function netShareLabels(){for(const[id,text]of[['netShare','Поделиться'],['netCopy','Скопировать ссылку']]){const b=$(id);if(b)b.textContent=netCopied.id===id&&Date.now()<netCopied.until?'Ссылка скопирована':text}}
async function netCopyLink(id){if(!await netCopyText(netLink()))return netError('Не удалось скопировать. Выделите ссылку ниже и скопируйте вручную.');
 netCopied={id,until:Date.now()+2000};netShareLabels();setTimeout(netShareLabels,2050)}
async function netShare(){if(!navigator.share)return netCopyLink('netShare');
 try{await navigator.share({text:netInvite(),url:netLink()})}catch(e){if(!e||e.name!=='AbortError')netCopyLink('netShare')}}
function netShareHtml(){const link=netLink(),u=encodeURIComponent(link),t=encodeURIComponent(netInvite());
 return`<div class="nshare"><button class="gold" id="netShare">Поделиться</button><button class="alt" id="netCopy">Скопировать ссылку</button><a id="netTg" href="https://t.me/share/url?url=${u}&amp;text=${t}" target="_blank" rel="noopener">Telegram</a><a id="netWa" href="https://wa.me/?text=${encodeURIComponent(netInvite()+' '+link)}" target="_blank" rel="noopener">WhatsApp</a></div>`}
function netLobby(){if(S)return;netRemember();const L=NET.seats.list,mine=seatOf(L,NET.uid),typed=$('netSeatName')?$('netSeatName').value:netSavedName();
 const link=netLink();
 netOpen(`<h2>Комната <span id="netRoomCode">${esc(NET.code)}</span></h2>
 ${netShareHtml()}
 <p class="hint">Код или ссылка для остальных: <a href="${esc(link)}" target="_blank" rel="noopener">${esc(link)}</a></p>
 ${NET.host?'':`<label class="nl">Ваше имя<input id="netSeatName" maxlength="18" placeholder="Игрок" value="${esc(typed)}"></label>`}
 ${NET.host?'':'<div class="nl">Ваша фишка<button type="button" class="pickb" id="netTk"></button></div>'}
 <div id="netSeats">${L.map((s,k)=>`<div class="ns"><i style="background:${PC[k]}"></i><span>${s?esc(s.name)+(k===mine?' (вы)':k===0?' (ведущий)':''):'свободно'}</span>${!s&&!NET.host?`<button class="sb" data-seat="${k}">${mine<0?'Занять':'Пересесть'}</button>`:''}</div>`).join('')}</div>
 ${NET.host?`<p class="hint">Партию считает ваше устройство: не закрывайте и не сворачивайте вкладку. ${NET.seats.bots?'Свободные места займут боты.':''}</p><button class="gold" id="netStart">Начать игру</button>`:`<p class="hint">${mine<0?'Выберите свободное место.':'Место занято за вами. Ждём, пока ведущий начнёт.'}</p>`}
 <p class="hint" id="netErr"></p><p class="hint">Связь: <span id="netStat">${esc(NET.status)}</span></p><button class="alt" id="netBack">Выйти из комнаты</button>`);
 $('netBack').onclick=netLeave;if($('netStart'))$('netStart').onclick=netStart;netTkDraw();
 $('netShare').onclick=netShare;$('netCopy').onclick=()=>netCopyLink('netCopy');netShareLabels();
 $('netbody').querySelectorAll('[data-seat]').forEach(b=>b.onclick=()=>{const name=$('netSeatName').value.trim().slice(0,18);if(name)netKeepName(name);b.disabled=true;
  NET.t.send(NET.code,+b.dataset.seat,{t:'join',seat:+b.dataset.seat,name,skin:COS.slots[0],total:fameOf(name||'Игрок '+(+b.dataset.seat+1)).total,avatar:COS.faces[0]}).catch(e=>netError('Не получилось: '+e.message))})}
/* кто сядет за стол в новой партии */
const netTable=()=>{const L=NET.seats.list,men=L.filter(Boolean).map(s=>s.name),free=L.length-men.length;return'За столом: '+men.join(', ')+(free?NET.seats.bots?' и боты: '+free:'. Свободных мест: '+free:'')};
function netStart(){const L=NET.seats.list,ps=[],used=new Set(),seatOf=[],bot=NET.seats.bot||{};
 L.forEach((s,k)=>{if(s)delete s.pid;if(!s&&!NET.seats.bots)return;let name=s?s.name:NET_BOTS[k];while(used.has(name))name=name.slice(0,16)+' 2';used.add(name);const p=newPlayer(ps.length,name,!s,PC[k]);if(s){s.pid=p.id;const total=k?s.total||0:fameOf(name).total;p.title=titleIdx(total);p.stage=stageOf(total)}seatOf.push(k);ps.push(p)});
 if(ps.length<2)return netError('Нужно минимум 2 игрока: дождитесь второго или включите ботов.');
 giveTokens(ps,Object.fromEntries(ps.map(p=>[p.id,L[seatOf[p.id]]?L[seatOf[p.id]].skin:bot[seatOf[p.id]]])));
 {const was=NET.seats.botFace||{};giveAvatars(ps,Object.fromEntries(ps.map(p=>[p.id,L[seatOf[p.id]]?L[seatOf[p.id]].avatar:was[seatOf[p.id]]])))}
 NET.seats.bot={};NET.seats.botFace={};ps.forEach(p=>{const k=seatOf[p.id];if(L[k]){L[k].skin=p.token;L[k].avatar=p.avatar}else{NET.seats.bot[k]=p.token;NET.seats.botFace[k]=p.avatar}});
 NET.me=L.find(x=>x&&x.uid===NET.uid).pid;$('netov').hidden=true;$('setup').hidden=true;startGame(ps,NET.seats.rounds,NET.seats.real);
 /* номер партии в комнате: по нему гости понимают, что началась новая */
 S.gid=NET.seats.gid||0;netPublish()}
/* убрать всё от прошлой партии перед новой */
function netFresh(){setS(null);UI.rolling=false;clearTimeout(botAct.w);clearTimeout(botAct.end);botAct.end=0;Object.assign(NET,{anim:false,spin:0,mkey:'',hid:'',pend:null,trN:0});$('modal').dataset.kind='';$('modal').hidden=true;$('peek').hidden=true;$('board').innerHTML='';if($('psum')){$('psum').innerHTML='';$('psum')._h=''}}
function netRematch(rounds){if(!NET.host||!S||!S.over)return;const L=NET.seats.list;
 if(L.filter(Boolean).length<2&&!NET.seats.bots)return $('rmSeats').textContent='Нужно минимум 2 игрока: за столом никого не осталось.';
 NET.seats.rounds=rounds;NET.seats.gid=(NET.seats.gid||0)+1;netFresh();netStart()}
/* «Выйти»: гость сообщает ведущему, чтобы тот освободил место */
async function netExit(){if(!NET.host&&NET.me!==null){try{await Promise.race([NET.t.send(NET.code,NET.me,{t:'leave'}),new Promise(ok=>setTimeout(ok,1200))])}catch(e){}}netLeave()}
/* можно ли вернуться по записи: комната есть, партия не окончена, uid подходит (seatValid в net/seats.js) */
async function netOffer(rec){const t=netTransport();let uid='';try{uid=await t.uid()}catch(e){}
 if(uid&&await netAlive(rec.code,uid))return false;
 try{if(!seatValid(rec,await t.get(rec.code),uid)){netForget(rec.code);return false}}catch(e){/* нет связи: всё равно предложим, проверим при нажатии */}
 if(S||NET.on)return true;
 netOpen(`<h2>Вернуться в комнату <span id="netRoomCode">${esc(rec.code)}</span>?</h2><p class="hint">${rec.host?'Вы вели эту партию: она продолжится с того же места.':'Ваше место за столом сохранено.'}</p><p class="hint" id="netErr"></p><button class="gold" id="netYes">Вернуться</button><button class="alt" id="netBack">Нет</button>`);
 $('netBack').onclick=()=>{netForget(rec.code);$('netov').hidden=true};$('netYes').onclick=()=>netReturn(rec);return true}
async function netReturn(rec){const btn=$('netYes'),t=netTransport();btn.disabled=true;netError('Подключаемся…');
 try{const uid=await t.uid(),room=await t.get(rec.code);if(!seatValid(rec,room,uid)){netForget(rec.code);btn.remove();return netError('Этой комнаты больше нет или партия окончена.')}
  const base={on:true,host:!!rec.host,code:rec.code,uid,t,status:'подключение'};
  if(!rec.host){Object.assign(NET,base,{me:null,ver:0});await t.listen(rec.code,{room:netRoom,status:netSetStatus,ver:()=>NET.ver});return netRoom(room)}
  /* ведущий. Версию берём с запасом: запись, отправленная перед перезагрузкой, могла ещё не дойти */
  Object.assign(NET,base,{seats:room.seats,ver:room.version+5});await t.listen(rec.code,{move:netMove,status:netSetStatus,ver:()=>NET.ver});
  netLast='';if(!room.state){netLobby();return netPublish()}
  netRestore(room.state)}
 catch(e){NET.on=false;if(btn.isConnected)btn.disabled=false;netError('Не получилось: '+e.message)}}
function netRestore(st){st.cells.forEach(([n,rn,pn,rv,fr],i)=>Object.assign(cells[i],{n,rn,pn,rv,fresh:fr}));delete st.cells;if(st.over)st.fameDone=[];
 setS(st);UI.rolling=false;const s=NET.seats.list.find(x=>x&&x.uid===NET.uid);NET.me=s&&s.pid!==undefined?s.pid:0;
 $('setup').hidden=true;$('netov').hidden=true;buildBoard();render();netPublish();
 /* возобновляем то, что держалось на таймерах */
 if(S.debts&&S.debts.length)debtUI();
 else if(S.phase==='auction'&&S.au)auNext();
 else if(S.phase==='roll'&&S.spin&&!S.spin.done){const{one,a,b}=S.spin;S.spin.done=true;roll(one,a,b);if(alive().length<2)return over();render();if(cur().bot)setTimeout(botAct,750)}
 else if(S.phase!=='offer'&&cur().bot)setTimeout(botAct,750)}
/* вкладка вернулась из фона или появилась связь: переподписываемся и берём свежий снимок */
let netSyncing=false;
async function netSync(){if(!NET.on||NET.gone||netSyncing)return;netSyncing=true;
 try{NET.t.refresh();if(NET.host){netLast='';netPublish()}else{const room=await NET.t.get(NET.code);if(room)netRoom(room);netSetStatus('в сети')}}catch(e){netSetStatus('переподключение')}netSyncing=false}
async function netBoot(link){const rec=netSaved();if(rec&&(!link||rec.code===link)&&await netOffer(rec))return;if(link&&!S&&!NET.on)netMenu(link)}
if(NETWORK_ENABLED){$('netBtn').hidden=false;$('netBtn').onclick=()=>netMenu();
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')netSync()});
 addEventListener('online',netSync);addEventListener('offline',()=>{if(NET.on)netSetStatus('переподключение')});
 addEventListener('pageshow',e=>{if(e.persisted)netSync()});addEventListener('pagehide',()=>{netRemember();netLastWord()});
 netBoot((new URLSearchParams(location.search).get('room')||'').toUpperCase().slice(0,4))}
else{$('netBtn').remove();$('netov').remove()}

/* ===== автозавершение хода: только у человека, чей ход, в фазе «конец хода» ===== */
const AUTO_IDLE=1200,AUTO_WAIT=8000;
const turnKey=()=>(S.gid||0)+':'+S.round+':'+S.turn;
const AUTO={key:'',sig:'',left:0,at:0,sent:0,mouse:false,touch:false};
const autoCan=()=>!!S&&!S.over&&autoOn()&&S.phase==='end'&&!S.again&&!S.trq&&!(S.debts&&S.debts.length)&&myTurn()&&!cur().out;
/* есть ли чем заняться: построить, выкупить, сыграть приём, предложить сделку */
const autoMoves=p=>OWN.some(i=>canBuild(p,i)||S.own[i]&&S.own[i].o===p.id&&S.own[i].m&&p.cash>=umVal(i))||p.cards.length>0||tradesLeft()>0&&alive().some(q=>q!==p);
/* открытое окно или курсор (палец) над «Компаниями», «Приёмами», «Игроками» ставят отсчёт на паузу */
const autoHold=()=>AUTO.mouse||AUTO.touch||['modal','peek','askov','pickov','optov'].some(id=>$(id)&&!$(id).hidden);
function autoSync(){if(!autoCan()){AUTO.key='';return}
 const p=cur(),key=turnKey(),sig=JSON.stringify([p.cash,p.cards,S.trades,Object.entries(S.own).filter(([,o])=>o.o===p.id)]),total=autoMoves(p)?AUTO_WAIT:AUTO_IDLE;
 /* новый ход или любое действие: отсчёт заново */
 if(AUTO.key!==key||AUTO.sig!==sig){if(AUTO.key!==key)AUTO.sent=0;Object.assign(AUTO,{key,sig,left:total,at:Date.now()})}
 autoPaint()}
function autoPaint(){const b=document.querySelector('#acts [data-a=end]');if(!b)return;const t='Завершить ход'+(AUTO.key&&autoMoves(cur())?' ('+Math.max(1,Math.ceil(AUTO.left/1000))+')':'');if(b.textContent!==t)b.textContent=t}
setInterval(()=>{if(!S||!AUTO.key)return;const now=Date.now(),dt=now-AUTO.at;AUTO.at=now;
 if(!autoCan()||turnKey()!==AUTO.key)return autoSync();
 /* без дел отсчёт начинается после анимаций */
 if(UI.rolling||tapeMoving()||fxBusy()){if(!autoMoves(cur()))AUTO.left=AUTO_IDLE;return}
 if(autoHold())return;AUTO.left-=dt;autoPaint();
 /* гостю повторяем, только если ведущий не ответил за 6 секунд: лишний «конец хода» он отбросит по ключу */
 if(AUTO.left<=0&&now-AUTO.sent>6000){AUTO.sent=now;dispatch({t:'end',k:AUTO.key})}},200);
addEventListener('pointermove',e=>{if(e.pointerType==='mouse')AUTO.mouse=!!(e.target.closest&&e.target.closest('[data-hold]'))},{passive:true});
document.documentElement.addEventListener('mouseleave',()=>{AUTO.mouse=false});
addEventListener('touchstart',e=>{AUTO.touch=!!(e.target.closest&&e.target.closest('[data-hold]'))},{passive:true});
for(const k of['touchend','touchcancel'])addEventListener(k,e=>{if(!e.touches.length)AUTO.touch=false},{passive:true});

/* human input */
document.addEventListener('click',e=>{if(!e.target.closest('.panel,.turn'))return;const b=e.target.closest('button');if(!b||!S||b.disabled||UI.rolling)return;if(b.dataset.a==='auback'){const w=waiting();if(w){NET.mkey='';NET.on?netModal():w[1]()}return}if(S.debts&&S.debts.length){if(!NET.on)return debtUI();NET.mkey='';return netModal()}const p=cur();
 if(!myTurn())return;
 const d=b.dataset,a=d.a;
 if(a==='unpick'){UI.pick=null;return render()}
 if(a==='telewin')return teleUI();
 if(d.use==='frz'){UI.pick='frz';return render()}
 if(d.trade)return tradeUI(p,S.ps[+d.trade]);
 if(a==='roll'||a==='roll1'){b.disabled=true;return dispatch({t:'roll',one:a==='roll1'})}
 if(a==='end')return dispatch({t:'end',k:turnKey()});
 if(['stay','take','notake','buy','skip','bail','card'].includes(a))return dispatch({t:a});
 if(d.aud)return dispatch({t:'audit',id:+d.aud});
 if(d.use)return dispatch({t:'use',k:d.use});
 if(d.frz)return dispatch({t:'use',k:'frz',id:+d.frz});
 if(d.t)return dispatch({t:'shares',i:+d.t,n:+d.n});
 for(const [k,t] of [['mg','mg'],['um','um'],['b','build'],['sb','sellbr'],['sc','sellco']])if(d[k])return dispatch({t,i:+d[k]})});
}
