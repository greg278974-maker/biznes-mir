/* Лента для телефона: миникарта, лента клеток, перелёт фишки. Только отображение, всё берётся из S. Задержки и easing не менять: от них зависят tapeMoving и tapeWait. */
import {S,UI,FX,TFLY} from '../state/store.js';
import {hooks} from '../rules/hooks.js';
import {cur,fmt,value} from '../rules/math.js';
import {teleTargets} from '../rules/land.js';
import {viewLoad,viewSave} from '../state/settings.js';
import {cells} from '../data/cells.js';
import {CORNER} from '../data/corner.js';
import {G} from '../data/board.js';
import {$,esc} from './dom.js';
import {TL,TP,myTurn,rentOfSafe} from './common.js';
import {fxReveal} from './fx.js';
import {bldBox} from './buildings.js';
import {initial,tokPic,tokenOf} from './cosmetics.js';
/* ===== лента: вид поля для телефона в вертикали. Только отображение, всё берётся из S ===== */
UI.view=viewLoad();
/* телефон горизонтально: лента занимает место квадратного поля */
export const tapeOn=()=>(TP.matches||TL.matches)&&UI.view==='tape';
export const TW=104,TH=50;/* шаг клетки в ленте и половина её ширины */
export const TAPE={S:null,i:-1,key:'',until:0,t0:0,timer:0,h:[],m:[]};
export const tapeMoving=()=>tapeOn()&&document.body.classList.contains('tmoving');
/* бот не ходит дальше, пока лента не доехала и клетку не успели увидеть */
export const tapeWait=()=>tapeOn()&&Date.now()<Math.min(TAPE.until+450,TAPE.t0+1500);
export const miniPos=i=>i<=12?'13/'+(13-i):i<=24?(25-i)+'/1':i<=36?'1/'+(i-23):(i-35)+'/13';
export const VSW=document.createElement('div');VSW.id='vsw';VSW.setAttribute('role','group');VSW.setAttribute('aria-label','Вид поля');
VSW.innerHTML='<span>Вид:</span><button type="button" data-view="tape">Лента</button><button type="button" data-view="field">Поле</button>';
VSW.onclick=e=>{e.stopPropagation();/* переключатель лежит поверх миникарты: нажатие не должно выбрать клетку */
 const b=e.target.closest('button');if(!b||b.dataset.view===UI.view)return;UI.view=b.dataset.view;viewSave(UI.view);UI.mobSel=null;hooks.relayout()};
export function tapeBuild(){let v=$('tapeview');if(v)return v;v=document.createElement('div');v.id='tapeview';
 v.innerHTML='<div id="mini">'+cells.map(c=>'<i data-m="'+c.i+'" style="grid-area:'+miniPos(c.i)+'"></i>').join('')+'<div id="mmid"><div id="mrnd"></div><div id="tdice"></div></div></div><div id="tape"><div id="ttrack">'+[0,1,2].map(k=>cells.map(c=>'<div class="tc" data-i="'+c.i+'" style="left:'+((k*48+c.i)*TW)+'px"></div>').join('')).join('')+'</div></div>';
 const look=i=>{if(!S)return;UI.mobSel=i;hooks.render()};
 v.querySelector('#ttrack').onclick=e=>{const el=e.target.closest('.tc');if(el)look(+el.dataset.i)};
 /* по миникарте попадать трудно, поэтому берём ближайшую к пальцу клетку */
 v.querySelector('#mini').onclick=e=>{if(e.target.closest('#mmid'))return;let best=0,d=1e9;v.querySelectorAll('[data-m]').forEach(el=>{const r=el.getBoundingClientRect(),q=Math.hypot(r.left+r.width/2-e.clientX,r.top+r.height/2-e.clientY);if(q<d){d=q;best=+el.dataset.m}});look(best)};
 return v}
