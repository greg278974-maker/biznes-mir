/* Долг, банкротство, «Сдаться» и досрочный конец партии. Окна и ожидание броска остаются в main.js. */
import {S} from '../state/store.js';
import {hooks} from './hooks.js';
import {cells} from '../data/cells.js';
import {money,cur,alive} from './math.js';
import {log,goBust} from './actions.js';
import {afterLand,nextTurn} from './turn.js';
import {startAuction} from './auction.js';
export function debtSettle(){if(!S||!S.debts||!S.debts.length)return true;const p=S.ps[S.debts[0]];
 if(p.out||p.cash>=0){S.debts.shift();if(S.debts.length)return hooks.debtUI(),true;if(!hooks.net.on||p.id===hooks.net.me)hooks.closeModal();if(cur().out&&S.phase!=='auction')return nextTurn(),true;hooks.render();if(cur().bot&&S.phase!=='auction')hooks.botNext(600);return true}
 return false}
export function sellShares(i){const q=S.ps[S.debts[0]];q.cash+=money(q.sh[i]*S.price[i]);log(q.name+' продаёт акции '+cells[i].n.replace('­',''));delete q.sh[i]}
export function bankrupt(){const q=S.ps[S.debts[0]];q.cash=0;goBust(q,null);S.debts.shift();hooks.closeModal();if(alive().length<2)return hooks.over();if(q===cur())return nextTurn();hooks.render();if(cur().bot)hooks.botNext(600)}
export function endGame(){if(!S||S.over||hooks.net.on&&!hooks.net.host)return; S.over=true;S.au=null;S.debts=[];S.offer=null;delete S.trq;delete S.phase0;S.phase='end';log('Партия завершена досрочно');hooks.over()}
export function resign(id){if(!S||S.over||hooks.net.on&&!hooks.net.host)return;const q=S.ps[id];if(!q||q.bot||q.out)return; const turn=cur()===q,off=S.phase==='offer'?S.trq?(S.trq.from===id||S.trq.to===id):!!S.own[S.offer]&&(S.own[S.offer].o===id||turn):false;
 const debt=S.debts?S.debts.indexOf(id):-1,A=S.phase==='auction'?S.au:null;
 goBust(q,null,' сдаётся и выбывает');q.jail=0;
 if(alive().length<2||!S.ps.some(x=>!x.bot&&!x.out))return hooks.endGame();
 let wake=false;
 if(debt>=0){S.debts.splice(debt,1);if(debt===0&&(!hooks.net.on||id===hooks.net.me))hooks.closeModal();wake=debt===0&&!S.debts.length}
 if(off){delete S.trq;if(S.phase0){S.phase=S.phase0;delete S.phase0}else if(S.phase==='offer')afterLand();hooks.closeModal();wake=true}
 /* чужое право выкупа на уже ничью компанию */
 if(S.phase==='take'&&!S.own[S.offer]){afterLand();if(!turn&&cur().bot)wake=true}
 if(A){const was=A.cur===id,j=A.act.indexOf(id);
  if(A.lead===id){log('Ставка выбывшего отменена, торги начинаются заново');S.au=null;if(!startAuction(A.i)){hooks.closeModal();afterLand();wake=true}}
  else if(j>=0){A.act.splice(j,1);if(A.k>j)A.k--;A.feed.push(q.name+': выбывает');if(was)hooks.auNext();else hooks.auDraw()}}
 if(turn){S.again=false;if(S.phase!=='auction'&&!(S.debts&&S.debts.length)){hooks.teleClose();if(!hooks.net.on)hooks.closeModal();return nextTurn()}hooks.render();if(S.debts&&S.debts.length)hooks.debtUI();return}
 hooks.render();if(S.debts&&S.debts.length)return hooks.debtUI();
 if(wake&&cur().bot&&S.phase!=='auction')hooks.botNext(700)}
