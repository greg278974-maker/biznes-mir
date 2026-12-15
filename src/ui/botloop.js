/* Ход бота по таймерам: задержки «бот думает»; сами решения в src/bots/. */
import {S,UI} from '../state/store.js';
import {cur} from '../rules/math.js';
import {tapeWait} from './tape.js';
import {fxWait} from './fx.js';
import {botStep,botRoll} from '../bots/bot.js';
import {spin} from './dice.js';
import {nextTurn} from '../rules/turn.js';
import {paceWait,PACE} from './pace.js';
import {announceBusy} from './plaque.js';
export function botAct(){if(PACE.paused)return;if(!S||S.over||S.phase==='offer'||S.phase==='auction'||(S.debts&&S.debts.length))return;const p=cur();if(!p||!p.bot||UI.rolling)return;
 /* после быстрого аукциона цепочек таймеров бывает две: ждём одним таймером и не передаём ход дважды */
 if(botAct.end)return;
 if(tapeWait()||fxWait()||(PACE.mode!=='f'&&announceBusy())){clearTimeout(botAct.w);botAct.w=setTimeout(botAct,150);return}
 /* решения бота: src/bots/bot.js; здесь только задержки «бот думает» */
 const r=botStep(p);
 if(r==='again')return paceWait(botAct,750);
 if(r==='spin')return spin(false,(x,y)=>{const f=()=>{if(botRoll(x,y))paceWait(botAct,750)};if(PACE.paused)PACE.held.push(f);else f()});/* бросок, начатый до паузы, доигрывается после «Продолжить» */
 if(r==='end')botAct.end=paceWait(()=>{botAct.end=0;if(S)nextTurn()},650)}
