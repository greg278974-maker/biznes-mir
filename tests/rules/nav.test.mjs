// Этап 15: в коде игры нет перезагрузки и перехода по адресу (страница может быть iframe площадки). Запуск: node tests/rules/nav.test.mjs
import {readdirSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const files=[];const walk=p=>{for(const e of readdirSync(p,{withFileTypes:true})){const f=join(p,e.name);e.isDirectory()?walk(f):f.endsWith('.js')&&files.push(f)}};walk('src');
const BAD=[/location\s*\.\s*(reload|assign|replace)\s*\(/,/location\s*\.\s*(href|pathname|search|hash)\s*=[^=]/,/(window|document|top|parent)\s*\.\s*location\s*=[^=]/,/(^|[^.\w])location\s*=[^=]/,/history\s*\.\s*(go|back|forward)\s*\(/];
let n=0;
for(const f of files){const s=readFileSync(f,'utf8');for(const r of BAD)assert.ok(!r.test(s),f+': найдено '+r)}
console.log('ОК в src нет location.reload/assign/replace, присваиваний location и history.go ('+files.length+' файлов)');
