// Слой state/ в Node с поддельным localStorage: форматы ключей прежние, старые записи читаются.
import assert from 'node:assert/strict';
const mk=()=>{const m=new Map();return{getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),m}};
globalThis.localStorage=mk();globalThis.sessionStorage=mk();
const {saveRead,saveWrite,saveClear,archRead,archPush}=await import('../../src/state/save.js');
const F=await import('../../src/state/fame.js');const T=await import('../../src/state/settings.js');
let n=0;const t=(a,f)=>{f();n++;console.log('ОК',a)};
t('старое сохранение bm-save читается как раньше',()=>{localStorage.setItem('bm-save',JSON.stringify({v:1,pub:false,t:5,S:{round:3},cells:[['a',1,2,3,false]]}));assert.equal(saveRead().S.round,3)});
t('saveWrite пишет тот же формат; saveClear стирает',()=>{saveWrite({round:7},[{b:{n:'X',rv:9},rn:1,pn:2,fresh:1}],true);const s=saveRead();assert.deepEqual(s.cells,[['X',1,2,9,true]]);assert.equal(s.pub,true);saveClear();assert.equal(saveRead(),null)});
t('архив: новая запись первой, повтор по id заменяет, не больше 25',()=>{for(let i=0;i<30;i++)archPush({id:'g'+i},{pn:[]});assert.equal(archRead().length,25);assert.equal(archRead()[0].id,'g29');archPush({id:'g29',x:1},{});assert.equal(archRead().length,25)});
t('зал славы: старый формат, начисление и победа',()=>{localStorage.setItem('bm-fame',JSON.stringify({'аня':{name:'Аня',total:100,wins:1,games:2}}));
  const r=[{id:0,name:'Аня',bot:false,out:false,cash:500,pos:0,own:0},{id:1,name:'Бот',bot:true}];
  globalThis.__w=0;const rows=F.fameRecord([{id:0,name:'Аня',bot:false,out:true},{id:1,name:'Бот',bot:true}],null,0);
  assert.equal(rows[0].add,0);const x=F.fameOf('  Аня ');assert.equal(x.games,3);assert.equal(x.wins,2);assert.equal(x.total,100)});
t('гость записывает себя один раз на партию',()=>{const q={name:'Гость'};assert.equal(F.fameGuest(q,{add:50},true,'AB:1'),true);assert.equal(F.fameGuest(q,{add:50},true,'AB:1'),false);assert.equal(F.fameOf('Гость').total,50)});
t('настройки: звук, анимации, имя, вид',()=>{assert.equal(T.sndLoad(),true);T.sndSave(false);assert.equal(localStorage.getItem('bm-snd'),'0');assert.equal(T.sndLoad(),false);
  const o={move:'s'};localStorage.setItem('bm-anim',JSON.stringify({move:'o'}));T.animLoad(o);assert.equal(o.move,'o');T.nameSave('Ж');assert.equal(T.nameLoad(),'Ж');assert.equal(T.viewLoad(),'tape');T.viewSave('field');assert.equal(T.viewLoad(),'field')});
t('приватный режим: ошибки хранилища проглатываются',()=>{globalThis.localStorage={getItem(){throw new Error('x')},setItem(){throw new Error('x')},removeItem(){throw new Error('x')}};assert.equal(saveRead(),null);assert.deepEqual(F.fameLoad(),{});F.fameSave({});T.sndSave(true)});
console.log('всего проверок',n);
