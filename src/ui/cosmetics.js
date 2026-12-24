/* Косметика: аватары, фишки, выбор лица и фишки, окно настроек анимаций. Только отображение; правила игры отсюда ничего не читают. */
import {titleBar} from './titlebar.js';
import {S} from '../state/store.js';
import {hooks} from '../rules/hooks.js';
import {BOT_NAMES,CAT,PC,FIG_W,FACES,HEROES,THEMES,TITLES,TOKEN_H} from '../data/game.js';
import {animLoad,animSave,autoLoad,autoSave,cosLoad,cosSave as cosSaveS,themeSave} from '../state/settings.js';
import {fameOf} from '../state/fame.js';
import {$,esc} from './dom.js';
import {MQ} from './common.js';
import {PACE,PACE_N} from './pace.js';
/* ===== косметика: каталог (условие открытия и цена пригодятся для наград) и выбор ===== */
export const isFace=n=>FACES.includes(n);
CAT.push({id:'classic',type:'dice',name:'Классические кубики',unlock:'free',price:null});
CAT.push(...FACES.map(n=>({id:'a'+n,type:'avatar',name:HEROES[n-1][0],unlock:'free',price:null})));
/* у старых сохранений и снимков поля avatar нет: назначаем по порядку игроков, без повторов */
export const avatarNo=q=>isFace(q.avatar)?q.avatar:q.id%FACES.length+1;
/* свободные аватары раздаются без Math.random, чтобы не сдвигать случайности самой игры */
export function giveAvatars(ps,wish){const used=[];for(const p of ps){const w=wish[p.id];if(isFace(w)&&!used.includes(w)){p.avatar=w;used.push(w)}else delete p.avatar}
 for(const p of ps)if(!p.avatar){const f=FACES.filter(n=>!used.includes(n)),a=new Uint32Array(1);crypto.getRandomValues(a);p.avatar=f[a[0]%f.length];used.push(p.avatar)}}
/* боты носят имена героев: по имени находим портрет; свободный герой - не занятый людьми за столом и другими именами */
export const heroNo=n=>HEROES.findIndex(h=>h[0]===n)+1;
export const freeHero=taken=>{const men=[0,1,2,3].filter(k=>$('ty'+k).value==='h').map(k=>COS.faces[k]);return BOT_NAMES.find(n=>!taken.includes(n)&&!men.includes(heroNo(n)))};
/* бот не повторяет героя человека и другого бота: занятое имя героя меняем на свободное, имена, вписанные руками, не трогаем */
function botSlots(){const nm=[0,1,2,3].map(k=>$('nm'+k)),men=[0,1,2,3].filter(k=>$('ty'+k).value==='h').map(k=>COS.faces[k]);
 for(let k=0;k<4;k++){if($('ty'+k).value!=='b')continue;const v=nm[k].value.trim(),rest=nm.filter((e,j)=>j!==k&&$('ty'+j).value!=='x').map(e=>e.value.trim());if(heroNo(v)&&(men.includes(heroNo(v))||rest.slice(0,k).includes(v)))nm[k].value=freeHero(rest)}}
export const facePic=n=>sprite('avatars','a'+n,512,512).replace('<img','<img class="face"');
/* что стоит на поле: фигурка выбранного героя; не загрузилась - прежняя фишка */
export function piece(q){const n=avatarNo(q),key='figures/g'+n;if(!BAD[key])return{html:sprite('figures','g'+n,FIG_W[n-1],512),ratio:512/FIG_W[n-1]};
 const t=tokenOf(q);return{html:tokPic(t,q.col,initial(q)),ratio:BAD['tokens/'+t]?1:tokH(t)/126}}
export function pickFace(now,taken,done){const box=$('pickov');box.innerHTML='<div class="dlg faces" role="dialog"><h2>Ваш герой</h2><p class="hint">Герой меняет только внешний вид, шансы у всех равные.</p><div class="fgrid">'+FACES.map(n=>'<button type="button" class="alt'+(n===now?' on':'')+'" data-face="'+n+'" aria-label="'+HEROES[n-1].join(', ')+'"'+(taken.includes(n)?' disabled':'')+'>'+facePic(n)+(BAD['figures/g'+n]?'':sprite('figures','g'+n,FIG_W[n-1],512).replace('<img','<img class="fig"'))+'<b>'+HEROES[n-1][0]+'</b><small>'+HEROES[n-1][1]+'</small></button>').join('')+'</div><button type="button" class="alt" data-x="1">Закрыть</button></div>';
 box.onclick=e=>{const b=e.target.closest('button');if(!b&&e.target!==box)return;box.hidden=true;if(b&&b.dataset.face)done(+b.dataset.face)};box.hidden=false}
