/* Раскладка поля: скругление углов, мобильная перестановка блоков, перерисовка при смене размера, построение поля. */
import {S,UI,FX} from '../state/store.js';
import {hooks} from '../rules/hooks.js';
import {cur} from '../rules/math.js';
import {teleTargets} from '../rules/land.js';
import {cells} from '../data/cells.js';
import {CORNER_BL} from '../data/boards.js';
import {$} from './dom.js';
import {LS,MQ,TL,TP,myTurn} from './common.js';
import {cellPos,lanePos,side} from './board.js';
import {bldDraw} from './buildings.js';
import {fxStop,fxReveal,fxTokens} from './fx.js';
import {preloadGame} from './cosmetics.js';
import {tapePlace,tapeOn} from './tape.js';
import {newsBar} from './panels.js';
import {tradeUI} from './trade.js';
/* контур угловой клетки повторяет силуэт фаски рамки своей лиги (9н); данные для нижнего левого угла в data/boards.js, остальные углы зеркалятся так, чтобы срез смотрел на угол рамки */
export const cornerPts=(id,lg)=>{const P=CORNER_BL[(lg||1)-1]||CORNER_BL[2];return P.map(([x,y])=>id===12?[x,y]:id===24?[x,1-y]:id===36?[1-x,1-y]:[1-x,y])};
export function roundPath(P,r){const n=P.length;let d='';for(let k=0;k<n;k++){const p0=P[(k+n-1)%n],p1=P[k],p2=P[(k+1)%n];const l1=Math.hypot(p0[0]-p1[0],p0[1]-p1[1]),l2=Math.hypot(p2[0]-p1[0],p2[1]-p1[1]);const rr=Math.min(r,l1/2,l2/2);const a=[p1[0]+(p0[0]-p1[0])*rr/l1,p1[1]+(p0[1]-p1[1])*rr/l1],b=[p1[0]+(p2[0]-p1[0])*rr/l2,p1[1]+(p2[1]-p1[1])*rr/l2];d+=(k?'L':'M')+a[0].toFixed(1)+' '+a[1].toFixed(1)+'Q'+p1[0].toFixed(1)+' '+p1[1].toFixed(1)+' '+b[0].toFixed(1)+' '+b[1].toFixed(1)}return d+'Z'}
export const FLIP={24:[0,0],36:[1,0],12:[0,1],0:[1,1]};
export function cornerClipMobile(el,id){const b=$('board'),B=el.getBoundingClientRect().width;if(!B)return;
 const c1=$('c22').getBoundingClientRect().width,gap=parseFloat(getComputedStyle(b).columnGap)||1,[fx,fy]=FLIP[id];
 /* arc runs from the inner edge of the neighbouring column cell (on the tile edge) to the inner edge of the neighbouring row cell; radius = B - c1 */
 const rho=B-c1,f=n=>n.toFixed(2);b.style.setProperty('--rp',(rho-gap).toFixed(2)+'px');
 const X=x=>fx?B-x:x,Y=y=>fy?B-y:y,sw=(fx!==fy)?1:0;
 el.style.clipPath=`path('M${f(X(0))} ${f(Y(0))}L${f(X(B))} ${f(Y(0))}L${f(X(B))} ${f(Y(B-rho))}A${f(rho)} ${f(rho)} 0 0 ${sw} ${f(X(B-rho))} ${f(Y(B))}L${f(X(0))} ${f(Y(B))}Z')`;
 el.style.setProperty('--tx',f(X(B*.5))+'px');el.style.setProperty('--ty',f(Y(B*.58))+'px')}
import {fitWords} from './fitwords.js';
export function cornerClip(){fitWords();if(S&&FX.S===S&&$('fxl')){bldDraw();if(!Object.keys(FX.run).length)fxTokens()}for(const id of [0,12,24,36]){const el=$('c'+id);if(!el)continue;if(MQ.matches){cornerClipMobile(el,id);continue}const w=el.clientWidth,h=el.clientHeight;if(!w)continue;const r=2,e=1,out=roundPath(cornerPts(id,+document.body.dataset.league).map(([x,y])=>[x*w,y*h]),r),inn=roundPath(cornerPts(id,+document.body.dataset.league).map(([x,y])=>[e+x*(w-2*e),e+y*(h-2*e)]),r);el.style.clipPath=`path('${out}')`;el.style.setProperty('--cring',`path(evenodd,'${out}${inn}')`)}}
import {frameFit} from './boardframe.js';
export const cornerRO=new ResizeObserver(()=>{cornerClip()});
export function mapMob(g,corner){let n=g.split('/').map(x=>parseInt(x));if(n.length===2)n=[n[0],n[1],n[0]+1,n[1]+1];const T=j=>j<=2?j:j<=13?j+1:j===14?16:17;
 const ax=(a,e)=>corner?(a===1?[1,4]:[15,18]):[T(a),T(e-1)+1];const[rs,re]=ax(n[0],n[2]),[cs,ce]=ax(n[1],n[3]);return rs+'/'+cs+'/'+re+'/'+ce}