/* расстановка при смене ориентации или вида */
export function tapePlace(){const b=$('board'),t=document.querySelector('.turn'),mid=b.querySelector('.mid'),cc=$('ccard'),v=tapeBuild(),on=tapeOn();
 if(!v.isConnected)b.before(v);
 document.body.classList.toggle('tape',on);
 const slot=v.querySelector('#tdice'),d=on?(mid.querySelector('.dice')||slot.querySelector('.dice')):(slot.querySelector('.dice')||mid.querySelector('.dice'));
 /* в вертикали карточка уезжает в нижний лист, в горизонтали остаётся в правой колонке */
 if(on&&TP.matches){if(cc.parentNode!==t)t.prepend(cc)}else if(cc.closest('.turn'))b.after(cc);
 if(on){if(d.parentNode!==slot){slot.innerHTML='';slot.appendChild(d)}v.querySelector('#mmid').appendChild(VSW)}
 else{if(d.parentNode!==mid)mid.insertBefore(d,$('msg'));if(TP.matches||TL.matches)mid.appendChild(VSW);else VSW.remove();
  tapeHopEnd();clearTimeout(TAPE.timer);TAPE.until=0;document.body.classList.remove('tmoving')}
 for(const x of VSW.querySelectorAll('button')){x.classList.toggle('on',x.dataset.view===UI.view);x.setAttribute('aria-pressed',x.dataset.view===UI.view)}
 const mode=on?(TL.matches?'land':'port'):'';if(mode!==TAPE.mode){TAPE.mode=mode;TAPE.S=null}}
export function tapeCell(c){const o=S.own[c.i],tk=S.ps.filter(q=>!q.out&&q.pos===c.i),cur_=cur();
 const tok=tk.length?'<div class="ttok">'+tk.map(q=>'<u class="tk'+(q===cur_?' me':'')+(TFLY.id===q.id?' away':'')+'" data-p="'+q.id+'" style="--pc:'+q.col+'">'+tokPic(tokenOf(q),q.col,initial(q))+'</u>').join('')+'</div>':'';
 if(!c.g){const k=CORNER[c.t],name=k?k.n:c.t==='news'?'Новости':c.t==='case'?'Случай':c.amt>150?'Налог':'Роскошь',
   sub=c.t==='tax'?'−'+fmt(c.amt):c.t==='go'?'+'+fmt(200):k?k.s:c.t==='news'?'событие рынка':'бизнес-карточка';
  return'<div class="tsp">'+hooks.iconSvg(c.t)+'<b>'+name+'</b><small>'+sub+'</small></div>'+tok}
 const[main,sub]=c.n.split(' ('),ow=o?S.ps[o.o]:null;
 return'<i class="ts" style="background:'+G[c.g].c+'"></i><b class="'+(main.replace(/\u00ad/g,'').length>10?'lng':'')+'">'+esc(main)+'</b>'+(sub?'<small>'+esc(sub.replace(')',''))+'</small>':'')
  +'<span class="tbd">'+bldBox(c.i)+'</span><span class="tpz">'+(o?(o.m?'залог':'<em>аренда</em>'+fmt(rentOfSafe(c.i))):'<em>цена</em>'+fmt(value(c.i)))+'</span>'
  +'<span class="town">'+(ow?'<i style="background:'+ow.col+'"></i>'+esc(ow.name):'свободна')+'</span>'
  +'<span class="tbr">'+(o&&o.br?(o.br===5?'штаб-квартира':'филиалов: '+o.br):'')+'</span>'+tok}
export function tapeSync(p){if(!tapeOn()||!$('tapeview'))return;
 const fresh=TAPE.S!==S;if(fresh){TAPE.S=S;TAPE.h=[];TAPE.m=[];TAPE.i=-1;TAPE.key='';TAPE.until=0;clearTimeout(TAPE.timer);document.body.classList.remove('tmoving')}
 const track=$('ttrack'),kids=track.children,mini=$('mini').children,sel=UI.mobSel!==null?UI.mobSel:p.pos,tg=S.phase==='tele'&&myTurn()?teleTargets(p):[];
 for(const c of cells){const i=c.i,o=S.own[i],html=tapeCell(c),cls='tc'+(c.g?'':' sp'+(CORNER[c.t]?' corner':''))+(o?' own':'')+(o&&o.m?' mg':'')+(i===sel?' sel':'')+(tg.includes(i)?' tgt':'');
  const key=cls+html+(o?S.ps[o.o].col:'');if(TAPE.h[i]!==key){TAPE.h[i]=key;for(let k=0;k<3;k++){const el=kids[k*48+i];el.className=cls;el.innerHTML=html;el.style.setProperty('--oc',o?S.ps[o.o].col:'transparent')}}
  const tk=S.ps.filter(q=>!q.out&&q.pos===i),mk=(i===sel?'1':'')+(tg.includes(i)?'2':'')+(o?S.ps[o.o].col:'')+tk.map(q=>q.col+(q===p?'*':'')).join();
  if(TAPE.m[i]!==mk){TAPE.m[i]=mk;const el=mini[i];el.className=(CORNER[c.t]?'corner ':'')+(i===sel?'sel ':'')+(tg.includes(i)?'tgt':'');
   el.style.background=c.g?G[c.g].c:'';el.style.setProperty('--oc',o?S.ps[o.o].col:'transparent');
   el.innerHTML=tk.map((q,n)=>'<b class="'+(q===p?'me':'')+(TFLY.id===q.id?' away':'')+'" data-p="'+q.id+'" style="background:'+q.col+';--n:'+(n-(tk.length-1)/2)+'"></b>').join('')}}
 if(!$('mtot'))$('mrnd').textContent=$('rnd').textContent;
 const key=p.id+':'+p.pos,real=UI.mobSel===null&&TAPE.key!==key;TAPE.key=key;
 if(sel!==TAPE.i){TAPE.i=sel;tapeGo(sel,fresh,real&&!fresh)}}
