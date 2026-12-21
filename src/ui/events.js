/* Этап 22: события аналитики GamePush (gp.analytics.goal(имя, значение)). Только сборка площадки, любая ошибка молча игнорируется.
   В значениях только короткие слова: никаких имён, кодов комнат, текстов и идентификаторов. Реклама и покупки площадка считает сама. */
import {S,NET} from '../state/store.js';
import {PLATFORM} from '../data/flags.js';
import {archRead} from '../state/save.js';
import {GP} from './ads.js';

/* сырой вызов: gp.analytics.goal(name, value); без SDK или вне площадки ничего не делает */
export function track(name,value){try{if(!PLATFORM)return false;const a=GP.gp&&GP.gp.analytics;if(!a||typeof a.goal!=='function')return false;
 if(value===undefined)a.goal(name);else a.goal(name,value);return true}catch(e){return false}}

/* защита от двойного учёта: на ключ партии не больше одного start и одного end (ключ живёт только в памяти и никуда не уходит) */
const started=new Set(),ended=new Set();let cur=null,serial=0;
const keyOf=()=>NET.on?'N'+NET.code+':'+((S&&S.gid)||0):'L'+(++serial);
/* партий в этом браузере, дошедших до конца: уже имеющийся локальный архив (bm-arch); запись текущей партии кладётся позже, в over() */
const finishedBefore=()=>{try{return archRead().filter(x=>x&&x.fin).length}catch(e){return 1}};
export function evMode(){if(NET.on)return NET.host?'online_host':'online_guest';return S&&S.ps.filter(q=>!q.bot).length>1?'hot':'bot'}
/* старт партии: после того как состояние создано. mode: bot, hot, online_host, online_guest (если не задан, считается по состоянию) */
export function evStart(mode){try{if(!PLATFORM||!S)return;const key=keyOf();if(started.has(key))return;started.add(key);
 cur={key,mode:mode||evMode(),first:finishedBefore()===0};track('game_start',cur.mode);if(cur.first)track('first_game_start')}catch(e){}}
/* конец партии: finish, surrender, timeout, host_lost */
export function evEnd(reason){try{if(!PLATFORM||!cur||ended.has(cur.key))return;ended.add(cur.key);
 track('game_end',surr&&surr===cur.key&&!reason?'surrender':reason||'finish');if(cur.first)track('first_game_end')}catch(e){}}
let surr=null;
export const evSurrender=()=>{if(cur)surr=cur.key};
/* игрок ушёл в меню до конца партии */
export function evExit(){try{if(!PLATFORM||!cur||ended.has(cur.key)||!S||S.over)return;ended.add(cur.key);track('game_exit',cur.mode)}catch(e){}}
export const evRematch=()=>track('rematch');
export const evRoom=how=>track('room_join',how);
