/* Сроки сетевой игры в секундах. В тестах переопределяются глобальными BM_FILL_SECONDS, BM_BEAT_SECONDS, BM_STALE_SECONDS, BM_LOST_SECONDS. */
import {BLITZ} from '../data/rules.js';
const num=(k,d)=>{const v=typeof window!=='undefined'?+window[k]:0;return v>0?v:d};
export const netFill=()=>num('BM_FILL_SECONDS',35);   /* сколько хозяин публичной комнаты ждёт людей, потом места занимают боты */
export const netNewbieExtra=()=>num('BM_NEWBIE_EXTRA',60); /* стол новичков: добавка ко времени хода в первом круге, пока читают правила */
export const netBeatSec=()=>num('BM_BEAT_SECONDS',15);  /* как часто хозяин обновляет комнату (признак, что он жив) */
export const netStaleSec=()=>num('BM_STALE_SECONDS',120); /* гость в ожидании: хозяин молчит дольше, комната закрыта (этап 23: было 45) */
export const netLostSec=()=>num('BM_LOST_SECONDS',150);   /* гость в партии: ни снимков, ни сигналов дольше, партия завершена (этап 23: было 60) */
/* Этап 24: перехват хоста. Гость в партии, не слыша хоста 25 с, пробует стать ведущим; очередь по месту: первый человек ждёт 25 с, второй 30 с, третий 35 с */
export const netClaimSec=()=>num('BM_CLAIM_SECONDS',25);
export const netClaimStep=()=>{const v=typeof window!=='undefined'&&window.BM_CLAIM_STEP!==undefined?+window.BM_CLAIM_STEP:NaN;return v>=0?v:5};
export const netClaimRetrySec=()=>num('BM_CLAIM_RETRY_SECONDS',10); /* после отказа (false) следующая попытка не раньше чем через столько секунд */
export const netHostSilentSec=()=>num('BM_HOSTSILENT_SECONDS',20); /* хост считается молчащим, если строка комнаты не обновлялась дольше (то же число в sql/claim_host.sql, проверяет база; здесь для мока) */
export const netWaitSec=()=>num('BM_WAIT_SECONDS',15);   /* этап 23: с какого молчания хозяина гость видит плашку «Нет связи» */
/* Этап 17: таймер хода и замена ушедшего. В тестах: BM_TURN_SECONDS, BM_TURN_EXTRA, BM_ABSENT_SECONDS, BM_PING_SECONDS. */
export const netTurnSec=()=>num('BM_TURN_SECONDS',40);      /* время на ход живого игрока */
export const netBlitzTurnSec=()=>num('BM_BLITZ_TURN',BLITZ.turnSec);   /* Блиц: ход без добавки за решение */
export const netBlitzAuSec=()=>num('BM_BLITZ_AUCTION',BLITZ.auctionSec); /* Блиц: на одну ставку */
export const netTurnExtra=()=>num('BM_TURN_EXTRA',15);      /* добавка, если открыто решение: аукцион, обмен, покупка, долг */
export const netAbsentSec=()=>num('BM_ABSENT_SECONDS',60);  /* гость молчит дольше: его заменяет бот */
export const netPingSec=()=>num('BM_PING_SECONDS',15);      /* как часто гость подаёт сигнал «я здесь» */
export const MISS_MAX=2;                                    /* пропусков хода подряд до замены ботом */
