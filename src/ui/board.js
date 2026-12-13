/* Поле: геометрия клеток (позиции в сетке, сторона поля, высота ряда, оттенок). Чистые функции, без DOM. Раскладка и построение поля: ui/layout.js. */
export function cellPos(i){if(i===0)return'14/14/16/16';if(i===12)return'14/1/16/3';if(i===24)return'1/1/3/3';if(i===36)return'1/14/3/16';if(i<12)return(15)+'/'+(14-i);if(i<24)return(26-i)+'/1';if(i<36)return'1/'+(i-22);return(i-34)+'/15'}
export function lanePos(i){if(i<12)return'14/'+(14-i);if(i<24)return(26-i)+'/2';if(i<36)return'2/'+(i-22);return(i-34)+'/14'}
export function side(i){if(i%12===0)return'corner';if(i<12)return'b';if(i<24)return'l';if(i<36)return't';return'r'}
export const rowOf=i=>i<=12?14:i<24?26-i:i<=36?1:i-34;
export const shade=(hex,k)=>{const n=parseInt(hex.slice(1),16),f=c=>Math.round(k<0?c*(1+k):c+(255-c)*k);return'rgb('+f(n>>16)+','+f(n>>8&255)+','+f(n&255)+')'};
export function fullPos(i){if(i<12)return'14/'+(14-i)+'/16/'+(15-i);if(i<24)return(26-i)+'/1/'+(27-i)+'/3';if(i<36)return'1/'+(i-22)+'/3/'+(i-21);return(i-34)+'/14/'+(i-33)+'/16'}
