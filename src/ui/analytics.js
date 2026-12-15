/* Скрытая статистика партии (для разработчиков): запись в архив браузера, отправка в базу артефакта Claude (anDb), панель F9. */
import {S} from '../state/store.js';
import {hooks} from '../rules/hooks.js';
import {AN} from '../rules/stats.js';
import {fmt,worth} from '../rules/math.js';
import {cells} from '../data/cells.js';
import {archPush,archRead} from '../state/save.js';
import {$,esc} from './dom.js';
import {PLATFORM} from '../data/flags.js';
/* dev analytics: hidden */
export function anRec(fin){const a=AN();if(!a)return null;const r=[...S.ps].sort((x,y)=>(x.out-y.out)||worth(y)-worth(x));
 return{id:a.id,v:a.v,t0:a.t0,t1:Date.now(),fin:!!fin,lim:a.lim,names:a.names,rounds:S.round,
  players:S.ps.map(q=>({bot:q.bot,cash:q.cash,worth:q.out?0:worth(q),cos:Object.values(S.own).filter(o=>o.o===q.id).length,place:r.indexOf(q)+1,out:q.out})),
  winner:fin?r[0].id:null,st:a.st,land:a.land,rentCell:a.rentCell,buys:a.buys,au:a.au,ev:a.ev,wr:a.wr}}
export function anArchive(fin){const rec=anRec(fin);if(!rec)return;const a=S.an;
 archPush(rec,{pn:a.ps.map(x=>x.n),L:a.L});
 anSend(rec)}
export function anon(L,ps){const nm=ps.map((q,k)=>[q.n,(q.bot?'Бот':'Игрок')+(k+1)]).filter(x=>x[0]).sort((x,y)=>y[0].length-x[0].length);return L.map(t=>{nm.forEach(([n,l])=>{t=t.split(n).join(l)});return t})}
let anDb=null,anBusy=false;
if(!PLATFORM)(async()=>{for(let k=0;k<20&&!(window.claude&&window.claude.use);k++)await new Promise(r=>setTimeout(r,250));try{if(window.claude&&window.claude.use)anDb=await window.claude.use('db')}catch(e){anDb=null}})();
export async function anSend(rec){if(!anDb||anBusy)return;anBusy=true;try{await anDb.doc('games/'+rec.id).set(Object.assign({},rec,{L:(S&&S.an?anon(S.an.L.slice(-400),S.an.ps):[])}))}catch(e){}anBusy=false}
export function devPanel(){const arr=archRead();
 const fin=arr.filter(g=>g.fin),avgR=fin.length?Math.round(fin.reduce((s,g)=>s+g.rounds,0)/fin.length):0;
 const botW=fin.filter(g=>g.players[g.winner]&&g.players[g.winner].bot).length;
 const land=Array(48).fill(0),rent=Array(48).fill(0);arr.forEach(g=>{g.land.forEach((v,i)=>land[i]+=v);g.rentCell.forEach((v,i)=>rent[i]+=v)});
 const top=rent.map((v,i)=>[i,v]).filter(x=>x[1]>0).sort((x,y)=>y[1]-x[1]).slice(0,8);
 $('mbody').innerHTML=`<h2>Статистика (разработчик)</h2><p class="hint">Партий в архиве этого браузера: ${arr.length}, завершённых: ${fin.length}. Средняя длина: ${avgR} кругов. Боты выиграли: ${botW} из ${fin.length}. База игры: ${anDb?'подключена':'недоступна'}.</p>
 <p><b>Самые доходные клетки</b><br>${top.map(([i,v])=>esc(cells[i].n.replace('­',''))+' '+fmt(v)).join(', ')||'нет данных'}</p>
 <table><tbody>${arr.slice(0,12).map(g=>`<tr><td>${new Date(g.t0).toLocaleString('ru-RU',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}</td><td>${g.rounds} кр.</td><td>${g.fin?'победил '+esc((g.pn||[])[g.winner]||'?'):'не закончена'}${g.players.some(x=>!x.bot&&x.out)?' · человек выбыл в '+(g.st[g.players.findIndex(x=>!x.bot&&x.out)]||{}).outR+' кр.':''}</td></tr>`).join('')}</tbody></table>
 <div class="acts" style="margin-top:12px"><button class="alt" id="devX">Закрыть</button></div>`;
 $('modal').hidden=false;$('devX').onclick=()=>hooks.modalClose();}
