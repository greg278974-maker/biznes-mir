/* Покупка клетки, отказ (уход в аукцион) и перекупка x1.5. Окно ответа владельцу (askOwner) остаётся в main.js. */
import {S} from '../state/store.js';
import {hooks} from './hooks.js';
import {rand01} from './rng.js';
import {cells} from '../data/cells.js';
import {fmt,value,cur} from './math.js';
import {log,pay} from './actions.js';
import {afterLand} from './turn.js';
import {startAuction} from './auction.js';
export function buy(yes){const p=cur(),i=S.offer;if(yes&&p.cash<value(i))return;if(yes){hooks.sfx('buy');const cost=value(i);p.cash-=cost;S.own[i]={o:p.id,br:0};{const a=hooks.an();if(a){a.st[p.id].bought++;a.st[p.id].boughtSum+=cost;a.buys.push([S.round,p.id,i,cost,'b'])}}log(p.name+' покупает '+cells[i].n.replace('­','')+' за '+fmt(cost))}else{{const a=hooks.an();if(a)a.st[p.id].refuse++}log(p.name+' отказывается от покупки');if(startAuction(i))return}afterLand()}
export function take(yes){const p=cur(),i=S.offer;if(!yes)return afterLand();const ow=S.ps[S.own[i].o];log(p.name+' предлагает '+ow.name+' продать '+cells[i].n.replace('­','')+' за '+fmt(S.tk));
 if(ow.bot){const c=cells[i];const others=cells.filter(x=>x.g===c.g&&x.i!==i);const keeps=others.length&&others.every(x=>S.own[x.i]&&S.own[x.i].o===ow.id);answer(!keeps&&(ow.cash<200||rand01()<.55))}
 else{S.phase='offer';hooks.render();hooks.askOwner()}}
export function answer(ok){const p=cur(),i=S.offer,ow=S.ps[S.own[i].o],waited=S.phase==='offer';hooks.closeModal();
 if(ok){pay(p,S.tk,ow,true);S.own[i].o=p.id;{const a=hooks.an();if(a){a.st[p.id].take++;a.st[p.id].takeSum+=S.tk;a.st[ow.id].sold++;a.st[ow.id].soldSum+=S.tk;a.buys.push([S.round,p.id,i,S.tk,'t'])}}if(!p.bot)hooks.sfx('deal');else if(!ow.bot)hooks.sfx('coin');log(ow.name+' соглашается: '+cells[i].n.replace('­','')+' переходит к '+p.name+' за '+fmt(S.tk))}else log(ow.name+' отказывается продавать '+cells[i].n.replace('­',''));
 afterLand();hooks.render();if(p.bot&&waited)hooks.botNext(750)}
