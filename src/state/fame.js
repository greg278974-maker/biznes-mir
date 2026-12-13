/* Зал славы (bm-fame): накопленные очки людей на этом устройстве. Правило начисления итогов вынесено из over(). */
import {jsonGet,jsonSet,rawGet,rawSet} from './storage.js';
import {worth} from '../rules/math.js';
export const fameLoad=()=>jsonGet('bm-fame',{});
export const fameSave=f=>{jsonSet('bm-fame',f)};
export const fkey=n=>n.trim().toLowerCase();
export const fameOf=n=>fameLoad()[fkey(n)]||{name:n,total:0,wins:0,games:0};
/* ведущий (или одиночная игра): записывает итоги партии всем людям, возвращает строки {id,add,was} для окна итога.
   seats: список мест комнаты (или null вне сети), me: номер игрока на этом устройстве */
export function fameRecord(r,seats,me){const f=fameLoad(),rows=[];
  r.forEach((q,k)=>{if(q.bot)return;const key=fkey(q.name),x=f[key]||{name:q.name,total:0,wins:0,games:0},add=q.out?0:worth(q),seat=seats?seats.find(s=>s&&s.pid===q.id):null,was=seat&&q.id!==me?seat.total||0:x.total;
    if(seat)seat.total=was+add;x.total+=add;x.games++;if(k===0)x.wins++;x.name=q.name;f[key]=x;rows.push({id:q.id,add,was})});
  fameSave(f);return rows}
/* гость по сети записывает себе только свою строку, один раз на партию (метка в sessionStorage) */
export function fameGuest(q,row,won,mark){if(rawGet('bm-famed','session')===mark)return false;rawSet('bm-famed',mark,'session');
  const f=fameLoad(),key=fkey(q.name),x=f[key]||{name:q.name,total:0,wins:0,games:0};x.total+=row.add;x.games++;if(won)x.wins++;f[key]=x;fameSave(f);return true}
