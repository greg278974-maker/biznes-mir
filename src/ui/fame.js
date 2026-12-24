/* Зал славы, титулы, рамки и эмблемы лиг. Только отображение. */
import {fmt,titleIdx,titleOf,stageOf} from '../rules/math.js';
import {TITLES} from '../data/game.js';
import {fameLoad,fameOf} from '../state/fame.js';
import {$,esc} from './dom.js';
import {MQ} from './common.js';
import {BAD,sprite,tokPic,tokenOf,avatarNo,facePic,initial} from './cosmetics.js';
export {titleBar} from './titlebar.js';
/* у ботов титулов нет */
export const titleNo=q=>q.bot?-1:Number.isInteger(q.title)&&q.title>=0&&q.title<TITLES.length?q.title:titleIdx(fameOf(q.name).total);
export const stageNo=q=>[1,2,3].includes(q.stage)?q.stage:stageOf(fameOf(q.name).total);
/* рамка по лиге: f{лига}; уровень (1..18) виден цифрой в ступице */
export const frameId=n=>'f'+(n+1);
/* аватар: картинка в окне (72% рамки, скруглённый квадрат) и рамка поверх. Форма рамки коду не важна */
export function ava(q,n,size,st){const s=st||stageNo(q),id=n<0?'':frameId(n),f='frames/'+id,lv=n<0||BAD[f]?0:n*3+s;return'<span class="ava'+(n<0||BAD[f]?' plain':'')+'" style="--s:'+size+'px;--pc:'+q.col+'"><span class="avw">'+(!BAD['avatars/a'+avatarNo(q)]?facePic(avatarNo(q)):tokPic(tokenOf(q),q.col,initial(q)))+'</span>'+(n<0||BAD[f]?'':sprite('frames',id,512,512))+(lv&&size>40?'<span class="lvl'+(lv>9?' lvl2':'')+'">'+lv+'</span>':'')+'</span>'}
/* эмблема лиги рядом с названием лиги и титула */
/* герб целиком, с лентой и званием: для крупных мест */
export const crest=n=>BAD['emblems/g'+(n+1)]?emblem(n):sprite('emblems','g'+(n+1),512,512).replace('<img','<img class="emb crest"');
export const emblem=n=>!BAD['emblems/e'+(n+1)]?sprite('emblems','e'+(n+1),512,512).replace('<img','<img class="emb"'):'';
export const leagueLine=n=>emblem(n)+'<span>'+(MQ.matches?'':'Лига '+(n+1)+' · ')+TITLES[n][1]+'</span>';
export function drawFame(){const f=Object.values(fameLoad()).filter(x=>x.games>0).sort((a,b)=>b.total-a.total).slice(0,8);
 $('fame').innerHTML=f.length?`<h3>Зал славы</h3><table><tbody>${f.map((x,k)=>`<tr><td>${k+1}. ${esc(x.name)}<br><small style="color:var(--soft)">${titleOf(x.total)} · побед: ${x.wins} из ${x.games}</small></td><td class="r num"><b>${fmt(x.total)}</b></td></tr>`).join('')}</tbody></table><p class="hint">Состояние копится от партии к партии и даёт титулы. В самой партии все стартуют на равных. Хранится на этом устройстве, считается по имени игрока.</p>`:'<p class="hint">Зал славы пуст. После каждой партии итоговый капитал игроков добавляется к их состоянию за всё время, а растущее состояние даёт титулы: от Ученика до Магната.</p>'}
