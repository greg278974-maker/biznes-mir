/* Поле лиги (9ж): лига партии кладётся в body.dataset.league; картинку поля рисует CSS (псевдоэлемент .board::before, позади клеток) на компьютере и планшете.
   Лига партии: S.league, у старой партии без лиги первая. На телефоне поля нет. */
import {S} from '../state/store.js';
import {BOARDS} from '../data/boards.js';
export function frameFit(){const lg=S&&S.ps?Math.min(BOARDS.length-1,Math.max(0,Number.isInteger(S.league)?S.league:0)):-1;
 if(lg<0){delete document.body.dataset.league}else document.body.dataset.league=lg+1}