export function placeMobile(fresh){const b=$('board');
 {const cc=$('ccard');if(cc&&cc.closest('.turn'))b.after(cc);if(fresh&&$('tdice'))$('tdice').innerHTML=''}
 b.querySelectorAll('.c,.lane').forEach(el=>{if(el.dataset.ga===undefined)el.dataset.ga=el.style.gridArea;el.style.gridArea=MQ.matches?mapMob(el.dataset.ga,el.classList.contains('corner')):el.dataset.ga});
if(fresh)document.querySelectorAll('.turn,.log').forEach(e=>{if(!b.contains(e))e.remove()});
 let ml=$('mlog');if(!ml){ml=document.createElement('div');ml.id='mlog';b.after(ml);const ps=document.createElement('div');ps.id='psum';ml.after(ps);const cc=document.createElement('div');cc.id='ccard';b.after(cc);cc.onclick=e=>{const b=e.target.closest('button');if(!b||!S)return;const p=cur();if(b.dataset.act==='back'){UI.mobSel=null;hooks.render()}else if(b.dataset.act==='trade'){tradeUI(p,S.ps[+b.dataset.pl])}}}
 const t=document.querySelector('.turn'),l=$('log'),mid=b.querySelector('.mid');if(!t||!l||!mid)return;
 {const sb=$('sndBtn');(MQ.matches?ml:$('sndSlot')).appendChild(sb);hooks.sndLabel()}
 l.onclick=e=>{if(MQ.matches||e.target.closest('.logh'))hooks.logWindow(0)};
 if(MQ.matches){t.classList.add('dock');(LS.matches?b.parentNode:document.body).appendChild(t);if(!t._ro){t._ro=new ResizeObserver(()=>document.documentElement.style.setProperty('--dock',t.offsetHeight+'px'));t._ro.observe(t)}ml.appendChild(l)}else{t.classList.remove('dock');mid.appendChild(t);mid.appendChild(l)}
 tapePlace();hooks.mePlace()}
export function relayout(){if($('board')&&$('board').firstChild){for(const id of Object.keys(FX.run)){fxStop(id);fxReveal(id)}placeMobile();cornerClip();frameFit();if(typeof S!=='undefined'&&S)hooks.render()}}
MQ.addEventListener('change',relayout);LS.addEventListener('change',relayout);TP.addEventListener('change',relayout);TL.addEventListener('change',relayout);
{let t=0;const later=()=>{clearTimeout(t);t=setTimeout(relayout,150)};addEventListener('resize',later);addEventListener('orientationchange',later)}
export function buildBoard(){preloadGame();$('board').innerHTML=cells.map(c=>{const sp=['news','case','tax'].includes(c.t);const pos=cellPos(c.i);return(c.i%12?`<div class="lane ls-${side(c.i)}${side(c.i)==='l'||side(c.i)==='r'?' v':''}${sp?' sp sp-'+c.t:''}" id="l${c.i}" style="grid-area:${lanePos(c.i)}" data-i="${c.i}"></div>`:'')+`<div class="c ${side(c.i)==='corner'?'corner':'side-'+side(c.i)}${sp?' spc t-'+c.t:''}" id="c${c.i}" style="grid-area:${pos}" data-i="${c.i}"></div>`}).join('')+`<div class="mid"><h1>Бизнес Мир 2.0</h1><div class="sub" id="rnd"></div><div class="cinfo"><div class="cbar"><i id="cbar"></i></div><div class="clead" id="clead"></div></div><div class="dice" id="dice"><div class="die" id="d0"></div><div class="die" id="d1"></div></div><div class="msg" id="msg"></div><div class="turn"><b id="turnT"></b><div class="acts" id="acts"></div><p id="hint"></p></div><div class="log" id="log"></div></div><div class="bxl" id="bxl"></div><div class="fxl" id="fxl"></div>`;
 placeMobile(1);cornerClip();cornerRO.observe($('board'));$('board').onclick=e=>{const el=e.target.closest('.c,.lane');if(!el)return;if(S&&S.phase==='tele'&&myTurn()){const i=+el.dataset.i;if(!teleTargets(cur()).includes(i)){S.msg='Можно выбрать только подсвеченные клетки';return hooks.render()}return hooks.dispatch({t:'tele',i})}if(MQ.matches){UI.mobSel=+el.dataset.i;return hooks.render()}hooks.card(+el.dataset.i)}}
/* вертикальный телефон с лентой: лист всегда одной высоты, от строки игроков до новостей */
export function dockFit(){const t=document.querySelector('.turn'),ps=$('psum');if(!t)return;
 if(!(tapeOn()&&TP.matches)){if(t.style.height)t.style.height=t.style.maxHeight='';return}
 if(!ps||!ps.getClientRects().length||!newsBar.getClientRects().length)return;
 const h=Math.max(200,Math.round(newsBar.getBoundingClientRect().top-ps.getBoundingClientRect().bottom-scrollY-8))+'px';
 if(t.style.height!==h){t.style.maxHeight='none';t.style.height=h}}
addEventListener('resize',()=>{if(S)dockFit()});
