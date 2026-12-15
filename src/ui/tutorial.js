/* Подсказки первой партии (этапы 11 и 11б): по событиям, каждая указывает на реальный элемент экрана.
   Не блокируют игру: окошко без затемнения, закрывается одним нажатием «Понятно», есть «Пропустить обучение».
   Только в свой ход человека (не посреди хода бота и не во время анимации); пока подсказка открыта, автозавершение хода стоит на паузе (auto.js, tutBusy). */
import {S,NET,UI} from '../state/store.js';
import {$} from './dom.js';
import {myTurn} from './common.js';
import {cur,value,groupOwned} from '../rules/math.js';
import {G} from '../data/board.js';
import {TUTOR,TUTOR_ORDER} from '../data/rules.js';
import {tutSeen,tutMark,tutNext,tutMarkOf,tutEnabled} from '../state/tutorial.js';
import {tapeMoving} from './tape.js';
import {fxBusy} from './fx.js';
let on=false,pollId=0,shown={},latch={},lastMark=-1,box=null,target=null,key=null;
const find=list=>{for(const s of list){let e=document.querySelector(s);if(e&&(s==='#compT')&&e.parentElement)e=e.parentElement;if(e){const r=e.getBoundingClientRect();if(r.width>0&&r.height>0)return e}}return null};
function mk(){if(box)return box;box=document.createElement('div');box.id='tut';box.className='tut';box.setAttribute('role','dialog');box.hidden=true;
 box.innerHTML='<div class="tn"></div><p></p><div class="ta"><button type="button" class="gold" data-t="ok">Понятно</button><button type="button" class="alt" data-t="skip">Пропустить обучение</button></div>';
 box.addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b)return;if(b.dataset.t==='skip')return tutStop();next()});
 document.body.appendChild(box);return box}
function unmark(){if(target){target.classList.remove('tut-hl');target=null}}
function hide(){if(box)box.hidden=true;unmark();key=null}
function next(){if(key)shown[key]=true;hide();lastMark=S?tutMarkOf(S):-1;if(TUTOR_ORDER.every(k=>shown[k]))tutStop()}
export function tutStop(){on=false;hide();clearInterval(pollId);pollId=0}
/* открыта ли подсказка: автозавершение хода на это время ждёт */
export const tutBusy=()=>on&&!!box&&!box.hidden;
/* новая партия: обучение стартует, только если оно ещё не показывалось на этом устройстве (флаг ставится сразу, поэтому один раз) */
export function tutStart(){hide();on=false;if(tutSeen()||NET.on||!tutEnabled(navigator.webdriver,location.search))return;tutMark();on=true;shown={};latch={};lastMark=-1;/* подсказка может ждать конца анимации: render() после неё не вызывается, поэтому проверяем и по таймеру */clearInterval(pollId);pollId=setInterval(tutTick,400)}
function place(el){const b=mk(),r=el.getBoundingClientRect(),vw=innerWidth,vh=innerHeight,w=Math.min(320,vw-16);
 b.style.width=w+'px';const h=b.offsetHeight;let top=r.bottom+10;if(top+h>vh-8)top=r.top-h-10;if(top<8)top=Math.max(8,vh-h-8);
 b.style.top=Math.round(top)+'px';b.style.left=Math.round(Math.min(Math.max(8,r.left+r.width/2-w/2),vw-w-8))+'px'}
/* что произошло у живого игрока; rent, branch, debt, trade запоминаются (защёлка), roll и buy важны только в свой момент */
function facts(){const me=S.ps.find(q=>!q.bot);if(!me)return{};const st=S.an&&S.an.st&&S.an.st[me.id]||{},c=cur();
 const f={roll:S.phase==='roll',buy:S.phase==='buy',win:!!S.over,
  rent:(st.rentPaid||0)>0||(st.rentGot||0)>0,
  branch:Object.keys(G).some(g=>/^g\d+$/.test(g)&&groupOwned(me,g)),
  debt:(S.phase==='buy'&&c.id===me.id&&value(S.offer)>me.cash)||!!(S.debts&&S.debts.includes(me.id)),
  trade:(S.phase==='take'&&c.id===me.id)||(S.phase==='offer'&&(S.trq?(S.trq.to===me.id||S.trq.from===me.id):!!S.own[S.offer]&&S.own[S.offer].o===me.id))};
 for(const k of['rent','branch','debt','trade'])if(f[k])latch[k]=true;
 return{...f,rent:!!latch.rent,branch:!!latch.branch,debt:!!latch.debt,trade:!!latch.trade}}
/* вызывается из render(): показать подсказку, когда подошло время, и держать её у своего элемента */
export function tutTick(){if(!on)return;
 if(!S)return tutStop();
 const covered=!S.over&&($('modal')&&!$('modal').hidden||$('pickov')&&!$('pickov').hidden||$('askov')&&!$('askov').hidden||$('peek')&&!$('peek').hidden);
 const f=facts();
 if(box&&!box.hidden){if(covered&&!S.over){box.hidden=true;unmark();return}
  const el=find(TUTOR[key].to);if(el){if(el!==target){unmark();target=el;el.classList.add('tut-hl')}place(el)}return}
 if(covered||UI.rolling||tapeMoving()||fxBusy())return;
 const k=tutNext(TUTOR_ORDER,shown,f,S,S.over?false:myTurn(),lastMark);if(!k)return;
 const el=find(TUTOR[k].to);if(!el)return;const b=mk(),t=TUTOR[k];key=k;
 b.querySelector('.tn').textContent=t.h;b.querySelector('p').textContent=t.t;b.hidden=false;
 unmark();target=el;el.classList.add('tut-hl');place(el)}