CAT.push(...THEMES.map(([id,name])=>({id,type:'theme',name,unlock:'free',price:null})));
export const themeNow=()=>{const t=document.documentElement.dataset.bm;return THEMES.some(x=>x[0]===t)?t:'night'};
export const TOKENS=CAT.filter(c=>c.type==='token').map(c=>c.id),isTok=t=>TOKENS.includes(t);
/* у старых сохранений поля token нет: назначаем по порядку */
export const tokenOf=q=>isTok(q.token)?q.token:'t'+(q.id%8+1);
export const COS={slots:['t1','t2','t3','t4'],faces:[1,2,3,4],dice:'classic'};cosLoad(COS);
/* запись прежней версии или испорченная: недостающее берём по умолчанию */
if(!Array.isArray(COS.faces))COS.faces=[];for(let k=0;k<4;k++){const n=COS.faces[k];if(!Number.isInteger(n)||n<1||n>FACES.length)COS.faces[k]=k+1}
export const cosSave=()=>cosSaveS(COS);
/* картинки, которые не загрузились: вместо них рисуем запасной вариант */
export const BAD={};
export const sprite=(dir,id,w,h)=>'<img src="assets/'+dir+'/'+id+'.webp" width="'+w+'" height="'+h+'" data-spr="'+dir+'/'+id+'" alt="" draggable="false">';
export const tokH=t=>TOKEN_H[t[0]][+t.slice(1)-1];
export const tokPic=(t,col,ch)=>BAD['tokens/'+t]?'<i data-ch="'+esc(ch||'')+'" style="background:'+col+'"></i>':sprite('tokens',t,126,tokH(t));
export function sprFail(n){if(BAD[n])return;BAD[n]=1;drawSlots();if(S&&!S.over&&$('board').firstChild)hooks.render()}
document.addEventListener('error',e=>{const n=e.target.dataset&&e.target.dataset.spr;if(n)sprFail(n)},true);
export const preload=list=>list.forEach(n=>{const i=new Image();i.onerror=()=>sprFail(n);i.src='assets/'+n+'.webp'});
export function preloadGame(){preload([1,2,3,4,5,6].map(n=>'frames/f'+n));preload(S.ps.map(q=>'tokens/'+tokenOf(q)).concat(['b0','b1','b2','b3','b4','b5','f1','f4'].map(n=>'buildings/'+n)));let left=6;for(let k=1;k<=6;k++){const i=new Image();i.onload=()=>{if(!--left)document.body.classList.add('tex')};i.src='assets/dice/d'+k+'.webp'}}
/* свободные фишки раздаются без Math.random, чтобы не сдвигать случайности самой игры */
export function giveTokens(ps,wish){const used=[];for(const p of ps){const w=wish[p.id];if(isTok(w)&&!used.includes(w)){p.token=w;used.push(w)}else delete p.token}
 for(const p of ps)if(!p.token){const f=TOKENS.filter(t=>!used.includes(t)),a=new Uint32Array(1);crypto.getRandomValues(a);p.token=f[a[0]%f.length];used.push(p.token)}}
export function pickToken(now,taken,done){let tab=now[0];const box=$('pickov');
 const draw=()=>{box.innerHTML='<div class="dlg" role="dialog"><h2>Ваша фишка</h2><div class="tabs">'+[['t','Предметы'],['p','Персонажи']].map(([k,n])=>'<button type="button" class="'+(k===tab?'gold':'alt')+'" data-kind="'+k+'">'+n+'</button>').join('')+'</div><div class="pgrid">'+CAT.filter(c=>c.type==='token'&&c.id[0]===tab).map(c=>'<button type="button" class="alt'+(c.id===now?' on':'')+'" data-skin="'+c.id+'"'+(taken.includes(c.id)?' disabled':'')+'>'+tokPic(c.id,'#e2c27a')+c.name+'</button>').join('')+'</div><button type="button" class="alt" data-x="1">Закрыть</button></div>'};
 box.onclick=e=>{const b=e.target.closest('button');if(!b&&e.target!==box)return;if(b&&b.dataset.kind){tab=b.dataset.kind;return draw()}box.hidden=true;if(b&&b.dataset.skin)done(b.dataset.skin)};draw();box.hidden=false}
