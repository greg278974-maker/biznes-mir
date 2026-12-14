const {chromium}=require('playwright-core');const serve=require('./serve');
const OUT='E:/Мои игры/Бизнес мир 2.0/screenshots';let fails=0;
const ok=(c,t,extra)=>{console.log((c?'ОК   ':'СБОЙ ')+t+(c||extra===undefined?'':' -> '+JSON.stringify(extra)));if(!c)fails++};
(async()=>{const srv=await serve();const b=await chromium.launch({channel:'msedge'});const errs=[];
 for(const[w,h]of[[390,844],[844,390],[568,320],[1300,950]]){const name=w+'x'+h;
  const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:w<900,hasTouch:w<900,deviceScaleFactor:w<900?2:1});await ctx.grantPermissions(['clipboard-read','clipboard-write']);
  /* внешние сайты не открываем: отвечаем пустой страницей */
  await ctx.route(/t\.me|wa\.me|whatsapp|telegram/,r=>r.fulfill({body:'ok',contentType:'text/html'}));
  const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
  await p.addInitScript(()=>{Object.defineProperty(navigator,'share',{configurable:true,writable:true,value:undefined})});
  await p.goto(srv.url+'?local');await p.click('#netBtn');await p.click('#netCreate');await p.waitForSelector('#netRoomCode');const code=await p.textContent('#netRoomCode');
  const link=srv.url+'?room='+code+'&local';
  const vis=await p.evaluate(()=>['netShare','netCopy','netTg','netWa'].map(id=>{const e=document.getElementById(id),q=e.getBoundingClientRect(),at=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);
    return{id,h:Math.round(q.height),ok:q.left>=0&&q.right<=innerWidth&&q.top>=0&&q.bottom<=innerHeight&&(at===e||e.contains(at)),cut:e.scrollWidth>e.clientWidth+1}}));
  ok(vis.every(v=>v.ok&&v.h>=44&&!v.cut),name+': 4 кнопки видны без прокрутки, высота от 44 px: '+vis.map(v=>v.h).join(', '),vis.filter(v=>!v.ok||v.h<44||v.cut));
  ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+': нет горизонтальной прокрутки');
  await p.screenshot({path:`${OUT}/share-${name}.png`});
  const clip=()=>p.evaluate(()=>navigator.clipboard.readText()),label=id=>p.textContent('#'+id);
  await p.evaluate(()=>navigator.clipboard.writeText('пусто'));await p.click('#netCopy');await p.waitForTimeout(200);
  ok(await clip()===link,name+': «Скопировать ссылку» кладёт в буфер '+await clip(),link);ok(await label('netCopy')==='Ссылка скопирована',name+': надпись «Ссылка скопирована»');
  await p.evaluate(()=>window.__t('netLobby()'));ok(await label('netCopy')==='Ссылка скопирована',name+': надпись переживает перерисовку комнаты');
  await p.waitForTimeout(2200);ok(await label('netCopy')==='Скопировать ссылку',name+': через 2 секунды надпись вернулась');
  /* без navigator.share «Поделиться» копирует */
  await p.evaluate(()=>navigator.clipboard.writeText('пусто'));await p.click('#netShare');await p.waitForTimeout(200);
  ok(await clip()===link&&await label('netShare')==='Ссылка скопирована',name+': без navigator.share «Поделиться» копирует ссылку');await p.waitForTimeout(2100);
  /* с navigator.share */
  await p.evaluate(()=>{window.__sh=[];navigator.share=async d=>{window.__sh.push(d)};return navigator.clipboard.writeText('пусто')});await p.click('#netShare');await p.waitForTimeout(200);
  const sh=await p.evaluate(()=>window.__sh);ok(sh.length===1&&sh[0].text==='Играем в Бизнес Мир. Код комнаты: '+code&&sh[0].url===link,name+': navigator.share получил text и url',sh);ok(await clip()==='пусто','и буфер не тронут');
  await p.evaluate(()=>{navigator.share=async()=>{throw new DOMException('closed','AbortError')}});await p.click('#netShare');await p.waitForTimeout(300);
  ok(await clip()==='пусто'&&await label('netShare')==='Поделиться'&&(await p.textContent('#netErr'))==='',name+': закрытое окно отправки не считается ошибкой');
  /* запасной путь копирования */
  await p.evaluate(()=>{window.__w=navigator.clipboard.writeText.bind(navigator.clipboard);return window.__w('пусто').then(()=>{Object.defineProperty(navigator.clipboard,'writeText',{configurable:true,value:()=>Promise.reject(new Error('no'))})})});
  await p.click('#netCopy');await p.waitForTimeout(300);ok(await clip()===link&&await label('netCopy')==='Ссылка скопирована',name+': запасной путь через execCommand работает');
  /* Telegram и WhatsApp */
  const text='Играем в Бизнес Мир. Код комнаты: '+code;
  for(const[id,want]of[['netTg','https://t.me/share/url?url='+encodeURIComponent(link)+'&text='+encodeURIComponent(text)],['netWa','https://wa.me/?text='+encodeURIComponent(text+' '+link)]]){
   const a=await p.$eval('#'+id,e=>({href:e.getAttribute('href'),t:e.target,rel:e.rel}));ok(a.href===want&&a.t==='_blank'&&a.rel==='noopener',name+': '+id+' адрес и rel верны',a);
   const[pop]=await Promise.all([ctx.waitForEvent('page',{timeout:8000}),p.click('#'+id)]).catch(()=>[null]);ok(!!pop&&pop.url().startsWith(want.split('?')[0]),name+': '+id+' открывается в новой вкладке');if(pop)await pop.close()}
  await ctx.close()}
 ok(errs.length===0,'ошибок в консоли: '+errs.length,errs.slice(0,6));
 console.log(fails?'НЕ ПРОЙДЕНО: '+fails:'все проверки пройдены');await b.close();srv.close()})().catch(e=>{console.log('ТЕСТ УПАЛ',e.message.slice(0,500));process.exit(1)});
