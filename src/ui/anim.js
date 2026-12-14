/* Режим анимации по настройке и замер скорости. Общее для зданий и эффектов. */
import {PERF} from '../state/store.js';
import {STILL} from './common.js';
import {OPT} from './cosmetics.js';
export const animMode=k=>STILL.matches||PERF.on?'o':OPT[k]||'s';
export function fxProbe(){if(PERF.on||PERF.run||document.hidden||STILL.matches)return;PERF.run=true;let n=0,t0=0;
 const tick=t=>{if(!t0)t0=t;else n++;const d=t-t0;if(d<600)return requestAnimationFrame(tick);PERF.run=false;if(document.hidden||d>3000)return;PERF.bad=n*1000/d<30?PERF.bad+1:0;if(PERF.bad>=3){PERF.on=true;document.body.classList.add('lite')}};requestAnimationFrame(tick)}
