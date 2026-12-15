/* Пояснения к кнопкам на телефоне (этап 11б): долгое нажатие показывает текст из title (на компьютере его показывает сам браузер при наведении).
   После долгого нажатия следующий клик по этой кнопке гасится, чтобы пояснение не запускало действие. */
const SEL='[data-b],[data-sb],[data-um],[data-mg],[data-use],[data-trade],[data-act="trade"],#pcTr';
let timer=0,tip=null,x0=0,y0=0,shownAt=0;
const hide=()=>{clearTimeout(timer);timer=0;if(tip)tip.hidden=true};
function show(el){if(!tip){tip=document.createElement('div');tip.className='tipx';tip.setAttribute('role','tooltip');document.body.appendChild(tip)}
 tip.textContent=el.getAttribute('title');tip.hidden=false;const r=el.getBoundingClientRect(),w=Math.min(300,innerWidth-16);tip.style.width=w+'px';
 const h=tip.offsetHeight;let top=r.top-h-8;if(top<8)top=r.bottom+8;tip.style.top=Math.round(top)+'px';tip.style.left=Math.round(Math.min(Math.max(8,r.left+r.width/2-w/2),innerWidth-w-8))+'px';shownAt=Date.now()}
document.addEventListener('pointerdown',e=>{hide();if(e.pointerType!=='touch')return;const el=e.target.closest&&e.target.closest(SEL);if(!el||!el.getAttribute('title'))return;
 x0=e.clientX;y0=e.clientY;timer=setTimeout(()=>show(el),500)},true);
document.addEventListener('pointermove',e=>{if(timer&&Math.hypot(e.clientX-x0,e.clientY-y0)>10)hide()},true);
for(const k of['pointercancel','scroll'])document.addEventListener(k,hide,true);
document.addEventListener('pointerup',()=>{if(timer){clearTimeout(timer);timer=0}},true);
document.addEventListener('click',e=>{if(shownAt&&Date.now()-shownAt<1500&&e.target.closest&&e.target.closest(SEL)){e.preventDefault();e.stopPropagation();shownAt=0;setTimeout(hide,1800)}},true);
