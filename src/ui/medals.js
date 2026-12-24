/* Значки медалей (этапы 9о и 9р): общий вид для карточки игрока и профиля. Две строки: путь (партии, победы, лиги) и подвиги (по значку на подвиг, высший полученный тир).
   Без записи в состояние. rec - запись зала славы {games,wins,total,feats,botWin}; у соперника по сети только лиги. */
import {medalsOf,FEAT_MEDALS} from '../rules/medals.js';
import {esc} from './dom.js';
import {emblem} from './fame.js';
import {BAD,sprite} from './cosmetics.js';
import {infoBox} from './dialogs.js';
const TN={bronze:'бронза',silver:'серебро',gold:'золото'};
/* знамя за подвиг: картинка banners/{ключ}-{степень}; у победы над ботом одна степень. Не загрузилась - прежний кружок с цифрой */
const banner=m=>{const id=m.kind==='bot'?'bot-gold':m.kind==='feat'?m.fk+'-'+m.tier:'';return id&&!BAD['banners/'+id]?sprite('banners',id,236,320):''};
export function medalHtml(m,nw){const bn=banner(m);const inner=m.kind==='league'?(emblem(m.n)||'<i>'+(m.n+1)+'</i>'):m.kind==='bot'?'<i>Б</i>':m.kind==='feat'?'<i>'+m.n+'</i>':'<i>'+m.n+'</i>';
 const tip=m.got?m.label+(m.kind==='feat'?' ('+TN[m.tier]+')':''):m.hint;
 return'<span class="mdl'+(m.got?' got':'')+(nw?' new':'')+'" data-tier="'+m.tier+'"'+(m.kind==='feat'||m.kind==='bot'?' data-fk="'+(m.fk||'bot')+'" data-v="'+(m.kind==='bot'?+m.got:m.val||0)+'" role="button" tabindex="0"':'')+' title="'+esc(tip)+'" aria-label="'+esc((m.got?'Медаль: ':'Закрыта: ')+tip)+'"><span class="md'+(bn?' bnr':'')+'">'+(bn||inner)+'</span><small>'+esc(m.label)+'</small></span>'}
/* один значок на подвиг: высший полученный тир, а если нет - бронза закрытой; победа над ботом отдельным значком */
export function featBadges(ms){const by={},out=[];for(const m of ms.filter(x=>x.kind==='feat')){const b=by[m.fk];if(!b||m.got)by[m.fk]=m}
 for(const k in by)out.push(by[k]);const bot=ms.find(x=>x.kind==='bot');if(bot)out.push(bot);
 return out.map((m,i)=>[m,i]).sort((a,b)=>(b[0].got-a[0].got)||a[1]-b[1]).map(x=>x[0])}
/* limit - сколько значков подвигов показать; остальные сворачиваются в «ещё N» */
export function medalRows(rec,limit){if(!rec)return'';const ms=medalsOf(rec),path=ms.filter(m=>m.kind==='games'||m.kind==='wins'||m.kind==='league'),ft=featBadges(ms);
 let h='<div class="pcm">'+path.map(m=>medalHtml(m)).join('')+'</div>';
 if(ft.length){const shown=limit&&ft.length>limit?ft.slice(0,limit-1):ft,rest=ft.length-shown.length;
  h+='<div class="pcm pcf'+(limit?' l':'')+'">'+shown.map(m=>medalHtml(m)).join('')+(rest?'<span class="mdl more" title="'+esc(ft.slice(shown.length).map(m=>m.label).join(', '))+'"><span class="md"><i>+'+rest+'</i></span><small>ещё '+rest+'</small></span>':'')+'</div>'}
 return h}
/* ===== пояснения к знамёнам: нажатие на любое знамя открывает окно, что оно значит и сколько осталось до степеней ===== */
const ABOUT={
 monopolies:['Соберите все компании одной отрасли. Аренда в ней удваивается, и можно строить дома.','Отраслей собрано'],
 build5:['Доведите компанию до пятого уровня: четыре дома, затем отель.','Отелей построено'],
 bargains:['Выиграйте аукцион дешевле 60% цены компании.','Дешёвых покупок на аукционе'],
 deals:['Договаривайтесь с соперниками: считается каждая заключённая сделка.','Сделок заключено'],
 grit:['Победите в партии, где у вас хоть раз оставалось меньше $100 000 наличными.','Таких побед'],
 fast:['Победите в партии не длиннее 12 кругов. Подходят блиц, быстрая и обычная партии.','Таких побед'],
 clean:['Победите, не заключив за партию ни одной сделки.','Таких побед'],
 bot:['Выиграйте партию, в которой за столом был хотя бы один бот.','']};
const pic=(id,on)=>'<span class="md bnr'+(on?'':' off')+'">'+(BAD['banners/'+id]?'':sprite('banners',id,236,320))+'</span>';
function bannerInfo(fk,v){const f=FEAT_MEDALS.find(x=>x[0]===fk),[text,cnt]=ABOUT[fk];let h='<h2>'+(f?f[1]:'Первая победа')+'</h2><p>'+text+'</p>';
 if(f){const next=f[2].find(n=>v<n);h+='<div class="bni">'+['bronze','silver','gold'].map((t,k)=>'<div class="'+(v>=f[2][k]?'got':'')+'">'+pic(fk+'-'+t,v>=f[2][k])+'<b>'+['Бронза','Серебро','Золото'][k]+'</b><small>'+(v>=f[2][k]?'получено':'нужно '+f[2][k])+'</small></div>').join('')+'</div><p class="bnp">'+cnt+': <b>'+v+'</b>. '+(next?'До следующей степени осталось '+(next-v)+'.':'Все степени получены.')+'</p>'}
 else h+='<div class="bni one"><div class="'+(v?'got':'')+'">'+pic('bot-gold',!!v)+'<small>'+(v?'получено':'ещё не получено')+'</small></div></div>';
 infoBox(h)}
/* все знамёна списком: с телефона, где на главном экране для картинок мало места */
export function bannerList(rec){infoBox('<h2>Знамёна</h2><p class="hint">Нажмите на знамя, чтобы узнать, за что его дают.</p><div class="bnl">'+featBadges(medalsOf(rec)).map(m=>medalHtml(m)).join('')+'</div>')}
const hit=e=>{const m=e.target.closest&&e.target.closest('.mdl[data-fk]');if(!m)return;e.preventDefault();e.stopPropagation();bannerInfo(m.dataset.fk,+m.dataset.v)};
document.addEventListener('click',hit,true);document.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')hit(e)},true);
