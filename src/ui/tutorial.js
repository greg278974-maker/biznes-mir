/* Подсказки первой партии (этап 11): пять шагов по очереди, каждый указывает на реальный элемент экрана.
   Не блокируют игру: окошко без затемнения, закрывается одним нажатием «Понятно», есть «Пропустить обучение». */
import {S,NET} from '../state/store.js';
import {$} from './dom.js';
import {myTurn} from './common.js';
import {HOWTO} from '../data/howto.js';
import {tutSeen,tutMark,tutReady,tutMarkOf,TUT_N} from '../state/tutorial.js';
let on=false,step=0,lastMark=-1,box=null,target=null;
/* на какой элемент показывать каждый шаг: первый найденный и видимый */
const TARGETS=[
 ['#acts [data-a="roll"]','#acts'],
 ['#acts [data-a="buy"]','#acts'],
 ['#compT','#mnav [data-tab="firms"]','#acts'],
 ['#psum','#players','#acts'],
 ['#cbar','#mrnd','#acts']];
const find=k=>{for(const s of TARGETS[k]){let e=document.querySelector(s);if(e&&(s==='#cbar'||s==='#compT')&&e.parentElement)e=e.parentElement;if(e){const r=e.getBoundingClientRect();if(r.width>0&&r.height>0)return e}}return null};
function mk(){if(box)return box;box=document.createElement('div');box.id='tut';box.className='tut';box.setAttribute('role','dialog');box.hidden=true;
 box.innerHTML='<div class="tn"></div><p></p><div class="ta"><button type="button" class="gold" data-t="ok">Понятно</button><button type="button" class="alt" data-t="skip">Пропустить обучение</button></div>';
 box.addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b)return;if(b.dataset.t==='skip')return tutStop();next()});
 document.body.appendChild(box);return box}
function unmark(){if(target){target.classList.remove('tut-hl');target=null}}
function hide(){if(box)box.hidden=true;unmark()}
function next(){hide();step++;lastMark=S?tutMarkOf(S):-1;if(step>=TUT_N)tutStop()}
export function tutStop(){on=false;hide()}
/* новая партия: обучение стартует только если оно ещё не показывалось на этом устройстве (флаг ставится сразу, поэтому один раз) */
export function tutStart(){hide();on=false;if(tutSeen()||NET.on)return;/* под автоматизацией (автотесты) обучение выключено, кроме страницы с ?tut=1: иначе окошко закрывает клетки в чужих тестах */if(navigator.webdriver&&!/[?&]tut=1/.test(location.search))return;tutMark();on=true;step=0;lastMark=-1}
function place(el){const b=mk(),r=el.getBoundingClientRect(),vw=innerWidth,vh=innerHeight,w=Math.min(320,vw-16);
 b.style.width=w+'px';const h=b.offsetHeight;let top=r.bottom+10;if(top+h>vh-8)top=r.top-h-10;if(top<8)top=Math.max(8,vh-h-8);
 b.style.top=Math.round(top)+'px';b.style.left=Math.round(Math.min(Math.max(8,r.left+r.width/2-w/2),vw-w-8))+'px'}
/* вызывается из render(): показать подсказку, когда подошло время, и держать её у своего элемента */
export function tutTick(){if(!on)return;
 if(!S||S.over){return tutStop()}
 const covered=$('modal')&&!$('modal').hidden||$('pickov')&&!$('pickov').hidden||$('askov')&&!$('askov').hidden;
 const shown=box&&!box.hidden;
 if(!shown){if(covered||!tutReady(step,S,myTurn(),lastMark))return;
  const el=find(step);if(!el)return;const b=mk(),hw=HOWTO[step];
  b.querySelector('.tn').textContent='Подсказка '+(step+1)+' из '+TUT_N+': '+hw.h;b.querySelector('p').textContent=hw.t;b.hidden=false;
  unmark();target=el;el.classList.add('tut-hl');place(el);return}
 if(covered){box.hidden=true;unmark();return}
 const el=find(step);if(el){if(el!==target){unmark();target=el;el.classList.add('tut-hl')}place(el)}}
