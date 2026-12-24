import './ui/stat.js';
import {netRandom,netIsLocal,netTransport} from './net/transport.js';
import {seatOf,seatJoin,seatLeave,seatValid} from './net/seats.js';
import {sessionSaved,sessionForget,sessionRemember} from './net/session.js';
import {sndLoad,sndSave,cosLoad,cosSave as cosSaveS,animLoad,animSave,autoLoad,autoSave,themeSave,nameLoad,nameSave} from './state/settings.js';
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
import {openRules,openHow} from './ui/rules.js';
import {tutSeen,tutEnabled} from './state/tutorial.js';
import './ui/tips.js';
import {tutStart} from './ui/tutorial.js';
import './ui/blitz.js';
import {BLITZ_MODE} from './data/rules.js';
import {crisisPref,crisisSet,gameExtras,newSeed} from './state/options.js';
import {PACE,PACE_N,paceDrop,paceSet,paceWait} from './ui/pace.js';
import {plaqueLog} from './ui/plaque.js';
import {coVal,money,fmt,cellInfo,cur,alive,value,shareVal,worth,brCount,groupOwned,factor,TR_RENT,priced,rentOf,mgVal,umVal,liquid,clampPrice,titleOf,nextTitle,titleIdx,stageOf} from './rules/math.js';
import {S,NET,UI,FX,PERF,GREY,set as setS} from './state/store.js';
import {CORNER} from './data/corner.js';
import {animMode,fxProbe} from './ui/anim.js';
import {cellPos,lanePos,side,rowOf,shade} from './ui/board.js';
import {buildBoard,cornerClip,relayout} from './ui/layout.js';
import {frameFit} from './ui/boardframe.js';
import {card,peek,peekClose} from './ui/cards.js';
import {logWindow,mePlace,newsBar,newsOpen} from './ui/panels.js';
import {render} from './ui/render.js';
import {over,endGame,resign} from './ui/end.js';
import {dispatch,apply} from './ui/dispatch.js';
import {netPublish,netSend,netActs,netExit,netFresh,netLabel,netModal,netRematch,netTable,roundText} from './ui/netui.js';
import {autoSync,turnKey} from './ui/auto.js';
import {abbr,iconSvg,cmoney,rentFree} from './ui/labels.js';
import {botAct} from './ui/botloop.js';
import {titleNo,stageNo,frameId,ava,emblem,leagueLine,drawFame,titleBar} from './ui/fame.js';
import {auNext,auDraw} from './ui/auction.js';
import {debtUI} from './ui/debt.js';
import {tradeUI,tradeAsk,tradeRow} from './ui/trade.js';
import {infoBox,askOwner,waiting,modalClose,teleClose,teleUI,teleSync,modalInfo,ask,gameBox} from './ui/dialogs.js';
import {anRec,anArchive,anon,anSend,devPanel} from './ui/analytics.js';
import {evStart} from './ui/events.js';
import {DROT,dRot,cubeHTML,setDie,burst,spin,throwDice} from './ui/dice.js';
import {bldBox,bldDraw,bldBuild,bldGone,bldFinish,lift} from './ui/buildings.js';
import {FX_WAIT,fxWait,fxBusy,cellName,fxCollect,fxRun,fxSkip,fxStop,fxReveal,fxTokens,fxMove,fxEffects,fxMoney,fxBust,fxHit,fxBox,fxRow,fxCaption} from './ui/fx.js';
import {$,esc} from './ui/dom.js';
import {MQ,TP,TL,LS,STILL,myTurn,viewer,rentOfSafe} from './ui/common.js';
import {drawHome} from './ui/home.js';
import {COS,OPT,BAD,cosSave,sprite,tokPic,tokenOf,avatarNo,isTok,isFace,initial,facePic,piece,preloadGame,giveTokens,giveAvatars,heroNo,freeHero,pickToken,pickFace,drawSlots,drawOpts,autoOn} from './ui/cosmetics.js';
import {PUBLIC_NAMES,NETWORK_ENABLED,PLATFORM} from './data/flags.js';
import {platInit,platSound,platBeforeGame} from './ui/platform.js';
import {cleanName} from './data/badwords.js';
import {pauseInit} from './ui/pause.js';
import {TRADE_LIMIT,PC,TOKEN_H,CAT,FIG_W,FACES,THEMES,TITLES,TITLE_TO,UT_X} from './data/game.js';
import {M,EV_TEXT,CASES_TEXT,CARDS} from './data/events.js';
import {PUB,ROTATE_EVERY,ROTATE_COUNT,ROTATE_PRICE_VAR,BENCH,PUB_CODE,POOL} from './data/companies.js';
import {NEWS_T,NEWS_PCT,NEWS_KEEP,NEWS_OWNED,NEWS_START,NEWS_ROTATE_MS} from './data/news.js';
import './ui/pcard.js';
import './ui/reset.js';
import {G} from './data/board.js';
import {cells,OWN} from './data/cells.js';
{
let snd=sndLoad();
let AC=null;function tone(f,d,t,v,dl){if(!snd||document.hidden)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();const o=AC.createOscillator(),g=AC.createGain();o.type=t||'sine';o.frequency.value=f;const st=AC.currentTime+(dl||0);g.gain.setValueAtTime(0.0001,st);g.gain.exponentialRampToValueAtTime(v||.08,st+.012);g.gain.exponentialRampToValueAtTime(.0001,st+d);o.connect(g);g.connect(AC.destination);o.start(st);o.stop(st+d+.03)}catch(e){}}
const SFX={dice:()=>{for(let k=0;k<9;k++)tone(240+Math.random()*560,.04,'square',.03,k*.06)},land:()=>{tone(180,.07,'triangle',.12);tone(140,.09,'triangle',.1,.09);tone(320,.04,'square',.03,.16)},dbl:()=>{[784,988,1175,1568].forEach((f,k)=>tone(f,.16,'triangle',.08,k*.07))},deal:()=>{tone(1047,.1,'triangle',.09);tone(1319,.1,'triangle',.09,.08);tone(1568,.3,'triangle',.1,.16);for(let k=0;k<5;k++)tone(2600+Math.random()*900,.05,'sine',.03,.2+k*.05)},coin:()=>{tone(1568,.08,'sine',.07);tone(2093,.22,'sine',.07,.07)},bid:()=>{tone(880,.06,'triangle',.06);tone(1175,.09,'triangle',.06,.05)},gavel:()=>{tone(150,.12,'square',.06);tone(110,.18,'triangle',.1,.02)},buy:()=>{tone(1318,.12,'triangle',.09);tone(1760,.28,'triangle',.09,.09)},pay:()=>{tone(233,.16,'sawtooth',.035);tone(175,.24,'sawtooth',.035,.1)},card:()=>{tone(660,.1,'sine',.07);tone(990,.16,'sine',.07,.08)},bust:()=>{[392,330,262,196].forEach((f,k)=>tone(f,.28,'triangle',.08,k*.15))},win:()=>{[523,659,784,1047].forEach((f,k)=>tone(f,.3,'triangle',.08,k*.12))}};
let tab='my',busy=false;
installBots();Object.assign(hooks,{logged:t=>plaqueLog(t),paceLabel:()=>paceLabel(),apply:a=>apply(a),botAct:botAct,abbr:c=>abbr(c),rentFree:(i,p)=>rentFree(i,p),cmoney:v=>cmoney(v),netSend:a=>netSend(a),autoSync:()=>autoSync(),netActs:p=>netActs(p),netLabel:()=>netLabel(),roundText:()=>roundText(),clearSave:()=>clearSave(),netExit:()=>netExit(),netRematch:n=>netRematch(n),netTable:()=>netTable(),relayout:()=>relayout(),iconSvg:t=>iconSvg(t),card:i=>card(i),logWindow:n=>logWindow(n),mePlace:()=>mePlace(),sndLabel:()=>sndLabel(),dispatch:a=>dispatch(a),netModal:()=>netModal(),netPublish:()=>netPublish(),modalClose:()=>modalClose(),net:NET,teleClose:()=>teleClose(),auDraw:()=>auDraw(),endGame:()=>endGame(),tradeAsk:(p,q,T)=>tradeAsk(p,q,T),askOwner:()=>askOwner(),auNext:()=>auNext(),saveGame:()=>saveGame(),closeModal:()=>{$('modal').hidden=true},sfxLater:(n,ms)=>setTimeout(SFX[n],ms),render:()=>render(),botNext:ms=>paceWait(botAct,ms),over:()=>over(),anArchive:f=>anArchive(f),sfx:(n,...a)=>SFX[n](...a),anNames:()=>$('names')?$('names').value:'',fameTotal:n=>fameOf(n).total,gameBoard:()=>{$('setup').hidden=true;buildBoard()},debtUI:()=>debtUI(),clearPick:()=>{UI.pick=null}}); /* выбранный приём ждёт цель: только на этом устройстве */
/* setup */
/* окно со справкой поверх всего: правила, зал славы, приёмы */
$('rulesBtn').onclick=openRules;
$('howBtn').onclick=openHow;
$('fameBtn').onclick=()=>infoBox($('fame').innerHTML);
if(PUBLIC_NAMES){document.body.classList.add('pub');$('names').closest('.row').style.display='none'}
const defs=[['Игрок','h'],['Рейнард','b'],['Бенедикт','b'],['','x']];
$('slots').innerHTML=defs.map((d,k)=>`<div class="row"><button type="button" class="pickb" id="tk${k}" style="--pc:${PC[k]}"></button><span class="nmw"><input id="nm${k}" value="${d[0]}" placeholder="Игрок ${k+1}"><span class="nmt" id="tt${k}"></span></span><select id="ty${k}"><option value="h"${d[1]==='h'?' selected':''}>Человек</option><option value="b"${d[1]==='b'?' selected':''}>Бот</option><option value="x"${d[1]==='x'?' selected':''}>Пусто</option></select></div>`).join('');
$('slots').addEventListener('change',drawSlots);$('slots').addEventListener('input',drawSlots);
/* главный экран: профиль и лиги следят за первой строкой стола; на телефоне стол открывается кнопкой */
document.addEventListener('bm-slots',drawHome);$('tblBtn').onclick=()=>$('setup').querySelector('.sdlg').classList.add('showt');$('tblOk').onclick=()=>$('setup').querySelector('.sdlg').classList.remove('showt');
$('quick').onclick=()=>{['h','b','b','x'].forEach((v,k)=>{$('ty'+k).value=v});$('rounds').value='8';$('crisisOn').checked=true;drawSlots();$('go').click()};
/* с сетью кнопку уже занял ui/netui.js (поиск комнаты Блица), без сети: партия с двумя ботами */
if(!$('blitz').onclick)$('blitz').onclick=()=>{['h','b','b','x'].forEach((v,k)=>{$('ty'+k).value=v});$('rounds').value=String(BLITZ_MODE);$('crisisOn').checked=true;drawSlots();$('go').click()};
$('setOptBtn').onclick=()=>{drawOpts();$('optov').hidden=false};
$('cardQ').onclick=e=>{e.stopPropagation();infoBox('<h2>Приёмы</h2><p>Приём можно сыграть в свой ход, он стоит 10% ваших наличных (минимум $20 000). Новый выдаётся на каждом Старте, держать можно до трёх.</p>'+Object.values(CARDS).map(([n,d])=>'<p><b>'+n+'.</b> '+d+'</p>').join(''))};
$('optBtn').onclick=e=>{e.stopPropagation();drawOpts();$('optov').hidden=false};$('optov').onclick=e=>{if(e.target.id==='optov'||e.target.id==='optX')$('optov').hidden=true};
$('slots').addEventListener('click',e=>{const b=e.target.closest('.pickb');if(!b)return;const k=+b.id.slice(2);
 pickFace(COS.faces[k],[0,1,2,3].filter(j=>j!==k&&$('ty'+j).value==='h').map(j=>COS.faces[j]),n=>{COS.faces[k]=n;cosSave();drawSlots()})});
