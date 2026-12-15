/* Окна сделок между игроками: предложение, ответ, строка «Предложить сделку» в панели игроков. Правило сделки в rules/trade.js. */
import {S,NET} from '../state/store.js';
import {hooks} from '../rules/hooks.js';
import {fmt,coVal} from '../rules/math.js';
import {tradable,tradeDesc,tradeNote,tradesLeft} from '../rules/trade.js';
import {TRADE_LIMIT} from '../data/game.js';
import {cells} from '../data/cells.js';
import {G} from '../data/board.js';
import {$,esc} from './dom.js';
import {modalClose} from './dialogs.js';
/* trades */
export function tradeUI(p,q,T){T=T||{a:[],b:[],ma:0,mb:0};// a: companies q gives? -> keep: a = partner's companies to receive, b = mine to give
 const myC=Object.keys(S.own).map(Number).filter(i=>S.own[i].o===p.id),thC=Object.keys(S.own).map(Number).filter(i=>S.own[i].o===q.id);
 const it=(i,owner,arr,key)=>{const ok=tradable(owner,i),c=cells[i];return`<label class="tr-it${ok?'':' dis'}"><input type="checkbox" data-k="${key}" value="${i}" ${arr.includes(i)?'checked':''} ${ok?'':'disabled'}><span class="dot" style="background:${G[c.g].c}"></span>${esc(c.n.replace('­',''))}${S.own[i].m?' (залог)':''}<small>${ok?fmt(coVal(i)):'филиалы'}</small></label>`};
 $('mbody').innerHTML=`<h2>Сделка с ${esc(q.name)}</h2><div class="tr-cols"><div class="tr-col"><h3>Вы отдаёте</h3>${myC.map(i=>it(i,p,T.b,'b')).join('')||'<p class="hint">Компаний нет</p>'}<div class="tr-money">Деньги: $<input type="number" min="0" step="10" id="trMb" value="${T.mb}"> тыс.</div></div>
 <div class="tr-col"><h3>Вы получаете</h3>${thC.map(i=>it(i,q,T.a,'a')).join('')||'<p class="hint">Компаний нет</p>'}<div class="tr-money">Деньги: $<input type="number" min="0" step="10" id="trMa" value="${T.ma}"> тыс.</div></div></div>
 <p class="tr-sum" id="trSum"></p><p class="hint" id="trRes" style="color:var(--gold)">${esc(T.msg||'')}</p><p class="trn">${tradeNote()}</p><div class="acts" style="margin-top:10px"><button class="gold" id="trGo" ${tradesLeft()?'':'disabled'}>Предложить</button><button class="alt" id="trX">Отмена</button></div><p class="hint">Компании из отрасли, где открыты филиалы, обменивать нельзя: сначала закройте филиалы.</p>`;
 $('modal').dataset.kind='';$('modal').hidden=false;
 const read=()=>{T.a=[...$('mbody').querySelectorAll('[data-k=a]:checked')].map(x=>+x.value);T.b=[...$('mbody').querySelectorAll('[data-k=b]:checked')].map(x=>+x.value);T.ma=Math.max(0,Math.round((+$('trMa').value||0)/10)*10);T.mb=Math.max(0,Math.round((+$('trMb').value||0)/10)*10);
  const g=T.b.reduce((s,i)=>s+coVal(i),0)+T.mb,r=T.a.reduce((s,i)=>s+coVal(i),0)+T.ma;$('trSum').textContent='По ценам банка: отдаёте '+fmt(g)+', получаете '+fmt(r)+'.'};
 read();$('mbody').querySelectorAll('input').forEach(x=>x.oninput=read);
 $('trX').onclick=modalClose;
 $('trGo').onclick=()=>{read();if(!T.a.length&&!T.b.length&&!T.ma&&!T.mb)return;if(T.mb>p.cash){$('trRes').textContent='У вас нет '+fmt(T.mb)+' наличными.';return}if(T.ma>q.cash){$('trRes').textContent='У '+q.name+' только '+fmt(q.cash)+' наличными.';return}
  const send={t:'trade',to:q.id,T:{a:T.a,b:T.b,ma:T.ma,mb:T.mb}};
  if(NET.on&&!NET.host){hooks.dispatch(send);if(q.bot){NET.pend={q:q.id,T};$('trRes').textContent='Ждём ответа…';$('trGo').disabled=true}else $('modal').hidden=true;return}
  const r=hooks.dispatch(send);
  if(r&&(r.ok||r.pending&&NET.on))$('modal').hidden=true;else if(r&&r.msg){T.msg=r.msg;tradeUI(p,q,T)}}}
export function tradeAsk(p,q,T){if(NET.on&&q.id!==NET.me)return;const d=tradeDesc(T);
 $('mbody').innerHTML=`<h2>Предложение для ${esc(q.name)}</h2><p><b>${esc(p.name)}</b> предлагает сделку.</p><p>Вы получаете: <b>${esc(d.g)}</b></p><p>Вы отдаёте: <b>${esc(d.r)}</b></p><div class="acts" style="margin-top:12px"><button class="gold" id="taOk">Принять</button><button class="alt" id="taNo">Отказаться</button></div>`;
 $('modal').hidden=false;$('taOk').onclick=()=>hooks.dispatch({t:'tradeAns',ok:true});$('taNo').onclick=()=>hooks.dispatch({t:'tradeAns',ok:false})}
/* чужой ход: кнопки видны, но неактивны */
export function tradeRow(p,q,me){const hide=q===(NET.on?S.ps[NET.me]:p)||q.out,can=me&&!hide&&q!==p&&(S.phase==='roll'||S.phase==='end')&&!(S.debts&&S.debts.length);
 return`<div class="trw${hide?' off':can?'':' dim'}"><button class="sb alt trb" data-trade="${q.id}" title="Предложить обмен компаниями и деньгами. Не больше 2 предложений за ход, партнёр решает сам." ${can&&tradesLeft()?'':'disabled'}>Предложить сделку</button><span class="trn">${can?tradeNote():'Осталось сделок: '+(me?tradesLeft():TRADE_LIMIT)}</span></div>`}
