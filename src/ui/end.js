/* Конец партии: итог и картинка для публикации, досрочный конец, «Сдаться». */
import {S,NET,UI,set as setS} from '../state/store.js';
import {hooks} from '../rules/hooks.js';
import {fmt,worth,stageOf,titleIdx} from '../rules/math.js';
import {endGame as endGameRules,resign as resignRules} from '../rules/debt.js';
import {anSnap} from '../rules/actions.js';
import {TITLES} from '../data/game.js';
import {PLATFORM} from '../data/flags.js';
import {platOffer,platNoAdsLine} from './platform.js';
import {fameGuest,fameGuestNew,fameGuestTok,fameRecord,fameCounted,fameOf} from '../state/fame.js';
import {featSample} from '../rules/feats.js';
import {medalsOf} from '../rules/medals.js';
import {medalHtml} from './medals.js';
import {$,esc} from './dom.js';
import {ava,drawFame,leagueLine,titleBar} from './fame.js';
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
 const txt=`Я сыграл в «Бизнес Мир»: ${place===1?'победил':place+'-е место'} и сколотил ${fmt(worth(me))}`+(bust?`, обанкротив ${bust} ${bust===1?'соперника':'соперников'}`:'')+(own?`, ${own} компаний в портфеле`:'')+`. Сможешь лучше?`;return{me,place,txt,own,bust}}
export function shareImg(r,info){const c=document.createElement('canvas');c.width=1200;c.height=630;const x=c.getContext('2d');
 const g=x.createLinearGradient(0,0,1200,630);g.addColorStop(0,'#17382f');g.addColorStop(1,'#07110f');x.fillStyle=g;x.fillRect(0,0,1200,630);
 x.strokeStyle='#e2c27a';x.lineWidth=6;x.strokeRect(24,24,1152,582);x.lineWidth=1.5;x.strokeRect(40,40,1120,550);
 x.textAlign='center';x.fillStyle='#e2c27a';x.font='800 64px Manrope, sans-serif';x.fillText('БИЗНЕС МИР',600,140);
 x.fillStyle='#f3eee2';x.font='700 40px Manrope, sans-serif';x.fillText(info.place===1?info.me.name+' — победитель!':info.me.name+': '+info.place+'-е место',600,230);
 x.fillStyle='#e2c27a';x.font='800 96px Manrope, sans-serif';x.fillText(fmt(worth(info.me)),600,350);
 x.fillStyle='#c9d2c9';x.font='600 30px Manrope, sans-serif';x.fillText([info.own?`Компаний: ${info.own}`:'',info.bust?`Обанкротил соперников: ${info.bust}`:''].filter(Boolean).join(' · '),600,420);
 x.font='600 26px Manrope, sans-serif';x.fillStyle='#a9b3ab';x.fillText(r.slice(0,4).map((q,k)=>(k+1)+'. '+q.name+' '+(q.out?'банкрот':fmt(worth(q)))).join('   '),600,490);
 x.fillStyle='#f3eee2';x.font='700 28px Manrope, sans-serif';x.fillText('Сможешь лучше?',600,560);return c.toDataURL('image/png')}
