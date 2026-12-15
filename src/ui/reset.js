/* Этап 9р-2: сброс результата игрока из окна «Настройки» (блок «Данные»). Двухшаговое подтверждение; правило сброса - resetFame (state/fame.js). */
import {S} from '../state/store.js';
import {hooks} from '../rules/hooks.js';
import {resetFame} from '../state/fame.js';
import {nameLoad} from '../state/settings.js';
import {$} from './dom.js';
import {drawHome} from './home.js';
import {drawFame} from './fame.js';
const who=()=>($('nm0')&&$('nm0').value.trim())||nameLoad()||'Игрок';
const close=()=>{$('rstov').hidden=true};
function toast(t){let e=$('rsttoast');if(!e){e=document.createElement('div');e.id='rsttoast';e.setAttribute('role','status');document.body.appendChild(e)}e.textContent=t;e.classList.add('on');clearTimeout(toast.w);toast.w=setTimeout(()=>e.classList.remove('on'),2600)}
$('resetBtn').onclick=()=>{$('rstText').textContent='Сбросить результат игрока «'+who()+'»?';$('rstov').hidden=false;$('rstNo').focus()};
$('rstNo').onclick=close;
$('rstov').onclick=e=>{if(e.target.id==='rstov')close()};
$('rstYes').onclick=()=>{resetFame(who());close();drawHome();drawFame();if(S&&!S.over)hooks.render();toast('Результат сброшен')};
