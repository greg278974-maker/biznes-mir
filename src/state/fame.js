/* Зал славы (bm-fame): накопленные очки людей на этом устройстве. Правило начисления итогов вынесено из over(). */
import {jsonGet,jsonSet,rawGet,rawSet,rawDel} from './storage.js';
import {worth} from '../rules/math.js';
export const fameLoad=()=>jsonGet('bm-fame',{});
export const fameSave=f=>{jsonSet('bm-fame',f)};
export const fkey=n=>n.trim().toLowerCase();
export const fameOf=n=>fameLoad()[fkey(n)]||{name:n,total:0,wins:0,games:0};
/* в лигу засчитывается только партия, где за столом минимум два человека (9и) */
export const fameCounted=r=>r.filter(q=>!q.bot).length>=2;
/* добавление к накопленному: капитал (для выбывшего 0); победителю-человеку +30% (только зачёт лиг), r отсортирован, победитель первый */
export const WIN_BONUS=1.3;
export const fameAdd=(q,k,r)=>{const add=q.out?0:worth(q);return k===0&&!q.bot&&r.some(p=>p!==q&&!p.bot)?Math.round(add*WIN_BONUS):add};
/* ведущий (или одиночная игра): записывает итоги партии всем людям, возвращает строки {id,add,was} для окна итога.
   seats: список мест комнаты (или null вне сети), me: номер игрока на этом устройстве */
export function fameRecord(r,seats,me){const f=fameLoad(),rows=[];if(!fameCounted(r))return rows;
  r.forEach((q,k)=>{if(q.bot)return;const key=fkey(q.name),x=f[key]||{name:q.name,total:0,wins:0,games:0},add=fameAdd(q,k,r),seat=seats?seats.find(s=>s&&s.pid===q.id):null,was=seat&&q.id!==me?seat.total||0:x.total;
    if(seat)seat.total=was+add;x.total+=add;x.games++;if(k===0)x.wins++;x.name=q.name;f[key]=x;rows.push({id:q.id,add,was,bonus:k===0&&!q.out&&add>0})});
  fameSave(f);return rows}
/* гость по сети записывает себе только свою строку, один раз на партию (метка в sessionStorage) */
export function fameGuest(q,row,won,mark){if(rawGet('bm-famed','session')===mark)return false;rawSet('bm-famed',mark,'session');
  const f=fameLoad(),key=fkey(q.name),x=f[key]||{name:q.name,total:0,wins:0,games:0};x.total+=row.add;x.games++;if(won)x.wins++;f[key]=x;fameSave(f);return true}
/* Сброс результата игрока (9р-2): стирает запись зала славы по имени (всего, партии, победы и всё, что в ней лежит; медали считаются из неё) и жетоны этого устройства.
   Не трогает имя, настройки, аватар, фишку, косметику, записи других имён и сохранённую партию. Возвращает true, если запись была.
   TODO 9р: когда появятся суточный счётчик жетонов и другие ключи жетонов, добавить их в TOKEN_KEYS. */
export const TOKEN_KEYS=['bm-tokens'];
export function resetFame(name){const f=fameLoad(),k=fkey(String(name||'')),had=Object.prototype.hasOwnProperty.call(f,k);
  if(had){delete f[k];fameSave(f)}for(const key of TOKEN_KEYS)rawDel(key);return had}
