/* Окно аукциона и ход следующего участника (задержки ставок бота здесь, правило в rules/auction.js). */
import {S,NET} from '../state/store.js';
import {hooks} from '../rules/hooks.js';
import {fmt,value} from '../rules/math.js';
import {auStep,auNextStep,auRaise,auPass} from '../rules/auction.js';
import {cells} from '../data/cells.js';
import {G} from '../data/board.js';
import {$,esc} from './dom.js';
import {paceWait} from './pace.js';
/* auction */
/* следующий участник: правило в rules/auction.js, здесь окно и таймеры ставок бота */
export function auNext(){const w=auNextStep();if(!w)return;const{A,id,q,nb}=w;auDraw();
 if(q.cash<nb){const A0=A;return paceWait(()=>{if(S&&S.au===A0&&A0.cur===id)auPass(id)},350)}
 if(q.bot){const fast=!S.ps.some(x=>!x.bot&&!x.out);paceWait(()=>{if(!S||S.au!==A)return;(nb<=A.max[id])?auRaise(id,nb):auPass(id)},fast?120:(A.lead===null?700:520+Math.random()*350))}}
export function auDraw(){const A=S.au;if(!A)return;const humans=S.ps.filter(q=>!q.bot&&!q.out);if(!humans.length){$('modal').hidden=true;return}
 const c=cells[A.i],q=S.ps[A.cur],nb=A.bid+auStep(),me=!q.bot&&q.cash>=nb&&(!NET.on||q.id===NET.me);
 const ps=S.ps.filter(x=>!x.out).map(x=>`<span class="${A.lead===x.id?'lead':''}${A.act.includes(x.id)?'':' out'}" style="${A.cur===x.id?'outline:2px solid '+x.col:''}">${esc(x.name)}</span>`).join('');
 $('mbody').innerHTML=`<h2>Аукцион</h2><div class="au-lot"><div><b>${esc(c.n.replace('­',''))}</b><div class="hint">${G[c.g]?G[c.g].n:''} · цена банка ${fmt(value(A.i))}</div></div><div style="text-align:right"><div class="hint">${A.lead===null?'старт':'ставка'}</div><div class="au-bid num">${fmt(A.lead===null?nb:A.bid)}</div><div class="hint">${A.lead===null?'ставок пока нет':'лидер: '+esc(S.ps[A.lead].name)}</div></div></div>
 <div class="au-ps">${ps}</div><div class="au-feed">${A.feed.slice(-3).reverse().map(t=>`<div>${esc(t)}</div>`).join('')}</div>
 ${me?`<p><b>${esc(q.name)}</b>, ваш ход. Шаг ставки ${fmt(auStep())}. У вас ${fmt(q.cash)}.</p><div class="acts"><button class="gold" id="auUp">Ставлю ${fmt(nb)}</button>${q.cash>=nb+40?`<button class="alt" id="auUp5">Сразу ${fmt(nb+40)}</button>`:''}<button class="alt" id="auNo">Пас</button></div>`:`<p class="hint">${NET.on&&!q.bot?'Ждём ставку: ':'Думает '}${esc(q.name)}...</p><div class="au-bar run" style="--t:.6s"></div>`}`;
 $('modal').hidden=false;if(me){$('auUp').onclick=()=>hooks.dispatch({t:'bid',amt:nb});if($('auUp5'))$('auUp5').onclick=()=>hooks.dispatch({t:'bid',amt:nb+40});$('auNo').onclick=()=>hooks.dispatch({t:'pass'})}}
