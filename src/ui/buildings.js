/* Здания на поле: картинка по числу филиалов, значки залога, анимации стройки. Только отображение, всё берётся из S. */
import {S,FX,GREY,PERF} from '../state/store.js';
import {hooks} from '../rules/hooks.js';
import {cells,OWN} from '../data/cells.js';
import {$} from './dom.js';
import {MQ,STILL} from './common.js';
import {BAD,sprite} from './cosmetics.js';
import {animMode,fxProbe} from './anim.js';
/* ===== здания. Уровень по числу филиалов (0..5): b1, b2, b3, b3, b4, b5. Инфраструктура без филиалов: технопарк ===== */
export const B_SIZE={b:[[109,97],[109,112],[109,156],[109,191],[109,266]],f:[[146,142],[146,104],[146,112],[146,124]],c:[[190,121],[190,163],[189,209]]};
export const bldId=i=>cells[i].g==='ut'?'f4':'b'+[1,2,3,3,4,5][S.own[i].br];
export const bSize=id=>B_SIZE[id[0]][+id.slice(1)-1];
/* серая копия для залога считается один раз, чтобы не вешать filter на картинку; не вышло (file://) — тогда filter */
export function greyOf(n){if(n in GREY)return GREY[n];GREY[n]=false;const i=new Image();i.onload=()=>{try{const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d');x.drawImage(i,0,0);const d=x.getImageData(0,0,c.width,c.height),p=d.data;for(let k=0;k<p.length;k+=4)p[k]=p[k+1]=p[k+2]=p[k]*.3+p[k+1]*.59+p[k+2]*.11;x.putImageData(d,0,0);GREY[n]=c.toDataURL();if(S&&!S.over)hooks.render()}catch(e){}};i.src='assets/'+n+'.webp';return false}
export function bldPic(i,fid,nb){const o=S.own[i],id=fid||bldId(i),[w,h]=bSize(id),n='buildings/'+id;
 let pic=BAD[n]?'<i class="bx" style="aspect-ratio:'+(w*.64/h).toFixed(3)+'"></i>':sprite('buildings',id,w,h);
 if(o.m&&!BAD[n]){const g=greyOf(n);pic=g?pic.replace(/src="[^"]*"/,'src="'+g+'"'):pic.replace('<img','<img class="gr"')}
 return pic+(!nb&&o.br&&o.br<5?'<em>'+o.br+'</em>':'')}
/* значок здания для боксов фиксированной высоты: масштаб общий, поэтому уровни различаются ростом */
export function bldBox(i){const o=S.own[i];if(!o)return'';return'<u class="bd'+(o.m?' mg':'')+'" style="--pc:'+S.ps[o.o].col+';--bh:'+Math.round(bSize(bldId(i))[1]/2.66)+'%">'+bldPic(i)+'</u>'}
/* на поле: один постоянный элемент на купленную клетку, основание на дорожке у клетки */
export function bldDraw(){const l=$('bxl'),c1=$('c1');if(!l||!c1||!c1.offsetWidth)return;
 if(MQ.matches){l.textContent='';FX.bd={};FX.build={};return}
 for(const i of OWN){const o=S.own[i];let e=FX.bd[i];
  if(!o||!o.br){if(e){delete FX.bd[i];bldGone(e)}continue}
  if(!e||!e.isConnected){e=FX.bd[i]=document.createElement('u');e.className='bd';l.appendChild(e)}
  /* 9н: домик только при филиалах (1-5): один маленький значок в полоске и число рядом; без филиалов остаётся точка цвета игрока и обводка клетки */
  const ln=$('l'+i),vert=ln.offsetHeight>ln.offsetWidth,T=Math.min(ln.offsetWidth,ln.offsetHeight),Lg=Math.max(ln.offsetWidth,ln.offsetHeight),fid=o.br>=5?'b5':'b1',[sw,sh]=bSize(fid);
  let ih=T*.62,iw=ih*sw/sh;if(iw>T*.74){iw=T*.74;ih=iw*sh/sw}
  const nf=Math.max(10,Math.round(T*.42)),nwid=nf*.66,gap=2;
  let cw,ch,ix,iy,nx,ny;if(vert){cw=Math.max(iw,nwid);ch=ih+gap+nf;ix=(cw-iw)/2;iy=0;nx=(cw-nwid)/2;ny=ih+gap}else{cw=iw+gap+nwid;ch=Math.max(ih,nf);ix=0;iy=(ch-ih)/2;nx=iw+gap;ny=(ch-nf)/2}
  const top0=ln.offsetTop+ln.offsetHeight/2-ch/2,left0=ln.offsetLeft+ln.offsetWidth/2-cw/2+(vert?0:3),pic='<span class="bi" style="left:'+ix+'px;top:'+iy+'px;width:'+iw+'px">'+bldPic(i,fid,true)+'</span><b class="bn" style="left:'+nx+'px;top:'+ny+'px;width:'+nwid+'px;height:'+nf+'px;font-size:'+nf+'px">'+o.br+'</b>';
  if(e._h!==pic){e._h=pic;e.innerHTML=pic}
  e.classList.toggle('mg',!!o.m);e.style.cssText='--pc:'+S.ps[o.o].col+';width:'+cw+'px;height:'+ch+'px;left:'+left0+'px;top:'+top0+'px;z-index:'+Math.round(ln.offsetTop+ln.offsetHeight/2);
  if(FX.build[i])bldBuild(e,FX.build[i])}
 FX.build={}}
/* стройка: полная c1, c2, c3 и здание за 1,2 с; короткая c3 и здание за 0,5 с */
export function bldBuild(e,kind){const mode=animMode('build');if(mode==='o')return;fxProbe();e.querySelectorAll('.stg').forEach(x=>x.remove());
 const plan=kind==='grow'?[]:mode==='f'?[['c1',0,350],['c2',300,350],['c3',600,350]]:[['c3',0,300]],start=kind==='grow'?0:mode==='f'?900:200,total=start+300;
 for(const[id,from,ms]of plan){if(BAD['buildings/'+id])continue;const[w,h]=bSize(id),box=document.createElement('div');box.innerHTML=sprite('buildings',id,w,h);const s=box.firstChild;s.className='stg';e.appendChild(s);
  s.animate([{opacity:0},{opacity:1,offset:.25},{opacity:1,offset:.7},{opacity:0}],{duration:ms,delay:from});setTimeout(()=>s.remove(),from+ms)}
 const f=e.firstElementChild;if(f)f.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:300,delay:start,fill:'backwards'});
 FX.until_b=Date.now()+total}
export function bldGone(e){if(STILL.matches||PERF.on||!e.isConnected)return e.remove();e.animate([{opacity:1},{opacity:0}],{duration:300,fill:'forwards'});setTimeout(()=>e.remove(),300)}
export function bldFinish(){let did=false;for(const e of Object.values(FX.bd)){const a=e.getAnimations?e.getAnimations({subtree:true}):[];if(!a.length)continue;did=true;a.forEach(x=>x.finish());e.querySelectorAll('.stg').forEach(x=>x.remove())}return did}

/* высота подъёма фишки над клеткой с филиалами */
export const lift=i=>S&&S.own[i]&&!MQ.matches?2+S.own[i].br*1.2:0;
