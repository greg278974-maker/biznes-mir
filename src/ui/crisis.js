/* Кризисы и тайные цели на экране: баннер на поле, цель своего игрока в блоке «Приёмы», таблица целей в итогах. Расчёты в rules/. */
import {S,NET} from '../state/store.js';
import {$,esc} from './dom.js';
import {cur} from '../rules/math.js';
import {crisis} from '../rules/crisis.js';
import {GOALS,GOAL_BONUS} from '../data/goals.js';
import {fmt} from '../rules/math.js';
import {infoBox} from './dialogs.js';
const STAR='<svg class="gstar" viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><path d="M8 1l2.1 4.6 5 .5-3.7 3.4 1 4.9L8 11.9 3.6 14.4l1-4.9L.9 6.1l5-.5z" fill="currentColor"/></svg>';
const goalText=q=>(GOALS.find(x=>x.k===q.k)||{}).text||'';
let shownKey='';
export function crisisDraw(){const mid=document.querySelector('.board .mid');if(!mid)return;let e=$('crisis');
 const c=S&&!S.over?crisis():null;
 if(!c){if(e)e.remove();shownKey='';return}
 if(!e){e=document.createElement('div');e.id='crisis';e.setAttribute('role','status');const a=$('clead');a&&a.parentNode===mid?a.after(e):mid.appendChild(e)}
 const h='<b>'+esc(c.name)+'</b><span>'+esc(c.text)+'</span><small>'+(c.left>1?'ещё кругов: '+c.left:'последний круг')+'</small>';
 if(e._h!==h){e._h=h;e.innerHTML=h;e.className='cr-'+c.k}
 /* анимация только при появлении нового события, не на каждой перерисовке */
 const key=(S.gid||0)+':'+c.start;if(key!==shownKey){shownKey=key;e.classList.remove('in');void e.offsetWidth;e.classList.add('in')}}
/* чья цель видна на этом устройстве: по сети своя; за одним устройством единственный человек, иначе по нажатию тот, кто ходит */
export function goalDraw(){const box=$('cards');if(!box)return;let e=$('goal');
 const humans=S.ps.filter(q=>!q.bot),p=NET.on?S.ps[NET.me]:humans.length===1?humans[0]:cur().bot?null:cur();
 if(!S.goals||!p||p.bot||!S.goals[p.id]){if(e)e.remove();return}
 if(!e){e=document.createElement('div');e.id='goal';box.after(e)}
 const q=S.goals[p.id],open=NET.on||humans.length===1;
 const h=open?'<b>Тайная цель</b><span>'+esc(goalText(q))+'</span><small'+(q.done?' class="ok"':'')+'>'+(q.done?'Выполнено. ':'')+'Бонус '+fmt(GOAL_BONUS)+' в конце партии</small>'
  :'<button type="button" class="alt" id="goalPeek">Тайная цель: '+esc(p.name)+'</button>';
 if(e._h!==h){e._h=h;e.innerHTML=h}
 const b=$('goalPeek');if(b)b.onclick=()=>infoBox('<h2>Тайная цель</h2><p><b>'+esc(p.name)+'</b>: '+esc(goalText(q))+'.</p><p class="hint">'+(q.done?'Уже выполнено. ':'')+'Бонус '+fmt(GOAL_BONUS)+' в конце партии. Не показывайте соперникам.</p>')}
/* итоги: цели всех игроков открываются, выполнившим значок */
export function goalsHtml(){if(!S.goals)return'';return'<div class="goals"><b>Тайные цели</b>'+S.ps.map(p=>{const q=S.goals[p.id];if(!q)return'';const ok=q.done&&!p.out;
 return'<p class="'+(ok?'ok':'')+'">'+(ok?STAR:'<i></i>')+'<span><b>'+esc(p.name)+'</b>: '+esc(goalText(q))+'</span><em>'+(ok?'+'+fmt(GOAL_BONUS):'не выполнено')+'</em></p>'}).join('')+'</div>'}
