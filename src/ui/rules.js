/* Окно «Правила» (7 разделов-аккордеон) и справка «Как играть» (те же 7 пунктов коротко). Тексты в data/rules.js (этап 11б). */
import {$,esc} from './dom.js';
import {infoBox} from './dialogs.js';
import {RULES,BLITZ_RULE} from '../data/rules.js';
import {tutReset} from '../state/tutorial.js';
export const rulesHtml=()=>'<h2>Правила</h2><div class="rl">'+RULES.map((r,k)=>'<details name="rl"'+(k===0?' open':'')+'><summary>'+(k+1)+'. '+esc(r.h)+'</summary><p><b>'+esc(r.b)+'</b> '+esc(r.t)+'</p></details>').join('')+'<details name="rl"><summary>'+(RULES.length+1)+'. '+esc(BLITZ_RULE.h)+'</summary><p>'+esc(BLITZ_RULE.t)+'</p></details></div><button type="button" class="alt rlagain" id="tutAgain">Показать обучение заново</button>';
export const howHtml=()=>'<h2>Как играть</h2><div class="rl how">'+RULES.map((r,k)=>'<p><b>'+(k+1)+'. '+esc(r.h)+'.</b> '+esc(r.s.charAt(0).toUpperCase()+r.s.slice(1))+'</p>').join('')+'<p><b>'+(RULES.length+1)+'. '+esc(BLITZ_RULE.h)+'.</b> '+esc(BLITZ_RULE.t)+'</p></div>';
export function openRules(){infoBox(rulesHtml());const b=$('tutAgain');b.onclick=()=>{tutReset();b.textContent='Подсказки появятся в новой партии';b.disabled=true}}
export function openHow(){infoBox(howHtml())}
