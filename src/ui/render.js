/* Главная перерисовка экрана по состоянию S. */
import {facePic,avatarNo} from './cosmetics.js';
import {S,NET,UI} from '../state/store.js';
import {fitWords} from './fitwords.js';
import {tutTick} from './tutorial.js';
import {announceTurn} from './plaque.js';
import {hooks} from '../rules/hooks.js';
import {cur,alive,fmt,value,mgVal,umVal,worth,groupOwned} from '../rules/math.js';
import {canBuild,cardCost} from '../rules/actions.js';
import {teleTargets} from '../rules/land.js';
import {CARDS} from '../data/events.js';
import {CORNER} from '../data/corner.js';
import {G} from '../data/board.js';
import {TITLES} from '../data/game.js';
import {cells,OWN,SHORT,SHORT_EV} from '../data/cells.js';
import {$,esc} from './dom.js';
import {MQ,myTurn,rentOfSafe} from './common.js';
import {rowOf,shade,side} from './board.js';
import {lift} from './buildings.js';
import {setDie} from './dice.js';
import {fxCollect,fxRun} from './fx.js';
import {ava,titleNo} from './fame.js';
import {gameBox,teleSync,waiting} from './dialogs.js';
import {tradeRow} from './trade.js';
import {centreInfo,meDraw,newsDraw,playersBar,rotShow} from './panels.js';
import {mobCard} from './cards.js';
import {crisisDraw,goalDraw} from './crisis.js';
import {buyCost} from '../rules/crisis.js';
const DESK=matchMedia('(min-width:700.02px) and (min-height:520.02px)');
/* метка бота мелким значком (этап 17); у ботов с именем «Бот …» (локальная партия) метки нет */
const botTag=q=>q.bot&&!/^Бот /.test(q.name)?'<i class="bb" title="Бот: за этого игрока играет компьютер">бот</i>':'';
export function render(){const p=cur(),me=myTurn();hooks.saveGame();fxCollect();
 for(const c of cells){const o=S.own[c.i];const g=c.g?G[c.g]:null;let h='';
  if(g)h+=`<div class="st" style="background:${g.c}"></div>`;
  {const LB={news:['Новости','событие рынка'],case:['Случай','бизнес-карточка']};
  if(c.g){const [mn,sub]=c.n.split(' ('),sh=SHORT[mn.replace(/­/g,'')];h+=`<b class="${mn.length>8?'lng':''}"${sh?` data-s="${esc(sh)}"`:''}>${esc(mn)}</b>`+(sub?`<small class="pr">${esc(sub.replace(')',''))}</small>`:'')}
  else if(c.t==='tax'){h+=`<b${c.amt>150?'':` data-s="${SHORT_EV['Роскошь']}"`}>${c.amt>150?'Налог':'Роскошь'}</b><small>−${fmt(c.amt)}</small>`}
  else if(CORNER[c.t]){const k=CORNER[c.t];h+=`<span class="cic">${hooks.iconSvg(c.t)}</span><b>${k.n}</b><small>${c.t==='go'?'+'+fmt(200):k.s}</small>`}
  else{const l=LB[c.t]||[c.n,''];h+=`<b${SHORT_EV[l[0]]?` data-s="${SHORT_EV[l[0]]}"`:''}>${l[0]}</b><small>${l[1]}</small>`}}
  if(c.g)h+=o?`<small class="num pz rnt" style="--oc:${S.ps[o.o].col}">${o.m?'залог':'<i>аренда</i>'+hooks.cmoney(rentOfSafe(c.i)).replace('$','')}</small>`:`<small class="num pz" title="${fmt(buyCost(c.i))}">${hooks.cmoney(buyCost(c.i)).replace('$','')}</small>`;
  
  const ln=$('l'+c.i);if(ln){if(o){ln.className='lane own ls-'+side(c.i)+(side(c.i)==='l'||side(c.i)==='r'?' v':'')+(o.m?' mg':'');ln.style.background=S.ps[o.o].col;ln.style.setProperty('--oc',S.ps[o.o].col);ln.style.setProperty('--sc',g?g.c:'');ln.title=S.ps[o.o].name+(o.br?', домов: '+o.br:'');/* портрет владельца в полоске: сразу видно, чья клетка */ln.classList.toggle('hs',!!o.br);const f=MQ.matches?'':'<i class="of">'+facePic(avatarNo(S.ps[o.o]))+'</i>';if(ln._f!==f||(f&&!ln.firstChild)){ln._f=f;ln.innerHTML=f}}else{ln._f='';ln.className='lane ls-'+side(c.i)+(side(c.i)==='l'||side(c.i)==='r'?' v':'')+(['news','case','tax'].includes(c.t)?' sp sp-'+c.t:'');ln.style.background='';ln.style.setProperty('--oc','');ln.style.setProperty('--sc',g?g.c:'');ln.innerHTML='';ln.title=''}}
  {const ab=hooks.abbr(c),ic=CORNER[c.t]?'':hooks.iconSvg(c.t);if(ic)h+=`<span class="ab ic">${ic}</span>`;else if(ab)h+=`<span class="ab">${esc(ab)}</span>`}
  if(o)h+=`<i class="od" style="background:${S.ps[o.o].col}"></i>`;
  {const el=$('c'+c.i);if(el._h!==h){el._h=h;el.innerHTML=h}el.style.setProperty('--z',rowOf(c.i));el.style.setProperty('--up',lift(c.i));el.classList.toggle('owned',!!o);if(o){el.style.setProperty('--edge',shade(S.ps[o.o].col,-.2));el.style.setProperty('--oc',S.ps[o.o].col)}else{el.style.removeProperty('--edge');el.style.removeProperty('--oc')}}$('c'+c.i).classList.toggle('mg',!!(o&&o.m));$('c'+c.i).classList.toggle('tgt',S.phase==='tele'&&me&&teleTargets(p).includes(c.i));$('c'+c.i).title=CORNER[c.t]?CORNER[c.t].n+'. '+CORNER[c.t].r:c.n.replace('­','')+(c.g?'. Цена '+fmt(o?value(c.i):buyCost(c.i))+', аренда '+(o&&o.m?'не берётся (залог)':fmt(hooks.rentFree(c.i,p))+(c.t==='ut'?' при сумме кубиков 7':'')):'')+(c.rv?' — в жизни '+c.rv:'')}
 if(!UI.rolling)S.dice.forEach((v,k)=>setDie(k,v));
 $('rnd').textContent=hooks.roundText()+hooks.netLabel();{const quiet=t=>t==='Ходит '+p.name||/ на клетке .* Купить за /.test(t),dk=DESK.matches;$('msg').textContent=!quiet(S.msg)?S.msg:dk?S.log.find(t=>!quiet(t))||'':'';if(dk)centreInfo()}{const lg=$('log'),h='<button type="button" class="logh">Журнал: все записи</button>'+S.log.slice(0,!MQ.matches&&innerWidth>1250?14:4).map(t=>`<div title="${esc(t)}">${esc(t)}</div>`).join('');if(lg._h!==h){lg.innerHTML=h;lg._h=h}}
 fitWords();clearTimeout(render.bt);render.bt=setTimeout(()=>{if(S)render()},3100);
 {const el=$('players'),h=S.ps.map(q=>`<div data-pid="${q.id}" role="button" tabindex="0" aria-label="Карточка игрока ${esc(q.name)}" class="pl${q===p?' cur':''}${q.out?' out':''}"><span class="pth">${ava(q,titleNo(q),40)}</span><b><i style="background:${q.col}"></i>${esc(q.name)}${botTag(q)}${q.jail?' · на проверке':''}</b><span class="num">${fmt(q.cash)}</span><span class="w">${q.bot?'':TITLES[titleNo(q)][1]+' · '}Капитал: <span class="num">${fmt(worth(q))}</span>${q.free?' · карточка выхода':''}</span>${tradeRow(p,q,me)}</div>`).join('');if(el._h!==h||!el.firstChild){el._h=h;el.innerHTML=h}}
 $('turnT').textContent=S.phase==='audit'&&!p.bot&&MQ.matches?'На кого сообщить? Штраф 15% наличных':(!p.bot&&(NET.on?p.id===NET.me:S.ps.filter(q=>!q.bot).length===1)?'Ваш ход'+(S.phase==='roll'?': бросьте кубики':S.phase==='buy'?': купить или нет?':S.phase==='end'?': можно завершить':''):'Ходит: '+p.name+(p.bot&&!waiting()?'…':''));mobCard(p);playersBar(p);
 let a='';const hint=[];
 const w=waiting();
 if(w&&w[0])a='<button class="gold" data-a="auback">'+w[0]+'</button>';
 else if(p.bot)a='';/* 9у: подпись хода одна - «Ходит: Имя…» в #turnT */
 else if(S.phase==='tele'){a='<button class="gold" data-a="telewin">Выбрать клетку</button><button class="alt" data-a="stay">Остаться на месте</button>'}
 else if(S.phase==='audit'){a='<span class="hint" style="font-weight:800;width:100%">На кого сообщить? Он заплатит штраф 15% наличных.</span>'+alive().filter(q=>q!==p).map(q=>`<button data-aud="${q.id}" style="background:${q.col}">${esc(q.name)} · ${fmt(q.cash)}</button>`).join('')}
 else if(S.phase==='offer'){a='<span class="hint wait">Ждём ответа владельца компании.</span>'}else if(S.phase==='auction'){a='<span class="hint wait">Идёт аукцион.</span>'}
 else if(S.phase==='buy'){const i=S.offer,cost=buyCost(i),lack=cost-p.cash;a=`<button class="gold" data-a="buy" ${lack>0?'disabled':''}>Купить ${esc(cells[i].n.replace('­',''))} за ${fmt(cost)}</button><button class="alt" data-a="skip">Не покупать ${esc(cells[i].n.replace(/­/g,'').split(' (')[0])} (аукцион)</button>`;if(lack>0)hint.push('Не хватает '+fmt(lack)+'. Заложите компании или продайте дома в панели «Компании» слева, и кнопка «Купить» станет доступна.')}
 else if(S.phase==='roll'){a='<button class="gold" data-a="roll">Бросить 2 кубика</button>'+(p.jail?'':'<button class="alt" data-a="roll1">Бросить 1 кубик</button>');hint.push('Один кубик: ходите на 1–6 клеток, чтобы точнее попасть в нужную компанию или обойти дорогую чужую. Два кубика: 2–12 клеток.');if(p.jail){a+=`<button class="alt" data-a="bail">Заплатить ${fmt(50)}</button>`;if(p.free)a+='<button class="alt" data-a="card">Карточка выхода</button>'}}
 else if(S.phase==='take'){const i=S.offer,ow=S.ps[S.own[i].o];a=`<button class="gold" data-a="take">Предложить выкуп: ${esc(cells[i].n.replace('\u00ad',''))} у ${esc(ow.name)} за ${fmt(S.tk)}</button><button class="alt" data-a="notake">Не надо</button>`}
 else{a='<button class="gold" data-a="end">Завершить ход</button>';/* 9у: подсказка про дома только если есть полная отрасль */if(Object.keys(G).some(g=>/^gd/.test(g)&&groupOwned(p,g)))hint.push('У вас вся отрасль одного цвета: стройте дома в блоке «Компании игрока» (за ход один дом на отрасль). Потом завершите ход.')}
 $('acts').innerHTML=a;$('hint').textContent=hint.join(' ');
 if(S.phase==='buy'&&!p.bot&&buyCost(S.offer)>p.cash&&DESK.matches){const t='Не хватает '+fmt(buyCost(S.offer)-p.cash)+'. Заложите компании слева, и «Купить» заработает.';$('hint').textContent=t;if(getComputedStyle($('hint')).display==='none')$('msg').textContent=t}
 hooks.netActs(p);teleSync();rotShow();gameBox();
 const canTrade=me&&(S.phase==='buy'||S.phase==='roll'||S.phase==='end');
 newsDraw();
 if(!p.bot)S.lastHum=p.id;const vw=NET.on?S.ps[NET.me]:!p.bot?p:(S.ps.find(q=>q.id===S.lastHum&&!q.out)||S.ps.find(q=>!q.bot&&!q.out)||p);$('compT').textContent='Компании: '+vw.name;$('cardT').textContent='Приёмы: '+vw.name;
 const cd=$('cards');if(UI.pick==='frz'&&me)cd.innerHTML='<div class="crow">'+alive().filter(q=>q!==p).map(q=>`<button class="sb" data-frz="${q.id}" style="background:${q.col}">${esc(q.name)}</button>`).join('')+'<button class="sb alt" data-a="unpick">Отмена</button></div><p class="cst">Кого заморозить?</p>';
 else{const can=vw===p&&me&&(S.phase==='roll'||S.phase==='end');cd.innerHTML=(vw.cards.length?'<div class="crow">'+vw.cards.map(k=>`<button class="sb" data-use="${k}" ${can&&vw.cash>=cardCost(vw)?'':'disabled'} title="${CARDS[k][1]} Приём платный: ${fmt(cardCost(vw))}.">${CARDS[k][0]}<small>${fmt(cardCost(vw))}</small></button>`).join('')+'</div>':'<p class="hint crow">Приёмов нет. Новый выдаётся на Старте.</p>')+`<p class="cst">${vw.x2||vw.shield?'Действует: '+[vw.x2?'двойная аренда':'',vw.shield?'юрист':''].filter(Boolean).join(', '):''}</p>`}
 if(false){$('tab').innerHTML=`<div class="mk"><table><thead><tr><th>Компания</th><th class="r">Акция</th><th class="r">Круг</th><th class="r">У вас</th><th></th></tr></thead><tbody>${OWN.map(i=>{const c=cells[i],pr=S.price[i],ch=(pr/S.prev[i]-1)*100,o=S.own[i];const n=(me?p.sh[i]:0)||0;
  return`<tr><td><span class="dot" style="background:${G[c.g].c}"></span>${esc(c.n.replace('­',''))}${o?` <span class="dot" style="background:${S.ps[o.o].col};border-radius:50%"></span>`:''}</td><td class="r num">${fmt(pr)}</td><td class="r num ${ch>=0?'up':'dn'}">${ch>=0?'+':''}${ch.toFixed(1)}%</td><td class="r num">${n||''}</td><td class="r" style="white-space:nowrap"><button class="sb" data-t="${i}" data-n="1" ${canTrade&&p.cash>=pr?'':'disabled'}>+1</button> <button class="sb" data-t="${i}" data-n="10" ${canTrade&&p.cash>=pr*10?'':'disabled'}>+10</button> <button class="sb alt" data-t="${i}" data-n="-${n}" ${canTrade&&n?'':'disabled'}>Продать</button></td></tr>`}).join('')}</tbody></table></div><p class="hint">Цены меняются в конце каждого круга и после новостей. На Старте вы получаете дивиденды: 5% стоимости ваших акций.</p>`}
 else{const mine=OWN.filter(i=>S.own[i]&&S.own[i].o===vw.id),tiles=mine.length>3&&!MQ.matches&&innerWidth>1250;
  $('tab').className=mine.length>12?'many':'';
  $('tab').innerHTML=(tiles?`<div class="cl tiles">${mine.map(i=>{const c=cells[i],o=S.own[i],nm=c.n.replace(/\u00ad/g,''),b=G[c.g].b;
   return`<div class="ci${o.m?' mg':''}" title="${esc(nm)}: аренда ${fmt(rentOfSafe(i))}"><div class="ch"><span class="dot" style="background:${G[c.g].c}"></span><b>${esc(nm)}</b><span class="num">${o.br?(o.br===5?'отель':o.br+' д.')+' ':''}${o.m?'залог':hooks.cmoney(rentOfSafe(i))}</span></div><div class="cb">${c.t==='p'&&!o.m?`<button class="sb" data-b="${i}" ${canTrade&&canBuild(vw,i)?'':'disabled'} title="Построить ${o.br===4?'отель':'дом'} за ${fmt(b)}: аренда этой компании вырастет. Нужна вся отрасль, один дом на отрасль за ход.">+ ${o.br===4?'отель':'дом'}</button>`:''}${o.br?`<button class="sb alt" data-sb="${i}" ${canTrade?'':'disabled'} title="Продать ${o.br===5?'отель':'дом'}: вы вернёте половину его цены (${fmt(Math.floor(G[c.g].b/2))}). Аренда упадёт.">− ${o.br===5?'отель':'дом'}</button>`:o.m?`<button class="sb" data-um="${i}" ${canTrade&&vw.cash>=umVal(i)?'':'disabled'} title="Выкупить компанию из залога за ${fmt(umVal(i))} (55% цены): она снова приносит аренду.">Выкуп${vw.cash<umVal(i)?'':' '+hooks.cmoney(umVal(i))}</button>${vw.cash<umVal(i)?`<span class="umn">Не хватает ${fmt(umVal(i)-vw.cash)}</span>`:''}`:`<button class="sb alt" data-mg="${i}" ${canTrade?'':'disabled'} title="Заложить компанию: банк даст ${fmt(mgVal(i))}. В залоге аренды нет и строить в отрасли нельзя.">Залог</button>`}</div></div>`}).join('')}</div>`:mine.length?`<div class="cl">${mine.map(i=>{const c=cells[i],o=S.own[i];return`<div class="ci${o.m?' mg':''}"><div class="ch"><span><span class="dot" style="background:${G[c.g].c}"></span><b>${esc(c.n.replace('\u00ad',''))}</b>${o.br?' · '+(o.br===5?'отель':o.br+(o.br===1?' дом':' дома')):''}</span><span class="num">аренда <b>${fmt(rentOfSafe(i))}</b></span></div>${c.rv?`<small style="color:var(--soft)">в жизни ${c.rv}</small>`:''}<div class="cb">${c.t==='p'?`<button class="sb" data-b="${i}" ${canTrade&&canBuild(vw,i)?'':'disabled'} title="Построить ${o.br===4?'отель':'дом'} за ${fmt(G[c.g].b)}: аренда этой компании вырастет. Нужна вся отрасль, один дом на отрасль за ход.">${S.built&&S.built[i]?'Уже строили в этот ход':(o.br===4?'Отель ':'Дом ')+fmt(G[c.g].b)}</button>`:''}${o.br?`<button class="sb alt" data-sb="${i}" ${canTrade?'':'disabled'} title="Продать ${o.br===5?'отель':'дом'}: вы вернёте половину его цены (${fmt(Math.floor(G[c.g].b/2))}). Аренда упадёт.">Продать ${o.br===5?'отель':'дом'}</button>`:o.m?`<button class="sb" data-um="${i}" ${canTrade&&vw.cash>=umVal(i)?'':'disabled'} title="Выкупить компанию из залога за ${fmt(umVal(i))} (55% цены): она снова приносит аренду.">Выкупить ${fmt(umVal(i))}</button>${vw.cash<umVal(i)?`<span class="umn">Не хватает ${fmt(umVal(i)-vw.cash)}</span>`:''}`:`<button class="sb alt" data-mg="${i}" ${canTrade?'':'disabled'} title="Заложить компанию: банк даст половину цены. В залоге аренды нет и строить в отрасли нельзя.">Заложить +${fmt(mgVal(i))}</button>`}</div></div>`}).join('')}</div><p class="hint">Дома можно строить, когда у вас вся отрасль одного цвета: не больше одного на компанию за ход.</p>`:'<p class="hint">Пока нет компаний. Покупайте их, когда встаёте на свободную клетку.</p>')}
 meDraw();crisisDraw();goalDraw();fxRun();hooks.autoSync();announceTurn();tutTick();hooks.paceLabel()}
