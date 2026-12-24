/* 9ц: плашки событий бота и объявление хода. Только вид: правила и журнал не меняются, строки берутся из журнала через hooks.logged.
   plaqueOf - чистая функция (тесты в Node): по строке журнала решает, нужна ли плашка, и пишет её текст для человека. */
import {S,NET} from '../state/store.js';
import {hooks} from '../rules/hooks.js';
import {cells} from '../data/cells.js';
import {ms,paceBonus,paceSkip} from './pace.js';
export const PL={until:0,t:0,at:0,tk:0,key:''};
const ACT=[/^ покупает /,/ строит /,/^ продаёт (дом|отель): /,/^ закладывает /,/^ выкупает /,/^ платит .+ аренду /,/^ предлагает сделку /,/^ отклоняет сделку/,/^ сообщает в налоговую /,/^ платит .+ за приём/,/^ включает «Двойную аренду»/,/^ нанимает юриста/,/^ замораживает /,/^ предлагает .+ (продать|купить) /,/^ отправляется на налоговую проверку/,/^ получает приём /];
/* names: имена игроков; bots: множество имён ботов; humans: имена людей */
export function plaqueOf(text,names,bots,humans){
 let who=names.filter(n=>text.startsWith(n)).sort((a,b)=>b.length-a.length)[0],rest=who?text.slice(who.length):'';
 const tax=cells.filter(c=>c.t==='tax').map(c=>c.n.replace('­',''));
 let ok=false;
 if(who&&bots.has(who)){ok=ACT.some(r=>r.test(rest))||tax.some(n=>rest.startsWith(': '+n+' '))}
 else if(/^Сделка: /.test(text)||/^Налоговая проверка у самого богатого: /.test(text)){const n=names.find(n=>text.includes(n)&&bots.has(n));ok=!!n}
 if(!ok)return null;
 let hit=false,t=text;
 for(const h of humans){if(who===h)continue;if(!t.includes(h))continue;hit=true;
  t=t.replace(' платит '+h+' аренду',' платит вам аренду').replace('предлагает сделку '+h,'предлагает вам сделку').replace('про '+h,'про вас').replace('замораживает '+h,'замораживает вас').replace('предлагает '+h+' ','предлагает вам ').replace('Сделка: '+h,'Сделка: вы')}
 return{txt:t,hit}}
export const plaqueBusy=()=>Date.now()<PL.until;
/* на компьютере плашка встаёт точно на строку события (#msg) в центре и прячет её на время показа; на телефоне лежит над нижней панелью хода */
function el(){let e=document.getElementById('plq');const mid=document.querySelector('.board .mid');if(!e){e=document.createElement('div');e.id='plq';e.setAttribute('role','status');e.hidden=true}const host=matchMedia('(max-width:700px)').matches||!mid?document.body:mid;if(e.parentNode!==host)host.appendChild(e);return e}
function plqPlace(e){const m=document.getElementById('msg');if(e.parentNode===document.body){const d=document.getElementById('turnT');const top=d?d.getBoundingClientRect().top:innerHeight-120;e.style.cssText='bottom:'+Math.round(innerHeight-top+8)+'px';return}
 if(!m)return;e.style.cssText='left:'+(m.offsetLeft+m.offsetWidth/2)+'px;top:'+m.offsetTop+'px;width:'+m.offsetWidth+'px;min-height:'+m.offsetHeight+'px'}
export function plaqueHide(){clearTimeout(PL.t);PL.until=0;const e=document.getElementById('plq');if(e){e.hidden=true;e.classList.remove('hit')}document.body.classList.remove('plq-on')}
export function plaqueShow(txt,hit){const e=el();e.textContent=txt;e.classList.toggle('hit',!!hit);e.hidden=false;plqPlace(e);document.body.classList.add('plq-on');const d=ms(1800)+(hit?600:0);PL.until=Date.now()+d;clearTimeout(PL.t);PL.t=setTimeout(plaqueHide,d);if(hit)paceBonus()}
export function plaqueLog(t){if(!S||S.over||typeof document==='undefined')return;if(NET.on&&!NET.host)return;
 const bots=new Set(S.ps.filter(q=>q.bot).map(q=>q.name)),humans=S.ps.filter(q=>!q.bot&&!q.out).map(q=>q.name);
 const r=plaqueOf(t,S.ps.map(q=>q.name),bots,humans);if(r)plaqueShow(r.txt,r.hit)}
/* объявление хода: на 900 мс (по темпу) крупная подпись по центру поля и подсветка карточки игрока; повторно для того же хода не показывается */
export function announceTurn(){if(!S||S.over||S.phase!=='roll'||typeof document==='undefined')return;
 const key=(S.gid||0)+':'+S.round+':'+S.turn;if(PL.key===key)return;PL.key=key;
 const p=S.ps[S.turn];if(!p||p.out)return;const host=document.querySelector('.board .mid')||document.querySelector('.board');if(!host)return;
 let a=document.getElementById('annc');if(!a){a=document.createElement('div');a.id='annc';a.setAttribute('role','status');host.appendChild(a)}else if(a.parentNode!==host)host.appendChild(a);
 const mine=!p.bot&&(!NET.on||p.id===NET.me);/* «Ходит: » рисует CSS (::before): в тексте узла его нет, поэтому подпись хода в DOM остаётся одна (#turnT, скрыт на время объявления) */
 a.dataset.pre=mine?'':'Ходит: ';a.textContent=mine?'Ваш ход':p.name;a.style.setProperty('--c',p.col||'#d4a63a');a.hidden=false;document.body.classList.add('annc-on');
 const card=document.querySelector('#psum .pc[data-pid="'+p.id+'"]');if(card)card.classList.add('pc-flash');
 clearTimeout(announceTurn.t);announceTurn.t=setTimeout(()=>{a.hidden=true;document.body.classList.remove('annc-on');document.querySelectorAll('.pc-flash').forEach(c=>c.classList.remove('pc-flash'))},ms(900))}
export const announceBusy=()=>!!document.getElementById('annc')&&!document.getElementById('annc').hidden;
/* нажатие на поле во время паузы бота пропускает текущую паузу; окна с ответом игрока лежат вне поля и не затрагиваются */
if(typeof document!=='undefined')document.addEventListener('click',e=>{if(!S||S.over||!e.target.closest||!e.target.closest('#board'))return;if(paceSkip())plaqueHide()},true);
