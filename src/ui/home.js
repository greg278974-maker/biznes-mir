/* Главный экран: профиль игрока слева, баннер лиги и ряд из 6 лиг в центре, правила стола справа; на телефоне стол прячется за кнопкой.
   Карточка лиги (клик по лиге) и пояснение «Что такое лиги?» открываются над рядом лиг, не закрывают кнопки и не меняют размеры экрана.
   Условия лиг читаются из TITLES (накопленное в зале славы), правил игры не меняет. */
import {$,esc} from './dom.js';
import {isBlitz} from '../data/rules.js';
import {PC,TITLES} from '../data/game.js';
import {fameOf} from '../state/fame.js';
import {tokLoad} from '../state/tokens.js';
import {stageOf,fmt} from '../rules/math.js';
import {COS} from './cosmetics.js';
import {titleBar} from './titlebar.js';
import {ava,crest,emblem,leagueLine} from './fame.js';
import {animMode} from './anim.js';
import {medalsOf} from '../rules/medals.js';
import {featBadges,medalHtml,bannerList} from './medals.js';
/* что лига даёт: то, что в игре связано с лигой (рамка поля партии, эмблема и рамка аватара, медаль в зале славы) */
export const LEAGUE_GIVES='Рамка поля этой лиги в ваших партиях, эмблема и рамка аватара, медаль «Лига N» в зале славы.';
export const LEAGUE_WHAT='Лига показывает, сколько вы накопили в зале славы. После каждой партии, где за столом минимум два человека, ваш итоговый капитал добавляется к накопленному, а победитель получает ещё 30%. Партии только с ботами в лигу не засчитываются. Новая лига открывает свою рамку поля, эмблему и медаль.';
const LOCK='<svg class="lk" viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M5 7V5a3 3 0 016 0v2h1v7H4V7h1zm1.5 0h3V5a1.5 1.5 0 00-3 0v2z" fill="currentColor"/></svg>';
let first=true; /* плавное появление лиг только при первой отрисовке, не при каждом клике */
let view=-2; /* -2 карточка закрыта, -1 общее пояснение, 0..5 лига */
const total=()=>fameOf(($('nm0').value.trim()||'Игрок')).total;
/* карточка лиги: название, что это, условие открытия, что даёт */
export function leagueCard(i,tot){const open=tot>=TITLES[i][0],need=TITLES[i][0]-tot;
 const what=i===0?'Стартовая ступень зала славы.':'Ступень зала славы «'+TITLES[i][1]+'»: определяется накопленным капиталом.';
 const cond=i===0?'Открыта сразу.':open?'Открыта: накоплено '+fmt(tot)+' из '+fmt(TITLES[i][0])+'.':'Закрыта: нужно накопить '+fmt(TITLES[i][0])+', не хватает '+fmt(need)+'.';
 return{title:'Лига '+(i+1)+' · '+TITLES[i][1],what,cond,gives:LEAGUE_GIVES.replace('N',i+1),open}}
function drawCard(tot){const c=$('hcard');if(!c)return;if(view===-2){c.hidden=true;c.innerHTML='';return}
 if(view===-1)c.innerHTML='<button type="button" class="hcx" aria-label="Закрыть">×</button><h4>Что такое лиги?</h4><p>'+esc(LEAGUE_WHAT)+'</p>';
 else{const k=leagueCard(view,tot);c.innerHTML='<button type="button" class="hcx" aria-label="Закрыть">×</button><h4>'+(k.open?'':LOCK+' ')+esc(k.title)+'</h4><p>'+esc(k.what)+'</p><p><b>Условие.</b> '+esc(k.cond)+'</p><p><b>Что даёт.</b> '+esc(k.gives)+'</p>'}
 c.hidden=false;/* карточка встаёт над рядом лиг, на место баннера: лиги и кнопки запуска остаются видны и нажимаемы */const g=$('hlg'),room=g.getBoundingClientRect().top-12;c.style.maxHeight=Math.max(120,room)+'px';c.style.top=(g.offsetTop-6-c.offsetHeight)+'px';c.querySelector('.hcx').onclick=()=>cardSet(-2)}
