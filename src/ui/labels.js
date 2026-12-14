/* Подписи клеток: сокращения компаний, значки угловых клеток, короткая сумма, аренда свободной клетки. */
import {PUBLIC_NAMES} from '../data/flags.js';
import {PUB} from '../data/companies.js';
import {cells} from '../data/cells.js';
import {cellInfo} from '../rules/math.js';
import {S} from '../state/store.js';
import {rentOfSafe} from './common.js';
export const AB={'Starbucks':'SBX','McDonald’s':'MCD','Airbnb':'ABN','Pepsi':'PEP','Nestlé':'NES','Coca-Cola':'KO','Adidas':'ADS','Nike':'NKE','Intel':'INT','Zara':'ITX','Take-Two':'TTW','Booking':'BKG','Nintendo':'NTD','Sony':'SNY','Spotify':'SPT','AMD':'AMD','Netflix':'NFX','Meta':'MET','Mercedes-Benz':'MBG','Toyota':'TM','Tesla':'TSL','Uber':'UBR','PDD':'PDD','Alibaba':'BAB','NVIDIA':'NVD','Amazon':'AMZ','LG':'LG','Xiaomi':'XMI','Samsung':'SMS','Microsoft':'MSF','SpaceX':'SPX','Google':'GGL','Apple':'AAP','OpenAI':'OAI','Anthropic':'ANT'};
if(PUBLIC_NAMES)Object.values(PUB).forEach(([n,t])=>AB[n]=t);
export const ICON={go:'<path d="M20 12H5M11 5l-7 7 7 7"/>',
 jail:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>',
 news:'<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M8 9h8M8 12h8M8 15h5"/>',
 case:'<rect x="4.5" y="4.5" width="15" height="15" rx="3"/><path d="M9 9h.01M15 9h.01M12 12h.01M9 15h.01M15 15h.01"/>',
 tax:'<path d="M6 18L18 6"/><circle cx="8" cy="8" r="2"/><circle cx="16" cy="16" r="2"/>',
 park:'<path d="M12 2.5c1 0 1.6 1 1.6 2.2V9l7.4 4.6v2.2l-7.4-2.3v4.8l2.4 1.8v1.600l-4-1.2-4 1.200v-1.600l2.4-1.8v-4.800L3 15.8v-2.200L10.400 9V4.7c0-1.200.6-2.2 1.600-2.200z"/>',
 gojail:'<path d="M4 10v4h3l9 5V5l-9 5zM7 14l1.5 6H11l-1-5.500M19.5 9.500a4 4 0 010 5"/>'};
export function abbrMap(){const key=cells.map(c=>c.n).join('|');if(abbr._k===key)return abbr._m;const used=new Set(),m={};
 for(const c of cells){if(!c.g)continue;const main=c.n.replace(/\u00ad/g,'').split(' (')[0],real=PUBLIC_NAMES||c.n===c.rn0;let cand=real&&AB[main]?AB[main]:null;
  if(!cand||used.has(cand)){const L=main.replace(/[^A-Za-zА-Яа-я0-9]/g,'').toUpperCase(),opts=[L.slice(0,3),L[0]+L.slice(2,4),L[0]+L[1]+L.slice(3,4),L[0]+L.slice(-2)];cand=opts.find(x=>x.length>=2&&!used.has(x))||(L.slice(0,2)+(used.size%10))}
  used.add(cand);m[c.i]=cand}
 abbr._k=key;abbr._m=m;return m}
export function abbr(c){if(!c.g)return'';return cellInfo(c.i).code||abbrMap()[c.i]||''}
export function iconSvg(t){return ICON[t]?'<svg viewBox="0 0 24 24" aria-hidden="true">'+ICON[t]+'</svg>':''}
export function cmoney(v){v=Math.round(v);return '$'+(v>=1000?(Math.round(v/100)/10).toString().replace('.',',')+'M':v+'K')}
export function rentFree(i,p){if(S.own[i])return rentOfSafe(i);S.own[i]={o:p.id,br:0,m:false};try{return rentOfSafe(i)}catch(e){return 0}finally{delete S.own[i]}}
