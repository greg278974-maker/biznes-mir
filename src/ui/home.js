/* Главный экран: профиль игрока слева, ряд из 6 лиг в центре (текущая выделена), на телефоне стол прячется за кнопкой. Читает первую строку стола, ничего не меняет в правилах. */
import {$,esc} from './dom.js';
import {PC,TITLES} from '../data/game.js';
import {fameOf} from '../state/fame.js';
import {tokLoad} from '../state/tokens.js';
import {stageOf} from '../rules/math.js';
import {COS} from './cosmetics.js';
import {titleBar} from './titlebar.js';
import {ava,emblem,leagueLine} from './fame.js';
export function drawHome(){const pr=$('hprof'),lg=$('hlg');if(!pr||!lg||!$('nm0'))return;
 const name=$('nm0').value.trim()||'Игрок',f=fameOf(name),t=titleBar(f.total),st=stageOf(f.total),q={id:0,name,col:PC[0],avatar:COS.faces[0],token:COS.slots[0],bot:false};
 pr.innerHTML=ava(q,t.n,120,st)+'<b class="hn">'+esc(name)+'</b><p class="lg">'+leagueLine(t.n)+'</p><div class="hpb">'+t.bar+'</div><small>'+t.to+'</small><p class="tok"><i class="coin"></i><b class="num">'+tokLoad().n+'</b> жетонов</p>';
 lg.innerHTML=TITLES.map((x,i)=>'<div class="hl'+(i===t.n?' on':'')+'" role="listitem"'+(i===t.n?' aria-current="true"':'')+' title="'+x[1]+'">'+emblem(i)+'<span>'+(i===t.n?x[1]:'Лига '+(i+1))+'</span></div>').join('')}
