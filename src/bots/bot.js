/* Решения ботов. Только состояние и правила из rules/, без DOM и таймеров.
   botStep делает один шаг бота в текущей фазе и говорит, что дальше: 'again' (снова позвать бота), 'spin' (бросить кубики и вызвать botRoll),
   'end' (завершить ход бота через nextTurn) или 'stop' (ничего не планировать). Задержки «бот думает» остаются в main.js (или их нет в безголовом движке). */
import {S} from '../state/store.js';
import {hooks} from '../rules/hooks.js';
import {rand01} from '../rules/rng.js';
import {G} from '../data/board.js';
import {cells,OWN} from '../data/cells.js';
import {fmt,value,alive,worth,umVal,coVal} from '../rules/math.js';
import {log,pay,useCard,unmortgage,trade,canBuild,build} from '../rules/actions.js';
import {afterLand} from '../rules/turn.js';
import {audit,teleTargets,teleport,roll} from '../rules/land.js';
import {buy,take} from '../rules/buy.js';
import {tradesLeft,tradable} from '../rules/trade.js';
/* кого сообщить в налоговую: у кого больше всего наличных */
export function auditTarget(p){return alive().filter(q=>q!==p).sort((a,b)=>b.cash-a.cash)[0]}
/* куда лететь с Мальдив: самая дорогая свободная компания, на которую хватает денег с запасом */
export function teleChoice(p){const T=teleTargets(p);return T.filter(i=>OWN.includes(i)&&!S.own[i]&&value(i)<=p.cash-100).sort((a,b)=>cells[b].cost-cells[a].cost)[0]}
/* перекупка: брать, если собирается отрасль, или с запасом денег и в половине случаев */
export function takeChoice(p){const i=S.offer,c=cells[i];const completes=cells.filter(x=>x.g===c.g&&x.i!==i).every(x=>S.own[x.i]&&S.own[x.i].o===p.id);return completes||(p.cash-S.tk>400&&rand01()<.5)}
/* покупка свободной клетки */
export function buyChoice(p){const i=S.offer,cost=value(i),c=cells[i];const completes=cells.filter(x=>x.g===c.g&&x.i!==i).every(x=>S.own[x.i]&&S.own[x.i].o===p.id);return p.cash-cost>=(completes?40:150)||(S.price[i]<S.ipo[i]*.8&&p.cash-cost>60)}
export function botStep(p){
 if(S.phase==='audit'){const t=auditTarget(p);if(t)audit(p,t);afterLand();if(alive().length<2){hooks.over();return 'stop'}hooks.render();return 'again'}
 if(S.phase==='tele'){const tg=teleChoice(p);if(tg!==undefined)teleport(p,tg);else{log(p.name+' остаётся на месте');afterLand()}if(alive().length<2){hooks.over();return 'stop'}hooks.render();return 'again'}
 if(S.phase==='roll'){if(p.cards.includes('law')&&!p.shield)useCard(p,'law');if(p.cards.includes('x2')&&Object.values(S.own).filter(o=>o.o===p.id).length>=3)useCard(p,'x2');if(p.cards.includes('frz')){const t=alive().filter(q=>q!==p).sort((a,b)=>worth(b)-worth(a))[0];if(t)useCard(p,'frz',t.id)}if(p.jail&&p.free){p.free--;p.jail=0;log(p.name+' использует карточку «Аудит пройден»')}else if(p.jail&&p.cash>500){p.jail=0;log(p.name+' платит '+fmt(50)+' и выходит с проверки');pay(p,50)}hooks.render();return 'spin'}
 else if(S.phase==='take')take(takeChoice(p));
 else if(S.phase==='buy')buy(buyChoice(p));
 else{if(botOffer(p))return 'stop';botManage(p);hooks.render();return 'end'}
 if(alive().length<2){hooks.over();return 'stop'}hooks.render();return 'again'}
/* после броска кубиков: true, если партия продолжается и бота надо позвать снова */
export function botRoll(x,y){roll(false,x,y);if(alive().length<2){hooks.over();return false}hooks.render();return true}
export function botManage(p){for(const[i,o]of Object.entries(S.own))if(o.o===p.id&&o.m&&p.cash-umVal(+i)>=350)unmortgage(p,+i);
 for(const[i,n]of Object.entries(p.sh))if(S.price[i]>S.ipo[i]*1.3||p.cash<120){trade(p,+i,-n);log(p.name+' продаёт '+n+' акц. '+cells[i].n.replace('­',''))}
 let guard=0;for(;guard<20;guard++){const opts=OWN.filter(i=>canBuild(p,i)&&p.cash-G[cells[i].g].b>=250).sort((a,b)=>S.own[a].br-S.own[b].br);if(!opts.length)break;build(p,opts[0])}
 if(p.cash>700){const cheap=OWN.filter(i=>S.price[i]<S.ipo[i]*.85).sort((a,b)=>S.price[a]/S.ipo[a]-S.price[b]/S.ipo[b]);if(cheap.length){const i=cheap[0],n=Math.floor(p.cash*.15/S.price[i]);if(n>0){trade(p,i,n);log(p.name+' покупает '+n+' акц. '+cells[i].n.replace('­',''))}}}}
export function botOffer(b){if(!tradesLeft()||S.lastTr&&S.lastTr[b.id]>=S.round-2)return false;
 for(const g of Object.keys(G)){const grp=cells.filter(x=>x.g===g);const mine=grp.filter(x=>S.own[x.i]&&S.own[x.i].o===b.id);if(mine.length!==grp.length-1)continue;
  const miss=grp.find(x=>!S.own[x.i]||S.own[x.i].o!==b.id);if(!S.own[miss.i])continue;const ow=S.ps[S.own[miss.i].o];if(ow.bot||ow.out||!tradable(ow,miss.i))continue;
  const price=Math.round(coVal(miss.i)*(1.35+rand01()*.4)/10)*10;if(b.cash-price<250)continue;
  S.trades=(S.trades||0)+1;S.lastTr=S.lastTr||{};S.lastTr[b.id]=S.round;const T={a:[miss.i],b:[],ma:0,mb:price};log(b.name+' предлагает '+ow.name+' купить '+cells[miss.i].n.replace('­','')+' за '+fmt(price));S.phase0=S.phase;S.phase='offer';S.trq={from:b.id,to:ow.id,T,bot:true};hooks.render();
  hooks.tradeAsk(b,ow,T);return true}
 return false}
