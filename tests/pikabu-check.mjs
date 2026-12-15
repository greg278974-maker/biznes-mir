// Этап 12: в сборке для площадки нет запрещённых строк и внешних ссылок. Запуск: node tests/pikabu-check.mjs [папка, по умолчанию dist-pikabu]
import {readdirSync,readFileSync,statSync,existsSync} from 'node:fs';
import {join,extname} from 'node:path';
const dir=process.argv[2]||'dist-pikabu';
if(!existsSync(join(dir,'index.html'))){console.log('СБОЙ нет index.html в корне '+dir);process.exit(1)}
const files=[];const walk=p=>{for(const e of readdirSync(p,{withFileTypes:true})){const f=join(p,e.name);e.isDirectory()?walk(f):files.push(f)}};walk(dir);
const text=files.filter(f=>['.js','.html','.css','.json','.txt','.map'].includes(extname(f)));
const BAD=['t.me/','wa.me/','whatsapp','telegram','supabase','@supabase','vk.com','window.claude','cdn.jsdelivr','fonts.googleapis','fonts.gstatic','claude.ai','config.js','createClient'];
/* разрешены только пространства имён SVG/XML (это идентификаторы, а не переходы по ссылкам) */
const ALLOWED=[/^http:\/\/www\.w3\.org\/(2000\/svg|1999\/xlink|1999\/xhtml|XML\/1998\/namespace)$/];
let bad=0;const urls=new Map();
for(const f of text){const s=readFileSync(f,'utf8');const low=s.toLowerCase();
 for(const w of BAD)if(low.includes(w.toLowerCase())){console.log('СБОЙ '+f+': найдено «'+w+'»');bad++}
 for(const m of s.matchAll(/https?:\/\/[^\s"'`)<>\\]+/g)){urls.set(m[0],(urls.get(m[0])||0)+1)}}
for(const [u,c] of urls){if(ALLOWED.some(r=>r.test(u)))continue;console.log('СБОЙ внешняя ссылка: '+u+' x'+c);bad++}
const allowed=[...urls.keys()].filter(u=>ALLOWED.some(r=>r.test(u)));
console.log('файлов: '+files.length+', текстовых: '+text.length+'; разрешённые ссылки (пространства имён SVG, не переходы): '+(allowed.join(', ')||'нет'));
console.log(bad?'ПРОВАЛ: '+bad:'pikabu-check пройден');process.exit(bad?1:0)
