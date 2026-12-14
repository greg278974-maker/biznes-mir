/* Этап 9м: в верхнем и нижнем рядах (узкие клетки) шрифт названия подбирается так, чтобы самое длинное слово лежало в одну строку по ширине клетки минус 6 px.
   Диапазон 9..13 px; если не влезает, межбуквенный интервал -0.02em, затем шрифт меньше до 8.5 px. Подпись «аренда NNK» подгоняется так же в одну строку (8.5..11 px).
   Мерка: canvas с тем же шрифтом (800, Manrope). Левый и правый ряды не трогаются. */
import {$} from './dom.js';
const cv=document.createElement('canvas').getContext('2d');
const wid=(t,px,sp)=>{cv.font='800 '+px+'px Manrope, system-ui, sans-serif';return cv.measureText(t).width+sp*px*t.length};
function fit(el,text,max,min,avail,lo){let px=max,sp=0;const w=px_=>wid(text,px_,sp);
 if(w(px)>avail){px=Math.max(lo,Math.floor(max*avail/w(max)*10)/10);if(w(px)>avail){sp=-.02;px=Math.max(min,Math.floor(px*avail/w(px)*10)/10)}}
 el.style.fontSize=px+'px';el.classList.toggle('brk',w(px)>avail+.5);el.style.letterSpacing=sp?'-.02em':'';el.style.whiteSpace='';return px}
export function fitWords(){const b=$('board');if(!b||!b.offsetWidth||b.scrollWidth<1)return;
 for(let i=0;i<48;i++){if(i%12===0)continue;const c=$('c'+i);if(!c||!(c.classList.contains('side-t')||c.classList.contains('side-b')))continue;
  const avail=c.clientWidth-6;if(avail<10)continue;
  const nm=c.querySelector('b');if(nm){const words=nm.textContent.replace(/\u00ad/g,'').split(/\s+/).filter(Boolean),long=words.reduce((a,x)=>x.length>a.length?x:a,'');fit(nm,long,13,8.5,avail,9)}
  const rn=c.querySelector('small.pz.rnt');if(rn){const t=rn.textContent.replace(/\s+/g,' ').trim();fit(rn,t,11,8.5,avail,8.5);rn.style.whiteSpace='nowrap'}}}
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitWords);
