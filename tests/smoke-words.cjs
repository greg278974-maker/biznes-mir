// 9м: в верхнем и нижнем рядах слова названий не рвутся, шрифт не меньше 8.5 px. node tests/smoke-words.cjs [папка снимков]
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const OUT=path.join(__dirname,'shots',process.argv[2]||process.env.SH||'after9m');fs.mkdirSync(OUT,{recursive:true});
const dir=path.resolve(__dirname,'..','dist-test'),P='/biznes-mir/';const M={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];u=u.slice(P.length-1);if(u==='/')u='/index.html';const f=path.join(dir,u);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',M[path.extname(f)]||'x');fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(r=>srv.listen(0,r));const b=await chromium.launch({channel:'msedge'});let bad=0;const ok=(c,t)=>{console.log((c?'ОК ':'СБОЙ ')+t);if(!c)bad++};
for(const [w,h] of [[1920,1080],[1600,900],[1300,950]]){const p=await b.newPage({viewport:{width:w,height:h}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:'+srv.address().port+P);await p.click('#quick');await p.waitForSelector('.c',{state:'attached'});
 await p.evaluate(()=>{__t('document.body.dataset.league=3')});await p.waitForTimeout(900);
 const r=await p.evaluate(()=>{const res={fs:{t:[],b:[]},brk:[],bad:[],min:99,n:0,minRent:99,pr:[]};const sp=document.createElement('span');sp.style.cssText='position:absolute;visibility:hidden;white-space:nowrap';document.body.appendChild(sp);
  for(let i=0;i<48;i++){if(i%12===0)continue;const c=document.getElementById('c'+i);if(!c||!(c.classList.contains('side-t')||c.classList.contains('side-b')))continue;
   const nm=c.querySelector('b');if(!nm)continue;const cs=getComputedStyle(nm);res.n++;res.min=Math.min(res.min,parseFloat(cs.fontSize));
   if(!c.classList.contains('spc'))res.fs[c.classList.contains('side-t')?'t':'b'].push(parseFloat(cs.fontSize));const words=nm.textContent.split(/\s+/).filter(Boolean);/* cs.font пустой, если заданы варианты цифр */sp.style.fontFamily=cs.fontFamily;sp.style.fontSize=cs.fontSize;sp.style.fontWeight=cs.fontWeight;sp.style.letterSpacing=cs.letterSpacing;
   const lw=Math.max(...words.map(x=>{sp.textContent=x;return sp.getBoundingClientRect().width}));
   const lh=parseFloat(cs.lineHeight)||parseFloat(cs.fontSize)*1.2;
   if(lw>c.clientWidth+.5&&!(nm.classList.contains('brk')&&parseFloat(cs.fontSize)<=7.6))res.bad.push(i+' '+nm.textContent+' слово '+lw.toFixed(1)+' > клетка '+c.clientWidth);
   if(!nm.classList.contains('brk')&&nm.getBoundingClientRect().height>words.length*lh*1.15+1)res.bad.push(i+' '+nm.textContent+' рвётся: высота '+nm.getBoundingClientRect().height.toFixed(1)+' строк '+words.length);
   if(nm.classList.contains('brk')){res.brk.push(nm.textContent);if(!c.classList.contains('spc'))(res.brkN=res.brkN||[]).push(nm.textContent)}const rn=c.querySelector('small.pz.rnt');if(rn){res.minRent=Math.min(res.minRent,parseFloat(getComputedStyle(rn).fontSize));if(rn.scrollWidth>c.clientWidth+.5||rn.getBoundingClientRect().height>parseFloat(getComputedStyle(rn).fontSize)*2.3)res.bad.push(i+' аренда не в одну строку')}
   const pz=c.querySelector('small.pz:not(.rnt)');if(pz)res.pr.push(Math.round(parseFloat(getComputedStyle(pz).fontSize)))}
  return res});
 ok(r.n>=20,w+'x'+h+' проверено клеток верхнего и нижнего рядов: '+r.n);
 ok(!(r.brkN||[]).length,w+'x'+h+' 9о: у обычных клеток слова не рвутся по буквам (короткие названия) '+(r.brkN||[]).join(', '));
 ok(Math.min(...r.fs.t,...r.fs.b)>=9,w+'x'+h+' 9о: общий шрифт названий ряда не меньше 9 px (EB Garamond увеличен на 17%, это около 10.5) ('+Math.min(...r.fs.t,...r.fs.b)+')');
 ok(!r.bad.length,w+'x'+h+' слова не рвутся '+r.bad.slice(0,4).join('; '));
 if(r.brk.length)console.log('  (не помещаются даже при 7.5 px, перенос по буквам: '+r.brk.join(', ')+')');ok(r.min>=7.5,w+'x'+h+' шрифт названия не меньше 7.5 (мин. '+r.min+', подпись аренды мин. '+r.minRent+', цена '+Math.min(...r.pr)+'..'+Math.max(...r.pr)+' px)');
 const sp_=a=>Math.max(...a)-Math.min(...a);ok(sp_(r.fs.t)<=.1&&sp_(r.fs.b)<=.1&&Math.abs(r.fs.t[0]-r.fs.b[0])<=.1,w+'x'+h+' один шрифт названий в верхнем ('+r.fs.t[0]+') и нижнем ('+r.fs.b[0]+') рядах, обычных клеток '+(r.fs.t.length+r.fs.b.length));ok(!errs.length,w+'x'+h+' ошибок консоли нет '+errs.slice(0,2));
 /* 9о-2: левый и правый столбцы и клетки событий */
 const r2=await p.evaluate(()=>{const o={col:[],ev:[],brk:[],short:[]};const cv=document.createElement('canvas').getContext('2d');
  for(let i=1;i<48;i++){if(i%12===0)continue;const c=document.getElementById('c'+i),nm=c&&c.querySelector('b');if(!nm||getComputedStyle(nm).display==='none')continue;const cs=getComputedStyle(nm),side=['t','b','l','r'].find(s=>c.classList.contains('side-'+s));
   const words=nm.textContent.replace(/­/g,'').split(/s+/).filter(Boolean),ls=parseFloat(cs.letterSpacing)||0;cv.font=cs.fontWeight+' '+cs.fontSize+' '+cs.fontFamily;
   const lw=Math.max(...words.map(x=>cv.measureText(x).width+ls*x.length)),aw=(side==='l'||side==='r')?nm.clientWidth:c.clientWidth-(c.classList.contains('spc')?4:6);
   if(lw>aw+.6)o.col.push(i+' '+nm.textContent+' '+side+' слово '+lw.toFixed(1)+' > '+aw);
   if(c.classList.contains('spc')||/^(Случай|Новости|Налог|Роскошь|Вести|Люкс)$/.test(nm.textContent))o.ev.push([nm.textContent,parseFloat(cs.fontSize)]);
   if(nm.dataset.s&&nm.textContent===nm.dataset.s)o.short.push(nm.dataset.f+'>'+nm.dataset.s)}
  return o});
 ok(!r2.col.length,w+'x'+h+' 9о-2: ни одно слово не рвётся ни в одном ряду и столбце '+r2.col.slice(0,5).join('; '));
 ok(r2.ev.every(e=>e[1]>=8),w+'x'+h+' 9о-2: шрифт клеток событий не меньше 8 px (с увеличением 17% около 9.4) ('+r2.ev.map(e=>e[0]+' '+e[1]).filter((x,k,a)=>a.indexOf(x)===k).join(', ')+')');
 console.log('  коротких названий на поле: '+r2.short.length+' '+r2.short.slice(0,40).join(' '));
 await p.screenshot({path:OUT+'/'+w+'x'+h+'-liga3.png'});await p.close()}
await b.close();srv.close();console.log(bad?'SMOKE-WORDS: замечаний '+bad:'smoke-words пройден');process.exit(bad?1:0)})();
