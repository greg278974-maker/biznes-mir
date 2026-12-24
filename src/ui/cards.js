/* Карточки клеток: подробности компании, карточка в ленте, окно клетки и лёгкое окно поверх. */
import {S,NET,UI} from '../state/store.js';
import {hooks} from '../rules/hooks.js';
import {fmt,value,cur,coVal,factor,groupOwned,mgVal,money,priced,TR_RENT} from '../rules/math.js';
import {tradable,tradeNote,tradesLeft} from '../rules/trade.js';
import {buyCost} from '../rules/crisis.js';
import {cells,SHORT,SHORT_EV} from '../data/cells.js';
import {CORNER} from '../data/corner.js';
import {G} from '../data/board.js';
import {UT_X} from '../data/game.js';
import {$,esc} from './dom.js';
import {MQ,myTurn,rentOfSafe} from './common.js';
import {cmoney} from './labels.js';
import {bldCard} from './buildings.js';
import {modalClose,waiting} from './dialogs.js';
import {avatarNo,facePic} from './cosmetics.js';
import {tradeUI} from './trade.js';
/* подробности компании: кто владеет, таблица аренды, залог и дом, отрасль */
export function cardInfo(i,p){const c=cells[i],o=S.own[i],ow=o?S.ps[o.o]:null,grp=cells.filter(x=>x.g===c.g),who=o?o.o:p.id,n=grp.filter(x=>S.own[x.i]&&S.own[x.i].o===who).length,f=factor(i);
 const own='<div class="ow">'+(ow?'<i style="background:'+ow.col+'"></i><b>'+esc(ow.name)+'</b><span>'+(o.m?'в залоге, аренды нет':c.t==='ut'?'аренда по кубикам':'аренда '+fmt(rentOfSafe(i)))+'</span>':'<b>Свободна</b><span>цена покупки '+fmt(buyCost(i))+'</span>')+'</div>';
 const prog='<div class="pg">'+(ow?'У владельца '+n+' из '+grp.length+' компаний этой отрасли':(myTurn()?'У вас ':esc(p.name)+': ')+n+' из '+grp.length+' компаний этой отрасли')+'</div>';
 const full=!!ow&&c.t==='p'&&groupOwned(ow,c.g),rows=c.t==='p'?['Без домов','1 дом','2 дома','3 дома','4 дома','Отель'].map((l,k)=>[k||!full?l:l+' (вся отрасль, ×2)',fmt(priced(i,!k&&full?c.rent[0]*2:c.rent[k])),!!o&&o.br===k])
  :grp.map((x,k)=>[(k+1)+(k?' компании':' компания'),c.t==='tr'?fmt(priced(i,TR_RENT(k+1))):'кубики × $'+Math.round(UT_X[k+1]*f*1000).toLocaleString('ru-RU'),!!o&&n===k+1]);
 const table='<table class="rt"><caption>Аренда'+(f!==1?' с учётом курса '+(f>1?'+':'−')+Math.round(Math.abs(f-1)*100)+'%':'')+'</caption><tbody>'+rows.map(([l,v,on])=>'<tr'+(on?' class="on"':'')+'><td>'+l+'</td><td class="r num">'+v+'</td></tr>').join('')+'</tbody></table>';
 const money_='<div class="g"><span>Цена<b>'+fmt(o?value(i):buyCost(i))+'</b></span>'+(c.t==='p'?'<span>Дом<b>'+fmt(G[c.g].b)+'</b></span>':'')+'<span>Залог<b>'+fmt(mgVal(i))+'</b></span></div>';
 return{own,prog,rest:table+money_+(c.rv?'<div class="rv">'+esc(G[c.g].n)+' · в жизни '+esc(c.rv)+'</div>':'<div class="rv">Отрасль: '+esc(G[c.g].n)+'</div>')}}
/* строка «Впереди»: три следующие клетки по ходу фишки, одна строка без прокрутки */
export function aheadRow(p){let h='';for(let k=1;k<=3;k++){const c=cells[(p.pos+k)%48];let n,s,col='';
  if(c.g){const mn=c.n.split(' (')[0].replace(/­/g,'');n=mn.length>9&&SHORT[mn]?SHORT[mn]:mn;s=cmoney(S&&S.own[c.i]?value(c.i):buyCost(c.i));col=G[c.g].c}
  else if(c.t==='tax'){n=c.amt>150?'Налог':'Роскошь';s='−'+cmoney(c.amt)}
  else if(CORNER[c.t]){n=CORNER[c.t].n;s=c.t==='go'?'+'+cmoney(200):''}
  else{n=SHORT_EV[LBN[c.t]]||LBN[c.t];s=c.t==='news'?'новость':'шанс'}
  h+='<i class="ai"'+(col?' style="--gc:'+col+'"':'')+'><b>'+esc(n)+'</b>'+(s?'<small>'+esc(s)+'</small>':'')+'</i>'}
 return'<div class="ahd" aria-label="Впереди"><span class="al">Впереди</span>'+h+'</div>'}
