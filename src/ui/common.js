/* Общие для интерфейса: медиазапросы и вопросы «чей ход / кто смотрит». Без логики игры. */
import {S,NET} from '../state/store.js';
import {cur,rentOf} from '../rules/math.js';
import {cells} from '../data/cells.js';
import {RENT_CAP} from '../data/events.js';
/* телефон: узкий экран, вертикаль или низкий горизонтальный */
export const LS=matchMedia('(orientation:landscape) and (max-height:520px)'),MQ=matchMedia('(max-width:600px), (orientation:portrait) and (max-width:700px), (orientation:landscape) and (max-height:520px)'),TP=matchMedia('(orientation:portrait) and (max-width:700px)');
/* телефон горизонтально: лента занимает место квадратного поля */
export const TL=matchMedia('(orientation:landscape) and (max-height:500px) and (max-width:999.98px) and (pointer:coarse)');
/* уменьшенная анимация по настройке системы */
export const STILL=matchMedia('(prefers-reduced-motion:reduce)');
export const myTurn=()=>{const p=cur();return!p.bot&&(!NET.on||p.id===NET.me)};
export const viewer=()=>NET.on?S.ps[NET.me]:!cur().bot?cur():S.ps.find(q=>q.id===S.lastHum&&!q.out)||S.ps.find(q=>!q.bot&&!q.out)||S.ps.find(q=>!q.bot);

export function rentOfSafe(i){const c=cells[i];return Math.min(RENT_CAP,c.t==='ut'?rentOf(i,7):rentOf(i,0))}
