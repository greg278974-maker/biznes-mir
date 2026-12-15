/* Победы по месту (id) и по позиции относительно первого хода: node tools/sim-seat.mjs [режим 12|18] [партий] */
import {runGame} from '../src/engine/headless.js';
const mode=+process.argv[2]||12,N=+process.argv[3]||1000,P=4;
const byId=Array(P).fill(0),byPos=Array(P).fill(0),first=Array(P).fill(0);let tie=0;
for(let s=1;s<=N;s++){const r=runGame({seed:s,players:P,mode,record:false}).result;
 const ord=[...r.players].sort((a,b)=>a.place-b.place);const w=ord[0].id;byId[w]++;byPos[(w-r.first+P)%P]++;first[r.first]++;
 if(ord[0].worth===ord[1].worth)tie++}
console.log('mode',mode,'byId',byId.map(x=>(x/N*100).toFixed(1)),'byPos(0=first)',byPos.map(x=>(x/N*100).toFixed(1)),'first',first.map(x=>(x/N*100).toFixed(1)),'ties',tie);
