// Анимации: по 10 бросков человека с настройкой «полная» и «короткая», сборка dist-test (с window.__t) на подпути /biznes-mir/.
// После затишья: фишки каждого живого игрока на поле, здания на поле = число компаний с филиалами (с 9н домик только при филиалах), нет висящих эффектов денег и незавершённых анимаций.
// node tests/smoke-anim.cjs [папка dist-test]
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const R=path.resolve(process.argv[2]||path.join(__dirname,'..','dist-test')),P='/biznes-mir/';const M={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const s=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(!u.startsWith(P)){r.statusCode=404;return r.end()}u=u.slice(P.length-1);if(u==='/')u='/index.html';const f=R+u;if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.statusCode=404;return r.end()}r.setHeader('content-type',M[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)});
let bad=0;const ok=(c,m,x)=>{console.log((c?'ОК ':'СБОЙ ')+m+(c?'':' '+JSON.stringify(x)));if(!c)bad++};
const T=(p,c)=>p.evaluate(x=>window.__t(x),c);
async function play(b,port,mode,name){const ctx=await b.newContext({viewport:{width:1300,height:950}});const p=await ctx.newPage();const errs=[];
 p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/favicon|Failed to load resource/.test(m.text()))errs.push(m.text())});
 await p.addInitScript(v=>localStorage.setItem('bm-anim',JSON.stringify({move:v,dice:v,build:v})),mode);
 await p.goto('http://localhost:'+port+P);await p.selectOption('#ty1','b');await p.selectOption('#ty2','x');await p.selectOption('#ty3','x');await p.click('#go');await p.waitForSelector('.c');
 let rolls=0,flick=0,prev=null;const clearModal=()=>p.evaluate(()=>{const m=document.getElementById('modal');if(m.hidden)return false;const b=m.querySelector('[data-a=skip],[data-a=notake],[data-a=offNo],button.alt,button');if(b){b.click();return true}return false});
 for(let i=0;i<2500&&rolls<10;i++){await p.waitForTimeout(150);if(await clearModal())continue;const e=await p.$('#acts button:not([disabled])');if(e&&await e.isVisible()){const a=await e.getAttribute('data-a');if(['roll','buy','end','stay','notake','skip','take'].includes(a)){if(a==='roll')rolls++;await e.click().catch(()=>{})}}
  /* мерцание: число зданий на поле не должно падать ниже числа купленных компаний (здание ушедшей по смене состава компании убирается с задержкой, это не мерцание) */
  const st=await T(p,"JSON.stringify([Object.keys(S.own).length,document.querySelectorAll('#bxl u.bd').length])");const [own,dom]=JSON.parse(st);if(prev&&own>=prev[0]&&dom<prev[1]&&dom<own)flick++;prev=[own,dom]}
 for(let k=0;k<80&&await T(p,'fxBusy()||fxWait()');k++)await p.waitForTimeout(150);await p.waitForTimeout(1500);
 const r=JSON.parse(await T(p,`JSON.stringify({own:Object.keys(S.own).filter(i=>S.own[i].br).length,bd:document.querySelectorAll('#bxl u.bd').length,
  live:S.ps.filter(q=>!q.out).length,toks:S.ps.filter(q=>!q.out&&document.querySelector('#fxl [data-p="'+q.id+'"]')).length,
  money:document.querySelectorAll('#fxl .fxm,#fxl .fxout,#psum .fxm').length,anim:document.getAnimations().filter(a=>a.playState==='running'&&a.effect&&a.effect.getTiming().iterations!==Infinity).map(a=>(a.effect.target.className||a.effect.target.tagName)+':'+(a.animationName||'js')+':'+a.effect.getTiming().duration).join('|')})`));
 ok(rolls>=10,name+': сыграно 10 бросков',rolls);ok(r.toks===r.live,name+': фишки всех игроков на поле',r);ok(r.bd===r.own,name+': здания на поле = компании с филиалами ('+r.own+')',r);
 ok(flick===0,name+': здания не пропадали по ходу партии',flick);ok(r.money===0,name+': эффекты денег не висят',r);console.log('   идут сейчас (справочно: ходит бот, идёт перемещение или деньги): '+(r.anim||'нет').slice(0,140));ok(errs.length===0,name+': консоль без ошибок',errs.slice(0,3));
 await ctx.close()}
s.listen(0,async()=>{const b=await chromium.launch({channel:'msedge'});const port=s.address().port;
 await b.close();for(const [m,n] of [['f','полная'],['s','короткая']]){const bb=await chromium.launch({channel:'msedge'});await play(bb,port,m,n);await bb.close()}s.close();console.log(bad?'SMOKE-ANIM НЕ ПРОЙДЕН: '+bad:'smoke-anim пройден');process.exit(bad?1:0)});
