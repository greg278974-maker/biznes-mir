// Кризисы на экране: цена со скидкой во всех окнах, быстрый старт, партия ботов. node smoke-crisis.cjs (из папки tests)
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path'),http=require('http');
const ROOT=path.join(__dirname,'..'),DIST=path.join(ROOT,'dist-test');
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const serve=()=>new Promise(ok=>{const s=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';const f=path.join(DIST,u);if(!f.startsWith(DIST)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0,()=>ok({url:'http://localhost:'+s.address().port+'/',close:()=>s.close()}))});
let bad=0;const ok=(c,m,x)=>{console.log((c?'ОК ':'СБОЙ ')+m+(c?'':' '+JSON.stringify(x)));if(!c)bad++};
(async()=>{require('child_process').execSync('npx vite build --outDir dist-test',{cwd:ROOT,env:{...process.env,BM_TEST:'1'},stdio:'ignore'});
 const srv=await serve(),b=await chromium.launch({channel:'msedge'}),errs=[];
 const open=async(pref)=>{const ctx=await b.newContext({viewport:{width:1300,height:950}}),p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/Failed to load/.test(m.text())&&errs.push(m.text()));
  await p.addInitScript(v=>{localStorage.setItem('bm-anim',JSON.stringify({move:'o',dice:'o',build:'o'}));localStorage.setItem('bm-tut','0');if(v!==null)localStorage.setItem('bm-crisis',v)},pref);
  await p.goto(srv.url+'?events=1');await p.waitForFunction(()=>typeof window.__t==='function');return p};
 const T=(p,c)=>p.evaluate(x=>window.__t(x),c);

 /* быстрый старт включает кризисы, даже если галка была снята, и не меняет сохранённый выбор */
 const Q=await open('0');await Q.click('#quick');await Q.waitForFunction(()=>window.__t('!!S'));
 ok(await T(Q,'S.crisisOn===true'),'быстрый старт: кризисы включены');
 ok(await Q.evaluate(()=>localStorage.getItem('bm-crisis'))==='0','быстрый старт: выбор игрока не переписан');

 /* бум стартапов: все цены свободной компании совпадают со списываемой */
 const A=await open(null);await A.click('#quick');await A.waitForFunction(()=>window.__t('!!S'));
 const found=await T(A,`(()=>{S.turn=0;S.ps[0].bot=false;S.phase='end';for(let s=1;s<300;s++)for(let r=8;r<=10;r++){S.seed=s;S.round=r;render();const e=document.getElementById('crisis');if(e&&e.className.includes('cr-boom'))return true}return false})()`);
 ok(found,'нашли круг с бумом стартапов');
 await T(A,"S.own={};S.ps[0].cash=5000;S.ps[0].pos=1;S.phase='buy';S.offer=1;render()");
 const price=await A.evaluate(()=>(document.querySelector('[data-a="buy"]').textContent.match(/\$[\d\s]+/)||[''])[0].trim());
 await A.click('#c1');await A.waitForSelector('#mbuy');
 const card=await A.textContent('#mbody'),btn=await A.textContent('#mbuy');
 ok(btn.includes(price),'кнопка покупки в карточке: цена со скидкой',[price,btn]);
 ok(card.includes('Сейчас из банка: '+price),'цена из банка в тексте карточки',[price,card.slice(0,200)]);
 const cash=await T(A,'S.ps[0].cash');await A.click('#mbuy');await A.waitForFunction(()=>window.__t('!!S.own[1]'));
 ok('$'+((cash-await T(A,'S.ps[0].cash'))*1000).toLocaleString('ru-RU')===price,'списано столько, сколько показано',[cash,price]);

 /* партия из четырёх ботов на 12 кругов доигрывается с кризисом и целями */
 const G=await open(null);for(let k=0;k<4;k++)await G.selectOption('#ty'+k,'b').catch(()=>{});
 await G.evaluate(()=>{for(let k=0;k<4;k++){const e=document.getElementById('ty'+k);e.value='b';e.dispatchEvent(new Event('change',{bubbles:true}))}});
 await G.click('#go');await G.waitForFunction(()=>window.__t('!!S'));
 ok(await T(G,'S.ps.every(p=>p.bot)&&S.crisisOn&&S.goals.length===4'),'боты: кризисы и цели включены');
 let banner=false;const until=Date.now()+420000;
 while(Date.now()<until){if(await G.$('#crisis'))banner=true;if(await G.$('.goals'))break;await G.waitForTimeout(400)}
 ok(!!await G.$('.goals'),'партия доиграна, цели открыты в итогах',await T(G,'[S.round,S.phase,S.turn]'));
 ok(banner,'за партию показывался баннер кризиса');
 ok(errs.length===0,'консоль без ошибок',errs.slice(0,3));
 await b.close();srv.close();console.log(bad?'SMOKE-CRISIS НЕ ПРОЙДЕН: '+bad:'smoke-crisis пройден');process.exit(bad?1:0)})();
