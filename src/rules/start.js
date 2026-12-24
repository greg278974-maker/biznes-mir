/* Начало партии: раздача приёмов, цены, стартовое состояние, первые новости, первый ход. Отрисовка поля и звания людей через hooks. */
import {S,set} from '../state/store.js';
import {hooks} from './hooks.js';
import {rand01} from './rng.js';
import {cells,OWN} from '../data/cells.js';
import {NEWS_START} from '../data/news.js';
import {fmt,titleIdx,stageOf} from './math.js';
import {log} from './actions.js';
import {AN} from './stats.js';
import {newsAdd} from './rotation.js';
import {startTurn} from './turn.js';
import {goalsAssign} from './goals.js';
import {blitzDeal} from './blitz.js';
import {BLITZ,isBlitz} from '../data/rules.js';
export const newPlayer=(id,name,bot,col)=>({id,name,bot,col,cash:1500,pos:0,jail:0,jt:0,free:0,out:false,sh:{},cards:[],x2:false,shield:false,frozen:false});
/* opts: {crisis, goals, seed}. Без opts (golden, старые тесты) ни кризисов, ни целей, ни лишних чисел */
export function startGame(ps,rounds,real,opts){cells.forEach(c=>{c.fresh=false;c.rn=c.rn0;c.pn=c.pn0;c.rv=c.rv0;c.n=real?c.rn:c.pn});
 ps.forEach(p=>{const k=['x2','frz','law'][Math.floor(rand01()*3)];p.cards.push(k)});ps.forEach(p=>{if(!p.bot&&p.title===undefined){const total=hooks.fameTotal(p.name);p.title=titleIdx(total);p.stage=stageOf(total)}});
 const price={},ipo={},prev={};OWN.forEach(i=>{ipo[i]=price[i]=prev[i]=cells[i].b.cost/10});
 /* rounds: число кругов, 0 = до банкротства, BLITZ_MODE = Блиц */
 const blitz=isBlitz(rounds);if(blitz)rounds=BLITZ.rounds;
 set({ps,blk:{},hot:{},surge:0,own:{},price,ipo,prev,turn:0,round:1,limit:rounds,phase:'roll',dice:[1,1],again:false,dbl:0,offer:null,log:[],msg:'Бросайте кубики'});
 /* reset нужен при перезапуске: set() заменяет состояние целиком */
 if(blitz){S.blitz=true;S.seed=(opts&&opts.seed||0)>>>0}
 if(opts&&(opts.crisis||opts.goals)){S.seed=opts.seed>>>0;S.crisisOn=!!opts.crisis;if(opts.goals)S.goals=goalsAssign(S.seed,ps.length,rounds)}
 hooks.gameBoard();AN();log('Игра началась. У каждого '+fmt(1500)+'.');if(S.goals)log('У каждого игрока есть тайная цель');
 if(S.blitz)blitzDeal(S.seed,ps.length).forEach((hand,k)=>{hand.forEach(i=>{S.own[i]={o:k,br:0}});log('Блиц: '+ps[k].name+' получает '+hand.map(i=>cells[i].n.replace('\u00ad','')).join(' и '))});
 {let cand=ps.map((p,k)=>k),txt='',again=false;while(cand.length>1){const sum={};cand.forEach(k=>{sum[k]=1+Math.floor(rand01()*6)+1+Math.floor(rand01()*6)});txt+=(again?' (переброс: ':'')+cand.map(k=>ps[k].name+' '+sum[k]).join(', ')+(again?')':'');const top=Math.max(...cand.map(k=>sum[k]));cand=cand.filter(k=>sum[k]===top);again=true}
  S.turn=S.first=cand[0];log('Бросок на первый ход: '+txt+'. Первым ходит '+ps[cand[0]].name)}
 for(let k=0;k<NEWS_START;k++)newsAdd();startTurn()}
