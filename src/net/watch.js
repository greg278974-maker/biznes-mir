/* Таймер хода и замена ушедшего (этап 17). Чистые функции без DOM и сети: проверяются в Node.
   Решает ведущий; действия выполняются теми же путями, что ходы гостей (can() и apply), правила не меняются. */
import {netTurnSec,netTurnExtra,netBlitzTurnSec,netBlitzAuSec} from './timing.js';
const DECISION=['auction','offer','take','buy'];
/* секунд на ход: базовые, плюс добавка, если открыто решение (аукцион, обмен, покупка, перекуп) или долг */
export const turnLimit=S=>S&&S.blitz?(S.phase==='auction'&&!(S.debts&&S.debts.length)?netBlitzAuSec():netBlitzTurnSec()):netTurnSec()+(S&&(DECISION.includes(S.phase)||S.debts&&S.debts.length)?netTurnExtra():0);
/* чьего решения ждёт партия сейчас: номер игрока-человека или -1 (ходит бот, партия окончена) */
export function actorOf(S){if(!S||S.over||!S.ps)return -1;let pid=S.turn;
 if(S.debts&&S.debts.length)pid=S.debts[0];
 else if(S.phase==='auction'){if(!S.au||S.au.cur===undefined)return -1;pid=S.au.cur}
 else if(S.phase==='offer'){if(S.trq)pid=S.trq.to;else if(S.own&&S.own[S.offer])pid=S.own[S.offer].o;else return -1}
 const q=S.ps[pid];return q&&!q.bot&&!q.out?pid:-1}
/* признак решения: пока он тот же, таймер идёт; при любом ответе игрока он меняется */
export const decisionKey=S=>[S.gid||0,S.round,S.turn,S.phase,S.offer,S.spin?S.spin.n:0,S.au?S.au.bid+':'+S.au.cur:'',S.trq?1:0,S.debts?S.debts.join(','):''].join('|');
/* безопасное действие по истечении времени; null, если безопасного нет (долг) */
export function safeAction(S,pid){if(S.debts&&S.debts.length)return null;
 if(S.phase==='auction')return{t:'pass'};
 if(S.phase==='offer')return S.trq?{t:'tradeAns',ok:false}:{t:'offer',ok:false};
 switch(S.phase){
  case'roll':return{t:'roll'};
  case'buy':return{t:'skip'};
  case'take':return{t:'notake'};
  case'tele':return{t:'stay'};
  case'audit':{const r=S.ps.find(q=>q.id!==pid&&!q.out);return r?{t:'audit',id:r.id}:null}
  case'end':return{t:'end'};
 }
 return null}
/* имена ботов для сетевой партии: из списка, без повторов и без совпадения с именами людей; rnd() в [0,1) */
export function pickBotNames(count,taken,list,rnd){const used=new Set(taken.map(x=>String(x).toLowerCase())),pool=list.filter(n=>!used.has(n.toLowerCase())),out=[];
 while(out.length<count&&pool.length){const k=Math.min(pool.length-1,Math.floor(rnd()*pool.length));out.push(pool.splice(k,1)[0])}
 while(out.length<count)out.push('Бот '+(out.length+1));return out}
