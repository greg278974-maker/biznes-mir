/* Решения ботов. Только состояние и правила из rules/, без DOM и таймеров.
   botStep делает один шаг бота в текущей фазе и говорит, что дальше: 'again' (снова позвать бота), 'spin' (бросить кубики и вызвать botRoll),
   'end' (завершить ход бота через nextTurn) или 'stop' (ничего не планировать). Задержки «бот думает» остаются в main.js (или их нет в безголовом движке). */
import {S} from '../state/store.js';
import {hooks} from '../rules/hooks.js';
import {rand01} from '../rules/rng.js';
import {G} from '../data/board.js';
import {cells,OWN} from '../data/cells.js';
import {money,fmt,value,alive,worth,umVal,coVal,groupOwned} from '../rules/math.js';
import {log,pay,useCard,mortgage,unmortgage,trade,canBuild,build} from '../rules/actions.js';
import {afterLand} from '../rules/turn.js';
import {audit,teleTargets,teleport,roll} from '../rules/land.js';
import {buy,take} from '../rules/buy.js';
import {tradesLeft,tradable} from '../rules/trade.js';
import {buyCost,botReserve,sanctioned} from '../rules/crisis.js';
/* кого сообщить в налоговую: у кого больше всего наличных */
export function auditTarget(p){return alive().filter(q=>q!==p).sort((a,b)=>b.cash-a.cash)[0]}
/* куда лететь с Мальдив: самая дорогая свободная компания, на которую хватает денег с запасом */
export function teleChoice(p){const T=teleTargets(p);return T.filter(i=>OWN.includes(i)&&!S.own[i]&&buyCost(i)<=p.cash-botReserve(100)).sort((a,b)=>cells[b].cost-cells[a].cost)[0]}
/* перекупка: брать, если собирается отрасль, или с запасом денег и в половине случаев */
export function takeChoice(p){const i=S.offer,c=cells[i];const completes=cells.filter(x=>x.g===c.g&&x.i!==i).every(x=>S.own[x.i]&&S.own[x.i].o===p.id);return completes||(!sanctioned(i)&&p.cash-S.tk>botReserve(400)&&rand01()<.5)}
/* покупка свободной клетки */
export function buyChoice(p){const i=S.offer,cost=buyCost(i),c=cells[i];const completes=cells.filter(x=>x.g===c.g&&x.i!==i).every(x=>S.own[x.i]&&S.own[x.i].o===p.id);return p.cash-cost>=botReserve(completes?40:150)||(S.price[i]<S.ipo[i]*.8&&p.cash-cost>60)}
export function botStep(p){
 if(S.phase==='audit'){const t=auditTarget(p);if(t)audit(p,t);afterLand();if(alive().length<2){hooks.over();return 'stop'}hooks.render();return 'again'}
 if(S.phase==='tele'){const tg=teleChoice(p);if(tg!==undefined)teleport(p,tg);else{log(p.name+' остаётся на месте');afterLand()}if(alive().length<2){hooks.over();return 'stop'}hooks.render();return 'again'}
 if(S.phase==='roll'){if(p.cards.includes('law')&&!p.shield)useCard(p,'law');if(p.cards.includes('x2')&&Object.values(S.own).filter(o=>o.o===p.id).length>=3)useCard(p,'x2');if(p.cards.includes('frz')){const t=alive().filter(q=>q!==p).sort((a,b)=>worth(b)-worth(a)||(a.id-p.id+S.ps.length)%S.ps.length-(b.id-p.id+S.ps.length)%S.ps.length)[0];if(t)useCard(p,'frz',t.id)}if(p.jail&&p.free){p.free--;p.jail=0;log(p.name+' использует карточку «Аудит пройден»')}else if(p.jail&&p.cash>500){p.jail=0;log(p.name+' платит '+fmt(50)+' и выходит с проверки');pay(p,50)}hooks.render();return 'spin'}
 else if(S.phase==='take')take(takeChoice(p));
 else if(S.phase==='buy')buy(buyChoice(p));
 else{if(botOffer(p))return 'stop';botManage(p);hooks.render();return 'end'}
 if(alive().length<2){hooks.over();return 'stop'}hooks.render();return 'again'}
/* после броска кубиков: true, если партия продолжается и бота надо позвать снова */
export function botRoll(x,y){roll(false,x,y);if(alive().length<2){hooks.over();return false}hooks.render();return true}
export function botManage(p){for(const[i,o]of Object.entries(S.own))if(o.o===p.id&&o.m&&p.cash-umVal(+i)>=350)unmortgage(p,+i);
 for(const[i,n]of Object.entries(p.sh))if(S.price[i]>S.ipo[i]*1.3||p.cash<120){trade(p,+i,-n);log(p.name+' продаёт '+n+' акц. '+cells[i].n.replace('­',''))}
 let guard=0;for(;guard<20;guard++){const opts=OWN.filter(i=>canBuild(p,i)&&!sanctioned(i)&&p.cash-G[cells[i].g].b>=botReserve(250)).sort((a,b)=>S.own[a].br-S.own[b].br);if(!opts.length)break;build(p,opts[0])}
 if(p.cash>700){const cheap=OWN.filter(i=>S.price[i]<S.ipo[i]*.85).sort((a,b)=>S.price[a]/S.ipo[a]-S.price[b]/S.ipo[b]);if(cheap.length){const i=cheap[0],n=Math.floor(p.cash*.15/S.price[i]);if(n>0){trade(p,i,n);log(p.name+' покупает '+n+' акц. '+cells[i].n.replace('­',''))}}}}
