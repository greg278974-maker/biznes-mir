import {runGame} from '../../src/engine/headless.js';
const N=+process.argv[2]||1000;const t0=Date.now();let fin=0,rs=0,cap=0;
for(let s=1;s<=N;s++){const r=runGame({seed:s,players:4,mode:'bankrupt',maxRounds:300,record:false});if(r.result.finished)fin++;else cap++;rs+=r.result.rounds}
const dt=(Date.now()-t0)/1000;console.log('партий',N,'закончились банкротством',fin,'упёрлись в 300 кругов',cap,'средний круг',(rs/N).toFixed(1),'секунд всего',dt.toFixed(1),'на партию',(dt/N*1000).toFixed(1),'мс');
