/* Панели: список игроков, центр поля, блок «Вы», профиль, журнал, строка новостей, новости ротации. */
import {S,NET} from '../state/store.js';
import {hooks} from '../rules/hooks.js';
import {fmt,value,stageOf,worth} from '../rules/math.js';
import {richest} from '../rules/land.js';
import {TITLES} from '../data/game.js';
import {NEWS_ROTATE_MS} from '../data/news.js';
import {fameOf} from '../state/fame.js';
import {tokLoad} from '../state/tokens.js';
import {medalRows} from './medals.js';
import {$,esc} from './dom.js';
import {MQ,viewer} from './common.js';
import {COS,avatarNo,drawSlots,pickFace,pickToken,tokenOf,cosSave} from './cosmetics.js';
import {ava,leagueLine,titleNo,titleBar} from './fame.js';
import {tapeOn} from './tape.js';
import {modalClose,waiting} from './dialogs.js';
import {peekClose} from './cards.js';
export function playersBar(p){const ps=$('psum');if(ps){const now=Date.now();if(ps._S!==S){ps._S=S;ps._l={}}const L=ps._l||(ps._l={});
  const t=S.ps.map(q=>{const l=L[q.id]||(L[q.id]={c:q.cash,t:0,u:0});if(l.c!==q.cash){l.u=q.cash>l.c?1:-1;l.t=now;l.c=q.cash}
   const fl=now-l.t<1100?(l.u>0?' fu':' fd'):'';
   const short=q===p&&!q.bot&&S.phase==='buy'&&typeof S.offer==='number'&&q.cash<value(S.offer);
   const n=Object.values(S.own).filter(o=>o.o===q.id).length;
   const sub=short?`<small><em>Не хватает</em><em>${hooks.cmoney(value(S.offer)-q.cash)}</em></small>`:q.bot?`<small><em>Капитал ${hooks.cmoney(worth(q))}</em><em>компаний ${n}</em></small>`:`<small><em class="ttl">${TITLES[titleNo(q)][1]}</em><em>${hooks.cmoney(worth(q))} · комп. ${n}</em></small>`;
   return `<div data-pid="${q.id}" role="button" tabindex="0" aria-label="Карточка игрока ${esc(q.name)}" class="pc${q===p?' cur':''}${q.out?' out':''}${short?' short':''}${fl}">${ava(q,titleNo(q),18)}<span>${esc(q.name)}${NET.on&&q.bot?'<i class="bb" title="Бот: за этого игрока играет компьютер">бот</i>':''}</span><b>${fmt(q.cash)}</b>${sub}</div>`}).join('');
  if(ps._h!==t){ps._h=t;ps.innerHTML=t}}}
/* прогресс партии (без лимита: круга) и лидер по капиталу */
export function centreInfo(){const k=S.limit?(S.round-1+S.turn/S.ps.length)/S.limit:S.turn/S.ps.length;$('cbar').style.transform='scaleX('+Math.min(1,k).toFixed(3)+')';
 const r=richest(),h=r?'Лидер: <i style="background:'+r.col+'"></i><b>'+esc(r.name)+'</b><span class="num">'+fmt(worth(r))+'</span>':'';const e=$('clead');if(e._h!==h){e._h=h;e.innerHTML=h}}
