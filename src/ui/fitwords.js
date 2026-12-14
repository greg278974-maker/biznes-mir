/* Этап 9м/9н: в верхнем и нижнем рядах (узкие клетки) шрифт названия один на оба ряда: наименьший из размеров, при которых самое длинное слово
   каждой обычной клетки лежит в одну строку по ширине клетки минус 6 px. Диапазон 13..9 px; если даже 9 px мало, межбуквенный интервал -0.02em и шрифт до 7.5 px.
   Подпись «аренда NNK»: размер числа как у цены (задаёт CSS), слово «аренда» не мельче 10 px, а если не влезает в клетку (около 38 px), показывается только число. Клетки событий (Случай, Новости, Налог, Роскошь) подгоняются каждая отдельно и не уменьшаются ради соседей.
   Мерка: canvas с тем же шрифтом (800, Manrope). Левый и правый ряды и угловые клетки не трогаются. */
import {$} from './dom.js';
const cv=document.createElement('canvas').getContext('2d');
const wid=(t,px,sp)=>{cv.font='800 '+px+'px Manrope, system-ui, sans-serif';return cv.measureText(t).width+sp*px*t.length};
/* наибольший размер в [min..max], при котором текст влезает в avail; sp - межбуквенный интервал в em */
function best(text,max,min,avail,sp){if(wid(text,max,sp)<=avail)return max;const px=Math.floor(max*avail/wid(text,max,sp)*10)/10;return Math.max(min,px)}
function put(el,px,sp,text,avail){el.style.fontSize=px+'px';el.style.letterSpacing=sp?'-.02em':'';el.classList.toggle('brk',wid(text,px,sp)>avail+.5)}
export function fitWords(){const b=$('board');if(!b||!b.offsetWidth)return;
 const rows=[];
 for(let i=0;i<48;i++){if(i%12===0)continue;const c=$('c'+i);if(!c||!(c.classList.contains('side-t')||c.classList.contains('side-b')))continue;
  const avail=c.clientWidth-6;if(avail<10)continue;
  const nm=c.querySelector('b');if(!nm)continue;
  const words=nm.textContent.replace(/\u00ad/g,'').split(/\s+/).filter(Boolean),long=words.reduce((a,x)=>x.length>a.length?x:a,'');
  const rn=c.querySelector('small.pz.rnt');
  rows.push({c,nm,long,avail,rn,rt:rn?rn.textContent.replace(/\s+/g,' ').trim():'',spc:c.classList.contains('spc')})}
 let common=13;
 for(const r of rows){if(r.spc)continue;let px=best(r.long,13,9,r.avail,0);if(wid(r.long,px,0)>r.avail)px=best(r.long,px,7.5,r.avail,-.02);common=Math.min(common,px)}
 const sp=common<9?-.02:0;
 for(const r of rows){
  if(r.spc){let px=best(r.long,13,9,r.avail,0),s=0;if(wid(r.long,px,0)>r.avail){px=best(r.long,px,7.5,r.avail,-.02);s=-.02}put(r.nm,px,s,r.long,r.avail)}
  else put(r.nm,common,sp,r.long,r.avail);
  if(r.rn){const wd=r.rn.querySelector('i');if(wd)wd.style.display=wid('аренда',10,0)>r.avail?'none':''}}}
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitWords);