export function drawSlots(){if($('nm3')&&$('ty3'))botSlots();for(let k=0;k<4;k++){const b=$('tk'+k);if(!b)return;const man=$('ty'+k).value==='h';
  {const el=$('tt'+k),f=fameOf($('nm'+k).value.trim()||'Игрок '+(k+1)),x=titleBar(f.total);el.innerHTML=man?TITLES[x.n][1]+' · '+x.to+x.bar:''}$('nm'+k).placeholder=$('ty'+k).value==='b'?freeHero([0,1,2,3].filter(j=>j!==k).map(j=>$('nm'+j).value.trim())):$('ty'+k).value==='x'?'Свободно':'Игрок '+(k+1);
  const bot=$('ty'+k).value==='b',face=man?COS.faces[k]:bot?heroNo($('nm'+k).value.trim()||$('nm'+k).placeholder):0;b.disabled=!man;b.classList.toggle('fb',!man&&!!face);{/* без перерисовки под курсором: иначе нажатие сразу после ввода имени теряется */const pic=face?facePic(face):bot?'бот':'';if(b._h!==pic){b._h=pic;b.innerHTML=pic}}b.setAttribute('aria-label','Герой: '+(face?HEROES[face-1][0]:'случайный'))}document.dispatchEvent(new Event('bm-slots'))}
/* ===== настройки анимаций: f полная, s короткая, o выкл ===== */
export const OPT={move:'s',dice:'s',build:'s'};animLoad(OPT);
export const autoOn=autoLoad;
export const OPT_N={move:'Анимация хода',dice:'Анимация кубиков',build:'Анимация стройки'};
export function drawOpts(){const h=Object.entries(OPT_N).map(([k,n])=>'<label>'+n+'<select data-opt="'+k+'">'+[['f','полная'],['s','короткая'],['o','выкл']].map(([v,t])=>'<option value="'+v+'"'+(OPT[k]===v?' selected':'')+'>'+t+'</option>').join('')+'</select></label>').join('');const allV=['f','s','o'].find(v=>Object.keys(OPT_N).every(k=>OPT[k]===v));const all='<label>Анимации<select data-anim-all="1">'+(allV?'':'<option value="" selected>разные</option>')+[['o','выкл'],['s','короткая'],['f','полная']].map(([v,t])=>'<option value="'+v+'"'+(allV===v?' selected':'')+'>'+t+'</option>').join('')+'</select></label><details class="adv"><summary>Настроить по отдельности</summary><div class="advg">'+h+'</div></details>';const th=THEMES.length<2?'':'<label>Тема<select data-skin-theme="1">'+THEMES.map(([v,t])=>'<option value="'+v+'"'+(themeNow()===v?' selected':'')+'>'+t+'</option>').join('')+'</select></label>';const au='<label>Автозавершение хода<select data-auto="1"><option value="1"'+(autoOn()?' selected':'')+'>вкл</option><option value="0"'+(autoOn()?'':' selected')+'>выкл</option></select></label>';const pc='<label>Скорость партии<select data-pace="1">'+Object.entries(PACE_N).map(([v,t])=>'<option value="'+v+'"'+(PACE.mode===v?' selected':'')+'>'+t+'</option>').join('')+'</select></label>';document.querySelectorAll('.opts').forEach(e=>e.innerHTML=th+all+pc+au)}
document.addEventListener('change',e=>{if(!e.target.dataset||!e.target.dataset.auto)return;autoSave(e.target.value);drawOpts();if(S&&!S.over)hooks.render()});
document.addEventListener('change',e=>{if(!e.target.dataset||!e.target.dataset.skinTheme)return;document.documentElement.dataset.bm=e.target.value;themeSave(e.target.value);drawOpts()});
document.addEventListener('change',e=>{if(!e.target.dataset||!e.target.dataset.animAll||!e.target.value)return;Object.keys(OPT_N).forEach(k=>OPT[k]=e.target.value);animSave(OPT);drawOpts()});
document.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.opt;if(!k)return;OPT[k]=e.target.value;animSave(OPT);drawOpts()});

/* первая буква имени в запасной фишке */
export const initial=q=>(q.name.replace(/^Бот\s+/,'').trim()[0]||'').toUpperCase();
