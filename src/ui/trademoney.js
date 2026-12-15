/* 9щ: деньги в окне сделки. Хранение прежнее (тысячи, кратно 10), снаружи полные доллары. Чистые функции, без DOM (тесты в Node). */
/* ввод в полных долларах: цифры, пробелы и точка допустимы, остальное отбрасывается; минус даёт 0; округление до 10 000; не больше max (в тысячах) */
export function parseMoney(str,max){const s=String(str==null?'':str).trim();if(s[0]==='-')return 0;const n=parseFloat(s.replace(/[^\d.]/g,''));if(!isFinite(n)||n<=0)return 0;const k=Math.round(n/10000)*10;return Math.max(0,Math.min(k,max==null?k:Math.floor(max/10)*10))}
/* ввод превысил доступное (до зажима по max) */
export const overMax=(str,max)=>{const s=String(str==null?'':str).trim();if(s[0]==='-')return false;const n=parseFloat(s.replace(/[^\d.]/g,''));return isFinite(n)&&Math.round(n/10000)*10>Math.floor(max/10)*10};
/* число с пробелами-разделителями без знака доллара: 150 -> «150 000» (обычные пробелы, чтобы текст можно было вводить заново) */
export const plainMoney=k=>k?String(Math.round(k)*1000).replace(/\B(?=(\d{3})+(?!\d))/g,' '):'0';
export const step=(k,d,max)=>Math.max(0,Math.min(Math.floor(max/10)*10,k+d));
/* итог одной фразой; fm - форматирование суммы (fmt); gC, gM: компании и деньги, которые отдаёт игрок; rC, rM: получает */
export function summary(gC,gM,rC,rM,fm){const g=gC+gM,r=rC+rM,parts=[];if(gC)parts.push('компании '+fm(gC));if(gM)parts.push('деньги '+fm(gM));
 const head='Вы отдаёте '+(g?'на '+fm(g)+' ('+parts.join(' и ')+')':'ничего')+', получаете '+(r?'на '+fm(r):'ничего')+'. ';
 if(g===r)return{txt:head+'По ценам банка поровну.',tone:'eq'};
 return r>g?{txt:head+'По ценам банка вы в плюсе на '+fm(r-g)+'.',tone:'plus'}:{txt:head+'По ценам банка вы в минусе на '+fm(g-r)+'.',tone:'minus'}}
