/* Общие окна: информационное окно, предложение владельцу, ожидание ответа, перелёт на Мальдивы, подтверждение, блок «Партия». Окна долга, аукциона и сделок остаются в main.js (5в-4б). Связь с main.js идёт через hooks. */
import {S,NET,UI} from '../state/store.js';
import {hooks} from '../rules/hooks.js';
import {cur,fmt,value,coVal} from '../rules/math.js';
import {counterRange,COUNTER_TRIES} from '../rules/buy.js';
import {parseMoney,plainMoney,step} from './trademoney.js';
import {teleTargets} from '../rules/land.js';
import {buyCost} from '../rules/crisis.js';
import {cells} from '../data/cells.js';
import {CORNER} from '../data/corner.js';
import {G} from '../data/board.js';
import {$,esc} from './dom.js';
import {myTurn,rentOfSafe} from './common.js';
import {fxBusy} from './fx.js';
import {debtUI} from './debt.js';
import {auDraw} from './auction.js';
export function infoBox(html){const box=$('pickov');box.innerHTML='<div class="dlg" role="dialog">'+html+'<button type="button" class="alt" data-x="1" style="width:100%;margin-top:10px">Закрыть</button></div>';box.onclick=e=>{if(e.target===box||e.target.closest('[data-x]'))box.hidden=true};box.hidden=false}
export function askOwner(){const p=cur(),i=S.offer,ow=S.ps[S.own[i].o],c=cells[i];if(NET.on&&ow.id!==NET.me)return;
 const can=!NET.on&&p.bot&&!ow.bot;/* 9ш: встречная цена только против бота и только локально */
 $('mbody').innerHTML=`<h2>Предложение для ${esc(ow.name)}</h2><p><b>${esc(p.name)}</b> хочет купить вашу компанию <b>${esc(c.n.replace('­',''))}</b> за <b class="num">${fmt(S.tk)}</b>. Это в полтора раза дороже её цены.</p><p class="hint">Если согласитесь, деньги сразу поступят вам, а компания перейдёт к покупателю. Отрасль: ${G[c.g].n}.</p><p class="hint">Цена банка этой компании: ${fmt(coVal(i))}.</p><div class="acts" style="margin-top:12px"><button class="gold" id="offOk">Продать за ${fmt(S.tk)}</button><button class="alt" id="offNo">Отказаться</button>${can?'<button class="alt" id="offCt" title="Предложите другую цену: бот ответит сразу">Назвать свою цену</button>':''}</div>${can?'<div id="offCtBox" hidden><div class="tr-lab">Ваша цена (полные доллары, шаг 10 000):</div><div class="tr-money"><input type="text" inputmode="numeric" autocomplete="off" id="ctP" aria-label="Ваша цена"><span class="tr-cur">долларов</span></div><div class="tr-btns">'+[['-10 000','-10'],['+10 000','10'],['+50 000','50'],['+100 000','100']].map(([t,d])=>'<button type="button" class="alt tr-q" data-ctd="'+d+'">'+t+'</button>').join('')+'</div><div class="tr-own" id="ctRange"></div><div class="tr-err" id="ctMsg"></div><div class="acts" style="margin-top:6px"><button class="gold" id="ctGo">Предложить</button></div></div>':''}`;
 $('modal').hidden=false;$('offOk').onclick=()=>hooks.dispatch({t:'offer',ok:true});$('offNo').onclick=()=>hooks.dispatch({t:'offer',ok:false});
 if(can){const R=counterRange(),clamp=v=>Math.max(R.min,Math.min(R.max,v)),used=()=>S.ctr&&S.ctr.k===S.round+':'+S.turn+':'+i?S.ctr.n:0,note=()=>{$('ctRange').textContent='От '+fmt(R.min)+' до '+fmt(R.max)+'. Попыток осталось: '+(COUNTER_TRIES-used())+' из '+COUNTER_TRIES};
  let val=clamp(Math.round(S.tk*1.2/10)*10);const inp=$('ctP'),show=()=>{inp.value=plainMoney(val)};
  $('offCt').onclick=()=>{$('offCtBox').hidden=false;$('offCt').hidden=true;show();note();if(used()>=COUNTER_TRIES){inp.disabled=true;$('ctGo').disabled=true}};
  inp.oninput=()=>{if(/^[\d\s]+$/.test(inp.value))inp.value=inp.value.replace(/\s/g,'').replace(/\B(?=(\d{3})+(?!\d))/g,' ');val=clamp(parseMoney(inp.value,R.max))};inp.onblur=show;inp.onfocus=()=>inp.select();
  $('mbody').querySelectorAll('[data-ctd]').forEach(bt=>bt.onclick=()=>{val=clamp(step(val,+bt.dataset.ctd,R.max));$('ctMsg').textContent='';show()});
  $('ctGo').onclick=()=>{val=clamp(parseMoney(inp.value,R.max));show();const r=hooks.dispatch({t:'counterTake',price:val});if(r&&r.ok)return;$('ctMsg').textContent=(r&&r.msg)||'';note();if(r&&(r.over||r.left<=0)){inp.disabled=true;$('ctGo').disabled=true}}}}
