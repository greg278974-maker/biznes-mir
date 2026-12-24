/* Таймер хода Блица на одном устройстве (по сети срок ведёт хозяин комнаты, ui/netui.js). По истечении делается то же
   безопасное действие, что и по сети; долг сам не решается, отсчёт начинается заново. Пока открыты настройки или справка,
   идёт анимация или партия на паузе, отсчёт стоит. */
import {S,NET,UI} from '../state/store.js';
import {hooks} from '../rules/hooks.js';
import {actorOf,decisionKey,safeAction,turnLimit} from '../net/watch.js';
import {log} from '../rules/actions.js';
import {$} from './dom.js';
import {PACE} from './pace.js';
import {fxBusy} from './fx.js';
let key='',end=0,last=0;
const hide=()=>{if(key){key='';const e=$('netTm');if(e)e.hidden=true}};
export function blitzTick(){const now=Date.now(),dt=last?now-last:0;last=now;
 if(NET.on){key='';return}
 const pid=S&&S.blitz&&!S.over?actorOf(S):-1;if(pid<0||$('setup')&&!$('setup').hidden)return hide();
 const held=PACE.paused||UI.rolling||fxBusy()||document.hidden||['optov','pickov'].some(id=>$(id)&&!$(id).hidden);
 const k=decisionKey(S)+'|'+pid;if(k!==key){key=k;end=now+turnLimit(S)*1000}
 else if(held)end+=dt;
 const e=$('netTm'),q=S.ps[pid],left=Math.max(0,Math.ceil((end-now)/1000));
 if(e){e.hidden=false;e.textContent='Время ('+q.name+'): 0:'+String(left).padStart(2,'0');e.classList.toggle('warn',left<=10);e.classList.add('mine')}
 if(now<end||held)return;
 const a=safeAction(S,pid);key='';if(!a)return;
 hooks.closeModal();log(q.name+' не успел: выполнено действие по умолчанию');hooks.apply(a)}
setInterval(blitzTick,250);
