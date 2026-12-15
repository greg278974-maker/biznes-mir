/* Анимации и эффекты: путь фишки, деньги над строкой игрока, удары, подсветки. Только отображение, правила игры их не читают. */
import {S,FX,TFLY} from '../state/store.js';
import {hooks} from '../rules/hooks.js';
import {cur,fmt} from '../rules/math.js';
import {cells,OWN} from '../data/cells.js';
import {CORNER} from '../data/corner.js';
import {$} from './dom.js';
import {MQ,STILL} from './common.js';
import {piece} from './cosmetics.js';
import {animMode,fxProbe} from './anim.js';
import {ms} from './pace.js';
import {bldDraw,bldFinish} from './buildings.js';
import {cornerPts} from '../data/boards.js';
import {side} from './board.js';
/* ===== анимации и эффекты: только отображение, правила игры их не читают ===== */
/* три замера подряд ниже 30 кадров в секунду отключают анимации до перезагрузки */
/* журнал перемещений для отрисовки пути; по сети уезжает гостям вместе с S */
export const FX_WAIT=1500;
export const fxWait=()=>Date.now()<FX.until;
export const fxBusy=()=>Object.keys(FX.run).length>0||Object.keys(FX.new).length>0&&$('board').offsetWidth>0;
export function cellName(i){const c=cells[i];return CORNER[c.t]?CORNER[c.t].n:c.t==='news'?'Новости':c.t==='case'?'Случай':c.n.replace(/\u00ad/g,'').split(' (')[0]}
/* путь по клеткам: вперёд для кубиков, назад для карточки */
export function fxPath(s){if(s.k==='fly')return[s.from,s.to];const d=s.k==='back'?47:1,a=[s.from];let i=s.from;while(i!==s.to&&a.length<48){i=(i+d)%48;a.push(i)}return a}
export function fxDur(s){const full=animMode('move')==='f';if(s.k==='fly')return full?1000:900;const h=fxPath(s).length-1;return h*Math.max(120,Math.min(full?180:150,(full?1700:1400)/h))}
export function bldDiff(first){for(const i of OWN){const o=S.own[i],a=FX.br[i],b=o?[o.o,o.br]:null;FX.br[i]=b;if(first||!b)continue;if(!a||b[1]>a[1])FX.build[i]='new';else if(a[0]!==b[0])FX.build[i]='grow'}}
/* начало render: новые перемещения */
export function fxCollect(){if(FX.S!==S){fxSkip();Object.values(FX.el).forEach(e=>e.remove());Object.values(FX.bd).forEach(e=>e.remove());FX.bd={};FX.br={};FX.build={};bldDiff(true);Object.assign(FX,{S,n:S.mvN||0,run:{},new:{},el:{},own:{},cash:{},out:{},until:0});for(const i of OWN)FX.own[i]=S.own[i]?S.own[i].o:-1;for(const q of S.ps){FX.cash[q.id]=q.cash;FX.out[q.id]=q.out}return}
 bldDiff();
 const list=(S.mv||[]).filter(m=>m.n>FX.n);FX.n=S.mvN||0;if(!list.length)return;
 const by={};for(const m of list)(by[m.id]=by[m.id]||[]).push(m);
 for(const id in by){fxStop(id);const q=S.ps[id];if(!q||q.out)continue;const fly=by[id].filter(s=>s.k==='fly').pop();if(fly)fxCaption(fly);
  if(animMode('move')!=='o'&&!document.hidden){FX.new[id]=by[id];FX.until=Math.max(FX.until,Date.now()+Math.min(FX_WAIT,by[id].reduce((t,s)=>t+fxDur(s),0)));fxProbe()}else if(fly)fxHit(fly.to)}}
