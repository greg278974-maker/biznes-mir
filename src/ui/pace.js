/* 9ц: темп партии. Все паузы интерфейса (бот, торги бота, подписи, подсветки) берутся отсюда; правила, headless и golden их не видят.
   Базовые значения в коде равны прежним: «Быстро» = как было до 9ц. Файл можно запускать в Node (тесты). */
import {rawGet,rawSet} from '../state/storage.js';
export const PACE_K={s:1.8,n:1.4,f:1};
export const PACE_N={s:'Медленно',n:'Обычно',f:'Быстро'};
export const PACE_KEY='bm-pace';
/* чистая функция: множитель темпа; при «уменьшить движение» паузы не короче, чем в «Обычно» */
export const paceCalc=(mode,still,base)=>{let k=PACE_K[mode]||PACE_K.n;if(still&&k<PACE_K.n)k=PACE_K.n;return Math.round(base*k)};
const still=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion:reduce)').matches;
/* без сохранённого выбора: «Обычно»; под автоматизацией (старые тесты) «Быстро», чтобы тайминги тестов не менялись; явный выбор важнее */
export function paceLoad(){const v=rawGet(PACE_KEY);if(PACE_K[v])return v;return typeof navigator!=='undefined'&&navigator.webdriver?'f':'n'}
export const PACE={mode:paceLoad(),bonus:0,pend:[],until:0,paused:false,held:[]};
export function paceSet(v){if(!PACE_K[v])return;PACE.mode=v;rawSet(PACE_KEY,v)}
export const ms=base=>paceCalc(PACE.mode,still(),base);
/* пауза на важном для человека: следующая пауза бота длиннее на 600 мс, один раз */
export const paceBonus=()=>{PACE.bonus=600};
export const msx=base=>{const b=PACE.bonus;PACE.bonus=0;return ms(base)+b};
/* пауза бота, которую можно пропустить нажатием на поле: возвращает id таймера */
export function paceWait(fn,base){const e={id:0,fn};e.id=setTimeout(()=>{PACE.pend=PACE.pend.filter(x=>x!==e);if(PACE.paused){PACE.held.push(fn);return}fn()},msx(base));PACE.pend.push(e);return e.id}
/* партия закрыта: отложенные паузы больше не нужны */
export function paceDrop(){PACE.pend.forEach(e=>clearTimeout(e.id));PACE.pend=[];PACE.held=[]}
export function paceSkip(){if(PACE.paused)return false;const e=PACE.pend.shift();if(!e)return false;clearTimeout(e.id);e.fn();return true}
