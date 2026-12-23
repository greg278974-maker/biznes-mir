/* Покупка клетки, отказ (уход в аукцион) и перекупка x1.5. Окно ответа владельцу (askOwner) остаётся в main.js. */
import {S} from '../state/store.js';
import {hooks} from './hooks.js';
import {AN} from './stats.js';
import {rand01} from './rng.js';
import {cells} from '../data/cells.js';
import {fmt,value,cur,money} from './math.js';
import {log,pay} from './actions.js';
import {afterLand} from './turn.js';
import {startAuction} from './auction.js';
import {buyCost} from './crisis.js';
export function buy(yes){const p=cur(),i=S.offer;if(yes&&p.cash<buyCost(i))return;if(yes){hooks.sfx('buy');const cost=buyCost(i);p.cash-=cost;S.own[i]={o:p.id,br:0};{const a=AN();if(a){a.st[p.id].bought++;a.st[p.id].boughtSum+=cost;a.buys.push([S.round,p.id,i,cost,'b'])}}log(p.name+' покупает '+cells[i].n.replace('­','')+' за '+fmt(cost))}else{{const a=AN();if(a)a.st[p.id].refuse++}log(p.name+' отказывается от покупки');if(startAuction(i))return}afterLand()}
export function take(yes){const p=cur(),i=S.offer;if(!yes)return afterLand();const ow=S.ps[S.own[i].o];log(p.name+' предлагает '+ow.name+' продать '+cells[i].n.replace('­','')+' за '+fmt(S.tk));
 if(ow.bot){answer(hooks.botTakeAnswer(ow,i))}
 else{S.phase='offer';hooks.render();hooks.askOwner()}}
export function answer(ok){const p=cur(),i=S.offer,ow=S.ps[S.own[i].o],waited=S.phase==='offer';hooks.closeModal();
 if(ok){pay(p,S.tk,ow,true);S.own[i].o=p.id;{const a=AN();if(a){a.st[p.id].take++;a.st[p.id].takeSum+=S.tk;a.st[ow.id].sold++;a.st[ow.id].soldSum+=S.tk;a.buys.push([S.round,p.id,i,S.tk,'t'])}}if(!p.bot)hooks.sfx('deal');else if(!ow.bot)hooks.sfx('coin');log(ow.name+' соглашается: '+cells[i].n.replace('­','')+' переходит к '+p.name+' за '+fmt(S.tk))}else log(ow.name+' отказывается продавать '+cells[i].n.replace('­',''));
 afterLand();hooks.render();if(p.bot&&waited)hooks.botNext(750)}
/* 9ш: встречная цена владельца-человека боту-покупателю в окне выкупа x1.5. Только локально (по сети окно не меняется). Покупатель отвечает сразу. */
export const COUNTER_TRIES=3;
export const counterRange=()=>({min:S.tk,max:Math.max(S.tk,money(value(S.offer)*3))});
export function counterTake(price){const p=cur(),i=S.offer;if(hooks.net.on||S.phase!=='offer'||!p||!p.bot||!S.own[i]||S.ps[S.own[i].o].bot)return{ok:false,msg:'Встречная цена недоступна'};
 const ow=S.ps[S.own[i].o],k=S.round+':'+S.turn+':'+i,c=S.ctr&&S.ctr.k===k?S.ctr:(S.ctr={k,n:0});
 if(c.n>=COUNTER_TRIES)return{ok:false,over:true,left:0,msg:'Попытки закончились: примите исходную цену или откажитесь'};
 c.n++;const r=counterRange();price=Math.max(r.min,Math.min(r.max,Math.round((+price||0)/10)*10));
 const nm=cells[i].n.replace('­',''),max=Math.floor(hooks.botTakeLimit(p,i)/10)*10;
 log(ow.name+' просит за '+nm+' '+fmt(price));
 if(price<=max){S.tk=price;answer(true);return{ok:true,price}}
 log(p.name+' не согласен на '+fmt(price));
 return{ok:false,left:COUNTER_TRIES-c.n,max,msg:p.name+' не согласен. Максимум, что он даст: около '+fmt(max)+'.'}}