export function botOffer(b){if(!tradesLeft()||S.lastTr&&S.lastTr[b.id]>=S.round-2)return false;
 for(const g of Object.keys(G)){const grp=cells.filter(x=>x.g===g);const mine=grp.filter(x=>S.own[x.i]&&S.own[x.i].o===b.id);if(mine.length!==grp.length-1)continue;
  const miss=grp.find(x=>!S.own[x.i]||S.own[x.i].o!==b.id);if(!S.own[miss.i])continue;const ow=S.ps[S.own[miss.i].o];if((ow.bot&&!ow.proxy)||ow.out||!tradable(ow,miss.i))continue;/* proxy: игрок-человек симулятора (engine/headless.js), в игре поля нет */
  const price=Math.round(coVal(miss.i)*(cells[miss.i].t==='p'?2+rand01():1.35+rand01()*.4)/10)*10;if(b.cash-price<250)continue;
  S.trades=(S.trades||0)+1;S.lastTr=S.lastTr||{};S.lastTr[b.id]=S.round;const T={a:[miss.i],b:[],ma:0,mb:price};log(b.name+' предлагает '+ow.name+' купить '+cells[miss.i].n.replace('­','')+' за '+fmt(price));S.phase0=S.phase;S.phase='offer';S.trq={from:b.id,to:ow.id,T,bot:true};hooks.render();
  hooks.tradeAsk(b,ow,T);return true}
 return false}

/* ответ бота на сделку */
export function botWorth(b,i,gain){const c=cells[i];const grp=cells.filter(x=>x.g===c.g);const mine=grp.filter(x=>x.i!=i&&S.own[x.i]&&S.own[x.i].o===b.id).length;
 let k=1+.25*mine;if(gain&&mine===grp.length-1)k=c.t==='p'?2.2:1.6;if(!gain&&mine===grp.length-1)k=c.t==='p'?2.4:1.6;return coVal(i)*k}
export function giftRisk(b,to,i){const c=cells[i];const grp=cells.filter(x=>x.g===c.g&&x.i!=i);return grp.length&&grp.every(x=>S.own[x.i]&&S.own[x.i].o===to.id)?coVal(i)*(c.t==='p'?1.3:.5):0}
export function botJudge(b,from,T){let get=T.mb,give=T.ma;T.b.forEach(i=>{get+=botWorth(b,i,true)});T.a.forEach(i=>{give+=botWorth(b,i,false)+giftRisk(b,from,i)});
 if(T.ma>b.cash)return{ok:false,need:0,why:'нет столько денег'};const need=Math.round((give*1.1-get)/10)*10;if(need<=0)return{ok:true,need};
 /* причина отказа нужна только для текста игроку, решение и числа те же */
 if(T.a.some(i=>{const c=cells[i];return c.t==='p'&&groupOwned(b,c.g)}))return{ok:false,need,why:'не расстаётся с собранной отраслью'};
 if(need>from.cash-T.mb)return{ok:false,need,why:'нужна доплата около '+fmt(need)};
 return{ok:false,need}}
export function auMax(q,i){const c=cells[i],v=value(i);const others=cells.filter(x=>x.g===c.g&&x.i!==i);const mine=others.filter(x=>S.own[x.i]&&S.own[x.i].o===q.id).length;const blocks=others.some(x=>S.own[x.i]&&S.own[x.i].o!==q.id);
 let k=.8+rand01()*.35;if(mine)k+=mine===others.length?.7:.3;if(blocks&&!mine)k-=.15;if(S.price[i]<S.ipo[i]*.8)k+=.15;return Math.min(money(v*k),q.cash-(q.cash>400?120:40))}

/* бот сам добирает деньги, когда нечем платить: акции, залог дешёвых компаний, дома за полцены, остальной залог */
export function raise(p,amt){
 for(const i of Object.keys(p.sh)){if(p.cash>=amt)return;p.cash+=money(p.sh[i]*S.price[i]);log(p.name+' продаёт акции '+cells[i].n.replace('­','')+' для оплаты');delete p.sh[i]}
 const mine=()=>Object.entries(S.own).filter(([,o])=>o.o===p.id).map(([i,o])=>[+i,o]);
 const full=i=>{const c=cells[i];return c.t==='p'&&groupOwned(p,c.g)};
 for(const[i,o]of mine().filter(([i,o])=>!o.m&&!o.br&&!full(i)).sort((x,y)=>value(x[0])-value(y[0]))){if(p.cash>=amt)return;mortgage(p,i)}
 for(const[i,o]of mine().sort((x,y)=>y[1].br-x[1].br)){while(o.br>0&&p.cash<amt){o.br--;p.cash+=Math.floor(G[cells[i].g].b/2);log(p.name+(o.br===4?' продаёт отель: ':' продаёт дом: ')+cells[i].n.replace('­','')+', чтобы расплатиться')}}
 for(const[i,o]of mine().filter(([i,o])=>!o.m).sort((x,y)=>value(x[0])-value(y[0]))){if(p.cash>=amt)return;mortgage(p,i)}}

/* владелец-бот отвечает на перекупку: не отдаёт, если без этой компании не собрать отрасль, иначе чаще соглашается */
/* 9ш: потолок цены выкупа для бота-покупателя: не меньше его собственного предложения x1.5, не больше наличных; выше только там, где компания нужна ему по botWorth */
export function takeLimit(b,i){return Math.min(b.cash,Math.max(S.tk,botWorth(b,i,true)))}
export function takeAnswer(ow,i){const c=cells[i];const others=cells.filter(x=>x.g===c.g&&x.i!==i);const keeps=others.length&&others.every(x=>S.own[x.i]&&S.own[x.i].o===ow.id);return !keeps&&(ow.cash<200||rand01()<.55)}