const LBN={news:'Новости',case:'Случай'};
export function mobCard(p){const el=$('ccard');if(!el||!MQ.matches)return;
 const key=p.id+':'+p.pos;if(mobCard._k!==key){mobCard._k=key;UI.mobSel=null}
 const i=UI.mobSel!==null?UI.mobSel:p.pos,c=cells[i],o=S.own[i];
 const LB={news:['Новости','Событие рынка'],case:['Случай','Бизнес-карточка'],tax:['Налог','Платёж в казну']};
 el.style.setProperty('--cc',c.g&&G[c.g]?G[c.g].c:'var(--gold)');
 const view=i!==p.pos;
 let h=view?`<div class="vw"><span class="vb">Просмотр</span><button class="alt" data-act="back">Вернуться к моей клетке</button></div>`:S.phase==='buy'&&S.offer===i?'':`<div class="k">${esc(p.name)} сейчас на клетке ${i+1}</div>`;
 const ev='';
 if(c.g){const ow=o?S.ps[o.o]:null,d=cardInfo(i,p);
  h+=`<div class="hd"><div><div class="t">${esc(c.n.replace(/­/g,''))}</div>${d.own}${d.prog}</div><div class="cbd">${bldCard(i)}</div></div>${ev}${d.rest}`;
  const bt=[];
  if(o&&myTurn()&&o.o!==p.id&&!ow.out&&(S.phase==='roll'||S.phase==='end')&&!(S.debts&&S.debts.length))bt.push(`<button class="alt" data-act="trade" data-pl="${o.o}" title="Предложить обмен компаниями и деньгами. Не больше 2 предложений за ход, партнёр решает сам." ${tradesLeft()?'':'disabled'}>Предложить сделку</button>`);
  if(bt.length){const row=`<div class="vw">${bt.join('')}${view?'<button class="alt" data-act="back">К моей клетке</button>':''}</div>`;h=row+`<div class="trn">${tradeNote()}</div>`+h.slice(h.indexOf('<div class="hd">'))}}
 else{const l=CORNER[c.t]?[CORNER[c.t].n,CORNER[c.t].r]:LB[c.t]||[c.n,''];h+=`<div class="t">${l[0]}</div><div class="g"><span class="w3">${c.t==='tax'?'Сумма: '+fmt(c.amt):l[1]}</span></div>`}
 if(!c.g)h+=ev;
 document.querySelectorAll('.c.sel').forEach(x=>x.classList.remove('sel'));if(UI.mobSel!==null)$('c'+i).classList.add('sel');
 /* просматривает чужую клетку: место отдаём карточке */
 h=(view?'':aheadRow(p))+h;
 if(el._h!==h){const top=el._i===i?el.scrollTop:0;el._h=h;el._i=i;el.innerHTML=h;el.scrollTop=top}
 document.querySelectorAll('.c.curc').forEach(x=>x.classList.remove('curc'));$('c'+p.pos).classList.add('curc')}
