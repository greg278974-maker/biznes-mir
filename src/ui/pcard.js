/* Этап 9о: карточка игрока по нажатию на строку в списке «Игроки» (#psum .pc и #players .pl). Только чтение: партию клик не меняет.
   Свою строку открывает профиль (profile), чужую - playerCard. Окно живёт в тех же #modal/#mbody (при ожидании ответа и в конце партии - в #peek). */
import {S,NET} from '../state/store.js';
import {hooks} from '../rules/hooks.js';
import {fmt,cur,worth,shareVal} from '../rules/math.js';
import {tradesLeft} from '../rules/trade.js';
import {medalsOf} from '../rules/medals.js';
import {cells} from '../data/cells.js';
import {G} from '../data/board.js';
import {fameOf} from '../state/fame.js';
import {$,esc} from './dom.js';
import {MQ,myTurn,viewer} from './common.js';
import {ava,titleNo,leagueLine,emblem,titleBar} from './fame.js';
import {modalClose,waiting} from './dialogs.js';
import {peekClose} from './cards.js';
import {tradeUI} from './trade.js';
import {profile} from './panels.js';
/* накопленное и (за одним устройством) партии и победы; по сети у соперника известно только накопленное из места комнаты */
export function recOf(q){if(q.bot)return null;
 if(NET.on&&q.id!==NET.me){const s=NET.seats&&NET.seats.list&&NET.seats.list.find(x=>x&&x.pid===q.id);return{total:s&&Number.isFinite(s.total)?s.total:0}}
 const f=fameOf(q.name);return{total:f.total,games:f.games,wins:f.wins}}
const row=(k,v)=>'<span>'+k+'</span><b class="num">'+v+'</b>';
function medalHtml(m){const inner=m.kind==='league'?(emblem(m.n)||'<i>'+(m.n+1)+'</i>'):'<i>'+m.n+'</i>';
 return'<span class="mdl'+(m.got?' got':'')+'" data-tier="'+m.tier+'" title="'+esc(m.got?m.label:m.hint)+'" aria-label="'+esc((m.got?'Медаль: ':'Закрыта: ')+(m.got?m.label:m.hint))+'"><span class="md">'+inner+'</span><small>'+esc(m.label)+'</small></span>'}
export function playerCard(q){if(!S||!q)return;const over_=!!waiting()||S.over,box=over_?$('peek'):$('mbody'),rec=recOf(q);
 const mine=Object.entries(S.own).filter(([,o])=>o.o===q.id),br=mine.reduce((s,[,o])=>s+o.br,0),mg=mine.filter(([,o])=>o.m).length,sh=Object.values(q.sh||{}).reduce((s,n)=>s+n,0);
 const an=S.an&&S.an.st&&S.an.st[q.id],t=rec?titleBar(rec.total):null,n=titleNo(q);
 const chips=mine.slice(0,18).map(([i,o])=>'<span class="cp'+(o.m?' mg':'')+'" title="'+esc(cells[i].n.replace('­',''))+'"><i style="background:'+G[cells[i].g].c+'"></i>'+esc(hooks.abbr(cells[i])||'')+'</span>').join('')+(mine.length>18?'<span class="cp">+'+(mine.length-18)+'</span>':'');
 const st=q.out?'выбыл':q.jail?'на проверке':'',
 head='<div class="pch">'+ava(q,n,MQ.matches?64:96)+'<div>'+(q.bot?'<p class="lg"><span class="botm">Бот</span></p>':'<p class="lg"><b>'+leagueLine(t.n)+'</b></p><p>Всего: <b class="num">'+fmt(rec.total)+'</b></p>'+(Number.isFinite(rec.games)?'<p>Партий: '+rec.games+', побед: '+rec.wins+'</p>':'')+t.bar+'<p class="hint">'+t.to+'</p>')+'</div></div>',
 grid='<div class="pcg">'+row('Деньги',fmt(q.cash))+row('Капитал',fmt(worth(q)))+row('Компаний / филиалов',mine.length+' / '+br)+row('Акции',sh?sh+' шт · '+fmt(shareVal(q)):'нет')+(mg?row('Заложено',mg):'')+(q.cash<0?row('Долг',fmt(-q.cash)):'')+(an?row('Аренда: уплачено / получено',fmt(an.rentPaid)+' / '+fmt(an.rentGot)):'')+(st?row('Статус',st):'')+'</div>',
 md=rec?'<div class="pcm">'+medalsOf(rec).map(medalHtml).join('')+'</div>':'';
 const p=cur(),can=!over_&&myTurn()&&q!==p&&!q.out&&q!==(NET.on?S.ps[NET.me]:p)&&(S.phase==='roll'||S.phase==='end')&&!(S.debts&&S.debts.length)&&tradesLeft()>0;
 const h='<h2>'+esc(q.name)+'</h2><div class="pcd">'+head+grid+(chips?'<div class="pco">'+chips+'</div>':'')+md+'</div><div class="dfoot">'+(can?'<button class="gold" id="pcTr" style="width:100%;margin-top:10px">Предложить сделку</button>':'')+'<button class="alt" id="'+(over_?'peekX':'mclose')+'" style="width:100%;margin-top:8px">Закрыть</button></div>';
 if(over_){box.innerHTML='<div class="dlg pcard" role="dialog">'+h+'</div>';box.hidden=false;$('peekX').onclick=peekClose}else{$('modal').dataset.kind='';box.innerHTML='<div class="pcard">'+h+'</div>';$('modal').hidden=false;$('mclose').onclick=modalClose}
 if(can)$('pcTr').onclick=()=>tradeUI(p,q)}
function open(el){if(!S)return;const q=S.ps.find(x=>x.id===+el.dataset.pid);if(!q)return;q===viewer()?profile():playerCard(q)}
document.addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('#psum [data-pid],#players [data-pid]');if(!el||e.target.closest('button'))return;open(el)});
document.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const el=e.target.closest&&e.target.closest('#psum [data-pid],#players [data-pid]');if(!el||e.target!==el)return;e.preventDefault();open(el)});
