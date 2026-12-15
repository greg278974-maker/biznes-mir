/* Окна сделок между игроками: предложение, ответ, строка «Предложить сделку» в панели игроков. Правило сделки в rules/trade.js. */
import {S,NET} from '../state/store.js';
import {hooks} from '../rules/hooks.js';
import {fmt,coVal} from '../rules/math.js';
import {tradable,tradeDesc,tradeNote,tradesLeft,COUNTER_TRADE_TRIES} from '../rules/trade.js';
import {TRADE_LIMIT} from '../data/game.js';
import {cells} from '../data/cells.js';
import {G} from '../data/board.js';
import {$,esc} from './dom.js';
import {modalClose} from './dialogs.js';
import {parseMoney,overMax,plainMoney,step,summary} from './trademoney.js';
/* trades */
export function tradeUI(p,q,T,CT){T=T||{a:[],b:[],ma:0,mb:0};/* CT: встречное предложение человека на сделку бота (9ш): p человек, q бот; лимит сделок хода не тратится */
 const lim=CT?1:tradesLeft();// a: companies q gives? -> keep: a = partner's companies to receive, b = mine to give
 const myC=Object.keys(S.own).map(Number).filter(i=>S.own[i].o===p.id),thC=Object.keys(S.own).map(Number).filter(i=>S.own[i].o===q.id);
 const it=(i,owner,arr,key)=>{const ok=tradable(owner,i),c=cells[i];return`<label class="tr-it${ok?'':' dis'}"><input type="checkbox" data-k="${key}" value="${i}" ${arr.includes(i)?'checked':''} ${ok?'':'disabled'}><span class="dot" style="background:${G[c.g].c}"></span>${esc(c.n.replace('­',''))}${S.own[i].m?' (залог)':''}<small>${ok?fmt(coVal(i)):'филиалы'}</small></label>`};
 const mon=(k,who,own)=>`<div class="tr-lab">${who}</div><div class="tr-money"><input type="text" inputmode="numeric" autocomplete="off" id="tr${k}" value="${plainMoney(T['m'+(k==='Mb'?'b':'a')])}" aria-label="${esc(who)}"><span class="tr-cur">долларов</span></div><div class="tr-btns">${[['-10 000','-10'],['+10 000','10'],['+50 000','50'],['+100 000','100']].map(([t,d])=>`<button type="button" class="alt tr-q" data-m="${k}" data-d="${d}">${t}</button>`).join('')}<button type="button" class="alt tr-q" data-m="${k}" data-all="1">Всё</button><button type="button" class="alt tr-q" data-m="${k}" data-zero="1">Сброс</button></div><div class="tr-own">${own}</div><div class="tr-err" id="tre${k}"></div>`;
 const qn=esc(q.name);
 $('mbody').innerHTML=`<h2>${CT?'Своя цена: '+qn:'Сделка с '+qn}</h2><div class="tr-cols"><div class="tr-col"><h3>Вы отдаёте: компании</h3><div class="tr-list">${myC.map(i=>it(i,p,T.b,'b')).join('')||'<p class="hint">Компаний нет</p>'}</div>${mon('Mb','Вы доплачиваете:','У вас сейчас '+fmt(p.cash))}</div>
 <div class="tr-col"><h3>Вы получаете: компании</h3><div class="tr-list">${thC.map(i=>it(i,q,T.a,'a')).join('')||'<p class="hint">Компаний нет</p>'}</div>${mon('Ma','Вам доплачивает '+qn+':','У '+qn+' сейчас '+fmt(q.cash))}</div></div>
 <p class="tr-sum" id="trSum"></p><p class="hint" id="trRes" style="color:var(--gold)">${esc(T.msg||'')}</p><p class="trn">${CT?'Встречных предложений: '+(COUNTER_TRADE_TRIES-((S.trq&&S.trq.ctr)||0))+' из '+COUNTER_TRADE_TRIES:tradeNote()}</p><div class="acts" style="margin-top:10px"><button class="gold" id="trGo" ${lim?'':'disabled'}>Предложить</button><button class="alt" id="trX">Отмена</button></div><p class="hint" id="trHint"></p><p class="hint">Компании с филиалами обменивать нельзя: сначала закройте филиалы.</p>`;
 $('modal').dataset.kind='';$('modal').hidden=false;
 const mx={Mb:p.cash,Ma:q.cash},er={Mb:'',Ma:''};
 const read=()=>{T.a=[...$('mbody').querySelectorAll('[data-k=a]:checked')].map(x=>+x.value);T.b=[...$('mbody').querySelectorAll('[data-k=b]:checked')].map(x=>+x.value);
  T.mb=parseMoney($('trMb').value,mx.Mb);T.ma=parseMoney($('trMa').value,mx.Ma);
  const gC=T.b.reduce((s,i)=>s+coVal(i),0),rC=T.a.reduce((s,i)=>s+coVal(i),0),r=summary(gC,T.mb,rC,T.ma,fmt);
  $('trSum').innerHTML=r.txt.replace('По ценам банка','<span class="tr-bank" title="Цена банка: стоимость компании по прайсу, не рыночная">По ценам банка</span>');$('trSum').className='tr-sum '+r.tone;
  const none=!T.a.length&&!T.b.length&&!T.ma&&!T.mb;$('trGo').disabled=!lim||none;$('trHint').textContent=none&&lim?'Выберите компании или введите сумму':'';
  for(const k of ['Mb','Ma']){$('tre'+k).textContent=er[k]}};
 const fix=k=>{$('tr'+k).value=plainMoney(k==='Mb'?T.mb:T.ma)};
 const typed=e=>{const k=e.target.id.slice(2),raw=e.target.value;if(/^[\d\s]+$/.test(raw))e.target.value=raw.replace(/\s/g,'').replace(/\B(?=(\d{3})+(?!\d))/g,' ');er[k]=overMax(raw,mx[k])?(k==='Mb'?'У вас только '+fmt(Math.floor(p.cash/10)*10)+' наличными':'У '+qn+' только '+fmt(Math.floor(q.cash/10)*10)+' наличными'):'';read()};
 read();$('mbody').querySelectorAll('[data-k]').forEach(x=>x.onchange=read);
 ['trMb','trMa'].forEach(id=>{$(id).oninput=typed;$(id).onblur=()=>{fix(id.slice(2))};$(id).onfocus=e=>e.target.select()});
 $('mbody').querySelectorAll('.tr-q').forEach(bt=>bt.onclick=()=>{const k=bt.dataset.m,cur=k==='Mb'?T.mb:T.ma;let v=cur;if(bt.dataset.all)v=Math.floor(mx[k]/10)*10;else if(bt.dataset.zero)v=0;else v=step(cur,+bt.dataset.d,mx[k]);er[k]='';$('tr'+k).value=plainMoney(v);read();fix(k)});
 $('trX').onclick=CT?()=>tradeAsk(q,p,S.trq.T):modalClose;
 $('trGo').onclick=()=>{read();if(!T.a.length&&!T.b.length&&!T.ma&&!T.mb)return;if(T.mb>p.cash){er.Mb='У вас нет '+fmt(T.mb)+' наличными.';read();return}if(T.ma>q.cash){er.Ma='У '+q.name+' только '+fmt(q.cash)+' наличными.';read();return}
  if(CT){const r=hooks.dispatch({t:'counter',T:{a:T.a,b:T.b,ma:T.ma,mb:T.mb}});if(r&&r.ok)return;$('trRes').textContent=(r&&r.msg)||'';if(r&&r.over)$('trGo').disabled=true;const n=$('mbody').querySelector('.trn');if(n&&S.trq)n.textContent='Встречных предложений: '+(COUNTER_TRADE_TRIES-(S.trq.ctr||0))+' из '+COUNTER_TRADE_TRIES;return}
  const send={t:'trade',to:q.id,T:{a:T.a,b:T.b,ma:T.ma,mb:T.mb}};
  if(NET.on&&!NET.host){hooks.dispatch(send);if(q.bot){NET.pend={q:q.id,T};$('trRes').textContent='Ждём ответа…';$('trGo').disabled=true}else $('modal').hidden=true;return}
  const r=hooks.dispatch(send);
  if(r&&(r.ok||r.pending&&NET.on))$('modal').hidden=true;else if(r&&r.msg){T.msg=r.msg;tradeUI(p,q,T)}}}
