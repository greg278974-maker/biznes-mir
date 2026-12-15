/* Медали (этап 9о): только отображение, ничего нового не хранится. Считаются из записи зала славы {games,wins,total}.
   Без DOM. Если games или wins не заданы (соперник по сети, пока в местах комнаты нет этих данных), медали за партии и победы не возвращаются.
   TODO net-fame: добавить games/wins в места комнаты, тогда у соперника по сети появятся и они. */
import {TITLES} from '../data/game.js';
import {titleIdx,fmt} from './math.js';
export const MEDAL_STEPS=[[1,'b1','bronze'],[10,'b2','silver'],[50,'b3','gold']];
const pl=(n,a,b,c)=>n%10===1&&n%100!==11?a:n%10>=2&&n%10<=4&&(n%100<10||n%100>=20)?b:c;
export function medalsOf(rec){const r=rec||{},out=[];
 if(Number.isFinite(r.games))for(const[n,,tier]of MEDAL_STEPS)out.push({id:'g'+n,kind:'games',tier,n,got:r.games>=n,label:n+' '+pl(n,'партия','партии','партий'),hint:'Сыграть '+n+' '+pl(n,'партию','партии','партий')});
 if(Number.isFinite(r.wins))for(const[n,,tier]of MEDAL_STEPS)out.push({id:'w'+n,kind:'wins',tier,n,got:r.wins>=n,label:n+' '+pl(n,'победа','победы','побед'),hint:'Выиграть '+n+' '+pl(n,'партию','партии','партий')});
 const t=titleIdx(Number.isFinite(r.total)?r.total:0);
 TITLES.forEach(([from,name],k)=>out.push({id:'l'+k,kind:'league',tier:'league',n:k,got:t>=k,label:'Лига '+(k+1),hint:'Накопить '+fmt(from)+': '+name}));
 return out}