/* чей аватар вверху: по сети свой, за одним устройством тот, кто сейчас смотрит */
export const ME=document.createElement('button');ME.type='button';ME.id='me';ME.onclick=e=>{e.stopPropagation();profile()};
/* где стоит: телефон — в полосе с кубиками и видом, широкий экран — верх правой колонки, средний — над игроками */
export function mePlace(){const b=$('board'),mid=b.querySelector('.mid');if(!mid)return;
 /* 9у: на широком экране (больше 1250 px) журнал живёт в левой панели под «Компаниями», на узком остаётся в центре поля (на телефоне его ставит placeMobile) */
 {const lg=$('log'),side=document.querySelector('.pl-left');let lb=$('logbox');
  if(lg&&side){if(!MQ.matches&&innerWidth>1250){if(!lb){lb=document.createElement('div');lb.className='box';lb.id='logbox';lb.setAttribute('data-hold','');lb.innerHTML='<h2>Журнал</h2>'}if(lb.parentNode!==side)side.appendChild(lb);if(lg.parentNode!==lb)lb.appendChild(lg)}
   else if(lb){if(lg.parentNode===lb)mid.appendChild(lg);lb.remove()}}}
 {const box=$('players').closest('.box'),side=document.querySelector(!MQ.matches&&innerWidth>1250?'.pl-left':'.pl-right');if(box.parentNode!==side)side.prepend(box)}
 const to=MQ.matches?(tapeOn()?$('mmid'):mid):innerWidth>1250?document.querySelector('.pl-right'):document.querySelector('.wrap');
 if(!to||ME.parentNode===to)return;to===mid||to.id==='mmid'?to.appendChild(ME):to.prepend(ME)}
export function meDraw(){const q=viewer();ME.hidden=!q;if(!q)return;const f=fameOf(q.name),t=titleBar(f.total),strip=MQ.matches&&tapeOn();
 const h=ava(q,titleNo(q),strip?46:MQ.matches?52:innerWidth>1250?120:68,stageOf(f.total))+'<span class="mi"><span>Капитал в партии: <b class="num">'+fmt(worth(q))+'</b></span><span>Всего: <b class="num">'+fmt(f.total)+'</b> · '+TITLES[t.n][1]+'</span>'+t.bar+'<small>'+t.to+'</small></span>';
 if(ME._h!==h){ME._h=h;ME.innerHTML=h;ME.setAttribute('aria-label','Профиль: '+q.name+', '+TITLES[t.n][1])}
 /* в ленте строки стоят над и под кубиками: рядом с аватаром им нет места */
 if(strip){let e=$('mtot');if(!e){e=document.createElement('div');e.id='mtot';$('mmid').appendChild(e)}const s='Всего '+hooks.cmoney(f.total)+' · '+TITLES[t.n][1]+' · '+t.to.replace(/\$[\d\s]+000$/,m=>hooks.cmoney(+m.replace(/\D/g,'')/1000))+t.bar;if(e._h!==s){e._h=s;e.innerHTML=s}
  /* на низком экране под кубиками строки нет: накопленное идёт в строку круга */
  $('mrnd').textContent=matchMedia('(orientation:portrait) and (max-height:700px)').matches?(S.over?'Конец партии':'Круг '+S.round+(S.limit?'/'+S.limit:''))+' · в партии '+hooks.cmoney(worth(q))+' · всего '+hooks.cmoney(f.total):$('rnd').textContent+' · в партии '+hooks.cmoney(worth(q))}}
