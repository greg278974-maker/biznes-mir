/* Конец партии: итог и картинка для публикации, досрочный конец, «Сдаться». */
import {S,NET,UI,set as setS} from '../state/store.js';
import {hooks} from '../rules/hooks.js';
import {fmt,worth,titleIdx} from '../rules/math.js';
import {endGame as endGameRules,resign as resignRules} from '../rules/debt.js';
import {anSnap} from '../rules/actions.js';
import {TITLES} from '../data/game.js';
import {PLATFORM} from '../data/flags.js';
import {platOffer,platNoAdsLine} from './platform.js';
import {fameGuest,fameGuestNew,fameGuestTok,fameRecord,fameCounted,fameOf} from '../state/fame.js';
import {featSample} from '../rules/feats.js';
import {medalsOf} from '../rules/medals.js';
import {medalHtml} from './medals.js';
import {avatarNo,facePic} from './cosmetics.js';
import {$,esc} from './dom.js';
import {drawFame,emblem,titleBar} from './fame.js';
import {anArchive} from './analytics.js';
import {goalsFinish} from '../rules/goals.js';
import {BLITZ,BLITZ_MODE,isBlitz} from '../data/rules.js';
import {goalsHtml} from './crisis.js';
import {evEnd,evSurrender} from './events.js';
import {wakeOff} from '../net/wake.js';
import {animMode} from './anim.js';
import {drawHome} from './home.js';
/* на площадке ссылок на сторонние сайты нет */
export const GAME_URL=PLATFORM?'':'https://greg278974-maker.github.io/biznes-mir/';
export function shareInfo(r){const me=r.find(q=>!q.bot)||r[0];const place=r.indexOf(me)+1;const bust=r.filter(q=>q.out&&q!==me).length;const own=Object.values(S.own).filter(o=>o.o===me.id).length;
 const txt=`Я сыграл в Dealtown: ${place===1?'победил':place+'-е место'} и сколотил ${fmt(worth(me))}`+(bust?`, обанкротив ${bust} ${bust===1?'соперника':'соперников'}`:'')+(own?`, ${own} компаний в портфеле`:'')+`. Сможешь лучше?`;return{me,place,txt,own,bust}}
/* картинка для друзей: орех, латунная рамка, портрет героя, логотип. Рисунки догружаются; пока их нет (или нельзя), остаётся вид без них */
const SH_PIC={};
const shPic=src=>SH_PIC[src]||(SH_PIC[src]=new Promise(done=>{const i=new Image();i.onload=()=>done(i);i.onerror=()=>done(null);i.src=src}));
export const sharePics=info=>Promise.all(['assets/ui/walnut.webp','assets/cover/logo.webp','assets/avatars/a'+avatarNo(info.me)+'.webp'].map(shPic));
export function shareImg(r,info,pics){const c=document.createElement('canvas');c.width=1200;c.height=630;const x=c.getContext('2d'),[wood,logo,face]=pics||[];
 const g=x.createLinearGradient(0,0,1200,630);g.addColorStop(0,'#4a2e1a');g.addColorStop(1,'#1c1008');x.fillStyle=g;x.fillRect(0,0,1200,630);
 if(wood){x.fillStyle=x.createPattern(wood,'repeat');x.fillRect(0,0,1200,630)}
 const v=x.createRadialGradient(600,300,200,600,315,720);v.addColorStop(0,'rgba(20,9,2,.30)');v.addColorStop(1,'rgba(8,3,0,.72)');x.fillStyle=v;x.fillRect(0,0,1200,630);
 const b=x.createLinearGradient(0,0,1200,630);b.addColorStop(0,'#f3dc9c');b.addColorStop(.5,'#c39a4e');b.addColorStop(1,'#8a6a2e');
 x.strokeStyle=b;x.lineWidth=8;x.strokeRect(22,22,1156,586);x.lineWidth=2;x.strokeRect(38,38,1124,554);
 const cx=face?770:600;x.textAlign='center';
 if(face){x.save();x.beginPath();x.arc(262,292,168,0,7);x.fillStyle='#0f4a33';x.fill();x.clip();x.drawImage(face,94,124,336,336);x.restore();x.beginPath();x.arc(262,292,172,0,7);x.strokeStyle='#2a1708';x.lineWidth=18;x.stroke();x.strokeStyle=b;x.lineWidth=11;x.stroke();
  x.fillStyle='#6b1f2a';x.beginPath();x.moveTo(82,424);x.lineTo(442,424);x.lineTo(420,454);x.lineTo(442,484);x.lineTo(82,484);x.lineTo(104,454);x.closePath();x.fill();x.strokeStyle='#d9b566';x.lineWidth=2;x.stroke();
  x.fillStyle='#f6e2a8';x.font='700 34px Literata, serif';x.fillText(info.place===1?'Победитель':info.place+'-е место',262,466)}
 if(logo){const h=150,w=h*logo.width/logo.height;x.drawImage(logo,cx-w/2,58,w,h)}else{x.fillStyle='#e8c77a';x.font='700 68px Literata, serif';x.fillText('Dealtown',cx,150)}
 x.fillStyle='#f4ead2';x.font='700 42px "EB Garamond", serif';x.fillText(info.place===1?info.me.name+' — победитель!':info.me.name+': '+info.place+'-е место',cx,262,face?700:1080);
 x.fillStyle='#e8c77a';x.font='700 96px Literata, serif';x.fillText(fmt(worth(info.me)),cx,364,face?700:1080);
 x.fillStyle='#e6dac0';x.font='600 32px "EB Garamond", serif';x.fillText([info.own?`Компаний: ${info.own}`:'',info.bust?`Обанкротил соперников: ${info.bust}`:''].filter(Boolean).join(' · '),cx,420,face?700:1080);
 x.font='600 27px "EB Garamond", serif';x.fillStyle='#d0bd98';x.fillText(r.slice(0,4).map((q,k)=>(k+1)+'. '+q.name+' '+(q.out?'банкрот':fmt(worth(q)))).join('   '),600,532,1080);
 x.fillStyle='#f4ead2';x.font='700 32px Literata, serif';x.fillText('Сможешь лучше?',600,578);return c.toDataURL('image/png')}
