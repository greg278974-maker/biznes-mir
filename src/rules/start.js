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
export const newPlayer=(id,name,bot,col)=>({id,name,bot,col,cash:1500,pos:0,jail:0,jt:0,free:0,out:false,sh:{},cards:[],x2:false,shield:false,frozen:false});
export function startGame(ps,rounds,real){cells.forEach(c=>{c.fresh=false;c.rn=c.rn0;c.pn=c.pn0;c.rv=c.rv0;c.n=real?c.rn:c.pn});
 ps.forEach(p=>{const k=['x2','frz','law'][Math.floor(rand01()*3)];p.cards.push(k)});ps.forEach(p=>{if(!p.bot&&p.title===undefined){const total=hooks.fameTotal(p.name);p.title=titleIdx(total);p.stage=stageOf(total)}});
 const price={},ipo={},prev={};OWN.forEach(i=>{ipo[i]=price[i]=prev[i]=cells[i].b.cost/10});
 set({ps,blk:{},hot:{},surge:0,own:{},price,ipo,prev,turn:0,round:1,limit:rounds,phase:'roll',dice:[1,1],again:false,dbl:0,offer:null,log:[],msg:'Бросайте кубики'});
 hooks.gameBoard();AN();log('Игра началась. У каждого '+fmt(1500)+'.');for(let k=0;k<NEWS_START;k++)newsAdd();startTurn()}