export function fxCaption(s){let e=$('fxcap');if(!e){e=document.createElement('div');e.id='fxcap';e.setAttribute('role','status');document.body.appendChild(e)}
 e.textContent=cellName(s.from)+' → '+cellName(s.to);e.hidden=false;{const b=$('board');if(b&&b.offsetWidth&&document.body.dataset.league&&matchMedia('(min-width:700.02px) and (min-height:520.02px)').matches&&$('setup').hidden){const r=b.getBoundingClientRect();e.style.left=(r.left+r.width/2)+'px';e.style.top=(r.top+r.height*.15)+'px'}else{e.style.left='';e.style.top=''}}clearTimeout(fxCaption.t);fxCaption.t=setTimeout(()=>{e.hidden=true},ms(1500));
 if(!STILL.matches&&e.animate)e.animate([{opacity:0,transform:'translate(-50%,-8px)'},{opacity:1,transform:'translate(-50%,0)',offset:.12},{opacity:1,transform:'translate(-50%,0)',offset:.85},{opacity:0,transform:'translate(-50%,-4px)'}],{duration:1500})}
export function fxBox(i,cls,color){const c=$('c'+i),l=$('fxl');if(!c||!l||!c.offsetWidth)return null;const d=document.createElement('div');d.className='fbox '+cls;
 d.style.cssText='left:'+c.offsetLeft+'px;top:'+c.offsetTop+'px;width:'+c.offsetWidth+'px;height:'+c.offsetHeight+'px'+(color?';background:'+color:'');l.appendChild(d);return d}
/* подсветка места прибытия */
export function fxHit(i){const d=fxBox(i,'hit');if(d){if(!STILL.matches)d.animate([{opacity:1},{opacity:.35},{opacity:1},{opacity:.35},{opacity:1},{opacity:0}],{duration:ms(1500)});setTimeout(()=>d.remove(),ms(1500))}
 document.querySelectorAll('.tc[data-i="'+i+'"]').forEach(e=>{e.classList.add('fxhit');setTimeout(()=>e.classList.remove('fxhit'),ms(1500))})}
/* где стоит фишка: середина всегда внутри своей клетки. Угол — центр; обычная клетка — цветная полоса, где нет названия и цены.
   k и n: место в веере, когда фишек на клетке несколько. Возвращает [x, y] середины */
/* Этап 9т: точка привязки фишки одна для всех сторон и углов. Ступня (центр кольца) стоит по горизонтали в центре тела клетки (у угла - в центре видимой
   области карточки внутри скоса), по вертикали на 73.5% высоты тела от его верхнего края. Тело - клетка без полоски сектора. Кольцо не ближе 6 px к нижнему краю.
   Возвращает центр картинки фишки; кольцо: ширина 1.2w, высота .545w, низ на 4% высоты ниже картинки (см. .tk::before). */