export function over(){S.over=true;goalsFinish();$('askov').hidden=true;$('peek').hidden=true;if(!S.fameDone){featSample();anSnap();anArchive(true)}hooks.clearSave();hooks.sfx('win');evEnd();if(NET.on&&NET.host)wakeOff();const r=[...S.ps].sort((a,b)=>(a.out-b.out)||worth(b)-worth(a));
 /* строки титулов считает ведущий (или одиночная игра) и кладёт в состояние: у всех они одинаковые */
 if(!S.fameDone){S.fameDone=[];S.rows=fameRecord(r,NET.on?NET.seats.list:null,NET.me,{an:S.an,limit:S.limit});drawFame()}
 /* гость записывает себе только свою строку, один раз на партию */
 if(NET.on&&!NET.host){const mark=NET.code+':'+(S.gid||0),row=(S.rows||[]).find(x=>x.id===NET.me);
  if(row&&fameGuest(S.ps[NET.me],row,r[0].id===NET.me,mark))drawFame()}
 const titles=(S.rows||[]).filter(row=>!row.nl).map(row=>{const q=S.ps[row.id],now=row.was+row.add,a=titleIdx(row.was),t=titleBar(now),up=t.n>a;
  return'<div class="tres">'+emblem(t.n)+'<div><p><b>'+esc(q.name)+'</b>: '+(up?TITLES[a][1]+' → <b>'+TITLES[t.n][1]+'</b>':TITLES[t.n][1])+'</p><p><b class="num">+'+fmt(row.add)+'</b> к накопленному'+(row.bonus?' (победа +30%)':'')+', всего <span class="num">'+fmt(now)+'</span></p>'+t.bar+'<small>'+t.to+'</small></div></div>'+(up?'<p class="newt'+(animMode('move')==='o'?'':' pop')+'">Новый титул: <b>'+TITLES[t.n][1]+'</b></p>':'')}).join('');
 /* победы за сеанс комнаты считает ведущий; в снимке они видны всем */
 if(NET.on&&NET.host&&!S.score){const sc=NET.seats.score||(NET.seats.score=[]),row=n=>sc.find(x=>x.name===n)||sc[sc.push({name:n,n:0})-1];S.ps.filter(q=>!q.bot).forEach(q=>row(q.name));row(r[0].name).n++;S.score=sc.map(x=>({name:x.name,n:x.n}))}
 /* награды (9р): жетоны и новые медали этой партии; на этом устройстве - свои строки (по сети только своя) */
 const gmark=NET.on?NET.code+':'+(S.gid||0):'',rew=(S.rows||[]).filter(row=>!NET.on||row.id===NET.me).map(row=>{const q=S.ps[row.id],nm=NET.on&&!NET.host?fameGuestNew(gmark):row.nm||[],ms=medalsOf(fameOf(q.name)).filter(m=>nm.includes(m.id)),gt=NET.on&&!NET.host&&fameGuestTok(gmark),tok=gt?gt.got:row.tok||0,cut=gt?gt.cut:!!row.cut;
  return'<div class="rew"><b>Награды'+((S.rows||[]).filter(x=>!NET.on||x.id===NET.me).length>1?': '+esc(q.name):'')+'</b><span class="rtk"><i class="coin"></i><b class="num">+'+tok+'</b> жетонов'+(cut?' <small>(суточный предел)</small>':'')+'</span>'+(ms.length?'<div class="pcm rmd">'+ms.map(m=>medalHtml(m,true)).join('')+'</div>':'')+'</div>'}).join('');
 const dbl=!NET.on&&!fameCounted(r)&&PLATFORM,titlesTop=fameCounted(r)?titles:'<p class="hint nolg">Партия с ботами: в лигу не засчитывается</p>',titlesOut=rew+(dbl?'<div id="rwDbl"></div>':'')+(PLATFORM?'<div id="rwAds"></div>':'');
 const room=!NET.on?'':(S.score?`<p class="rmsc">Счёт комнаты: <b>${S.score.map(x=>esc(x.name)+' '+x.n).join(' : ')}</b></p>`:'')+(NET.host?`<div class="rm"><p class="hint" id="rmSeats">${esc(hooks.netTable())}</p><select id="rmLen" aria-label="Длина новой партии">${[[BLITZ_MODE,'Блиц ('+BLITZ.rounds+' кругов)'],[8,'Быстрая (8 кругов)'],[18,'Полная (18 кругов)'],[0,'До банкротства']].map(([v,t])=>`<option value="${v}"${v===(NET.seats.rounds===0?0:isBlitz(NET.seats.rounds)?BLITZ_MODE:NET.seats.rounds<=12?8:18)?' selected':''}>${t}</option>`).join('')}</select><button class="gold" id="rmGo">Новая партия в этой комнате</button></div>`:'<p class="hint" id="rmWait">Ждём, пока ведущий начнёт новую партию.</p>');
 /* победитель, места, награды, картинка; внизу одна золотая кнопка, остальные того же роста */
 const win=r[0],mine=q=>NET.on?q.id===NET.me:!q.bot,
  places=`<table class="plc"><tbody>${r.map((q,k)=>`<tr${mine(q)?' class="me"':''}><td class="pm"><i class="mdn m${k+1}">${k+1}</i></td><td class="pf" style="--oc:${q.col}">${facePic(avatarNo(q))}</td><td>${esc(q.name)}</td><td class="r num">${q.out?'банкрот':fmt(worth(q))}</td></tr>`).join('')}</tbody></table>`;
 $('mbody').innerHTML=`<h2>Игра окончена</h2><div class="ovg"><div><div class="winr"><span class="wface">${facePic(avatarNo(win))}<em>1-е место</em></span><div><p>Побеждает <b>${esc(win.name)}</b></p><strong class="num">${fmt(worth(win))}</strong><small>капитал в конце партии</small></div></div>${places}${titlesTop}${goalsHtml()}</div><div>${titlesOut}<div class="share"><p class="sht">Поделиться результатом</p><img id="shImg" alt="Карточка с итогами партии"><p class="hint">Картинку можно сохранить: правой кнопкой мыши или долгим нажатием на телефоне.</p><div class="acts shb">${PLATFORM?'':'<a class="btnl" id="shTg" target="_blank" rel="noopener">Telegram</a><a class="btnl" id="shVk" target="_blank" rel="noopener">ВКонтакте</a>'}<button class="alt" id="shCp">Скопировать текст</button></div></div></div></div><div class="ofoot">${room}<button class="${NET.on?'alt':'gold'}" id="again">${NET.on?'Выйти':'Новая игра'}</button></div>`;
 if($('rmGo'))$('rmGo').onclick=()=>hooks.netRematch(+$('rmLen').value);
 {const info=shareInfo(r);const im=$('shImg');try{im.src=shareImg(r,info)}catch(e){}sharePics(info).then(a=>{if(im.isConnected)im.src=shareImg(r,info,a)}).catch(()=>{});const u=encodeURIComponent(GAME_URL),t=encodeURIComponent(info.txt);if(!PLATFORM){$('shTg').href='https://t.me/share/url?url='+u+'&text='+t;$('shVk').href='https://vk.com/share.php?url='+u+'&title='+t}$('shCp').onclick=async()=>{try{await navigator.clipboard.writeText(info.txt+(GAME_URL?' '+GAME_URL:''));$('shCp').textContent='Скопировано'}catch(e){$('shCp').textContent='Не удалось скопировать'}}}
 $('modal').dataset.kind='over';if(NET.on){NET.mkey='over';NET.node=$('mbody').firstChild}
 $('modal').hidden=false;hooks.render();if(PLATFORM)platNoAdsLine($('rwAds'));if(dbl)platOffer($('rwDbl'),((S.rows||[]).find(x=>!S.ps[x.id].bot)||{}).tok||0);$('again').onclick=()=>{drawHome();if(NET.on)return hooks.netExit();$('modal').dataset.kind='';setS(null);$('modal').hidden=true;$('setup').hidden=false;$('board').innerHTML='';if($('psum')){$('psum').innerHTML='';$('psum')._h=''}}}

/* ===== досрочный конец партии и «Сдаться» ===== */
/* досрочно завершает только ведущий (или одиночная игра): победит самый богатый; ждёт окончания броска */
export function endGame(){if(!S||S.over||NET.on&&!NET.host)return;if(UI.rolling)return setTimeout(endGame,300);endGameRules()}
/* игрок выбывает: компании банку, всё, что ждало его решения, отменяется */
export function resign(id){if(!S||S.over||NET.on&&!NET.host)return;const q=S.ps[id];if(!q||q.bot||q.out)return;if(UI.rolling)return setTimeout(()=>resign(id),300);if(!NET.on||id===NET.me)evSurrender();resignRules(id);if(!NET.on||id===NET.me)evEnd('surrender')}
