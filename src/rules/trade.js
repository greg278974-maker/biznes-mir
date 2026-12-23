/* Сделки между игроками: проверки, лимит за ход, перенос денег и владения, ответ партнёра. Окна (tradeUI, tradeAsk) остаются в main.js. */
import {S} from '../state/store.js';
import {hooks} from './hooks.js';
import {AN} from './stats.js';
import {cells} from '../data/cells.js';
import {TRADE_LIMIT} from '../data/game.js';
import {fmt,cur,coVal} from './math.js';
import {log} from './actions.js';
import {goalTrade} from './goals.js';
export const tradable=(q,i)=>{const o=S.own[i];if(!o||o.o!==q.id)return false;const c=cells[i];return!cells.some(x=>x.g===c.g&&S.own[x.i]&&S.own[x.i].br>0)};
export const tradesLeft=()=>Math.max(0,TRADE_LIMIT-(S.trades||0));
export const tradeNote=()=>'Предложений в этот ход: '+tradesLeft()+' из '+TRADE_LIMIT;
export function proposeTrade(a){const p=cur(),q=S.ps[a.to],T=a.T;
 /* проверка здесь, а не только на кнопке: сюда же приходят действия гостей по сети */
 if(!tradesLeft()){const r={ok:false,msg:tradeNote()};if(hooks.net.on)S.trRes={n:((S.trRes&&S.trRes.n)||0)+1,to:p.id,ok:false,msg:r.msg};hooks.render();return r}
 S.trades=(S.trades||0)+1;
 log(p.name+' предлагает сделку '+q.name);
 const note=r=>{if(hooks.net.on)S.trRes={n:((S.trRes&&S.trRes.n)||0)+1,to:p.id,ok:r.ok,msg:r.msg||''};return r};
 if(q.bot){const j=hooks.botJudge(q,p,T);if(j.ok){doTrade(p,q,T);const r=note({ok:true});hooks.render();return r}
  log(q.name+' отклоняет сделку'+(j.why?': '+j.why:''));hooks.sfx('pay');const r=note({ok:false,msg:q.name+(j.why?': '+j.why:' отказывается.'+(j.need>0&&j.need<=p.cash-T.mb?' Согласится, если добавите ещё '+fmt(j.need)+'.':' Нужно предложить больше.'))});hooks.render();return r}
 S.trq={from:p.id,to:q.id,T};if(hooks.net.on){S.phase0=S.phase;S.phase='offer'}hooks.render();hooks.tradeAsk(p,q,T);return{pending:true}}
export function tradeAnswer(ok){const Q=S.trq;if(!Q)return;delete S.trq;const p=S.ps[Q.from],q=S.ps[Q.to],T=Q.T;if(!hooks.net.on||Q.to===hooks.net.me)hooks.closeModal();
 if(ok){if(T.mb>p.cash||T.ma>q.cash||!T.a.every(i=>tradable(q,i))||!T.b.every(i=>tradable(p,i))){log('Сделка сорвалась: не хватает денег')}else doTrade(p,q,T)}else log(q.name+' отклоняет сделку');
 if(S.phase0){S.phase=S.phase0;delete S.phase0}
 hooks.render();if(Q.bot)hooks.botNext(700)}
export function tradeDesc(T,from,to){const n=a=>a.map(i=>cells[i].n.replace('­','')).join(', ');const g=[],r=[];if(T.b.length)g.push(n(T.b));if(T.mb)g.push(fmt(T.mb));if(T.a.length)r.push(n(T.a));if(T.ma)r.push(fmt(T.ma));return{g:g.join(' и ')||'ничего',r:r.join(' и ')||'ничего'}}
export function doTrade(p,q,T){T.a.forEach(i=>{S.own[i].o=p.id});T.b.forEach(i=>{S.own[i].o=q.id});p.cash+=T.ma-T.mb;q.cash+=T.mb-T.ma;goalTrade(p,q);const d=tradeDesc(T);log('Сделка: '+p.name+' отдаёт '+d.g+', '+q.name+' отдаёт '+d.r);
 if(!p.bot||!q.bot)hooks.sfx('deal');const a=AN();if(a){a.st[p.id].trades=(a.st[p.id].trades||0)+1;a.st[q.id].trades=(a.st[q.id].trades||0)+1;a.tr=a.tr||[];a.tr.push([S.round,p.id,q.id,T.b,T.a,T.mb,T.ma])}}
/* 9ш: встречное предложение человека на сделку бота (S.trq.bot): зеркальная сделка судится тем же botJudge; лимит сделок хода бота (S.trades) не тратится. Только локально. */
export const COUNTER_TRADE_TRIES=3;
export function counterTrade(T){const Q=S.trq;if(hooks.net.on||!Q||!Q.bot)return{ok:false,msg:'Встречное предложение недоступно'};
 const b=S.ps[Q.from],p=S.ps[Q.to];if(!b||!p||p.bot)return{ok:false,msg:'Встречное предложение недоступно'};
 if((Q.ctr||0)>=COUNTER_TRADE_TRIES)return{ok:false,over:true,left:0,msg:'Встречные предложения закончились: примите исходное или откажитесь'};
 if(T.mb>p.cash||T.ma>b.cash||!T.a.every(i=>tradable(b,i))||!T.b.every(i=>tradable(p,i)))return{ok:false,left:COUNTER_TRADE_TRIES-(Q.ctr||0),msg:'Не хватает денег или компании нельзя обменивать'};
 Q.ctr=(Q.ctr||0)+1;log(p.name+' предлагает '+b.name+' свои условия');
 const j=hooks.botJudge(b,p,T);
 if(j.ok){delete S.trq;doTrade(p,b,T);hooks.closeModal();if(S.phase0){S.phase=S.phase0;delete S.phase0}hooks.render();hooks.botNext(700);return{ok:true}}
 log(b.name+' отклоняет встречное предложение'+(j.why?': '+j.why:''));
 return{ok:false,left:COUNTER_TRADE_TRIES-Q.ctr,msg:b.name+(j.why?': '+j.why:' отказывается.'+(j.need>0&&j.need<=p.cash-T.mb?' Согласится, если добавите ещё '+fmt(j.need)+'.':' Нужно предложить больше.'))}}
