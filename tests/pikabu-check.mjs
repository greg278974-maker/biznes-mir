// Этапы 12 и 12б: в сборке для площадки нет запрещённых строк и внешних ссылок, кроме адреса Supabase
// (берётся из SUPABASE_URL; без ключей используется заглушечный адрес) и безобидных строк внутри supabase-js.
// Запуск: node tests/pikabu-check.mjs [папка, по умолчанию dist-pikabu]
import {readdirSync,readFileSync,existsSync} from 'node:fs';
import {join,extname} from 'node:path';
const dir=process.argv[2]||'dist-pikabu';
if(!existsSync(join(dir,'index.html'))){console.log('СБОЙ нет index.html в корне '+dir);process.exit(1)}
const files=[];const walk=p=>{for(const e of readdirSync(p,{withFileTypes:true})){const f=join(p,e.name);e.isDirectory()?walk(f):files.push(f)}};walk(dir);
const text=files.filter(f=>['.js','.html','.css','.json','.txt','.map'].includes(extname(f)));
const BAD=['t.me/','wa.me/','whatsapp','telegram','vk.com','window.claude','cdn.jsdelivr','fonts.googleapis','fonts.gstatic','claude.ai','config.js'];
const SUPA=(process.env.SUPABASE_URL||'https://stub-project.supabase.co').replace(/\/+$/,'');
const esc=s=>s.replace(/[.*+?^${}()|[\]\\\/]/g,'\\$&');
/* разрешено: пространства имён SVG/XML (идентификаторы, не переходы); тексты предупреждений в консоли внутри supabase-js;
   значение по умолчанию в auth-js (не используется, адрес берётся из BM_CONFIG); голые префиксы http(s):// в коде библиотеки; адрес Supabase */
const ALLOWED=[
 /^http:\/\/www\.w3\.org\/(2000\/svg|1999\/xlink|1999\/xhtml|XML\/1998\/namespace)$/,
 /^https:\/\/github\.com\/orgs\/supabase\/discussions\/\d+$/,
 /^https:\/\/github\.com\/supabase\/supabase-js\/blob\/master\/packages\/core\/[a-z-]+\/migrations\/[a-z-]+\.md`?$/,
 /^http:\/\/localhost:9999$/,
 /^https?:\/\/$/,
 /^https:\/\/(gs\.eponesh\.com|s3\.gamepush\.com\/files\/gs|s3-eu\.gamepush\.com|gamepush\.com)\/sdk\/game-score\.js$|^https:\/\/s3\.gamepush\.com\/files\/gs\/sdk\/game-score\.js$/, /* Этап 13: адрес SDK GamePush (четыре зеркала из документации) */
 new RegExp('^'+esc(SUPA)+'$')
];
let bad=0;const urls=new Map();
/* Этап 20: адрес сервера только https (значит и realtime по wss) */
if(!/^https:\/\//.test(SUPA)){console.log('СБОЙ адрес Supabase не https: '+SUPA);bad++}
const idx=readFileSync(join(dir,'index.html'),'utf8');if(/(^|[^a-z])ws:\/\/|["']http:\/\/(?!www\.w3\.org|localhost:9999)/.test(idx)){console.log('СБОЙ в index.html есть http:// или ws://');bad++}
for(const f of text){const s=readFileSync(f,'utf8');const low=s.toLowerCase();
 for(const w of BAD)if(low.includes(w.toLowerCase())){console.log('СБОЙ '+f+': найдено «'+w+'»');bad++}
 for(const m of s.matchAll(/https?:\/\/[^\s"'`)<>\\]*/g)){urls.set(m[0],(urls.get(m[0])||0)+1)}}
for(const [u,c] of urls){if(ALLOWED.some(r=>r.test(u)))continue;console.log('СБОЙ внешняя ссылка: '+u+' x'+c);bad++}
const allowed=[...urls.keys()].filter(u=>ALLOWED.some(r=>r.test(u)));
console.log('файлов: '+files.length+', текстовых: '+text.length+'; разрешённые ссылки: '+(allowed.join(', ')||'нет'));
console.log(bad?'ПРОВАЛ: '+bad:'pikabu-check пройден');process.exit(bad?1:0)
