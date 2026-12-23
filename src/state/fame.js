/* Зал славы (bm-fame): накопленные очки людей на этом устройстве. Правило начисления итогов вынесено из over(). */
import {jsonGet,jsonSet,rawGet,rawSet,rawDel} from './storage.js';
import {archRead} from './save.js';
import {worth} from '../rules/math.js';
import {FEAT_KEYS,zeroFeats,featsOf} from '../rules/feats.js';
import {medalsOf} from '../rules/medals.js';
import {tokensFor,tokAdd} from './tokens.js';
export const fameLoad=()=>jsonGet('bm-fame',{});
export const fameSave=f=>{jsonSet('bm-fame',f)};
export const fkey=n=>n.trim().toLowerCase();
/* новичок: на устройстве нет ни одной доигранной партии. Архив bm-arch считает и партии только с ботами (в зале славы они в счётчик games не идут) */
export const isNewbie=()=>!archRead().some(x=>x&&x.fin)&&!Object.values(fameLoad()).some(x=>x&&x.games>0);
/* запись зала славы с подвигами (feats) и победой над ботом (botWin): у старых записей их нет, читаются как нули */
export const fameNorm=x=>Object.assign({},x,{feats:Object.assign(zeroFeats(),x.feats&&typeof x.feats==='object'&&!Array.isArray(x.feats)?x.feats:{}),botWin:x.botWin?1:0});
export const fameOf=n=>fameNorm(fameLoad()[fkey(n)]||{name:n,total:0,wins:0,games:0});
/* применение строки итога к записи: row.nl - партия с ботами (лига и счётчики партий не меняются), иначе накопленное, партия, победа и подвиги */
export function fameApply(x,row,won){const r=fameNorm(x);if(row.botWin)r.botWin=1;if(row.nl)return r;
 r.total+=row.add;r.games++;if(won)r.wins++;for(const k of FEAT_KEYS)r.feats[k]+=row.feats&&row.feats[k]||0;return r}
/* новые медали: номера, которых не было до партии */
export const medalsNew=(a,b)=>{const had=new Set(medalsOf(a).filter(m=>m.got).map(m=>m.id));return medalsOf(b).filter(m=>m.got&&!had.has(m.id)).map(m=>m.id)};
const GUEST_NEW={},GUEST_TOK={};export const fameGuestNew=mark=>GUEST_NEW[mark]||[];
/* сколько жетонов гость получил на самом деле (предел на сутки мог урезать) */
export const fameGuestTok=mark=>GUEST_TOK[mark]||null;
/* в лигу засчитывается только партия, где за столом минимум два человека (9и) */
export const fameCounted=r=>r.filter(q=>!q.bot).length>=2;
/* добавление к накопленному: капитал (для выбывшего 0); победителю-человеку +30% (только зачёт лиг), r отсортирован, победитель первый */
export const WIN_BONUS=1.3;
export const fameAdd=(q,k,r)=>{const add=q.out?0:worth(q);return k===0&&!q.bot&&r.some(p=>p!==q&&!p.bot)?Math.round(add*WIN_BONUS):add};
/* ведущий (или одиночная игра): записывает итоги партии всем людям, возвращает строки {id,add,was} для окна итога.
   seats: список мест комнаты (или null вне сети), me: номер игрока на этом устройстве */
export function fameRecord(r,seats,me,ctx){const f=fameLoad(),rows=[],counted=fameCounted(r),hasBot=r.some(p=>p.bot);if(!r.some(p=>!p.bot))return rows;
  r.forEach((q,k)=>{if(q.bot)return;const key=fkey(q.name),x=fameNorm(f[key]||{name:q.name,total:0,wins:0,games:0}),won=k===0&&!q.out,local=!seats||q.id===me,
    row={id:q.id,add:0,was:x.total,bonus:false,nl:!counted};
    if(counted){const add=fameAdd(q,k,r),seat=seats?seats.find(s=>s&&s.pid===q.id):null;row.add=add;row.was=seat&&q.id!==me?seat.total||0:x.total;row.bonus=k===0&&!q.out&&add>0;
      row.feats=featsOf(q,k,ctx&&ctx.an,ctx&&ctx.limit);if(seat)seat.total=row.was+add}
    row.botWin=won&&hasBot?1:0;const amt=tokensFor(won,counted);row.tok=local?tokAdd(amt):counted?amt:0;row.cut=local&&row.tok<amt;
    const y=fameApply(x,row,k===0);y.name=q.name;row.nm=medalsNew(x,y);f[key]=y;rows.push(row)});
  fameSave(f);return rows}
/* гость по сети записывает себе только свою строку, один раз на партию (метка в sessionStorage) */
export function fameGuest(q,row,won,mark){if(rawGet('bm-famed','session')===mark)return false;rawSet('bm-famed',mark,'session');
  const f=fameLoad(),key=fkey(q.name),x=fameNorm(f[key]||{name:q.name,total:0,wins:0,games:0}),y=fameApply(x,row,won);y.name=q.name;GUEST_NEW[mark]=medalsNew(x,y);
  if(row.tok){const got=tokAdd(row.tok);GUEST_TOK[mark]={got,cut:got<row.tok}}f[key]=y;fameSave(f);return true}
/* Сброс результата игрока (9р-2): стирает запись зала славы по имени (всего, партии, победы и всё, что в ней лежит; медали считаются из неё) и жетоны этого устройства.
   Не трогает имя, настройки, аватар, фишку, косметику, записи других имён и сохранённую партию. Возвращает true, если запись была.
   Суточный счётчик жетонов лежит внутри bm-tokens (поле dayGot), поэтому стирается вместе с балансом. */
export const TOKEN_KEYS=['bm-tokens'];
export function resetFame(name){const f=fameLoad(),k=fkey(String(name||'')),had=Object.prototype.hasOwnProperty.call(f,k);
  if(had){delete f[k];fameSave(f)}for(const key of TOKEN_KEYS)rawDel(key);return had}
