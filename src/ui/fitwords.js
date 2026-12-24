/* Этап 9м/9н: в верхнем и нижнем рядах (узкие клетки) шрифт названия один на оба ряда: наименьший из размеров, при которых самое длинное слово
   каждой обычной клетки лежит в одну строку по ширине клетки минус 6 px. Диапазон 13..9 px; если даже 9 px мало, межбуквенный интервал -0.02em и шрифт до 7.5 px.
   Подпись «аренда NNK»: размер числа как у цены (задаёт CSS), слово «аренда» не мельче 10 px, а если не влезает в клетку (около 38 px), показывается только число. Клетки событий (Случай, Новости, Налог, Роскошь) подгоняются каждая отдельно и не уменьшаются ради соседей.
   Мерка: canvas со шрифтом клетки. В левом и правом столбцах подгоняются только клетки событий, угловые не трогаются. */
import {$} from './dom.js';
const cv=document.createElement('canvas').getContext('2d');
/* шрифт мерки берётся у самой клетки (Dealtown: EB Garamond), чтобы расчёт не расходился с экраном */
const FNT={w:'800',f:'serif'};
const wid=(t,px,sp)=>{cv.font=FNT.w+' '+px+'px '+FNT.f;return cv.measureText(t).width+sp*px*t.length};
/* наибольший размер в [min..max], при котором текст влезает в avail; sp - межбуквенный интервал в em */
function best(text,max,min,avail,sp){if(wid(text,max,sp)<=avail)return max;const px=Math.floor(max*avail/wid(text,max,sp)*10)/10;return Math.max(min,px)}
function put(el,px,sp,text,avail){el.style.fontSize=px+'px';el.style.letterSpacing=sp?'-.02em':'';el.classList.toggle('brk',wid(text,px,sp)>avail+.5)}
const txt=(nm,t)=>{if(nm.textContent!==t)nm.textContent=t};
const longest=t=>t.replace(/­/g,'').split(/s+/).filter(Boolean).reduce((a,x)=>x.length>a.length?x:a,'');
export function fitWords(){const b=$('board');if(!b||!b.offsetWidth)return;
 /* Этап 9о-2: у клетки с коротким названием (data-s) полное хранится в data-f; каждый раз начинаем с полного */
 const nms=[];for(let i=0;i<48;i++){if(i%12===0)continue;const c=$('c'+i);if(!c)continue;const nm=c.querySelector('b');if(!nm)continue;
  if(nm.dataset.s){if(!nm.dataset.f)nm.dataset.f=nm.textContent;txt(nm,nm.dataset.f)}nms.push([c,nm])}
 /* левый и правый столбцы: короткое название только там, где полное рвётся по буквам */
 for(const[c,nm]of nms){if(!nm.dataset.s||!(c.classList.contains('side-l')||c.classList.contains('side-r')))continue;
  const cs=getComputedStyle(nm),w=nm.clientWidth,lw=longest(nm.dataset.f);if(!w)continue;cv.font=cs.fontWeight+' '+cs.fontSize+' '+cs.fontFamily;
  const ls=parseFloat(cs.letterSpacing)||0;if(cv.measureText(lw).width+ls*lw.length>w+.5)txt(nm,nm.dataset.s)}
 {const f0=nms[0]&&getComputedStyle(nms[0][1]);if(f0){FNT.w=f0.fontWeight;FNT.f=f0.fontFamily}}
 /* события слева и справа: рядом со словом стоит рисунок, слову остаётся около половины клетки */
 for(const[c,nm]of nms){if(!c.classList.contains('spc')||!(c.classList.contains('side-l')||c.classList.contains('side-r')))continue;const av=c.clientWidth*(c.classList.contains('t-tax')?.9:c.clientWidth>60?.58:.49),lw=longest(nm.textContent);nm.style.whiteSpace='nowrap';nm.style.fontSize=Math.max(8,Math.min(c.clientHeight<45?11.5:14,Math.floor(14*av/wid(lw,14,0)*10)/10))+'px'}
 const rows=[];
 for(const[c,nm]of nms){if(!(c.classList.contains('side-t')||c.classList.contains('side-b')))continue;
  const spc=c.classList.contains('spc'),avail=c.clientWidth-(spc?4:6);if(avail<10)continue;
  const f=nm.dataset.f||nm.textContent,s=nm.dataset.s||f;
  const rn=c.querySelector('small.pz.rnt');
  rows.push({c,nm,f,s,lf:longest(f),ls:longest(s),avail,rn,rt:rn?rn.textContent.replace(/s+/g,' ').trim():'',spc})}
 let common=13;
 for(const r of rows){if(r.spc)continue;let px=best(r.ls,13,9,r.avail,0);if(wid(r.ls,px,0)>r.avail)px=best(r.ls,px,7.5,r.avail,-.02);common=Math.min(common,px)}
 const sp=common<9?-.02:0;
 for(const r of rows){
  if(r.spc){
   /* событие: не меньше 9 px; если полное слово при 9 px не влезает, ставим короткое (Новости - Вести, Роскошь - Люкс) */
   const useS=r.s!==r.f&&wid(r.lf,9,0)>r.avail,t=useS?r.s:r.f,lw=useS?r.ls:r.lf;txt(r.nm,t);
   let px=best(lw,13,9,r.avail,0),s=0;if(wid(lw,px,0)>r.avail){px=best(lw,px,7.5,r.avail,-.02);s=-.02}put(r.nm,px,s,lw,r.avail)}
  else{
   /* обычная клетка: полное название, если оно помещается при общем шрифте ряда, иначе короткое */
   const useF=r.s===r.f||wid(r.lf,common,sp)<=r.avail,t=useF?r.f:r.s,lw=useF?r.lf:r.ls;txt(r.nm,t);put(r.nm,common,sp,lw,r.avail)}
  if(r.rn){const wd=r.rn.querySelector('i');if(wd)wd.style.display=wid('аренда',10,0)>r.avail?'none':''}}}
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitWords);
