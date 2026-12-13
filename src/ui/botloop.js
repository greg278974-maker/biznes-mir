/* Ход бота по таймерам: задержки «бот думает»; сами решения в src/bots/. */
import {S,UI} from '../state/store.js';
import {cur} from '../rules/math.js';
import {tapeWait} from './tape.js';
import {fxWait} from './fx.js';
import {botStep,botRoll} from '../bots/bot.js';
import {spin} from './dice.js';
import {nextTurn} from '../rules/turn.js';
export function botAct(){if(!S||S.over||S.phase==='offer'||S.phase==='auction'||(S.debts&&S.debts.length))return;const p=cur();if(!p||!p.bot||UI.rolling)return;
 /* после быстрого аукциона цепочек таймеров бывает две: ждём одним таймером и не передаём ход дважды */
 if(botAct.end)return;
 if(tapeWait()||fxWait()){clearTimeout(botAct.w);botAct.w=setTimeout(botAct,150);return}
 /* решения бота: src/bots/bot.js; здесь только задержки «бот думает» */
 const r=botStep(p);
 if(r==='again')return setTimeout(botAct,750);
 if(r==='spin')return spin(false,(x,y)=>{if(botRoll(x,y))setTimeout(botAct,750)});
 if(r==='end')botAct.end=setTimeout(()=>{botAct.end=0;if(S)nextTurn()},650)}
