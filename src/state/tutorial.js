/* Обучение первой партии (этапы 11 и 11б): флаг bm-tut и правило «какую подсказку показать сейчас». Без DOM. */
import {rawGet,rawSet,rawDel} from './storage.js';
export const TUT_KEY='bm-tut';
export const tutSeen=()=>rawGet(TUT_KEY)==='1';
export const tutMark=()=>rawSet(TUT_KEY,'1');
/* «Показать обучение заново» в окне правил: флаг снимается, подсказки идут в следующей новой партии */
export const tutReset=()=>rawDel(TUT_KEY);
/* под автоматизацией (автотесты) обучение выключено, кроме страницы с ?tut=1: иначе окошко закрывает клетки в чужих тестах */
export const tutEnabled=(webdriver,search)=>!webdriver||/[?&]tut=1/.test(search||'');
export const tutMarkOf=st=>st.round*100+st.turn;
/* Какая подсказка сейчас. order - порядок ключей, shown - уже показанные, facts - что произошло (rent, branch, debt, trade уже «защёлкнуты» снаружи),
   st - {phase,round,turn,over}, mine - ход живого игрока, lastMark - метка хода последней подсказки.
   Правила: не посреди хода бота (только mine), не больше одной за ход, кроме подсказок «в самый момент»:
   покупка, нехватка денег при покупке и окно выкупа; «победа» только на экране конца партии. */
export function tutNext(order,shown,facts,st,mine,lastMark){
 if(!st)return null;
 if(st.over)return facts.win&&!shown.win&&order.includes('win')?'win':null;
 if(!mine||!['roll','buy','take','end'].includes(st.phase))return null;
 const sameTurn=tutMarkOf(st)===lastMark;
 for(const k of order){if(k==='win'||shown[k]||!facts[k])continue;
  if(k==='roll'&&st.phase!=='roll')continue;
  if(k==='buy'&&st.phase!=='buy')continue;
  const moment=(k==='buy'&&st.phase==='buy')||(k==='debt'&&st.phase==='buy')||(k==='trade'&&st.phase==='take');
  if(sameTurn&&!moment)continue;
  return k}
 return null}
