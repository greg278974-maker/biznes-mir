import fs from 'fs';
const s=fs.readFileSync(new URL('../../src/main.js',import.meta.url),'utf8');let bad=0;
for(const m of s.matchAll(/^import \{([^}]*)\} from '(\.[^']+)';/gm)){const mod=await import(new URL('../../src/'+m[2].slice(2),import.meta.url));
 for(const n of m[1].split(',').map(x=>x.trim().split(' as ')[0])){if(!(n in mod)){console.log('НЕТ',n,'в',m[2]);bad++}}}
console.log(bad?'есть пропуски':'все импорты main.js существуют');
