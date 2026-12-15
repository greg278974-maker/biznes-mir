/* Действия игроков: dispatch (проверка прав и сеть) и apply (изменение партии). */
import {NET,S} from '../state/store.js';
import {resign,over} from './end.js';
import {netSend,netPublish,can} from './netui.js';
import {spin} from './dice.js';
import {roll,teleTargets,teleport,audit} from '../rules/land.js';
import {alive,cur,fmt} from '../rules/math.js';
import {render} from './render.js';
import {turnKey} from './auto.js';
import {nextTurn,afterLand} from '../rules/turn.js';
import {answer,take,buy,counterTake} from '../rules/buy.js';
import {auRaise,auPass} from '../rules/auction.js';
import {proposeTrade,tradeAnswer,counterTrade} from '../rules/trade.js';
import {sellShares,bankrupt} from '../rules/debt.js';
import {debtUI} from './debt.js';
import {sellBr,mortgage,log,useCard,pay,trade,unmortgage,build,sellCo} from '../rules/actions.js';
import {teleClose} from './dialogs.js';
import {cells} from '../data/cells.js';
import {hooks} from '../rules/hooks.js';
/* действия игроков: всё, что меняет партию по нажатию, проходит через dispatch */
export function dispatch(a){if(a.t==='resign'){if(!NET.on)return resign(a.id);if(!NET.host)return netSend(a);resign(NET.me);return netPublish()}
 if(!NET.on)return apply(a);if(!NET.host){netSend(a);return}if(!can(a,NET.me))return;const r=apply(a);netPublish();return r}
export function apply(a){
 switch(a.t){
  case'roll':return spin(a.one,(x,y)=>{roll(a.one,x,y);if(alive().length<2)return over();render()});
  case'end':if(S.phase!=='end'||a.k&&a.k!==turnKey())return;return nextTurn();
  case'offer':return answer(a.ok);
  case'bid':return auRaise(S.au.cur,a.amt);
  case'pass':return auPass(S.au.cur);
  case'trade':return proposeTrade(a);
  case'tradeAns':return tradeAnswer(a.ok);
  case'counterTake':return counterTake(a.price);
  case'counter':return counterTrade(a.T);
  case'dsh':sellShares(a.i);return debtUI();
  case'dbr':sellBr(S.ps[S.debts[0]],a.i);return debtUI();
  case'dmg':mortgage(S.ps[S.debts[0]],a.i);return debtUI();
  case'bankrupt':return bankrupt();
 }
 const p=cur();
 switch(a.t){
  case'tele':if(!teleTargets(p).includes(a.i)||S.phase!=='tele')return;teleClose();teleport(p,a.i);if(alive().length<2)return over();return render();
  case'stay':if(S.phase==='tele'){teleClose();log(p.name+' остаётся на Мальдивах');afterLand()}break;
  case'audit':if(S.phase==='audit'){audit(p,S.ps[a.id]);afterLand()}break;
  case'take':take(true);break;
  case'notake':take(false);break;
  case'buy':buy(true);break;
  case'skip':buy(false);break;
  case'use':useCard(p,a.k,a.id);break;
  case'bail':p.jail=0;log(p.name+' платит '+fmt(50)+' и выходит с проверки');pay(p,50);break;
  case'card':p.free--;p.jail=0;log(p.name+' использует карточку «Аудит пройден»');break;
  case'shares':trade(p,a.i,a.n);log(p.name+(a.n>0?' покупает ':' продаёт ')+Math.abs(a.n)+' акц. '+cells[a.i].n.replace('­',''));break;
  case'mg':mortgage(p,a.i);break;
  case'um':unmortgage(p,a.i);break;
  case'build':build(p,a.i);break;
  case'sellbr':sellBr(p,a.i);break;
  case'sellco':sellCo(p,a.i);break;
 }
 if(p.out&&S.phase!=='buy'){S.phase='end'}
 if(alive().length<2)return over();render()}