/* карточка компании как старинная ценная бумага: лента отрасли, название, постройка, таблица аренды, печать владельца */
export function cardBody(i){const c=cells[i];
 if(!c.g)return`<h2>${CORNER[c.t]?CORNER[c.t].n:esc(c.n.replace('­',''))}</h2><p>${CORNER[c.t]?CORNER[c.t].r:{news:'Случайное событие: деньги, штрафы или новый приём.',case:'Случайное событие для вашего бизнеса.',tax:'Обязательный платёж '+(c.amt?fmt(c.amt):'')}[c.t]}</p>`;
 const o=S.own[i],g=G[c.g],ow=o&&S.ps[o.o],f=factor(i),pc=(f>1?'+':'−')+Math.round(Math.abs(f-1)*100)+'%',n=ow?cells.filter(x=>x.g===c.g&&S.own[x.i]&&S.own[x.i].o===o.o).length:0,
  row=(l,v,on)=>`<tr${on?' class="on"':''}><td>${l}</td><td class="r num">${v}</td></tr>`,
  rows=c.t==='p'?['Без домов','1 дом','2 дома','3 дома','4 дома','Отель'].map((l,k)=>row(l,fmt(money(c.rent[k]*f)),o&&o.br===k)):cells.filter(x=>x.g===c.g).map((x,k)=>row((k+1)+(k?' компании':' компания'),c.t==='tr'?fmt(money(TR_RENT(k+1)*f)):'кубики × $'+Math.round(UT_X[k+1]*f*1000).toLocaleString('ru-RU'),n===k+1));
 return`<div class="cert${o&&o.m?' mg':''}" style="--gc:${g.c}"><div class="crib">${esc(g.n)}</div><h2>${esc(c.n.replace('­',''))}</h2>${c.rv?`<p class="crv">в жизни ${esc(c.rv)}</p>`:''}
 <div class="ctop"><div class="cpic">${bldCard(i)}</div><div class="cown">${ow?`<span class="seal" style="--oc:${ow.col}">${facePic(avatarNo(ow))}</span><b>${esc(ow.name)}</b><small>${o.m?'в залоге, аренды нет':'владелец'}</small>`:`<b class="cpr num">${fmt(buyCost(i))}</b><small>свободна, цена покупки</small>`}</div></div>
 <table class="crt"><caption>Аренда</caption><tbody>${rows.join('')}</tbody></table>
 <div class="cft"><span>Стоимость<b class="num">${fmt(value(i))}</b></span>${c.t==='p'?`<span>Дом<b class="num">${fmt(g.b)}</b></span>`:''}<span>Залог<b class="num">${fmt(mgVal(i))}</b></span></div>
 ${f!==1?`<p class="cnt">Курс из-за новостей: <b class="num" style="color:${f>1?'#0f5a3c':'#8a1f2c'}">${pc}</b>, учтён в цене и аренде.</p>`:''}${c.t==='p'?'<p class="cnt">Если у владельца вся отрасль, аренда без домов вдвое выше.</p>':'<p class="cnt">Аренда зависит от того, сколько компаний этой отрасли у владельца.</p>'}</div>`}
/* лёгкое окно поверх: содержимое #modal не трогает */
export function peek(i){const e=$('peek');e.innerHTML='<div class="dlg" role="dialog">'+cardBody(i)+'<div class="dfoot"><button class="alt" id="peekX" style="width:100%;margin-top:8px">Закрыть</button></div></div>';e.hidden=false;$('peekX').onclick=peekClose}
export function peekClose(){$('peek').hidden=true;const w=waiting();if(w){if(NET.on){NET.mkey='';hooks.netModal()}else if($('modal').hidden)w[1]()}}
export function card(i){if(waiting())return peek(i);const h=cardBody(i);
 const canBuyHere=S&&S.phase==='buy'&&S.offer===i&&myTurn();$('modal').dataset.kind='';$('mbody').innerHTML=h+'<div class="dfoot">'+(canBuyHere?`<button class="gold" style="width:100%;margin-top:10px" id="mbuy">Купить за ${fmt(buyCost(i))}</button>`:'')+'<button class="alt" style="width:100%;margin-top:8px" id="mclose">Закрыть</button></div>';$('modal').hidden=false;$('mclose').onclick=modalClose;if(canBuyHere)$('mbuy').onclick=()=>{$('modal').hidden=true;hooks.dispatch({t:'buy'})};
 {const me=S&&cur();const o=S&&S.own[i];if(me&&myTurn()&&o&&o.o!==me.id&&!S.ps[o.o].out&&(S.phase==='roll'||S.phase==='end')&&!(S.debts&&S.debts.length)){const ow=S.ps[o.o];const bt=document.createElement('button');bt.className='gold';bt.style.cssText='width:100%;margin-top:10px';bt.textContent=tradable(ow,i)?'Предложить сделку: '+ow.name:ow.name+': здесь дома, сделка невозможна';bt.disabled=!tradable(ow,i)||!tradesLeft();bt.onclick=()=>tradeUI(me,ow,{a:[i],b:[],ma:0,mb:Math.round(coVal(i)*1.2/10)*10});$('mclose').before(bt);
  const nt=document.createElement('div');nt.className='trn';nt.textContent=tradeNote();$('mclose').before(nt)}}}
