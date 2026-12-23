/* Ход игры: конец и начало хода, переход к следующему игроку. Ожидание (таймеры бота) и окна остаются в main.js и подключены через hooks. */
import {S} from '../state/store.js';
import {hooks} from './hooks.js';
import {ROTATE_EVERY} from '../data/companies.js';
import {alive,cur} from './math.js';
import {log,anSnap} from './actions.js';
import {rotateRound,newsAdd} from './rotation.js';
import {featSample} from './feats.js';
import {crisisRound} from './crisis.js';
import {goalsRound} from './goals.js';
export function afterLand(){const p=cur();S.offer=null;S.phase=(S.again&&!p.jail&&!p.out)?'roll':'end';if(S.phase==='roll')S.msg+=' Дубль, бросайте ещё раз.'}
export function nextTurn(){if(S.over)return;S.again=false;S.dbl=0;let crossed=false;do{S.turn=(S.turn+1)%S.ps.length;if(S.turn===(S.first||0))crossed=true}while(S.ps[S.turn].out);
 if(crossed){anSnap();S.round++;if(S.round%3===0)hooks.anArchive(false);if(S.limit&&S.round>S.limit)return hooks.over();if((S.round-1)%ROTATE_EVERY===0&&alive().length>1)rotateRound();newsAdd();goalsRound();crisisRound()}
 if(alive().length<2)return hooks.over();const np=S.ps[S.turn];if(np.frozen){np.frozen=false;log(np.name+' заморожен и пропускает ход');return nextTurn()}S.phase='roll';startTurn()}
export function startTurn(){featSample();const p=cur();p.x2=false;S.built={};S.trades=0;if(alive().length<2)return hooks.over();if(S.ps.some(q=>!q.bot)&&!S.ps.some(q=>!q.bot&&!q.out))return hooks.over();if(p.out)return nextTurn();if(!S.msg.startsWith(p.name))S.msg='Ходит '+p.name;hooks.render();if(p.bot)hooks.botNext(750)}