const RING_UP=.2727,FOOT=.735;
const scan=(P,ax,v)=>{const r=[];for(let k=0;k<P.length;k++){const[a,b]=[P[k],P[(k+1)%P.length]],i=ax==='y'?1:0,j=1-i;if((a[i]-v)*(b[i]-v)<=0&&a[i]!==b[i])r.push(a[j]+(b[j]-a[j])*(v-a[i])/(b[i]-a[i]))}return r.length?[Math.min(...r),Math.max(...r)]:null};
export function fxSpot(i,k,n,h=0,w=0){const c=$('c'+i),L=c.offsetLeft,T=c.offsetTop,W=c.offsetWidth,H=c.offsetHeight,s=side(i),d=n>1?k-(n-1)/2:0,m=MQ.matches;
 if(m){const e=4;
  if(s==='corner')return[L+W/2+(n>1?d*Math.min(W*.24,W*.66/(n-1)):0),T+H/2+Math.abs(d)*3];
  const fan=(len,share)=>n>1?d*Math.min(len*.24,len*share/(n-1)):0;
  if(s==='b'||s==='t')return[L+W/2+fan(W,.76),s==='b'?T+e+Math.abs(d)*2:T+H-e-Math.abs(d)*2];
  return[s==='l'?L+W-e-Math.abs(d)*2:L+e+Math.abs(d)*2,T+H/2+fan(H,.76)]}
 const ln=$('l'+i),ring=RING_UP*w,footDy=1.04*h-ring;let bt=T,bb=T+H,bl=L,br=L+W,xl,xr;
 if(s!=='corner'&&ln&&ln.offsetWidth){const lt=ln.offsetTop,lb=lt+ln.offsetHeight,ll=ln.offsetLeft,lr=ll+ln.offsetWidth;
  if(s==='b')bt=lb;else if(s==='t')bb=lt;else if(s==='l')br=ll;else bl=lr}
 let fy=bt+FOOT*(bb-bt);
 if(s==='corner'){const P=cornerPts(i,+document.body.dataset.league);
  const sp=y=>{const q=scan(P,'y',(y-T)/H);return q?[L+q[0]*W,L+q[1]*W]:[L,L+W]};
  const vb=scan(P,'x',.5),lim=vb?T+vb[1]*H:T+H;fy=Math.min(fy,lim-6-ring);
  const s1=sp(fy),s2=sp(fy+ring);xl=Math.max(s1[0],s2[0]);xr=Math.min(s1[1],s2[1]);if(xr<=xl){xl=L;xr=L+W}}
 else{xl=bl;xr=br}
 const span=Math.max(0,xr-xl-1.2*w-4),step=n>1?Math.min(.62*w,span/(n-1)):0;
 fy=Math.min(fy,bb-6-ring);
 /* 9ф: в верхнем и нижнем ряду ступни выше цены клетки: нижний край фишки над ценой, голова остаётся внутри клетки; если места не хватает, голова важнее */
 if((s==='t'||s==='b')&&h){const pz=c.querySelector('.pz');if(pz&&pz.offsetHeight){const pto=pz.getBoundingClientRect().top-c.getBoundingClientRect().top;fy=Math.max(Math.min(fy,T+pto-1-ring+.04*h),T+1.04*h-ring)}}
 return[(xl+xr)/2+d*step,fy-footDy+h/2]}
/* конец render: по одному постоянному элементу на игрока; движение анимирует его же */
export function fxTokens(){const l=$('fxl'),c1=$('c1');if(!l||!c1||!c1.offsetWidth)return;const w0=Math.max(14,Math.round(c1.offsetWidth*.58)),me=cur(),live=S.ps.filter(q=>!q.out);
 for(const id in FX.el)if(!live.some(q=>q.id==id)){fxStop(id);FX.el[id].remove();delete FX.el[id]}
 /* 9т: рост фишки один у всех: не больше 80% высоты тела самой низкой клетки (верхний и нижний ряд) и не меньше 30 px; голова не выше тела */
 const pcs=new Map(live.map(q=>[q,piece(q)]));let hT=0;if(!MQ.matches){const l1=$('l1'),B=l1?c1.offsetHeight-l1.offsetHeight:0;if(B>0){const rm=Math.max(...[...pcs.values()].map(x=>x.ratio));hT=Math.max(30,Math.min(.8*B,FOOT*B/(1.04-RING_UP/rm)))}}
 for(const q of live){let e=FX.el[q.id];if(!e||!e.isConnected){e=FX.el[q.id]=document.createElement('u');e.className='tk';e.dataset.p=q.id;l.appendChild(e)}
  const pc=pcs.get(q),pic=pc.html;let w=w0;if(hT){w=Math.max(10,hT/pc.ratio);if(live.filter(x=>x.pos===q.pos).length>3)w*=.85}
  if(e._h!==pic){e._h=pic;e.innerHTML=pic}e.style.width=w+'px';e.style.setProperty('--pc',q.col);e.classList.toggle('me',q===me);
  const h=w*pc.ratio,same=live.filter(x=>x.pos===q.pos).sort((a,b)=>(a===me)-(b===me)),[x,y]=fxSpot(q.pos,same.indexOf(q),same.length,h,w),end=[Math.max(w*.11,Math.min(l.clientWidth-w*1.11,x-w/2)),y-h/2];/* кольцо не выходит за поле: иначе телефон расширяет страницу */
  e.style.transform='translate('+end[0]+'px,'+end[1]+'px)';e.style.zIndex=Math.round(y+h/2)+same.indexOf(q);
  if(FX.new[q.id])fxMove(q,e,w,h,end)}}
