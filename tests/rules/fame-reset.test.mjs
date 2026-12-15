// Проверки resetFame (state/fame.js) в Node: localStorage подменяется. Запуск: node tests/rules/fame-reset.test.mjs
import assert from 'node:assert/strict';
const mem=new Map();globalThis.localStorage={getItem:k=>mem.has(k)?mem.get(k):null,setItem:(k,v)=>{mem.set(k,String(v))},removeItem:k=>{mem.delete(k)}};
const F=await import('../../src/state/fame.js');const {titleIdx}=await import('../../src/rules/math.js');
let n=0;const t=(name,f)=>{f();n++;console.log('ОК',name)};
const seed=()=>{mem.clear();mem.set('bm-fame',JSON.stringify({'тест':{name:'Тест',total:70000,wins:3,games:12,feats:['x'],botWin:2},'другой':{name:'Другой',total:500,wins:0,games:1}}));mem.set('bm-tokens','42');mem.set('bm-name','Тест');mem.set('bm-snd','1');mem.set('bm-cos','{"a":1}');mem.set('bm-save','{"S":1}')};
t('стирает запись имени и жетоны, возвращает true',()=>{seed();assert.equal(F.resetFame(' ТЕСТ '),true);assert.equal(F.fameLoad()['тест'],undefined);assert.equal(mem.has('bm-tokens'),false)});
t('чужие записи и настройки не тронуты',()=>{assert.equal(F.fameLoad()['другой'].total,500);for(const k of['bm-name','bm-snd','bm-cos','bm-save'])assert.ok(mem.has(k),k)});
t('после сброса fameOf даёт нули, титул 0',()=>{const f=F.fameOf('Тест');assert.deepEqual([f.total,f.wins,f.games],[0,0,0]);assert.equal(titleIdx(f.total),0)});
t('повторный сброс без записи не падает и возвращает false',()=>{assert.equal(F.resetFame('Тест'),false);assert.equal(F.resetFame(''),false);assert.equal(F.resetFame(undefined),false)});
t('без записи жетоны всё равно стираются, чужие записи целы',()=>{seed();F.resetFame('Нет такого');assert.equal(mem.has('bm-tokens'),false);assert.equal(F.fameLoad()['тест'].total,70000)});
console.log('fame-reset: '+n+' проверок');