/* окно профиля: информационное, поверх окна с ожидаемым ответом оно открывается отдельным слоем */
export function profile(){if(!S)return;const q=viewer();if(!q)return;const f=fameOf(q.name),t=titleBar(f.total),over_=!!waiting()||S.over,box=over_?$('peek'):$('mbody');
 const h='<h2>'+esc(q.name)+'</h2><div class="prof">'+ava(q,titleNo(q),120,stageOf(f.total))+'<div><p class="lg"><b>'+leagueLine(t.n)+'</b></p><p>Всего: <b class="num">'+fmt(f.total)+'</b></p><p>Партий: '+f.games+', побед: '+f.wins+'</p>'+t.bar+'<p class="hint">'+t.to+'</p><p class="tok"><i class="coin"></i><b class="num">'+tokLoad().n+'</b> жетонов</p></div></div><div class="pcd">'+medalRows(f,MQ.matches||innerHeight<760?6:0)+'</div><div class="dfoot"><button class="gold" id="profTk" style="width:100%;margin-top:10px">'+(MQ.matches?'Выбрать фишку':'Выбрать аватар')+'</button><button class="alt" id="'+(over_?'peekX':'mclose')+'" style="width:100%;margin-top:8px">Закрыть</button></div>';
 if(over_){box.innerHTML='<div class="dlg" role="dialog">'+h+'</div>';box.hidden=false;$('peekX').onclick=peekClose}else{$('modal').dataset.kind='';box.innerHTML=h;$('modal').hidden=false;$('mclose').onclick=modalClose}
 $('profTk').onclick=()=>!MQ.matches?pickFace(avatarNo(q),S.ps.filter(x=>x!==q).map(avatarNo),n=>{COS.faces[NET.on?0:q.id%4]=n;cosSave();drawSlots();over_?peekClose():modalClose();
  if(NET.on&&!NET.host)return hooks.netSend({t:'face',avatar:n});q.avatar=n;if(NET.on){const s=NET.seats.list.find(x=>x&&x.pid===q.id);if(s)s.avatar=n}hooks.render()}):pickToken(tokenOf(q),S.ps.filter(x=>x!==q).map(tokenOf),skin=>{COS.slots[NET.on?0:q.id%4]=skin;cosSave();drawSlots();over_?peekClose():modalClose();
  if(NET.on&&!NET.host)return hooks.netSend({t:'skin',skin});q.token=skin;if(NET.on){const s=NET.seats.list.find(x=>x&&x.pid===q.id);if(s)s.skin=skin}hooks.render()})}
/* весь журнал без прокрутки: страницами по высоте экрана. Информационное окно */
export function logWindow(page){if(!S)return;const per=Math.max(6,Math.floor((innerHeight*.9-190)/40)),pages=Math.max(1,Math.ceil(S.log.length/per));page=Math.max(0,Math.min(pages-1,page));
 const over_=!!waiting()||S.over,h='<h2>Журнал</h2><div class="lw">'+S.log.slice(page*per,page*per+per).map(t=>'<div>'+esc(t)+'</div>').join('')+'</div><div class="acts lwn"><button type="button" class="alt" id="lwNew"'+(page?'':' disabled')+'>Новее</button><span>'+(page+1)+' из '+pages+'</span><button type="button" class="alt" id="lwOld"'+(page<pages-1?'':' disabled')+'>Раньше</button></div><button type="button" class="alt" id="'+(over_?'peekX':'mclose')+'" style="width:100%;margin-top:8px">Закрыть</button>';
 if(over_){$('peek').innerHTML='<div class="dlg" role="dialog">'+h+'</div>';$('peek').hidden=false;$('peekX').onclick=peekClose}else{$('modal').dataset.kind='';$('mbody').innerHTML=h;$('modal').hidden=false;$('mclose').onclick=modalClose}
 $('lwNew').onclick=e=>{e.stopPropagation();logWindow(page-1)};$('lwOld').onclick=e=>{e.stopPropagation();logWindow(page+1)}}
export const newsPct=pc=>`<b class="num" style="color:${pc>0?'var(--up)':'var(--dn)'}">${pc>0?'▲ +':'▼ −'}${Math.abs(pc)}%</b>`;
/* ===== новости одной строкой: над полем, на телефоне над нижней панелью ===== */
export const NEWS={k:0,n:0,hold:false,timer:0,fade:0};
export const newsBack=document.createElement('div'),newsPop=document.createElement('div'),newsBar=document.createElement('button');
newsBack.id='newsback';newsPop.id='newspop';newsBar.id='newsbar';newsBar.type='button';newsBack.hidden=newsPop.hidden=newsBar.hidden=true;
newsPop.setAttribute('role','dialog');newsPop.setAttribute('aria-label','Новости');newsBar.setAttribute('aria-expanded','false');newsBar.setAttribute('aria-controls','newspop');
document.body.insertBefore(newsBar,document.querySelector('.wrap'));document.body.append(newsBack,newsPop);
export const newsList=()=>(S&&S.feed)||[];
export function newsFill(){const h='<h2>Новости</h2>'+(newsList().map(e=>'<div class="nw">'+newsPct(e.pc)+'<span>'+esc(e.text)+'<small>круг '+e.round+'</small></span></div>').join('')||'<p class="hint">Новостей пока нет.</p>')+'<p class="hint">Новости вымышленные, это часть игры. Они меняют курс компании, а от курса зависят цена покупки и аренда.</p>';
 if(newsPop._h!==h){newsPop._h=h;newsPop.innerHTML=h}}
