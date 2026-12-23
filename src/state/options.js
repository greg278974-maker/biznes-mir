/* Настройки стола: кризисы рынка. Здесь же решается, включать ли новые механики под автоматизацией. */
import {rawGet,rawSet} from './storage.js';
export const crisisPref=()=>rawGet('bm-crisis')!=='0';
export const crisisSet=v=>rawSet('bm-crisis',v?'1':'0');
/* под автотестами кризисы и цели выключены, кроме страницы с ?events=1: иначе старые эталоны и сценарии разойдутся */
export const extrasOn=()=>!navigator.webdriver||/[?&]events=1/.test(location.search);
/* зерно партии на одном устройстве; crypto, чтобы не сдвигать общий генератор */
export const newSeed=()=>crypto.getRandomValues(new Uint32Array(1))[0];
/* опции startGame */
export const gameExtras=(crisis,seed)=>extrasOn()?{crisis,goals:true,seed}:undefined;