export function fxMove(q,e,w,h,end){const segs=FX.new[q.id],durs=segs.map(fxDur),sum=durs.reduce((a,b)=>a+b,0),T=[],G=[],timers=[],lift=Math.max(w,h*.6);
 const sh=document.createElement('i');sh.className='fsh';sh.style.cssText='width:'+w+'px;height:'+w*.5+'px';$('fxl').insertBefore(sh,e);
 const spot=i=>{const[x,y]=fxSpot(i,0,1,h,w);return[x-w/2,y-h/2]},tr=(p,up,sc)=>'translate('+p[0]+'px,'+(p[1]-up)+'px) scale('+sc+')',gr=(p,sc)=>'translate('+p[0]+'px,'+(p[1]+h-w*.36)+'px) scale('+sc+')';
 let t0=0;segs.forEach((s,n)=>{const path=fxPath(s),pts=path.map((i,k)=>n===segs.length-1&&k===path.length-1?end:spot(i)),d=durs[n]/sum,at=x=>Math.min(1,t0+x*d);
  const add=(x,p,up,sc,op,ease,gsc,gop)=>{T.push({transform:tr(p,up,sc),opacity:op,offset:at(x),easing:ease||'linear'});G.push({transform:gr(p,gsc),opacity:gop,offset:at(x)})};
  if(s.k==='fly'){const p=pts[0],r=pts[pts.length-1],o=[r[0]+(p[0]-r[0])*.18,r[1]+(p[1]-r[1])*.18];
   add(0,p,0,1,1,'ease-out',1,1);add(.3,p,lift*1.6,1.45,1,0,.5,.4);add(.42,p,lift*2.2,1.45,0,0,.2,0);add(.54,o,lift*2.2,1.45,0,0,.2,0);add(.68,o,lift*1.8,1.4,1,'ease-in',.5,.5);add(1,r,0,1,1,0,1,1);
   timers.push(setTimeout(()=>fxHit(s.to),(t0+d)*sum))}
  else{const H=pts.length-1;for(let k=0;k<H;k++){const p=pts[k],r=pts[k+1];add(k/H,p,0,1,1,'ease-out',1,1);add((k+.5)/H,[(p[0]+r[0])/2,(p[1]+r[1])/2],lift*.7,1.15,1,'ease-in',.65,.6)}add(1,pts[H],0,1,1,0,1,1)}
  t0+=d});
 T[T.length-1].offset=G[G.length-1].offset=1;e.style.zIndex=9999;
 const run=FX.run[q.id]={a:e.animate(T,{duration:sum}),sh,timers};sh.animate(G,{duration:sum,fill:'forwards'});
 timers.push(setTimeout(()=>{run.done=true;fxStop(q.id);fxReveal(q.id);if(!fxBusy()&&S&&!S.over&&S.phase==='tele')hooks.render()},sum))}
export function fxStop(id){const r=FX.run[id];if(r){delete FX.run[id];r.timers.forEach(clearTimeout);if(!r.done)r.a.cancel();r.sh.remove()}delete FX.new[id]}
/* приземлился */
export function fxReveal(id){document.querySelectorAll('[data-p="'+id+'"]').forEach(e=>{e.classList.remove('away');const f=e.firstElementChild;if(f&&!STILL.matches)f.animate([{transform:'scale(1.18,.8)'},{transform:'scale(.94,1.08)',offset:.55},{transform:'scale(1)'}],{duration:260})})}
/* тап по экрану пропускает движение. Без перерисовки, чтобы нажатая кнопка не исчезла из-под пальца */
export function fxSkip(){let did=false;for(const id of Object.keys(FX.run)){fxStop(id);did=true}FX.until=0;
 if(typeof TFLY!=='undefined'&&TFLY.id!==null){hooks.tapeStop();did=true}
 bldFinish();return did}
