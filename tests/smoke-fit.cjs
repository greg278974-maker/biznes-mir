// 9к: поле целиком в окне без прокрутки (широкий режим). node tests/smoke-fit.cjs [папка снимков]
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const OUT=path.join(__dirname,'shots',process.argv[2]||'after9k');fs.mkdirSync(OUT,{recursive:true});
const dir=path.resolve(__dirname,'..','dist-test'),P='/biznes-mir/';const M={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];u=u.slice(P.length-1);if(u==='/')u='/index.html';const f=path.join(dir,u);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',M[path.extname(f)]||'x');fs.createReadStream(f).pipe(r)});
const SZ=process.env.SZ?process.env.SZ.split(';').map(s=>s.split('x').map(Number)):[[1280,720],[1366,768],[1440,900],[1536,864],[1920,1080]];
(async()=>{await new Promise(r=>srv.listen(0,r));const b=await chromium.launch({channel:'msedge'});let bad=0;const ok=(c,t)=>{console.log((c?'ОК ':'СБОЙ ')+t);if(!c)bad++};
for(const [w,h] of SZ){const p=await b.newPage({viewport:{width:w,height:h}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>localStorage.setItem('bm-anim',JSON.stringify({move:'o',dice:'o',build:'o'})));
 await p.goto('http://localhost:'+srv.address().port+P);await p.click('#quick');await p.waitForSelector('.c',{state:'attached'});
 await p.evaluate(()=>__t('S.turn=0;S.first=0;S.phase="roll";render()'));await p.waitForTimeout(700);
 const r=await p.evaluate(()=>{const de=document.documentElement,b=document.getElementById('board').getBoundingClientRect(),acts=[...document.querySelectorAll('#acts button')].map(e=>e.getBoundingClientRect()),log=document.getElementById('log').getBoundingClientRect(),mid=document.querySelector('.mid'),pic=document.getElementById('board');
  const inV=q=>q.left>=-1&&q.top>=-1&&q.right<=innerWidth+1&&q.bottom<=innerHeight+1;
  return{scroll:Math.max(de.scrollHeight,document.body.scrollHeight)-innerHeight,scrollX:de.scrollWidth-innerWidth,board:inV(b)&&Math.abs(b.width-b.height)<2,bw:Math.round(b.width),btn:acts.length>=2&&acts.every(inV),nb:acts.length,midOver:mid.scrollHeight-mid.clientHeight,logH:Math.round(log.height),sq:[Math.round(b.left),Math.round(b.top),Math.round(b.bottom)]}});
 ok(r.scroll<=0&&r.scrollX<=0,w+'x'+h+' нет прокрутки (запас '+(-r.scroll)+' px по высоте)');
 ok(r.board,w+'x'+h+' поле квадратное и целиком в окне ('+r.bw+' px, низ '+r.sq[2]+')');
 ok(r.btn,w+'x'+h+' кнопки броска внутри окна (кнопок '+r.nb+')');
 ok(r.midOver<=1,w+'x'+h+' центр поля без переполнения (лишнее '+r.midOver+' px, журнал '+r.logH+' px)');
 await p.screenshot({path:OUT+'/'+w+'x'+h+'.png'});
 if(w===1280){await p.screenshot({path:OUT+'/1280x720-ход-игрока.png'});await p.evaluate(()=>__t("S.rotNews={id:(S.rotNews?S.rotNews.id:0)+1,list:[{i:1,text:'Смена состава: Вираж выходит на поле вместо Статус (отрасль Автомобили)'}]};render()"));await p.waitForTimeout(400);await p.screenshot({path:OUT+'/1280x720-новости.png'});
  const q=await p.evaluate(()=>{const e=document.getElementById('rotnews').getBoundingClientRect();return e.top>=0&&e.bottom<=innerHeight&&e.left>=0&&e.right<=innerWidth});ok(q,'1280x720 окно новостей целиком в окне')}
 ok(!errs.length,w+'x'+h+' ошибок консоли нет');await p.close()}
await b.close();srv.close();console.log(bad?'SMOKE-FIT: замечаний '+bad:'smoke-fit пройден');process.exit(bad?1:0)})();
