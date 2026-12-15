// Сборка для площадки Pikabu: dist-pikabu (index.html в корне, пути относительные) и dist-pikabu.zip (содержимое папки, не папка).
import {execSync} from 'node:child_process';
import {rmSync,existsSync,readdirSync,statSync} from 'node:fs';
import {join} from 'node:path';
const out='dist-pikabu',zip='dist-pikabu.zip';
if(!process.env.SUPABASE_URL||!process.env.SUPABASE_ANON_KEY){console.error('Сборка для площадки: задайте переменные окружения SUPABASE_URL и SUPABASE_ANON_KEY (адрес проекта и публичный ключ anon; service_role нельзя).');console.error('Пример (PowerShell): $env:SUPABASE_URL="https://xxxx.supabase.co"; $env:SUPABASE_ANON_KEY="..."; npm run build:pikabu');process.exit(1)}
rmSync(out,{recursive:true,force:true});rmSync(zip,{force:true});
execSync('npx vite build --outDir '+out+' --emptyOutDir',{stdio:'inherit',env:{...process.env,PLATFORM:'pikabu'}});
if(!existsSync(join(out,'index.html')))throw new Error('нет index.html в корне '+out);
/* zip из содержимого папки (не из самой папки), пути с прямыми слэшами: bsdtar (есть в Windows 10+) или zip */
const top=readdirSync(out);
if(process.platform==='win32')execSync('"'+join(process.env.SystemRoot||'C:/Windows','System32','tar.exe')+'" -a -c -f '+zip+' -C '+out+' '+top.join(' '),{stdio:'inherit'});
else execSync('cd '+out+' && zip -qr ../'+zip+' '+top.join(' '),{stdio:'inherit'});
const size=p=>readdirSync(p,{withFileTypes:true}).reduce((s,e)=>s+(e.isDirectory()?size(join(p,e.name)):statSync(join(p,e.name)).size),0);
console.log('dist-pikabu: '+(size(out)/1024).toFixed(0)+' КБ, zip: '+(statSync(zip).size/1024).toFixed(0)+' КБ');
