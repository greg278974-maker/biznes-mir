/* Обучение первой партии (этап 11): флаг bm-tut и правило «когда показывать подсказку». Без DOM. */
import {rawGet,rawSet} from './storage.js';
export const TUT_KEY='bm-tut',TUT_N=5;
export const tutSeen=()=>rawGet(TUT_KEY)==='1';
export const tutMark=()=>rawSet(TUT_KEY,'1');
/* st - {phase,round,turn,over}; mine - ход этого человека; lastMark - метка хода, на котором подсказка уже была.
   Не больше одной подсказки за ход; «покупка» показывается сразу, когда игрок встал на свободную компанию. */
export const tutMarkOf=st=>st.round*100+st.turn;
export function tutReady(step,st,mine,lastMark){
 if(!st||st.over||!mine||step<0||step>=TUT_N)return false;
 if(st.phase!=='roll'&&st.phase!=='buy')return false;
 if(step===0)return st.phase==='roll';
 if(step===1&&st.phase==='buy')return true;
 if(tutMarkOf(st)===lastMark)return false;
 return step===1?st.round>=2:true}
