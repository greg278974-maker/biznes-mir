/* Единственный источник случайности для правил и ботов. Math.random вызывается каждый раз заново,
   чтобы подмена Math.random (golden) и подмена rand01 симулятором продолжали работать. */
export function rand01() { return Math.random(); }
/* бросок: целое от 1 до n */
export const rnd = n => 1 + Math.floor(rand01() * n);
/* Отдельный генератор с зерном (mulberry32): расписание кризисов и тайные цели. Общий поток rand01 не трогает. */
export function seeded(seed){let a=seed|0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
/* зерно из строки (FNV-1a): общее для комнаты */
export function seedOf(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
