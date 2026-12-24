/* Значки медалей (этапы 9о и 9р): общий вид для карточки игрока и профиля. Две строки: путь (партии, победы, лиги) и подвиги (по значку на подвиг, высший полученный тир).
   Без записи в состояние. rec - запись зала славы {games,wins,total,feats,botWin}; у соперника по сети только лиги. */
import {medalsOf} from '../rules/medals.js';
import {esc} from './dom.js';
import {emblem} from './fame.js';
import {BAD,sprite} from './cosmetics.js';
const TN={bronze:'бронза',silver:'серебро',gold:'золото'};
/* знамя за подвиг: картинка banners/{ключ}-{степень}; у победы над ботом одна степень. Не загрузилась - прежний кружок с цифрой */
const banner=m=>{const id=m.kind==='bot'?'bot-gold':m.kind==='feat'?m.fk+'-'+m.tier:'';return id&&!BAD['banners/'+id]?sprite('banners',id,236,320):''};
export function medalHtml(m,nw){const bn=banner(m);const inner=m.kind==='league'?(emblem(m.n)||'<i>'+(m.n+1)+'</i>'):m.kind==='bot'?'<i>Б</i>':m.kind==='feat'?'<i>'+m.n+'</i>':'<i>'+m.n+'</i>';
 const tip=m.got?m.label+(m.kind==='feat'?' ('+TN[m.tier]+')':''):m.hint;
 return'<span class="mdl'+(m.got?' got':'')+(nw?' new':'')+'" data-tier="'+m.tier+'" title="'+esc(tip)+'" aria-label="'+esc((m.got?'Медаль: ':'Закрыта: ')+tip)+'"><span class="md'+(bn?' bnr':'')+'">'+(bn||inner)+'</span><small>'+esc(m.label)+'</small></span>'}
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
