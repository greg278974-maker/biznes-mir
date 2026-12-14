const fs=require('fs');
module.exports=function(f){let s=fs.readFileSync(f,'utf8');const crlf=s.includes('\r\n');s=s.replace(/\r\n/g,'\n');
 return{R(a,b){const k=s.split(a).length-1;if(k!==1)throw new Error(k+' x '+a.slice(0,90));s=s.replace(a,()=>b)},
  cut(from,to,b){const i=s.indexOf(from),j=s.indexOf(to,i);if(i<0||j<0||s.indexOf(from,i+1)>=0)throw new Error('cut '+from.slice(0,60));s=s.slice(0,i)+b+s.slice(j)},
  get s(){return s},set s(v){s=v},save(){fs.writeFileSync(f,crlf?s.replace(/\n/g,'\r\n'):s)}}};
