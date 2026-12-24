/* Здания на поле: картинка по числу домов, значки залога, анимации стройки. Только отображение, всё берётся из S. */
import {S,FX,GREY,PERF} from '../state/store.js';
import {hooks} from '../rules/hooks.js';
import {cells,OWN} from '../data/cells.js';
import {$} from './dom.js';
import {MQ,STILL} from './common.js';
import {BAD,sprite} from './cosmetics.js';
import {animMode,fxProbe} from './anim.js';
import {side} from './board.js';
/* ===== здания. По числу домов (0..5): b0 лавка, b1..b4 дома, b5 отель. Сервисы: паровоз f1, инфраструктура: фонарь f4 ===== */
export const B_SIZE={b0:[300,284],b1:[254,300],b2:[300,232],b3:[300,253],b4:[300,232],b5:[254,300],f1:[211,183],f4:[119,205]};
export const bldId=i=>cells[i].g==='ut'?'f4':cells[i].g==='tr'?'f1':'b'+S.own[i].br;
export const bSize=id=>B_SIZE[id];
/* серая копия для залога считается один раз, чтобы не вешать filter на картинку; не вышло (file://) — тогда filter */
export function greyOf(n){if(n in GREY)return GREY[n];GREY[n]=false;const i=new Image();i.onload=()=>{try{const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d');x.drawImage(i,0,0);const d=x.getImageData(0,0,c.width,c.height),p=d.data;for(let k=0;k<p.length;k+=4)p[k]=p[k+1]=p[k+2]=p[k]*.3+p[k+1]*.59+p[k+2]*.11;x.putImageData(d,0,0);GREY[n]=c.toDataURL();if(S&&!S.over)hooks.render()}catch(e){}};i.src='assets/'+n+'.webp';return false}
export function bldPic(i,fid,nb){const o=S.own[i],id=fid||bldId(i),[w,h]=bSize(id),n='buildings/'+id;
 let pic=BAD[n]?'<i class="bx" style="aspect-ratio:'+(w*.64/h).toFixed(3)+'"></i>':sprite('buildings',id,w,h);
 if(o.m&&!BAD[n]){const g=greyOf(n);pic=g?pic.replace(/src="[^"]*"/,'src="'+g+'"'):pic.replace('<img','<img class="gr"')}
 return pic+(!nb&&o.br&&o.br<5?'<em>'+o.br+'</em>':'')}
/* значок здания для боксов фиксированной высоты: высота растёт с числом домов */
export function bldBox(i){const o=S.own[i];if(!o)return'';return'<u class="bd'+(o.m?' mg':'')+'" style="--pc:'+S.ps[o.o].col+';--bh:'+({b0:62,b1:66,b2:70,b3:80,b4:86,b5:100,f1:62,f4:86})[bldId(i)]+'%">'+bldPic(i)+'</u>'}
/* в карточке: у свободной компании постройка, с которой она начнётся */
export function bldCard(i){if(S.own[i])return bldBox(i);const id=cells[i].g==='ut'?'f4':cells[i].g==='tr'?'f1':'b0',[w,h]=bSize(id);return'<u class="bd fr" style="--bh:'+(id==='f4'?86:70)+'%">'+(BAD['buildings/'+id]?'':sprite('buildings',id,w,h))+'</u>'}
/* на поле: один постоянный элемент на купленную клетку, основание на дорожке у клетки */
export function bldDraw(){const l=$('bxl'),c1=$('c1');if(!l||!c1||!c1.offsetWidth)return;
 if(MQ.matches){l.textContent='';FX.bd={};FX.build={};return}
 for(const i of OWN){const o=S.own[i];let e=FX.bd[i];
  if(!o||!o.br){if(e){delete FX.bd[i];bldGone(e)}continue}
  if(!e||!e.isConnected){e=FX.bd[i]=document.createElement('u');e.className='bd';l.appendChild(e)}
  /* 9н: домик только при домах (1-5): один маленький значок в полоске и число рядом; без домов остаётся точка цвета игрока и обводка клетки */
  const ln=$('l'+i),vert=ln.offsetHeight>ln.offsetWidth,T=Math.min(ln.offsetWidth,ln.offsetHeight),Lg=Math.max(ln.offsetWidth,ln.offsetHeight),fid=o.br>=5?'b5':'b1',[sw,sh]=bSize(fid);
  /* дом выше полоски: стоит у внешнего края полоски и заходит на сукно, а не на название клетки; число домов в кружке у основания */
  const sd=side(i);let ih=T*1.5,iw=ih*sw/sh;const mw=vert?T*1.5:Lg*.8,mh=vert?Lg*.96:T*1.5,k=Math.min(1,mw/iw,mh/ih);iw*=k;ih*=k;
  const nf=Math.max(11,Math.round(T*.44)),cw=iw,ch=ih;
  const left0=sd==='l'?ln.offsetLeft+1:sd==='r'?ln.offsetLeft+ln.offsetWidth-cw-1:ln.offsetLeft+ln.offsetWidth-cw-2;
  const top0=sd==='b'?ln.offsetTop+ln.offsetHeight-ch-1:sd==='t'?ln.offsetTop+1:ln.offsetTop+ln.offsetHeight-ch-1;
  const pic='<span class="bi" style="left:0;top:0;width:'+iw+'px">'+bldPic(i,fid,true)+'</span>'+(o.br<5?'<b class="bn" style="width:'+(nf+4)+'px;height:'+(nf+4)+'px;font-size:'+nf+'px">'+o.br+'</b>':'');
  if(e._h!==pic){e._h=pic;e.innerHTML=pic}
  e.classList.toggle('mg',!!o.m);e.style.cssText='--pc:'+S.ps[o.o].col+';width:'+cw+'px;height:'+ch+'px;left:'+left0+'px;top:'+top0+'px;z-index:'+Math.round(ln.offsetTop+ln.offsetHeight/2);
  if(FX.build[i])bldBuild(e,FX.build[i])}
 FX.build={}}
/* стройка: дом проявляется, поднимаясь на место */
export function bldBuild(e,kind){const mode=animMode('build');if(mode==='o')return;fxProbe();
 const f=e.firstElementChild;if(f)f.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:300,fill:'backwards'});
 FX.until_b=Date.now()+300}
export function bldGone(e){if(STILL.matches||PERF.on||!e.isConnected)return e.remove();e.animate([{opacity:1},{opacity:0}],{duration:300,fill:'forwards'});setTimeout(()=>e.remove(),300)}
export function bldFinish(){let did=false;for(const e of Object.values(FX.bd)){const a=e.getAnimations?e.getAnimations({subtree:true}):[];if(!a.length)continue;did=true;a.forEach(x=>x.finish())}return did}

/* высота подъёма фишки над клеткой с домами */
export const lift=i=>S&&S.own[i]&&!MQ.matches?2+S.own[i].br*1.2:0;
