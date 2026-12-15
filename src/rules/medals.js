/* Медали (этап 9о): только отображение, ничего нового не хранится. Считаются из записи зала славы {games,wins,total}.
   Без DOM. Если games или wins не заданы (соперник по сети, пока в местах комнаты нет этих данных), медали за партии и победы не возвращаются.
   TODO net-fame: добавить games/wins в места комнаты, тогда у соперника по сети появятся и они. */
import {TITLES} from '../data/game.js';
import {titleIdx,fmt} from './math.js';
export const MEDAL_STEPS=[[1,'b1','bronze'],[10,'b2','silver'],[50,'b3','gold']];
const pl=(n,a,b,c)=>n%10===1&&n%100!==11?a:n%10>=2&&n%10<=4&&(n%100<10||n%100>=20)?b:c;
/* подвиги (этап 9р): ключ счётчика rec.feats, название, пороги бронза/серебро/золото, что нужно (шаблон {n}) */
export const FEAT_MEDALS=[
 ['monopolies','Монополист',[1,5,20],'Собрать полный сектор: {n} раз'],
 ['build5','Застройщик',[1,5,20],'Довести компанию до 5 филиалов: {n} раз'],
 ['bargains','Аукционщик',[1,5,20],'Выиграть аукцион дешевле 60% цены: {n} раз'],
 ['deals','Дипломат',[3,15,50],'Заключить сделок с игроками: {n}'],
 ['grit','Железные нервы',[1,5,15],'Победить, опускаясь ниже $100 000: {n} раз'],
 ['fast','Скоростник',[1,5,15],'Выиграть быструю партию (12 кругов): {n} раз'],
 ['clean','Чистая игра',[1,5,15],'Победить без единой сделки: {n} раз']];
const TIERS=['bronze','silver','gold'];
export function medalsOf(rec){const r=rec||{},out=[];
 if(Number.isFinite(r.games))for(const[n,,tier]of MEDAL_STEPS)out.push({id:'g'+n,kind:'games',tier,n,got:r.games>=n,label:n+' '+pl(n,'партия','партии','партий'),hint:'Сыграть '+n+' '+pl(n,'партию','партии','партий')});
 if(Number.isFinite(r.wins))for(const[n,,tier]of MEDAL_STEPS)out.push({id:'w'+n,kind:'wins',tier,n,got:r.wins>=n,label:n+' '+pl(n,'победа','победы','побед'),hint:'Выиграть '+n+' '+pl(n,'партию','партии','партий')});
 const t=titleIdx(Number.isFinite(r.total)?r.total:0);
 TITLES.forEach(([from,name],k)=>out.push({id:'l'+k,kind:'league',tier:'league',n:k,got:t>=k,label:'Лига '+(k+1),hint:'Накопить '+fmt(from)+': '+name}));
 if(r.feats&&typeof r.feats==='object')for(const[key,label,steps,hint]of FEAT_MEDALS){const v=Number.isFinite(r.feats[key])?r.feats[key]:0;
  steps.forEach((n,k)=>out.push({id:'f_'+key+'_'+n,kind:'feat',fk:key,tier:TIERS[k],n,got:v>=n,label,hint:hint.replace('{n}',n),val:v}))}
 if('botWin' in r)out.push({id:'bot',kind:'bot',tier:'bronze',n:1,got:!!r.botWin,label:'Победа над ботом',hint:'Выиграть партию против ботов'});
 return out}
