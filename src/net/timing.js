/* Сроки сетевой игры в секундах. В тестах переопределяются глобальными BM_FILL_SECONDS, BM_BEAT_SECONDS, BM_STALE_SECONDS, BM_LOST_SECONDS. */
const num=(k,d)=>{const v=typeof window!=='undefined'?+window[k]:0;return v>0?v:d};
export const netFill=()=>num('BM_FILL_SECONDS',35);   /* сколько хозяин публичной комнаты ждёт людей, потом места занимают боты */
export const netBeatSec=()=>num('BM_BEAT_SECONDS',15);  /* как часто хозяин обновляет комнату (признак, что он жив) */
export const netStaleSec=()=>num('BM_STALE_SECONDS',120); /* гость в ожидании: хозяин молчит дольше, комната закрыта (этап 23: было 45) */
export const netLostSec=()=>num('BM_LOST_SECONDS',150);   /* гость в партии: ни снимков, ни сигналов дольше, партия завершена (этап 23: было 60) */
export const netWaitSec=()=>num('BM_WAIT_SECONDS',15);   /* этап 23: с какого молчания хозяина гость видит плашку «Нет связи» */
/* Этап 17: таймер хода и замена ушедшего. В тестах: BM_TURN_SECONDS, BM_TURN_EXTRA, BM_ABSENT_SECONDS, BM_PING_SECONDS. */
export const netTurnSec=()=>num('BM_TURN_SECONDS',40);      /* время на ход живого игрока */
export const netTurnExtra=()=>num('BM_TURN_EXTRA',15);      /* добавка, если открыто решение: аукцион, обмен, покупка, долг */
export const netAbsentSec=()=>num('BM_ABSENT_SECONDS',60);  /* гость молчит дольше: его заменяет бот */
export const netPingSec=()=>num('BM_PING_SECONDS',15);      /* как часто гость подаёт сигнал «я здесь» */
export const MISS_MAX=2;                                    /* пропусков хода подряд до замены ботом */
