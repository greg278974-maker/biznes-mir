/* Аукцион: старт 50% цены, шаг 10, «сразу +40», пас, итог. Только правила; окно, таймеры ставок бота и звук задержки живут в main.js. */
import {S} from '../state/store.js';
import {hooks} from './hooks.js';
import {rand01} from './rng.js';
import {cells} from '../data/cells.js';
import {money,fmt,value,cur,alive} from './math.js';
import {log} from './actions.js';
import {afterLand,nextTurn} from './turn.js';
export function auStep(){return 10}
export function auMax(q,i){const c=cells[i],v=value(i);const others=cells.filter(x=>x.g===c.g&&x.i!==i);const mine=others.filter(x=>S.own[x.i]&&S.own[x.i].o===q.id).length;const blocks=others.some(x=>S.own[x.i]&&S.own[x.i].o!==q.id);
 let k=.55+rand01()*.35;if(mine)k+=mine===others.length?.7:.3;if(blocks&&!mine)k-=.15;if(S.price[i]<S.ipo[i]*.8)k+=.15;return Math.min(money(v*k),q.cash-(q.cash>400?120:40))}
export function startAuction(i){const p=cur();const v=value(i),start=Math.max(10,Math.round(v*.5/10)*10);const ord=[];for(let k=1;k<=S.ps.length;k++){const q=S.ps[(p.id+k)%S.ps.length];if(!q.out&&q.cash>start)ord.push(q.id)}
 if(!ord.length)return false;S.au={i,bid:start-auStep(),lead:null,act:ord,k:0,feed:[],max:{}};ord.forEach(id=>{const q=S.ps[id];if(q.bot)S.au.max[id]=auMax(q,i)});S.phase='auction';log('Аукцион: '+cells[i].n.replace('­','')+', старт '+fmt(start));hooks.render();hooks.auNext();return true}
export function auNextStep(){const A=S.au;if(!A)return null;
 const live=A.act.filter(id=>id!==A.lead);if(!live.length||(A.lead===null&&!A.act.length)){auEnd();return null}
 let id=A.act[A.k%A.act.length];if(id===A.lead){A.k++;id=A.act[A.k%A.act.length]}
 const q=S.ps[id],nb=A.bid+auStep();A.cur=id;return{A,id,q,nb}}
export function auRaise(id,amt){const A=S.au;A.bid=amt;A.lead=id;A.feed.push(S.ps[id].name+': '+fmt(amt));hooks.sfx('bid');A.k=A.act.indexOf(id)+1;hooks.saveGame();hooks.auNext()}
export function auPass(id){const A=S.au;const j=A.act.indexOf(id);A.act.splice(j,1);A.feed.push(S.ps[id].name+': пас');if(A.k>j)A.k--;hooks.saveGame();hooks.auNext()}
export function auEnd(){const A=S.au,i=A.i,c=cells[i];S.au=null;hooks.closeModal();
 if(A.lead!==null){const w=S.ps[A.lead];w.cash-=A.bid;S.own[i]={o:w.id,br:0};{const a=hooks.an();if(a){a.st[w.id].auWon++;a.st[w.id].auSum+=A.bid;a.buys.push([S.round,w.id,i,A.bid,'a']);a.au.push([S.round,i,value(i),A.bid,w.id])}}hooks.sfx('gavel');if(!w.bot)hooks.sfxLater('deal',150);log('Продано! '+c.n.replace('­','')+' уходит к '+w.name+' за '+fmt(A.bid))}
 else{const a=hooks.an();if(a)a.au.push([S.round,i,value(i),0,-1])}if(A.lead===null)log('На аукционе '+c.n.replace('­','')+' никто не купил');
 if(cur().out)return nextTurn();afterLand();if(alive().length<2)return hooks.over();hooks.render();if(cur().bot)hooks.botNext(750)}
