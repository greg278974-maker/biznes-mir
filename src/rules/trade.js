/* Сделки между игроками: проверки, лимит за ход, перенос денег и владения, ответ партнёра. Окна (tradeUI, tradeAsk) остаются в main.js. */
import {S} from '../state/store.js';
import {hooks} from './hooks.js';
import {cells} from '../data/cells.js';
import {TRADE_LIMIT} from '../data/game.js';
import {fmt,cur,coVal} from './math.js';
import {log} from './actions.js';
export const tradable=(q,i)=>{const o=S.own[i];if(!o||o.o!==q.id)return false;const c=cells[i];return!cells.some(x=>x.g===c.g&&S.own[x.i]&&S.own[x.i].br>0)};
export function botWorth(b,i,gain){const c=cells[i];const grp=cells.filter(x=>x.g===c.g);const mine=grp.filter(x=>x.i!=i&&S.own[x.i]&&S.own[x.i].o===b.id).length;
 let k=1+.25*mine;if(gain&&mine===grp.length-1)k=c.t==='p'?2.2:1.6;if(!gain&&mine===grp.length-1)k=c.t==='p'?2.4:1.6;return coVal(i)*k}
export function giftRisk(b,to,i){const c=cells[i];const grp=cells.filter(x=>x.g===c.g&&x.i!=i);return grp.length&&grp.every(x=>S.own[x.i]&&S.own[x.i].o===to.id)?coVal(i)*(c.t==='p'?1.3:.5):0}
export function botJudge(b,from,T){let get=T.mb,give=T.ma;T.b.forEach(i=>{get+=botWorth(b,i,true)});T.a.forEach(i=>{give+=botWorth(b,i,false)+giftRisk(b,from,i)});
 if(T.ma>b.cash)return{ok:false,need:0,why:'нет столько денег'};const need=Math.round((give*1.1-get)/10)*10;return{ok:need<=0,need}}
export const tradesLeft=()=>Math.max(0,TRADE_LIMIT-(S.trades||0));
export const tradeNote=()=>tradesLeft()?'Осталось сделок: '+tradesLeft():'Сделок в этот ход: '+TRADE_LIMIT+' из '+TRADE_LIMIT;
export function proposeTrade(a){const p=cur(),q=S.ps[a.to],T=a.T;
 /* проверка здесь, а не только на кнопке: сюда же приходят действия гостей по сети */
 if(!tradesLeft()){const r={ok:false,msg:tradeNote()};if(hooks.net.on)S.trRes={n:((S.trRes&&S.trRes.n)||0)+1,to:p.id,ok:false,msg:r.msg};hooks.render();return r}
 S.trades=(S.trades||0)+1;
 log(p.name+' предлагает сделку '+q.name);
 const note=r=>{if(hooks.net.on)S.trRes={n:((S.trRes&&S.trRes.n)||0)+1,to:p.id,ok:r.ok,msg:r.msg||''};return r};
 if(q.bot){const j=botJudge(q,p,T);if(j.ok){doTrade(p,q,T);const r=note({ok:true});hooks.render();return r}
  log(q.name+' отклоняет сделку');hooks.sfx('pay');const r=note({ok:false,msg:q.name+(j.why?': '+j.why:' отказывается.'+(j.need>0&&j.need<=p.cash-T.mb?' Согласится, если добавите ещё '+fmt(j.need)+'.':' Нужно предложить больше.'))});hooks.render();return r}
 S.trq={from:p.id,to:q.id,T};if(hooks.net.on){S.phase0=S.phase;S.phase='offer'}hooks.render();hooks.tradeAsk(p,q,T);return{pending:true}}
export function tradeAnswer(ok){const Q=S.trq;if(!Q)return;delete S.trq;const p=S.ps[Q.from],q=S.ps[Q.to],T=Q.T;if(!hooks.net.on||Q.to===hooks.net.me)hooks.closeModal();
 if(ok){if(T.mb>p.cash||T.ma>q.cash||!T.a.every(i=>tradable(q,i))||!T.b.every(i=>tradable(p,i))){log('Сделка сорвалась: не хватает денег')}else doTrade(p,q,T)}else log(q.name+' отклоняет сделку');
 if(S.phase0){S.phase=S.phase0;delete S.phase0}
 hooks.render();if(Q.bot)hooks.botNext(700)}
export function tradeDesc(T,from,to){const n=a=>a.map(i=>cells[i].n.replace('­','')).join(', ');const g=[],r=[];if(T.b.length)g.push(n(T.b));if(T.mb)g.push(fmt(T.mb));if(T.a.length)r.push(n(T.a));if(T.ma)r.push(fmt(T.ma));return{g:g.join(' и ')||'ничего',r:r.join(' и ')||'ничего'}}
export function doTrade(p,q,T){T.a.forEach(i=>{S.own[i].o=p.id});T.b.forEach(i=>{S.own[i].o=q.id});p.cash+=T.ma-T.mb;q.cash+=T.mb-T.ma;const d=tradeDesc(T);log('Сделка: '+p.name+' отдаёт '+d.g+', '+q.name+' отдаёт '+d.r);
 if(!p.bot||!q.bot)hooks.sfx('deal');const a=hooks.an();if(a){a.st[p.id].trades=(a.st[p.id].trades||0)+1;a.st[q.id].trades=(a.st[q.id].trades||0)+1;a.tr=a.tr||[];a.tr.push([S.round,p.id,q.id,T.b,T.a,T.mb,T.ma])}}
