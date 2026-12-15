/* ===== автозавершение хода: только у человека, чей ход, в фазе «конец хода» ===== */
import {S,UI} from '../state/store.js';
import {autoOn} from './cosmetics.js';
import {myTurn} from './common.js';
import {cur,umVal,alive} from '../rules/math.js';
import {OWN} from '../data/cells.js';
import {canBuild} from '../rules/actions.js';
import {tradesLeft} from '../rules/trade.js';
import {$} from './dom.js';
import {tapeMoving} from './tape.js';
import {fxBusy} from './fx.js';
import {hooks} from '../rules/hooks.js';
import {tutBusy} from './tutorial.js';
import {plaqueBusy} from './plaque.js';
import {PACE} from './pace.js';
/* 9у: через сколько секунд без действий игрока ход завершается сам; на кнопке «Завершить ход (N)» N считает от этого значения */
export const AUTO_END_SEC=8;
export const turnKey=()=>(S.gid||0)+':'+S.round+':'+S.turn;
export const AUTO={key:'',sig:'',left:0,at:0,sent:0,mouse:false,touch:false,stopped:false};
export const autoCan=()=>!!S&&!S.over&&autoOn()&&S.phase==='end'&&!S.again&&!S.trq&&!(S.debts&&S.debts.length)&&myTurn()&&!cur().out;
/* есть ли чем заняться: построить, выкупить, сыграть приём, предложить сделку */
export const autoMoves=p=>OWN.some(i=>canBuild(p,i)||S.own[i]&&S.own[i].o===p.id&&S.own[i].m&&p.cash>=umVal(i))||p.cards.length>0||tradesLeft()>0&&alive().some(q=>q!==p);
/* открытое окно или курсор (палец) над «Компаниями», «Приёмами», «Игроками» ставят отсчёт на паузу */
export const autoHold=()=>AUTO.mouse||AUTO.touch||tutBusy()||plaqueBusy()||PACE.paused||['modal','peek','askov','pickov','optov','rstov'].some(id=>$(id)&&!$(id).hidden);
export function autoSync(){if(!autoCan()){AUTO.key='';return}
 const p=cur(),key=turnKey(),sig=JSON.stringify([p.cash,p.cards,S.trades,Object.entries(S.own).filter(([,o])=>o.o===p.id)]),total=AUTO_END_SEC*1000;
 /* новый ход или любое действие: отсчёт заново */
 if(AUTO.key!==key||AUTO.sig!==sig){if(AUTO.key!==key)AUTO.sent=0;Object.assign(AUTO,{key,sig,left:total,at:Date.now(),stopped:false})}
 autoPaint()}
export function autoPaint(){const b=document.querySelector('#acts [data-a=end]');if(!b)return;const t='Завершить ход'+(AUTO.key&&!AUTO.stopped?' ('+Math.max(1,Math.ceil(AUTO.left/1000))+')':'');if(b.textContent!==t)b.textContent=t}
setInterval(()=>{if(!S||!AUTO.key)return;const now=Date.now(),dt=now-AUTO.at;AUTO.at=now;
 if(!autoCan()||turnKey()!==AUTO.key)return autoSync();
 /* без дел отсчёт начинается после анимаций */
 if(UI.rolling||tapeMoving()||fxBusy()){AUTO.left=AUTO_END_SEC*1000;return}
 if(autoHold()||AUTO.stopped){autoPaint();return}AUTO.left-=dt;autoPaint();
 /* гостю повторяем, только если ведущий не ответил за 6 секунд: лишний «конец хода» он отбросит по ключу */
 if(AUTO.left<=0&&now-AUTO.sent>6000){AUTO.sent=now;hooks.dispatch({t:'end',k:AUTO.key})}},200);
addEventListener('pointermove',e=>{if(e.pointerType==='mouse')AUTO.mouse=!!(e.target.closest&&e.target.closest('[data-hold]'))},{passive:true});
document.documentElement.addEventListener('mouseleave',()=>{AUTO.mouse=false});
addEventListener('touchstart',e=>{AUTO.touch=!!(e.target.closest&&e.target.closest('[data-hold]'))},{passive:true});
for(const k of['touchend','touchcancel'])addEventListener(k,e=>{if(!e.touches.length)AUTO.touch=false},{passive:true});
/* 9у: любое нажатие или клавиша останавливает отсчёт до нового действия игрока (смена суммы денег, приёмов, компаний, сделок или нового хода) */
for(const k of['pointerdown','keydown'])addEventListener(k,()=>{if(AUTO.key)AUTO.stopped=true},true);
