// локальный сервер проверок: отдаёт сборку dist-test (BM_TEST=1 vite build --outDir dist-test; npm run build:test).
// В сборке уже есть window.__t (доступ к состоянию игры из Playwright), код не минифицирован.
const http=require('http'),fs=require('fs'),path=require('path');
const ROOT=process.env.BM_ROOT||path.join(__dirname,'..');
const DIST=path.join(ROOT,process.env.BM_DIST||'dist-test');
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.json':'application/json'};
module.exports=function(opt={}){return new Promise(ok=>{const s=http.createServer((req,res)=>{let u=decodeURIComponent(req.url.split('?')[0]);if(u==='/')u='/index.html';
 const f=path.join(DIST,u);
 if(!f.startsWith(DIST)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){res.statusCode=u==='/favicon.ico'?204:404;return res.end()}
 res.setHeader('content-type',MIME[path.extname(f)]||'application/octet-stream');
 if(u==='/index.html'){let h=fs.readFileSync(f,'utf8');
  h=h.replace('<head>',"<head><script>if(localStorage.getItem('bm-auto')===null)localStorage.setItem('bm-auto','0')</script>");/* старые проверки сами решают, когда кончать ход */
  if(process.env.FIELD)h=h.replace('<head>',"<head><script>localStorage.setItem('bm-view','field')</script>");
  return res.end(h)}
 if(opt.noNet&&u.endsWith('.js')){return res.end(fs.readFileSync(f,'utf8').replace(/const NETWORK_ENABLED\s*=\s*true;/,'const NETWORK_ENABLED = false;'))}
 res.end(fs.readFileSync(f))});s.listen(0,()=>ok({url:'http://localhost:'+s.address().port+'/',close:()=>s.close()}))})};
