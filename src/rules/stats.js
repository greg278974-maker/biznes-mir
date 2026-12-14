/* Скрытая статистика партии: создаёт S.an (идентификатор берёт число из общего генератора). Без DOM; название режима имён даёт hooks.anNames. */
import {S} from '../state/store.js';
import {hooks} from './hooks.js';
import {rand01} from './rng.js';
export const AV=1;
export function AN(){if(!S)return null;if(!S.an){const n=S.ps.length;S.an={id:Date.now().toString(36)+rand01().toString(36).slice(2,7),v:AV,t0:Date.now(),lim:S.limit,names:hooks.anNames(),
 ps:S.ps.map(q=>({bot:q.bot,n:q.name})),st:S.ps.map(()=>({rentPaid:0,rentGot:0,bought:0,boughtSum:0,auWon:0,auSum:0,take:0,takeSum:0,sold:0,soldSum:0,tax:0,cards:0,dbl:0,jail:0,refuse:0,outR:0})),
 land:Array(48).fill(0),rentCell:Array(48).fill(0),buys:[],au:[],ev:{},wr:[],L:[]}}return S.an}
