// Каждое имя, которое main.js импортирует из src/, должно существовать. Модули src/ui/ работают только в браузере, поэтому их экспорты ищутся по тексту.
import fs from 'fs';
const s=fs.readFileSync(new URL('../../src/main.js',import.meta.url),'utf8');let bad=0;
const has=(txt,n)=>txt.split(/\r?\n/).some(l=>(/^export (async )?(const|let|function) /.test(l)||/^export \{[^}]*\} from/.test(l))&&new RegExp('(?<![\\w$])'+n.replace(/\$/g,'\\$')+'(?![\\w$])').test(l));
for(const m of s.matchAll(/^import \{([^}]*)\} from '(\.[^']+)';/gm)){const url=new URL('../../src/'+m[2].slice(2),import.meta.url);
 const names=m[1].split(',').map(x=>x.trim().split(' as ')[0]);
 if(m[2].startsWith('./ui/')){const txt=fs.readFileSync(url,'utf8');for(const n of names){if(!has(txt,n)){console.log('НЕТ',n,'в',m[2]);bad++}}continue}
 const mod=await import(url);for(const n of names){if(!(n in mod)){console.log('НЕТ',n,'в',m[2]);bad++}}}
console.log(bad?'есть пропуски':'все импорты main.js существуют');
if(bad)process.exitCode=1;
