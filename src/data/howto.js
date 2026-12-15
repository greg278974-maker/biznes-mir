/* Справка для заявки платформы: те же 7 пунктов, что в окне «Правила», в короткой форме, до 1000 знаков (этап 11б). */
import {RULES} from './rules.js';
export const HOWTO_TEXT=RULES.map((x,k)=>(k+1)+') '+x.h+': '+x.s).join(' ');
