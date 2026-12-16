/* Правила показа рекламы (этап 13), чистые функции без SDK и DOM. */
const num=(k,d)=>{const v=typeof window!=='undefined'?+window[k]:0;return v>0?v:d};
export const adGap=()=>num('BM_AD_GAP_SECONDS',180)*1000;      /* между любыми двумя показами рекламы */
export const adCount=()=>num('BM_AD_COUNTDOWN',5);             /* секунд на экране «Реклама через…» */
/* Межстраничная: только между партиями по клику игрока. Возвращает причину отказа или '' (можно показывать).
   c: {now,lastAt,starts (сколько раз игрок начинал партию в этой сессии, включая этот клик),noAds,inGame,netOn,available} */
export function interstitialWhy(c){
 if(c.noAds)return 'noads';if(c.inGame)return 'game';if(c.netOn)return 'net';if(!c.available)return 'unavail';
 if(c.starts<2)return 'first';if(c.lastAt&&c.now-c.lastAt<adGap())return 'gap';return''}
/* С наградой: показывать кнопку, только если реклама доступна и сразу перед этим не было межстраничной на этом экране (10 секунд) */
export function rewardWhy(c){if(!c.available)return 'unavail';if(c.lastKind==='interstitial'&&c.now-c.lastAt<10000)return 'recent';return''}
