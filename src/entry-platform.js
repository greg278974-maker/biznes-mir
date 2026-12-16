/* Вход сборки для площадки (этап 13). Порядок запуска: SDK (до 4 с) -> onGPInit -> gp.player.ready -> загрузка сохранения «bm» ->
   main.js (первая отрисовка меню) -> gp.gameStart(). Без SDK игра стартует как обычно. */
import {gpInit,gpGameStart,gpPreloader,hasNoAds,GP} from './ui/ads.js';
import {cloud} from './state/cloud.js';
import {boot} from './main.js';
gpInit().then(async gp=>{
 if(gp){try{await cloud.load()}catch(e){}}
 else GP.late=()=>{cloud.disable()}; /* SDK пришёл после таймаута: облако не трогаем, чтобы не затереть данные */
 if(gp&&!hasNoAds())await gpPreloader(); /* один раз, после загрузки сохранения и до boot/gameStart; с купленным NO_ADS рекламы нет */
 boot();
 await gpGameStart()});
