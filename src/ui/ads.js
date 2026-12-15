/* Обёртка рекламы площадки. Игра зовёт рекламу только через неё: без SDK (блокировщик, обычный сайт, офлайн) методы сразу возвращают управление,
   ошибки глотаются. SDK площадки кладёт объект в window.__bmAds: {isAvailable(kind), showInterstitial(), showRewarded()}. */
const sdk=()=>{try{return typeof window!=='undefined'&&window.__bmAds||null}catch(e){return null}};
export function isAvailable(kind){try{const s=sdk();return !!(s&&typeof s.isAvailable==='function'&&s.isAvailable(kind))}catch(e){return false}}
/* показать обычную рекламу: true, если реклама была показана */
export async function showInterstitial(){try{const s=sdk();if(!s||typeof s.showInterstitial!=='function')return false;await s.showInterstitial();return true}catch(e){return false}}
/* реклама за награду: true только если игрок досмотрел и награда положена */
export async function showRewarded(){try{const s=sdk();if(!s||typeof s.showRewarded!=='function')return false;return !!(await s.showRewarded())}catch(e){return false}}
/* «Поделиться» через SDK площадки (GamePush, этап 13): true, если SDK принял приглашение; без SDK false, и игра копирует код комнаты */
export async function shareInvite(text){try{const s=sdk();if(!s||typeof s.share!=='function')return false;return !!(await s.share(text))}catch(e){return false}}
export const ads={isAvailable,showInterstitial,showRewarded,shareInvite};