export function over(){S.over=true;goalsFinish();$('askov').hidden=true;$('peek').hidden=true;if(!S.fameDone){featSample();anSnap();anArchive(true)}hooks.clearSave();hooks.sfx('win');evEnd();if(NET.on&&NET.host)wakeOff();const r=[...S.ps].sort((a,b)=>(a.out-b.out)||worth(b)-worth(a));
 /* строки титулов считает ведущий (или одиночная игра) и кладёт в состояние: у всех они одинаковые */
 if(!S.fameDone){S.fameDone=[];S.rows=fameRecord(r,NET.on?NET.seats.list:null,NET.me,{an:S.an,limit:S.limit});drawFame()}
 /* гость записывает себе только свою строку, один раз на партию */
 if(NET.on&&!NET.host){const mark=NET.code+':'+(S.gid||0),row=(S.rows||[]).find(x=>x.id===NET.me);
  if(row&&fameGuest(S.ps[NET.me],row,r[0].id===NET.me,mark))drawFame()}
 const titles=(S.rows||[]).filter(row=>!row.nl).map(row=>{const q=S.ps[row.id],now=row.was+row.add,a=titleIdx(row.was),t=titleBar(now),up=t.n>a;
  return'<div class="tres">'+ava(q,t.n,up?64:48,stageOf(now))+'<div><p><b>'+esc(q.name)+'</b>: '+(up?TITLES[a][1]+' → <b>'+TITLES[t.n][1]+'</b>':TITLES[t.n][1])+'</p><p><b class="num">+'+fmt(row.add)+'</b> к накопленному'+(row.bonus?' (победа +30%)':'')+', всего <span class="num">'+fmt(now)+'</span></p><p class="lg">'+leagueLine(t.n)+'</p>'+t.bar+'<small>'+t.to+'</small></div></div>'+(up?'<p class="newt'+(animMode('move')==='o'?'':' pop')+'">Новый титул: <b>'+TITLES[t.n][1]+'</b></p>':'')}).join('');
 /* победы за сеанс комнаты считает ведущий; в снимке они видны всем */
 if(NET.on&&NET.host&&!S.score){const sc=NET.seats.score||(NET.seats.score=[]),row=n=>sc.find(x=>x.name===n)||sc[sc.push({name:n,n:0})-1];S.ps.filter(q=>!q.bot).forEach(q=>row(q.name));row(r[0].name).n++;S.score=sc.map(x=>({name:x.name,n:x.n}))}
 /* награды (9р): жетоны и новые медали этой партии; на этом устройстве - свои строки (по сети только своя) */
 const gmark=NET.on?NET.code+':'+(S.gid||0):'',rew=(S.rows||[]).filter(row=>!NET.on||row.id===NET.me).map(row=>{const q=S.ps[row.id],nm=NET.on&&!NET.host?fameGuestNew(gmark):row.nm||[],ms=medalsOf(fameOf(q.name)).filter(m=>nm.includes(m.id)),gt=NET.on&&!NET.host&&fameGuestTok(gmark),tok=gt?gt.got:row.tok||0,cut=gt?gt.cut:!!row.cut;
  return'<div class="rew"><b>Награды'+((S.rows||[]).filter(x=>!NET.on||x.id===NET.me).length>1?': '+esc(q.name):'')+'</b><span class="rtk"><i class="coin"></i><b class="num">+'+tok+'</b> жетонов'+(cut?' <small>(суточный предел)</small>':'')+'</span>'+(ms.length?'<div class="pcm rmd">'+ms.map(m=>medalHtml(m,true)).join('')+'</div>':'')+'</div>'}).join('');
 const dbl=!NET.on&&!fameCounted(r)&&PLATFORM,titlesOut=(fameCounted(r)?titles:'<p class="hint">Партия с ботами: в лигу не засчитывается</p>')+goalsHtml()+rew+(dbl?'<div id="rwDbl"></div>':'')+(PLATFORM?'<div id="rwAds"></div>':'');
 const room=!NET.on?'':(S.score?`<p class="rmsc">Счёт комнаты: <b>${S.score.map(x=>esc(x.name)+' '+x.n).join(' : ')}</b></p>`:'')+(NET.host?`<div class="rm"><select id="rmLen" aria-label="Длина новой партии">${[[BLITZ_MODE,'Блиц ('+BLITZ.rounds+' кругов)'],[8,'Быстрая (8 кругов)'],[18,'Полная (18 кругов)'],[0,'До банкротства']].map(([v,t])=>`<option value="${v}"${v===(NET.seats.rounds===0?0:isBlitz(NET.seats.rounds)?BLITZ_MODE:NET.seats.rounds<=12?8:18)?' selected':''}>${t}</option>`).join('')}</select><button class="gold" id="rmGo">Новая партия в этой комнате</button><p class="hint" id="rmSeats">${esc(hooks.netTable())}</p></div>`:'<p class="hint" id="rmWait">Ждём, пока ведущий начнёт новую партию.</p>');
 $('mbody').innerHTML=`<h2>Игра окончена</h2><p>Побеждает <b>${esc(r[0].name)}</b>!</p><div class="ovg"><div>${titlesOut}<table><tbody>${r.map((q,k)=>`<tr><td>${k+1}. <span class="dot" style="background:${q.col};border-radius:50%"></span>${esc(q.name)}</td><td class="r num">${q.out?'банкрот':fmt(worth(q))}</td></tr>`).join('')}</tbody></table>${room}</div><div><div class="share"><p style="margin:12px 0 6px;font-weight:800">Поделиться результатом</p><img id="shImg" alt="Карточка с итогами партии" style="width:100%;border-radius:10px;border:1px solid var(--line)"><p class="hint" style="margin:4px 0 8px">Картинку можно сохранить: правой кнопкой мыши или долгим нажатием на телефоне.</p><div class="acts">${PLATFORM?'':'<a class="btnl" id="shTg" target="_blank" rel="noopener">Telegram</a><a class="btnl" id="shVk" target="_blank" rel="noopener">ВКонтакте</a>'}<button class="alt" id="shCp">Скопировать текст</button></div></div></div></div><button class="${NET.on?'alt':'gold'}" style="width:100%;margin-top:12px" id="again">${NET.on?'Выйти':'Новая игра'}</button>`;
 if($('rmGo'))$('rmGo').onclick=()=>hooks.netRematch(+$('rmLen').value);
 {const info=shareInfo(r);try{$('shImg').src=shareImg(r,info)}catch(e){}const u=encodeURIComponent(GAME_URL),t=encodeURIComponent(info.txt);if(!PLATFORM){$('shTg').href='https://t.me/share/url?url='+u+'&text='+t;$('shVk').href='https://vk.com/share.php?url='+u+'&title='+t}$('shCp').onclick=async()=>{try{await navigator.clipboard.writeText(info.txt+(GAME_URL?' '+GAME_URL:''));$('shCp').textContent='Скопировано'}catch(e){$('shCp').textContent='Не удалось скопировать'}}}
 $('modal').dataset.kind='over';if(NET.on){NET.mkey='over';NET.node=$('mbody').firstChild}
 $('modal').hidden=false;hooks.render();if(PLATFORM)platNoAdsLine($('rwAds'));if(dbl)platOffer($('rwDbl'),((S.rows||[]).find(x=>!S.ps[x.id].bot)||{}).tok||0);$('again').onclick=()=>{drawHome();if(NET.on)return hooks.netExit();$('modal').dataset.kind='';setS(null);$('modal').hidden=true;$('setup').hidden=false;$('board').innerHTML='';if($('psum')){$('psum').innerHTML='';$('psum')._h=''}}}

/* ===== досрочный конец партии и «Сдаться» ===== */
/* досрочно завершает только ведущий (или одиночная игра): победит самый богатый; ждёт окончания броска */
export function endGame(){if(!S||S.over||NET.on&&!NET.host)return;if(UI.rolling)return setTimeout(endGame,300);endGameRules()}
/* игрок выбывает: компании банку, всё, что ждало его решения, отменяется */
export function resign(id){if(!S||S.over||NET.on&&!NET.host)return;const q=S.ps[id];if(!q||q.bot||q.out)return;if(UI.rolling)return setTimeout(()=>resign(id),300);if(!NET.on||id===NET.me)evSurrender();resignRules(id);if(!NET.on||id===NET.me)evEnd('surrender')}
