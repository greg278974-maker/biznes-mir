/* Приземление на клетку и всё, что с ней связано: аренда, налоги, Проверка, Донос, Мальдивы, события «Новости» и «Бизнес-случай», бросок и шаг. Без DOM. */
import {S} from '../state/store.js';
import {hooks} from './hooks.js';
import {AN} from './stats.js';
import {rand01,rnd} from './rng.js';
import {cells,OWN} from '../data/cells.js';
import {M,SUM,RENT_CAP,CELL_AT,EV_TEXT,CASES_TEXT} from '../data/events.js';
import {money,fmt,value,cur,alive,worth,rentOf,brCount,groupOwned} from './math.js';
import {log,gain,pay,mvAdd,passStart,toJail,giveCard} from './actions.js';
import {afterLand} from './turn.js';
import {startAuction} from './auction.js';
import {rotate,newsAdd} from './rotation.js';
import {buyCost,sanctioned,startCut} from './crisis.js';
export const EV=[[EV_TEXT[0],p=>rotate()],[EV_TEXT[1],p=>rotate()],[EV_TEXT[2],p=>alive().forEach(q=>gain(q,SUM.boom))],
[EV_TEXT[3],p=>alive().forEach(q=>pay(q,Math.round(q.cash*.1)))],
[EV_TEXT[4],p=>{S.surge=S.round}],
[EV_TEXT[5],p=>{const r=richest();const list=OWN.filter(i=>S.own[i]&&S.own[i].o===r.id&&!S.own[i].br).sort((a,b)=>cells[a].cost-cells[b].cost);if(list.length){const i=list[0];r.cash+=money(value(i)/2);delete S.own[i];log(r.name+' лишается '+cells[i].n+' и получает половину цены')}else log('У самого богатого нечего забирать')}],
[EV_TEXT[6],p=>alive().forEach(q=>{if(cells.some(c=>(c.g==='g10'||c.g==='g9')&&S.own[c.i]&&S.own[c.i].o===q.id))gain(q,SUM.ai)})],
[EV_TEXT[7],p=>alive().forEach(q=>{if(cells.some(c=>(c.g==='g5')&&S.own[c.i]&&S.own[c.i].o===q.id))gain(q,SUM.viral)})],
[EV_TEXT[8],p=>alive().forEach(q=>giveCard(q))],
[EV_TEXT[9],(p,i)=>{S.blk[i]=S.round}],
[EV_TEXT[10],(p,i)=>{S.hot[i]=S.round}],
[EV_TEXT[11],(p,i)=>{const o=S.own[i];if(o)pay(S.ps[o.o],SUM.leak)}],
[EV_TEXT[12],(p,i)=>{const o=S.own[i];if(o)gain(S.ps[o.o],SUM.startup)}],
[EV_TEXT[13],(p,i)=>{const o=S.own[i];if(o)gain(S.ps[o.o],SUM.ceo)}]];
export const CASES=[[CASES_TEXT[0],p=>gain(p,SUM.venture)],[CASES_TEXT[1],p=>pay(p,SUM.fine)],
[CASES_TEXT[2],p=>moveTo(p,CELL_AT.meet)],[CASES_TEXT[3],p=>{S.tele=teleAhead(p);S.phase='tele'}],
[CASES_TEXT[4],p=>pay(p,SUM.hack*brCount(p))],[CASES_TEXT[5],p=>alive().forEach(q=>{if(q!==p)pay(q,SUM.crowd,p)})],
[CASES_TEXT[6],p=>giveCard(p)],[CASES_TEXT[7],p=>{mvAdd(p,p.pos,(p.pos+45)%48,'back');p.pos=(p.pos+45)%48;land(p)}],
[CASES_TEXT[8],p=>{const opts=OWN.filter(i=>{const o=S.own[i];return o&&o.o===p.id&&cells[i].t==='p'&&o.br<5&&groupOwned(p,cells[i].g)});if(opts.length){S.own[opts[0]].br++;log(p.name+' открывает бесплатный филиал в '+cells[opts[0]].n)}else{gain(p,SUM.freeBranch);log('Отрасль не собрана, вместо филиала +'+M(SUM.freeBranch))}}],
[CASES_TEXT[9],p=>moveTo(p,0)],[CASES_TEXT[10],p=>moveTo(p,CELL_AT.present)],[CASES_TEXT[11],p=>moveTo(p,CELL_AT.conf)],[CASES_TEXT[12],p=>moveTo(p,CELL_AT.talks)]];
export function richest(){return alive().slice().sort((a,b)=>worth(b)-worth(a))[0]}
export function audit(p,t){const f=Math.max(20,Math.round(t.cash*.15));log(p.name+' сообщает в налоговую про '+t.name+': штраф '+fmt(f));pay(t,f)}
export const teleAhead=p=>Array.from({length:12},(_,k)=>(p.pos+k+1)%48);
export function teleTargets(p){return S.tele||teleAhead(p)}
/* Мальдивы: 12 случайных клеток всего поля, из них не меньше трёх свободных компаний. Считается только у ведущего */
export function teleRandom(p){const mix=a=>{for(let k=a.length-1;k>0;k--){const j=Math.floor(rand01()*(k+1));[a[k],a[j]]=[a[j],a[k]]}return a};
 const all=cells.map(c=>c.i).filter(i=>cells[i].t!=='park'&&i!==p.pos),free=mix(all.filter(i=>cells[i].g&&!S.own[i])).slice(0,3);
 return free.concat(mix(all.filter(i=>!free.includes(i))).slice(0,12-free.length)).sort((a,b)=>(a-p.pos+48)%48-(b-p.pos+48)%48)}