export function tapeHopEnd(){if(TFLY.id===null)return;const id=TFLY.id;TFLY.id=null;TFLY.els.forEach(e=>e.remove());TFLY.els=[];fxReveal(id)}
export function tapeStop(){tapeHopEnd();const t=$('ttrack');clearTimeout(TAPE.timer);TAPE.until=0;document.body.classList.remove('tmoving');if(t){t.style.transition='none';t.style.transform='translateX('+(-((48+TFLY.to)*TW+TH))+'px)'}}
/* моменты, когда лента проезжает очередную клетку: обращаем кривую замедления */
export function easeTimes(n){const B=(t,a,b)=>3*(1-t)*(1-t)*t*a+3*(1-t)*t*t*b+t*t*t,out=[0];for(let k=1;k<n;k++){let lo=0,hi=1;for(let j=0;j<24;j++){const m=(lo+hi)/2;B(m,.65,1)<k/n?lo=m:hi=m}out.push(Math.max(out[k-1]+.001,B(lo,.15,.25)))}out.push(1);return out}
export function tapeHop(q,d,ms){tapeHopEnd();const box=$('tape');if(!box)return;let f=$('tfly');if(!f){f=document.createElement('div');f.id='tfly';box.appendChild(f)}
 const sh=document.createElement('i'),tk=document.createElement('u');sh.className='fsh';sh.style.cssText='width:24px;height:12px';tk.className='tk';tk.style.cssText='width:24px;--pc:'+q.col;tk.innerHTML=tokPic(tokenOf(q),q.col,initial(q));f.append(sh,tk);
 const n=Math.max(1,Math.min(24,Math.abs(d))),at=easeTimes(n),T=[],G=[];for(let k=0;k<n;k++){const mid=(at[k]+at[k+1])/2;T.push({transform:'translateY(0) scale(1)',offset:at[k],easing:'ease-out'},{transform:'translateY(-34px) scale(1.2)',offset:mid,easing:'ease-in'});G.push({transform:'scale(1)',offset:at[k]},{transform:'scale(.55)',offset:mid})}
 T.push({transform:'translateY(0) scale(1)',offset:1});G.push({transform:'scale(1)',offset:1});tk.animate(T,{duration:ms,fill:'forwards'});sh.animate(G,{duration:ms,fill:'forwards'});
 TFLY.id=q.id;TFLY.els=[sh,tk]}
/* прокрутка кратчайшим путём; новый приказ перебивает старый с того места, где лента сейчас */
export function tapeGo(i,jump,real){const t=$('ttrack'),at=v=>'translateX('+(-(v*TW+TH))+'px)';
 if(jump||matchMedia('(prefers-reduced-motion:reduce)').matches){t.style.transition='none';t.style.transform=at(48+i);return}
 const m=getComputedStyle(t).transform,now=m&&m!=='none'?(-new DOMMatrix(m).m41-TH)/TW:48+i,base=((now%48)+48)%48+48;
 let d=((i-base)%48+48)%48;if(d>24)d-=48;
 const ms=Math.round(800+600*Math.min(Math.abs(d),12)/12);
 t.style.transition='none';t.style.transform=at(base);void t.offsetWidth;
 t.style.transition='transform '+ms+'ms cubic-bezier(.15,.65,.25,1)';t.style.transform=at(base+d);
 if(!real)return;
 TAPE.t0=Date.now();TAPE.until=TAPE.t0+ms;TFLY.to=i;document.body.classList.add('tmoving');clearTimeout(TAPE.timer);
 const q=cur();if(FX.new[q.id]&&q.pos===i){tapeHop(q,d,ms);document.querySelectorAll('.ttok [data-p="'+q.id+'"],#mini b[data-p="'+q.id+'"]').forEach(e=>e.classList.add('away'))}
 TAPE.timer=setTimeout(()=>{tapeHopEnd();document.body.classList.remove('tmoving');if(S&&!S.over)hooks.render()},ms)}
