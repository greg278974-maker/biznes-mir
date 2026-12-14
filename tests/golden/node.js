// Тот же эталон, но партии считает безголовый движок src/engine/headless.js в Node, без браузера.
// node golden/node.js  - сравнить с tests/golden/expected-<зерно>.json побайтно
const fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
(async()=>{const {runGame}=await import(pathToFileURL(path.join(__dirname,'..','..','src','engine','headless.js')).href);
 let bad=0;const SEEDS=[1,2,3,42,777];
 for(const seed of SEEDS){const t0=Date.now();const r=runGame({seed,players:4,mode:'bankrupt',maxRounds:80});const text=JSON.stringify(r.rounds,null,1)+'\n';
  const f=path.join(__dirname,'expected-'+seed+'.json');const exp=fs.readFileSync(f,'utf8');const same=exp===text;
  const last=r.rounds[r.rounds.length-1];
  console.log((same?'ОК ':'СБОЙ ')+'зерно '+seed+': записей '+r.rounds.length+', последний круг '+last.round+', конец '+last.over+', '+(Date.now()-t0)+' мс');
  if(!same){bad++;fs.writeFileSync(path.join(__dirname,'node-actual-'+seed+'.json'),text)}}
 console.log(bad?'GOLDEN:NODE НЕ ПРОЙДЕН: '+bad:'golden:node пройден');process.exit(bad?1:0)})();