export function teleport(p,i){if(!teleTargets(p).includes(i))return false;if(i<p.pos)passStart(p);mvAdd(p,p.pos,i,'fly');p.pos=i;log(p.name+' перемещается на '+cells[i].n);S.phase='end';land(p);if(!['buy','take','tele','audit','auction'].includes(S.phase))afterLand()}
export function moveTo(p,t){if(t<p.pos)passStart(p);mvAdd(p,p.pos,t,'fly');p.pos=t;land(p)}
export function land(p){const i=p.pos,c=cells[i];{const a=AN();if(a)a.land[i]++}
 if(c.g){const o=S.own[i];const cost=buyCost(i);
  if(!o){if(p.cash>=cost||!p.bot){S.phase='buy';S.offer=i;log(p.name+' на клетке '+c.n.replace('­','')+'. Купить за '+fmt(cost)+'?')}else{log(p.name+': не хватает денег на '+c.n.replace('­',''));startAuction(i)}}
  else if(o.o!==p.id){const ow=S.ps[o.o];let r=rentOf(i,S.dice[0]+S.dice[1]);if(!r&&!o.m&&sanctioned(i))log('Аренда за '+c.n.replace('­','')+' не платится: санкции');if(ow.x2)r*=2;if(S.surge===S.round)r*=2;if(S.hot&&S.hot[i]===S.round)r*=3;if(S.blk&&S.blk[i]===S.round){r=0;log('Аренда за '+c.n+' не платится: скандал в компании')}if(r>RENT_CAP){r=RENT_CAP;log('Аренда ограничена '+fmt(RENT_CAP))}if(p.shield){p.shield=false;log(p.name+': юрист отбил аренду '+fmt(r)+' за '+c.n.replace('­',''))}else if(r>0){log(p.name+' платит '+ow.name+' аренду '+fmt(r)+' за '+c.n.replace('­','')+(ow.x2?' (двойная)':''));pay(p,r,ow);{const a=AN();if(a){a.st[p.id].rentPaid+=r;a.st[ow.id].rentGot+=r;a.rentCell[i]+=r}}}
   const tk=money(value(i)*1.5);if(!p.out&&S.own[i]&&S.own[i].br===0&&S.own[i].o!==p.id&&p.cash>=tk){S.phase='take';S.offer=i;S.tk=tk}}
  else log(p.name+' на своей клетке '+c.n.replace('­',''));return}
 if(c.t==='tax'){log(p.name+': '+c.n+' '+fmt(c.amt));{const a=AN();if(a)a.st[p.id].tax+=c.amt}pay(p,c.amt)}
 else if(c.t==='news'){const n=EV[Math.floor(rand01()*EV.length)];let t=n[0],ci=null;if(t.includes('@CO')){const owned=OWN.filter(i=>S.own[i]&&cells[i].t==='p');const pool=owned.length?owned:OWN.filter(i=>cells[i].t==='p');ci=pool[Math.floor(rand01()*pool.length)];t=t.replace('@CO',cells[ci].n)}log('Новости: '+t);{const a=AN();if(a){const key=n[0].slice(0,40);a.ev[key]=(a.ev[key]||0)+1}}n[1](p,ci);newsAdd()}
 else if(c.t==='case'){const k=CASES[Math.floor(rand01()*CASES.length)];log(p.name+': '+k[0].replace(/@(\d+)/,(m,x)=>cells[+x].n));k[1](p)}
 else if(c.t==='gojail'){S.phase='audit';log(p.name+' может сообщить в налоговую на соперника')}
 else if(c.t==='jail'){const r=richest();const f=Math.round(r.cash*.1);log('Налоговая проверка у самого богатого: '+r.name+' платит '+fmt(f));pay(r,f)}
 else if(c.t==='park'){S.tele=teleRandom(p);S.phase='tele';log(p.name+' на Мальдивах: можно переместиться на одну из 12 случайных клеток')}
 else log(p.name+': '+c.n)}
export function roll(one,fa,fb){const p=cur();const a=fa||rnd(6),b=one?0:(fb||rnd(6));S.dice=[a,b];const dbl=!one&&a===b;if(dbl){const z=AN();if(z)z.st[p.id].dbl++}if(one)log(p.name+' бросает один кубик');
 if(p.jail){if(dbl){p.jail=0;log(p.name+' выбросил дубль и выходит с проверки');S.again=false;step(p,a+b)}
  else{p.jt++;if(p.jt>=3){p.jail=0;log(p.name+' платит '+fmt(50)+' и выходит с проверки');pay(p,50);S.again=false;step(p,a+b)}else{log(p.name+' остаётся на проверке ('+a+'+'+b+')');S.again=false;S.phase='end'}}return}
 S.dbl=dbl?S.dbl+1:0;S.again=dbl;if(S.dbl===3){log('Третий дубль подряд: '+p.name+' слишком везёт, это подозрительно!');toJail(p);S.dbl=0;S.again=false;S.phase='end';return}step(p,a+b)}
export function step(p,n){const o=p.pos;p.pos=(p.pos+n)%48;mvAdd(p,o,p.pos,'walk');if(p.pos<o)passStart(p);land(p);if(!['buy','take','tele','audit','auction'].includes(S.phase))afterLand()}
