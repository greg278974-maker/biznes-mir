/* Окно «Не хватает денег»: продать акции, закрыть дом, заложить, банкротство. Разметка и классы (.debt-row) для CSS не менять. */
import {S,NET} from '../state/store.js';
import {hooks} from '../rules/hooks.js';
import {fmt,mgVal} from '../rules/math.js';
import {debtSettle} from '../rules/debt.js';
import {cells} from '../data/cells.js';
import {G} from '../data/board.js';
import {$,esc} from './dom.js';
import {rentOfSafe} from './common.js';
export function debtUI(){if(debtSettle())return;const p=S.ps[S.debts[0]];
 if(NET.on&&p.id!==NET.me){hooks.saveGame();return}
 const rows=[];for(const[i,n]of Object.entries(p.sh))rows.push(`<div class="debt-row"><span>Акции ${esc(cells[i].n.replace('­',''))} (${n} шт.)</span><button class="alt" data-dsh="${i}">Продать +${fmt(n*S.price[i])}</button></div>`);
 for(const[i,o]of Object.entries(S.own)){if(o.o!==p.id)continue;const c=cells[i],nm=esc(c.n.replace('­',''));
  if(o.br)rows.push(`<div class="debt-row"><span>${nm}: ${o.br===5?'отель':o.br+(o.br===1?' дом':' дома')}</span><button class="alt" data-dbr="${i}">Продать ${o.br===5?'отель':'дом'} +${fmt(Math.floor(G[c.g].b/2))}</button></div>`);
  else if(!o.m)rows.push(`<div class="debt-row"><span>${nm} <small style="color:var(--soft)">аренда ${fmt(rentOfSafe(+i))}</small></span><button class="gold" data-dmg="${i}">Заложить +${fmt(mgVal(+i))}</button></div>`)}
 $('mbody').innerHTML=`<h2>Не хватает денег</h2><p><b>${esc(p.name)}</b>, ваш долг <b class="num">${fmt(-p.cash)}</b>. Выберите сами, что продать или заложить.</p><p class="hint">Заложенная компания остаётся вашей, но не приносит аренду. Выкупить её можно позже за 55% цены. Дома банк покупает за полцены.</p><div class="dlist">${rows.join('')}</div><div class="acts" style="margin-top:12px"><button class="alt" id="dBust">Объявить банкротство</button></div>`;
 $('modal').hidden=false;
 $('mbody').querySelectorAll('[data-dsh]').forEach(b=>b.onclick=()=>hooks.dispatch({t:'dsh',i:+b.dataset.dsh}));
 $('mbody').querySelectorAll('[data-dbr]').forEach(b=>b.onclick=()=>hooks.dispatch({t:'dbr',i:+b.dataset.dbr}));
 $('mbody').querySelectorAll('[data-dmg]').forEach(b=>b.onclick=()=>hooks.dispatch({t:'dmg',i:+b.dataset.dmg}));
 $('dBust').onclick=()=>hooks.dispatch({t:'bankrupt'})}