export function newsShow(){const f=newsList(),e=f[NEWS.k%(f.length||1)],h=e?newsPct(e.pc)+'<span>'+esc(e.text)+'</span>':'<span>Новостей пока нет</span>';if(newsBar._h!==h){newsBar._h=h;newsBar.innerHTML=h}}
/* свежая новость показывается сразу, дальше по кругу от неё */
export function newsDraw(){const f=newsList(),top=f[0]?f[0].n:0;newsBar.hidden=!S;if(top!==NEWS.n){NEWS.n=top;NEWS.k=0;newsPlan()}newsShow();if(!newsPop.hidden)newsFill()}
export function newsOpen(on){if(on){newsFill();newsPop.scrollTop=0}
 newsPop.hidden=newsBack.hidden=!on;newsBar.setAttribute('aria-expanded',on);newsPlan()}
/* следующая новость через NEWS_ROTATE_MS; пока палец на строке или открыта панель, не листаем */
export function newsPlan(){clearTimeout(NEWS.timer);clearTimeout(NEWS.fade);newsBar.classList.remove('out');NEWS.timer=setTimeout(()=>{
 if(newsList().length<2||NEWS.hold||!newsPop.hidden)return newsPlan();
 newsBar.classList.add('out');NEWS.fade=setTimeout(()=>{NEWS.k=(NEWS.k+1)%(newsList().length||1);newsShow();newsPlan()},300)},NEWS_ROTATE_MS)}
newsPlan();
newsBar.onclick=e=>{e.stopPropagation();newsOpen(newsPop.hidden)};newsBack.onclick=()=>newsOpen(false);
newsBar.addEventListener('pointerdown',()=>{NEWS.hold=true});
for(const e of['pointerup','pointercancel','pointerleave'])newsBar.addEventListener(e,()=>{if(NEWS.hold){NEWS.hold=false;newsPlan()}});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!newsPop.hidden)newsOpen(false)});
/* поворот только закрывает панель: строка и таймер одни на всю игру */
for(const q of['(orientation:portrait)','(max-height:520px)'])matchMedia(q).addEventListener('change',()=>newsOpen(false));
let ROT={S:null,id:0,until:0,at:[],timer:0};
export function rotShow(){const N=S.rotNews;let box=$('rotnews');
 if(!box){box=document.createElement('div');box.id='rotnews';box.hidden=true;box.setAttribute('role','status');document.body.appendChild(box);box.onclick=e=>{if(e.target.closest('button'))box.hidden=true}}
 if(ROT.S!==S){ROT={S,id:N?N.id:0,until:0,at:[],timer:0};box.hidden=true}
 else if(N&&N.id!==ROT.id){ROT.id=N.id;ROT.at=N.list.map(x=>x.i);ROT.until=Date.now()+2000;setTimeout(()=>{if(S)hooks.render()},2050);
  box.innerHTML='<h3>Новости рынка</h3>'+N.list.map(x=>'<p>'+esc(x.text)+'</p>').join('')+'<button type="button" class="gold">Понятно</button>';box.hidden=false;hooks.sfx('card');
  clearTimeout(ROT.timer);ROT.timer=setTimeout(()=>{box.hidden=true},12000)}
 document.querySelectorAll('.rotf').forEach(e=>e.classList.remove('rotf'));
 if(Date.now()<ROT.until)for(const i of ROT.at)document.querySelectorAll('#c'+i+',.tc[data-i="'+i+'"],#mini [data-m="'+i+'"]').forEach(e=>e.classList.add('rotf'))}