/* новичку (флага bm-tut ещё нет) по умолчанию «Быстрая»: 8 кругов, человек и 2 бота; под автоматизацией не трогаем, чтобы не менять старые тесты */
if(!tutSeen()&&tutEnabled(navigator.webdriver,location.search)){['h','b','b','x'].forEach((v,k)=>{$('ty'+k).value=v});$('rounds').value='8'}
drawSlots();drawHome();drawOpts();
drawFame();sndLabel();$('sndBtn').onclick=()=>{snd=!snd;sndSave(snd);sndLabel();platSound(snd);if(snd)SFX.card()};
/* кнопка сохранённой партии: при загрузке и после выхода на главную */
function resumeDraw(){const sv=saveRead();
 if(sv&&sv.S&&!!sv.pub===PUBLIC_NAMES&&sv.cells&&sv.cells.length===cells.length){const b=$('resume');b.hidden=false;$('overwrite').hidden=false;const d=new Date(sv.t);b.textContent='Продолжить партию: круг '+sv.S.round+' · '+d.toLocaleString('ru-RU',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
  b.onclick=()=>{sv.cells.forEach(([n,rn,pn,rv,fr],i)=>{Object.assign(cells[i],{n,rn,pn,rv,fresh:fr})});setS(sv.S);if(S.phase0){S.phase=S.phase0;delete S.phase0}$('setup').hidden=true;buildBoard();render();const p=cur();if(S.debts&&S.debts.length)debtUI();else if(S.phase==='offer')askOwner();else if(S.phase==='auction'&&S.au){UI.rolling=false;auNext()}else if(p.bot)setTimeout(botAct,750)}}}
resumeDraw();
const goStart=()=>{const ps=[],wish={},faceWish={},typed=[0,1,2,3].map(k=>$('nm'+k).value.trim());const botName=()=>{const n=freeHero(typed);typed.push(n);return n};for(let k=0;k<4;k++){const t=$('ty'+k).value;if(t==='x')continue;if(t==='h'){wish[ps.length]=COS.slots[k];faceWish[ps.length]=COS.faces[k]}ps.push(newPlayer(ps.length,((PLATFORM&&t==='h'?cleanName($('nm'+k).value.trim()):$('nm'+k).value.trim())||(t==='b'?botName():'Игрок '+(k+1))).slice(0,18),t==='b',PC[k]))}
 if(ps.length<2){$('go').textContent='Нужно минимум 2 игрока';return}
 ps.forEach(p=>{if(p.bot&&heroNo(p.name))faceWish[p.id]=heroNo(p.name)});giveTokens(ps,wish);giveAvatars(ps,faceWish);startGame(ps,+$('rounds').value,$('names').value==='real',gameExtras($('crisisOn').checked,newSeed()));S.league=Math.max(0,titleNo(S.ps[0]));frameFit();tutStart();evStart()};
$('go').onclick=()=>platBeforeGame(goStart);
$('crisisOn').checked=crisisPref();$('crisisOn').onchange=()=>crisisSet($('crisisOn').checked);drawHome();
/* Этап 22: панель разработчика (F9, Alt+Shift+S, пять щелчков по заголовку, #dev и ?dev) только в обычной сборке; на площадке не регистрируется */
if(!PLATFORM){
document.addEventListener('keydown',e=>{if(e.code==='F9'||(e.altKey&&e.shiftKey&&e.code==='KeyS')){e.preventDefault();devPanel()}});
{let n=0,t=0;document.addEventListener('click',e=>{if(!e.target.closest('.mid h1'))return;const now=Date.now();n=now-t<600?n+1:1;t=now;if(n>=5){n=0;devPanel()}})}
if(/[#?&]dev\b/.test(location.href))setTimeout(devPanel,300);
}
/* Этап 22: на площадке нет контекстного меню и долгого нажатия на игровом экране; остаются поля ввода, кнопка «Скопировать текст» и картинка итога (её можно сохранить) */
if(PLATFORM){document.documentElement.classList.add('plat');document.addEventListener('contextmenu',e=>{const t=e.target;if(t&&t.closest&&t.closest('input,textarea,select,[contenteditable],#shCp,#shImg'))return;e.preventDefault()})}
/* core */
/* новая новость: только у ведущего (или в одиночной игре), гости получают готовые вместе с состоянием */
/* кто что получил от новости: владелец компании (её стоимость) и держатели акций */
/* bots */
/* render */
$('mnav').onclick=e=>{const k=e.target.closest('button');if(!k||!k.dataset.tab)return;newsOpen(false);document.body.dataset.tab=k.dataset.tab;[...$('mnav').children].forEach(x=>x.classList.toggle('on',x===k));scrollTo(0,0);cornerClip()};
/* вкладка свёрнута: звук замолкает, при возврате продолжается, если он был включён */
document.addEventListener('visibilitychange',()=>{if(!AC)return;if(document.hidden)AC.suspend().catch(()=>{});else if(snd&&!PLATFORM)AC.resume().catch(()=>{})});
/* площадка: пауза при уходе из игры, звук и ходы возвращаются кнопкой «Продолжить» */
if(PLATFORM){const n=document.getElementById('anNote');if(n)n.remove()}/* статистика на площадке не отправляется */
if(PLATFORM)platInit({sndGet:()=>snd,sndSet:(v,keep)=>{snd=v;if(keep)sndSave(v);sndLabel();if(!v&&AC)AC.suspend().catch(()=>{});else if(v&&AC&&!document.hidden)AC.resume().catch(()=>{})},audioHold:()=>{if(AC)AC.suspend().catch(()=>{})},audioRelease:()=>{if(AC&&snd&&!document.hidden)AC.resume().catch(()=>{})}});
if(PLATFORM)pauseInit(()=>{if(AC)AC.suspend().catch(()=>{})},()=>{if(AC&&snd)AC.resume().catch(()=>{})});
/* 9ц: кнопка темпа рядом со звуком: по нажатию Медленно, Обычно, Быстро по кругу */
function paceLabel(){const b=document.getElementById('paceBtn');if(!b)return;const t='Темп: '+PACE_N[PACE.mode].toLowerCase();if(b.textContent!==t)b.textContent=t;b.setAttribute('aria-label','Скорость партии: '+PACE_N[PACE.mode].toLowerCase())}
$('paceBtn').onclick=()=>{const o=['s','n','f'];paceSet(o[(o.indexOf(PACE.mode)+1)%3]);paceLabel();drawOpts()};
document.addEventListener('change',e=>{if(!e.target.dataset||!e.target.dataset.pace)return;paceSet(e.target.value);paceLabel()});
function sndLabel(){const b=document.getElementById('sndBtn');if(!b)return;b.setAttribute('aria-label','Звук: '+(snd?'вкл':'выкл'));
 if(matchMedia('(max-width:600px), (orientation:portrait) and (max-width:700px), (orientation:landscape) and (max-height:520px)').matches)b.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/>'+(snd?'<path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/>':'<path d="M16 9l5 6M21 9l-5 6"/>')+'</svg>';
 else b.textContent='Звук: '+(snd?'вкл':'выкл')}
function saveGame(){if(NET.on){if(NET.host)netPublish();setTimeout(netModal,0);return}try{if(S&&!S.fameDone)saveWrite(S,cells,PUBLIC_NAMES)}catch(e){}}
function clearSave(){if(NET.on)return;saveClear()}
$('modal').onclick=e=>{if(e.target.id!=='modal'||!S)return;if(modalInfo())return modalClose();if(S.over)return;
 /* окно ждёт ответа и закрывает всё поле: нажатие по затемнению над клеткой показывает её карточку */
 for(const x of document.elementsFromPoint(e.clientX,e.clientY)){const c=x.closest('.c,.lane,.tc');if(c&&c.dataset.i!==undefined)return peek(+c.dataset.i)}};
$('peek').onclick=e=>{if(e.target.id==='peek')peekClose()};
addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(!$('rstov').hidden)$('rstov').hidden=true;else if(!$('askov').hidden)$('askov').hidden=true;else if(!$('pickov').hidden)$('pickov').hidden=true;else if(!$('optov').hidden)$('optov').hidden=true;else if(!$('peek').hidden)peekClose();else if(!$('modal').hidden&&modalInfo())modalClose()});
$('gameActs').onclick=e=>{e.stopPropagation();const b=e.target.closest('button');if(!b||!S||S.over)return;
 if(b.dataset.end)return ask('Завершить партию сейчас? Победит самый богатый','Капитал: деньги, компании, дома и акции.','Завершить',endGame);
 const q=S.ps[+b.dataset.resign];ask('Сдаться, '+q.name+'?','Вы выбываете из партии, ваши компании возвращаются банку. Остальные продолжают.','Сдаться',()=>{if(S&&!S.over)dispatch({t:'resign',id:q.id})})};
/* выход из своей партии без перезагрузки страницы: ждём конца броска, партия уже в автосейве */
function soloExit(){if(!S||S.over||NET.on)return;if(UI.rolling)return setTimeout(soloExit,200);saveGame();paceDrop();netFresh();$('setup').hidden=false;drawHome();resumeDraw()}
/* «На главную»: своя партия сохраняется и ждёт кнопки «Продолжить партию»; из комнаты сначала предупреждаем */
$('homeBtn').onclick=e=>{e.stopPropagation();if(!S)return;
 if(!NET.on)return ask('Выйти на главную?','Партия сохранится. Вернуться в неё можно кнопкой «Продолжить партию».','Выйти',soloExit);
 ask('Выйти из партии на главную?',NET.host?'Вы ведущий этой комнаты: без вас партия у остальных может прерваться.':NET.me===null?'Вы смотрите эту партию как зритель.':'Остальные доиграют без вас, ваше место займёт бот.','Выйти',netExit)};
/* на площадке ссылок на другие страницы нет */
if(PLATFORM)$('aboutGame').remove();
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