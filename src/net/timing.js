/* Сроки сетевой игры в секундах. В тестах переопределяются глобальными BM_FILL_SECONDS, BM_BEAT_SECONDS, BM_STALE_SECONDS, BM_LOST_SECONDS. */
const num=(k,d)=>{const v=typeof window!=='undefined'?+window[k]:0;return v>0?v:d};
export const netFill=()=>num('BM_FILL_SECONDS',35);   /* сколько хозяин публичной комнаты ждёт людей, потом места занимают боты */
export const netBeatSec=()=>num('BM_BEAT_SECONDS',15);  /* как часто хозяин обновляет комнату (признак, что он жив) */
export const netStaleSec=()=>num('BM_STALE_SECONDS',45); /* гость в ожидании: хозяин молчит дольше, комната закрыта */
export const netLostSec=()=>num('BM_LOST_SECONDS',60);   /* гость в партии: ни снимков, ни сигналов дольше, партия завершена */