/* окно, ответа в котором ждёт игра (на этом устройстве): определяется по состоянию, а не по тому, что нарисовано */
export function waiting(){if(!S||S.over)return null;const mine=q=>!!q&&!q.bot&&!q.out&&(!NET.on||q.id===NET.me);
 if(S.debts&&S.debts.length)return mine(S.ps[S.debts[0]])?['Вернуться к долгу',debtUI]:null;
 if(S.trq){const q=S.ps[S.trq.to];return mine(q)?['Вернуться к сделке',()=>hooks.tradeAsk(S.ps[S.trq.from],q,S.trq.T)]:null}
 if(S.phase==='auction')return S.au&&S.au.cur!==undefined&&S.ps.some(x=>!x.bot&&!x.out)?['Вернуться к аукциону',auDraw]:null;
 if(S.phase==='offer')return S.own[S.offer]&&mine(S.ps[S.own[S.offer].o])?['Вернуться к предложению',askOwner]:null;
 if(S.phase==='tele'&&myTurn())return['',teleUI];
 return null}
/* закрытие информационного окна: если игра ждёт ответа, возвращаем нужное окно */
export function modalClose(){$('modal').hidden=true;const w=waiting();if(w){NET.mkey='';NET.on?hooks.netModal():w[1]()}}
/* фоном и Escape закрываются только информационные окна (карточка клетки, статистика) */
export const modalInfo=()=>!!$('mbody').querySelector('#mclose,#devX');
/* подтверждение отдельным окном, чтобы не мешать окнам хода */
export function ask(text,hint,yes,run){$('askText').textContent=text;$('askHint').textContent=hint;$('askYes').textContent=yes;$('askov').hidden=false;
 $('askYes').onclick=()=>{$('askov').hidden=true;run()};$('askNo').onclick=()=>{$('askov').hidden=true}}
export function gameBox(){const el=$('gameActs');if(!el)return;let h='';
 if(!S.over){const live=q=>q&&!q.out&&!q.bot,one=NET.on?S.ps[NET.me]:live(cur())?cur():S.ps.find(q=>q.id===S.lastHum&&live(q))||S.ps.find(live),humans=live(one)?[one]:[];
  h=humans.map(q=>`<button type="button" class="alt" data-resign="${q.id}">Сдаться${NET.on?'':': '+esc(q.name)}</button>`).join('');
  h+=!NET.on||NET.host?'<button type="button" class="alt" data-end="1">Завершить партию</button>':'<p class="hint">Завершить партию может только ведущий.</p>'}
 if(el._h!==h){el._h=h;el.innerHTML=h}}
let teleKey='';
export function teleClose(){const m=$('modal');if(m.dataset.kind&&m.dataset.kind.startsWith('tele')){m.dataset.kind='';m.hidden=true}}
export function teleUI(){const p=cur(),kinds={news:'событие рынка',case:'бизнес-карточка',tax:'платёж в казну'};
 const items=teleTargets(p).map(i=>{const c=cells[i],o=S.own[i],name=CORNER[c.t]?CORNER[c.t].n:c.t==='news'?'Новости':c.t==='case'?'Случай':c.n.replace(/\u00ad/g,'');
  let info=CORNER[c.t]?CORNER[c.t].s:kinds[c.t]||'',who='';
  if(c.g){info=o?(o.o===p.id?'цена ':'аренда ')+fmt(o.o===p.id?value(i):o.m?0:rentOfSafe(i)):'цена '+fmt(buyCost(i));
   who=o?`<i style="background:${S.ps[o.o].col}"></i>${o.o===p.id?'ваша':esc(S.ps[o.o].name)}${o.m?' · залог':''}${o.br?' · '+(o.br===5?'штаб-квартира':'филиалов: '+o.br):''}`:'свободна'}
  return`<button class="tp" data-tp="${i}" style="--g:${c.g&&G[c.g]?G[c.g].c:'var(--gold)'}"><b>${esc(name)}</b><span>${esc(info)}</span>${who?`<span class="tw">${who}</span>`:''}${i<p.pos?'<em>через Старт: +$200 000</em>':''}</button>`}).join('');
 $('mbody').innerHTML=`<h2>Куда летим, ${esc(p.name)}?</h2><div class="tp-list">${items}</div><div class="acts tp-foot"><button class="gold" id="tpStay">Остаться на месте</button><button class="alt" id="tpField">Посмотреть поле</button></div>`;
 const m=$('modal');if(!m.dataset.kind||!NET.on)m.dataset.kind='tele';m.hidden=false;m.querySelector('.dlg').scrollTop=0;
 $('mbody').querySelectorAll('[data-tp]').forEach(b=>b.onclick=()=>{if(!UI.rolling)hooks.dispatch({t:'tele',i:+b.dataset.tp})});
 $('tpStay').onclick=()=>hooks.dispatch({t:'stay'});$('tpField').onclick=()=>{m.hidden=true;NET.hid=NET.mkey}}
/* без сети окно открывается один раз на каждый перелёт; по сети им управляет netModal */
export function teleSync(){if(NET.on)return;if(S.phase==='tele'&&myTurn()&&!S.over){if(fxBusy())return;const k=S.round+':'+S.turn+':'+teleTargets(cur());if(k!==teleKey){teleKey=k;teleUI()}}else{teleKey='';teleClose()}}
