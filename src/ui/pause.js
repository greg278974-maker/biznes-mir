/* Пауза при сворачивании вкладки или потере фокуса (только сборка для площадки): звук, ходы ботов, торги бота, таймер автозавершения и анимации
   стоят, пока игрок не нажмёт «Продолжить». Окно «Пауза» лежит поверх игры только после ухода игрока. */
import {S,NET} from '../state/store.js';
import {PACE} from './pace.js';
import {hooks} from '../rules/hooks.js';
import {$} from './dom.js';
const inGame=()=>!!S&&!S.over&&$('setup')&&$('setup').hidden;
export const pauseOn=()=>PACE.paused;
function ov(){let e=document.getElementById('pauseov');if(!e){e=document.createElement('div');e.id='pauseov';e.className='ov';e.hidden=true;e.innerHTML='<div class="dlg" role="dialog" aria-label="Пауза"><h2>Пауза</h2><p class="hint">Игра остановлена, пока вы были в другом окне.</p><button class="gold" id="pauseGo" type="button" style="width:100%;margin-top:12px">Продолжить</button></div>';document.body.appendChild(e);e.querySelector('#pauseGo').onclick=pauseResume}return e}
/* текст окна: обычная пауза и возврат в сетевой партии */
const words=(e,away)=>{e.querySelector('h2').textContent=away?'Вы вернулись':'Пауза';e.querySelector('p').textContent=away?'Партия шла без вас, остальные игроки не ждали. Нажмите «Продолжить».':'Игра остановлена, пока вы были в другом окне.'};
/* В сетевой партии другим игрокам мешать нельзя: при уходе только гаснет звук, окно показывается при возврате. */
export function pauseStart(){if(PACE.paused||pauseStart.away||!inGame())return;if(NET.on){pauseStart.away=true;pauseStart.mute&&pauseStart.mute();return}PACE.paused=true;pauseStart.mute&&pauseStart.mute();words(ov(),false);
 try{document.getAnimations().forEach(a=>{if(a.playState==='running'){a.pause();(pauseStart.ps=pauseStart.ps||[]).push(a)}})}catch(e){}
 ov().hidden=false;document.body.classList.add('paused');const b=document.getElementById('pauseGo');if(b)setTimeout(()=>b.focus(),0)}
export function pauseBack(){if(!pauseStart.away)return;if(!inGame()){pauseStart.away=false;pauseStart.unmute&&pauseStart.unmute();return}const e=ov();words(e,true);e.hidden=false;const b=document.getElementById('pauseGo');if(b)setTimeout(()=>b.focus(),0)}
export function pauseResume(){if(pauseStart.away){pauseStart.away=false;const e=document.getElementById('pauseov');if(e)e.hidden=true;pauseStart.unmute&&pauseStart.unmute();return}if(!PACE.paused)return;PACE.paused=false;const e=document.getElementById('pauseov');if(e)e.hidden=true;document.body.classList.remove('paused');
 (pauseStart.ps||[]).forEach(a=>{try{a.play()}catch(x){}});pauseStart.ps=[];pauseStart.unmute&&pauseStart.unmute();
 const held=PACE.held.splice(0);held.forEach(f=>{try{f()}catch(x){}});
 /* ходы бота, которые не ждали в паузах (цепочка прервалась на опросе анимаций): будим, только если ничего не отложено */
 if(!held.length&&!PACE.pend.length&&S&&!S.over)setTimeout(()=>{if(!PACE.paused)hooks.botAct()},0);hooks.autoSync()}
export function pauseInit(mute,unmute){pauseStart.mute=mute;pauseStart.unmute=unmute;
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseStart();else pauseBack()});
 addEventListener('blur',()=>{pauseStart()});addEventListener('focus',()=>{pauseBack()})}
