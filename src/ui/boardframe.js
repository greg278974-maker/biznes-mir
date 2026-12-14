/* Рамка поля по лиге партии (9г): картинка лежит позади поля, окно рамки совпадает с полем. На телефоне рамки нет. Лига партии: S.league, у старой партии без лиги первая. */
import {$} from './dom.js';
import {S} from '../state/store.js';
import {MQ} from './common.js';
import {BOARDS} from '../data/boards.js';
export function frameFit(){const w=$('bframe'),b=$('board');if(!w||!b)return;
 const lg=S&&S.ps?Math.min(BOARDS.length-1,Math.max(0,Number.isInteger(S.league)?S.league:0)):-1;
 if(lg<0){delete document.body.dataset.league}else document.body.dataset.league=lg+1;
 const on=lg>=0&&!MQ.matches&&$('setup').hidden;
 const im=w.firstChild;if(!on||!b.offsetWidth){w.hidden=true;return}
 const d=BOARDS[lg],r=b.getBoundingClientRect(),sx=scrollX,sy=scrollY,size=r.width/d.w;
 if(im.dataset.f!==d.file){im.dataset.f=d.file;im.src='assets/boards/'+d.file}
 im.style.width=im.style.height=size+'px';im.style.left=(r.left+sx-d.x*size)+'px';im.style.top=(r.top+sy-d.y*size)+'px';w.hidden=false;
 /* украшения не заходят под боковые панели: дыры по их прямоугольникам (evenodd) */
 let p='M0 0H100000V100000H0Z';document.querySelectorAll('.wrap>*:not(.board)').forEach(e=>{const q=e.getBoundingClientRect();if(q.width>0&&q.height>0)p+='M'+Math.round(q.left+sx)+' '+Math.round(q.top+sy)+'h'+Math.round(q.width)+'v'+Math.round(q.height)+'h-'+Math.round(q.width)+'Z'});
 w.style.clipPath='path(evenodd,"'+p+'")'}
export const frameRO=new ResizeObserver(()=>frameFit());