export function cardSet(v){view=v===view?-2:v;drawHome()}
/* правила стола: число игроков, длина партии, пустые места */
export function tableRules(types,roundsText,crisisOn){const h=types.filter(x=>x==='h').length,b=types.filter(x=>x==='b').length;
 return'<b>Правила стола</b><span>Игроков: '+(h+b)+' (людей '+h+', ботов '+b+').</span><span>Партия: '+roundsText+'.'+(crisisOn===undefined?'':' Кризисы: '+(crisisOn?'включены':'выключены')+'.')+'</span><span>Места «Пусто» остаются свободными; в онлайн-партии пустые места занимают боты.</span>'}
/* знамёна за достижения в карточке профиля: на компьютере картинками, на телефоне строкой, которая открывает список; закрытые бледные */
function homeBanners(f){const b=featBadges(medalsOf(f));return'<div class="hbn"><button type="button" class="hbq" id="hbnAll">Знамёна: '+b.filter(m=>m.got).length+' из '+b.length+'</button><div>'+b.map(m=>medalHtml(m)).join('')+'</div></div>'}
export function drawHome(){const pr=$('hprof'),lg=$('hlg');if(!pr||!lg||!$('nm0'))return;
 const name=$('nm0').value.trim()||'Игрок',f=fameOf(name),t=titleBar(f.total),st=stageOf(f.total),q={id:0,name,col:PC[0],avatar:COS.faces[0],token:COS.slots[0],bot:false};
 pr.innerHTML=ava(q,t.n,120,st)+'<b class="hn">'+esc(name)+'</b><p class="lg">'+leagueLine(t.n)+'</p><div class="hpb">'+t.bar+'</div><small>'+t.to+'</small><p class="tok"><i class="coin"></i><b class="num">'+tokLoad().n+'</b> жетонов</p>'+homeBanners(f);
 $('hbnAll').onclick=()=>bannerList(f);
 const dlg=pr.closest('.home');if(dlg)dlg.classList.toggle('live',animMode('move')!=='o');
 const ban=$('hban');if(ban)ban.innerHTML='<div class="hbe">'+crest(t.n)+'</div><div class="hbt"><b>Лига '+(t.n+1)+' · '+esc(TITLES[t.n][1])+'</b>'+t.bar+'<small>'+t.to+'</small></div>';
 lg.innerHTML=TITLES.map((x,i)=>'<button type="button" class="hl'+(i===t.n?' on':'')+(i>t.n?' lock':'')+(first?' in':'')+(i===view?' sel':'')+'"'+(i===t.n?' aria-current="true"':'')+' aria-expanded="'+(i===view)+'" aria-controls="hcard" title="'+x[1]+'">'+emblem(i)+'<span>'+(i>t.n?LOCK+' ':'')+x[1]+'</span></button>').join('');
 first=false;lg.querySelectorAll('.hl').forEach((b,i)=>{b.onclick=()=>cardSet(i)});
 const w=$('hwhat');if(w){w.onclick=()=>cardSet(-1);w.setAttribute('aria-expanded',String(view===-1))}
 drawCard(f.total);
 const ch=$('crisisHint');if(ch&&$('rounds'))ch.textContent=isBlitz($('rounds').value)?'один кризис за партию':'раз в 8-10 кругов';
 const hr=$('hrules');if(hr){const ty=[0,1,2,3].map(k=>$('ty'+k)?$('ty'+k).value:'x'),r=$('rounds');hr.innerHTML=tableRules(ty,r&&r.selectedOptions[0]?r.selectedOptions[0].text:'',$('crisisOn')?$('crisisOn').checked:undefined)}}
/* Esc закрывает карточку; смена длины партии обновляет правила стола */
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&view!==-2&&$('hcard')&&!$('hcard').hidden){view=-2;drawHome()}});
document.addEventListener('change',e=>{if(e.target&&(e.target.id==='rounds'||e.target.id==='crisisOn'))drawHome()});