document.addEventListener('click',()=>{if(fxSkip()&&S&&!S.over&&S.phase==='tele')setTimeout(()=>{if(S)hooks.render()},0)},true);
export function fxRun(){bldDraw();fxTokens();FX.new={};fxEffects()}
/* покупки, деньги и банкротства: сравниваем с прошлой перерисовкой */
export function fxEffects(){
 for(const i of OWN){const o=S.own[i]?S.own[i].o:-1;if(FX.own[i]===o)continue;FX.own[i]=o;if(o<0||STILL.matches)continue;const col=S.ps[o].col;
  const d=fxBox(i,'buy',col);if(d){d.animate([{opacity:0,transform:'scale(1.35)'},{opacity:.9,transform:'scale(1.12)',offset:.2},{opacity:0,transform:'scale(1)'}],{duration:850,easing:'ease-out'});setTimeout(()=>d.remove(),860)}
  const ln=$('l'+i);if(ln&&ln.animate)ln.animate([{transform:'scale(1.8)'},{transform:'scale(1)'}],{duration:500,easing:'cubic-bezier(.3,1.6,.5,1)'});
  document.querySelectorAll('.tc[data-i="'+i+'"]').forEach(e=>{e.classList.remove('fxbuy');void e.offsetWidth;e.classList.add('fxbuy');setTimeout(()=>e.classList.remove('fxbuy'),820)})}
 for(const q of S.ps){const was=FX.cash[q.id],d=q.cash-was;FX.cash[q.id]=q.cash;const bust=q.out&&!FX.out[q.id];FX.out[q.id]=q.out;
  if(was===undefined)continue;if(bust)fxBust(q);else if(d)fxMoney(q,d)}}
/* где сейчас видна строка игрока: плашка над полем или правая панель */
export function fxRow(q){const k=S.ps.indexOf(q);for(const s of['#psum .pc','#players .pl']){const e=document.querySelectorAll(s)[k];if(!e||!e.getClientRects().length)continue;const r=e.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight&&r.width)return r}return null}
/* цифра денег в карточке игрока: у плашки над полем это <b>, у правой панели - первый .num; подпись прижимается к её правому краю */
const fxSum=q=>{const k=S.ps.indexOf(q);for(const[s,sel]of[['#psum .pc',':scope>b'],['#players .pl',':scope>span.num']]){const e=document.querySelectorAll(s)[k];if(!e||!e.getClientRects().length)continue;const n=e.querySelector(sel);if(n&&n.getClientRects().length)return n.getBoundingClientRect()}return null};
export const FXM_MS=1200;
export function fxMoney(q,d){const r=fxRow(q);if(!r)return;const e=document.createElement('div');e.className='fxm'+(d<0?' neg':'');e.textContent=(d>0?'+':'−')+fmt(Math.abs(d));e.setAttribute('aria-hidden','true');document.body.appendChild(e);
 const w=e.offsetWidth,h=e.offsetHeight,s=fxSum(q),x=s?Math.max(4,Math.min(innerWidth-w-4,s.right-w)):Math.max(4,Math.min(innerWidth-w-4,r.left+r.width/2-w/2)),y=s?s.bottom+1:Math.max(22,r.top+4),at=up=>'translate('+x+'px,'+(y-up)+'px)';
 e.style.transform=at(0);
 if(!STILL.matches)e.animate([{opacity:0,transform:at(0)},{opacity:1,transform:at(-2),offset:.15},{opacity:1,transform:at(-4),offset:.7},{opacity:0,transform:at(-6)}],{duration:FXM_MS,fill:'forwards',easing:'ease-out'});
 setTimeout(()=>e.remove(),FXM_MS)}
export function fxBust(q){const r=fxRow(q);if(!r)return;const e=document.createElement('div');e.className='fxout';e.textContent=q.name+': выбывает';e.style.cssText='width:'+r.width+'px;height:'+r.height+'px';document.body.appendChild(e);
 const at=dx=>'translate('+(r.left+dx)+'px,'+r.top+'px)';e.style.transform=at(0);
 if(!STILL.matches)e.animate([{transform:at(0),opacity:0},{transform:at(-9),opacity:1,offset:.1},{transform:at(8),offset:.2},{transform:at(-6),offset:.3},{transform:at(4),offset:.4},{transform:at(0),opacity:1,offset:.5},{transform:at(0),opacity:1,offset:.8},{transform:at(0),opacity:0}],{duration:1400,fill:'forwards'});
 setTimeout(()=>e.remove(),1400)}

