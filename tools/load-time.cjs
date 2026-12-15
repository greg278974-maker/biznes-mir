// Этап 12: время загрузки dist-pikabu при эмуляции Fast 3G (1,6 Мбит/с вниз, 750 кбит/с вверх, задержка 562 мс).
// node tools/load-time.cjs  (из корня проекта; нужен собранный dist-pikabu)
const {chromium}=require('../tests/node_modules/playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const dir=path.resolve(__dirname,'..','dist-pikabu');const M={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';const f=path.join(dir,u);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',M[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(r=>srv.listen(0,r));const b=await chromium.launch({channel:'msedge'});const c=await b.newContext({viewport:{width:1300,height:950}});const p=await c.newPage();
 const cdp=await c.newCDPSession(p);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
 await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:562,downloadThroughput:1.6*1024*1024/8,uploadThroughput:750*1024/8});
 let bytes=0;cdp.on('Network.loadingFinished',e=>{bytes+=e.encodedDataLength});
 const t0=Date.now();await p.goto('http://localhost:'+srv.address().port+'/',{waitUntil:'commit'});
 await p.waitForFunction(()=>!!document.getElementById('go').onclick,null,{timeout:120000});const tHome=Date.now()-t0,bHome=bytes;
 await p.waitForLoadState('load',{timeout:120000});const tLoad=Date.now()-t0,bLoad=bytes;
 await p.evaluate(()=>document.getElementById('quick').click());await p.waitForSelector('#acts button',{state:'visible',timeout:120000});await p.waitForTimeout(1500);const tGame=Date.now()-t0,bGame=bytes;
 console.log('Fast 3G: главный экран готов (скрипт выполнен) через '+(tHome/1000).toFixed(1)+' с ('+(bHome/1024).toFixed(0)+' КБ), событие load '+(tLoad/1000).toFixed(1)+' с ('+(bLoad/1024).toFixed(0)+' КБ), поле партии с кнопками хода '+(tGame/1000).toFixed(1)+' с ('+(bGame/1024).toFixed(0)+' КБ)');
 await b.close();srv.close()})();