export function tradeAsk(p,q,T){if(NET.on&&q.id!==NET.me)return;const d=tradeDesc(T),ctr=!NET.on&&!!S.trq&&!!S.trq.bot&&p.bot&&!q.bot;
 $('mbody').innerHTML=`<h2>Предложение для ${esc(q.name)}</h2><p><b>${esc(p.name)}</b> предлагает сделку.</p><p>Вы получаете: <b>${esc(d.g)}</b></p><p>Вы отдаёте: <b>${esc(d.r)}</b></p><p class="hint">Цена банка: ${[...T.a,...T.b].map(i=>esc(cells[i].n.replace('­',''))+' '+fmt(coVal(i))).join(', ')||'-'}.</p><div class="acts" style="margin-top:12px"><button class="gold" id="taOk">Принять</button><button class="alt" id="taNo">Отказаться</button>${ctr?'<button class="alt" id="taCt" title="Предложите другую цену: бот ответит сразу">Своя цена</button>':''}</div>${ctr?'<p class="hint">Своя цена: бот ответит сразу. Встречных предложений '+(COUNTER_TRADE_TRIES-((S.trq&&S.trq.ctr)||0))+' из '+COUNTER_TRADE_TRIES+'.</p>':''}`;
 $('modal').hidden=false;$('taOk').onclick=()=>hooks.dispatch({t:'tradeAns',ok:true});$('taNo').onclick=()=>hooks.dispatch({t:'tradeAns',ok:false});if(ctr)$('taCt').onclick=()=>tradeUI(q,p,{a:T.b,b:T.a,ma:T.mb,mb:T.ma},true)}
/* чужой ход: кнопки видны, но неактивны */
export function tradeRow(p,q,me){const hide=q===(NET.on?S.ps[NET.me]:p)||q.out,can=me&&!hide&&q!==p&&(S.phase==='roll'||S.phase==='end')&&!(S.debts&&S.debts.length);
 return`<div class="trw${hide?' off':can?'':' dim'}"><button class="sb alt trb" data-trade="${q.id}" title="Предложить обмен компаниями и деньгами. Не больше 2 предложений за ход, партнёр решает сам." ${can&&tradesLeft()?'':'disabled'}>Предложить сделку</button><span class="trn">${can?tradeNote():'Предложений в этот ход: '+(me?tradesLeft():TRADE_LIMIT)+' из '+TRADE_LIMIT}</span></div>`}
