// Этап 12: обёртка рекламы и фильтр имён. Запуск: node tests/rules/ads.test.mjs
import assert from 'node:assert/strict';
import {isBadName,cleanName} from '../../src/data/badwords.js';
const A=await import('../../src/ui/ads.js');
let n=0;const t=async(name,f)=>{await f();n++;console.log('ОК',name)};
await t('без SDK реклама сразу возвращает управление и не падает',async()=>{globalThis.window=undefined;assert.equal(A.isAvailable('rewarded'),false);assert.equal(await A.showInterstitial(),false);assert.equal(await A.showRewarded(),false)});
await t('SDK есть: показ и награда',async()=>{globalThis.window={__bmAds:{isAvailable:k=>k==='rewarded',showInterstitial:async()=>{},showRewarded:async()=>true}};assert.equal(A.isAvailable('rewarded'),true);assert.equal(A.isAvailable('interstitial'),false);assert.equal(await A.showInterstitial(),true);assert.equal(await A.showRewarded(),true)});
await t('ошибки SDK и блокировщика глотаются',async()=>{globalThis.window={__bmAds:{isAvailable(){throw new Error('x')},showInterstitial:async()=>{throw new Error('blocked')},showRewarded:()=>Promise.reject(new Error('blocked'))}};assert.equal(A.isAvailable('rewarded'),false);assert.equal(await A.showInterstitial(),false);assert.equal(await A.showRewarded(),false)});
await t('награда не засчитывается, если игрок не досмотрел',async()=>{globalThis.window={__bmAds:{showRewarded:async()=>false}};assert.equal(await A.showRewarded(),false)});
await t('фильтр имён: плохие слова заменяются на «Игрок»',()=>{for(const s of ['Сука','хуй','Xyй','fuck','Fuck You','Pizda','Ебанат','ПИДОР','b1tch'.replace('1','i')])assert.equal(cleanName(s),'Игрок',s)});
await t('фильтр имён: обычные имена не задеваются',()=>{for(const s of ['Greg','Мария','Алексей','Бизнесмен','Peacock','Sukanya','Дикий Вест','Ибрагим','Скуф','Ковалёв'])assert.equal(cleanName(s),s,s);assert.equal(isBadName(''),false)});
console.log('всего проверок',n);
