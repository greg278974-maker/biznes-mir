/* Связка игры с площадкой GamePush (этап 13, только сборка PLATFORM): пауза и звук по событиям SDK, gameplayStart/Stop, межстраничная и награда,
   покупка «Убрать рекламу», язык. Если SDK не загрузился, platInit ничего не включает и все вызовы сразу отдают управление. Сам SDK: src/ui/ads.js. */
import {S,NET} from '../state/store.js';
import {PLATFORM} from '../data/flags.js';
import {$} from './dom.js';
import {GP,gpListen,gameplay,gpPaused,gpLang,isAvailable,showInterstitial,showRewarded,soundMuted,soundSet,paymentsOn,hasNoAds,buyNoAds} from './ads.js';
import {pauseStart,pauseResume} from './pause.js';
import {langSet} from '../data/lang.js';
import {interstitialWhy,rewardWhy,adCount} from '../state/adpolicy.js';
import {cloud,cloudAttach} from '../state/cloud.js';
import {rawGet,rawSet,rawDel} from '../state/storage.js';
import {tokAdd} from '../state/tokens.js';

const st={on:false,api:null,busy:false,starts:0,lastInter:0,lastAt:0,lastKind:'',mine:false,noAds:false,holds:0};
export const platOn=()=>st.on;
export const platNoAds=()=>st.noAds;

/* звук и пауза на время рекламы и по просьбе площадки; sndGet/sndSet/audioHold/audioRelease даёт main.js */
const hold=()=>{if(st.holds++===0&&st.api)st.api.audioHold()};
const release=()=>{if(st.holds>0&&--st.holds===0&&st.api)st.api.audioRelease()};
function onPause(){if(!st.on)return;cloud.flush();hold();if(!st.mine){st.mine=true;pauseStart()}}
function onResume(){if(!st.on)return;if(st.mine){st.mine=false;pauseResume()}release()}
function syncSound(){if(!st.on||!st.api)return;const m=soundMuted();if(m===!st.api.sndGet())return;st.api.sndSet(!m,false)}
/* кнопка «Звук» выставляет то же через SDK, если метод есть, иначе только локально */
export function platSound(on){if(st.on)soundSet(on)}

/* реклама вокруг показа: звук глушим, игру ставим на паузу, потом возвращаем как было */
async function wrapAd(fn){hold();let r=false;try{r=await fn()}catch(e){r=false}finally{release()}return r}

function countdown(n){return new Promise(ok=>{let e=$('adov');if(!e){e=document.createElement('div');e.id='adov';e.className='ov';e.setAttribute('role','dialog');e.setAttribute('aria-label','Реклама');document.body.appendChild(e)}
 e.innerHTML='<div class="dlg"><h2>Реклама через <b id="adn">'+n+'</b>…</h2><p class="hint">Потом партия начнётся.</p></div>';e.hidden=false;let k=n;
 const t=setInterval(()=>{k--;const b=$('adn');if(b)b.textContent=Math.max(0,k);if(k<=0){clearInterval(t);e.hidden=true;ok()}},1000)})}

/* перед началом партии по клику игрока: fn вызывается ровно один раз (после рекламы, если она показана) */
export function platBeforeGame(fn){if(!st.on||st.busy)return st.busy?undefined:fn();
 st.starts++;const why=interstitialWhy({now:Date.now(),lastAt:st.lastInter,starts:st.starts,noAds:st.noAds,inGame:!!S&&!S.over&&$('setup')&&$('setup').hidden,netOn:!!NET.on,available:isAvailable('interstitial')});
 if(why)return fn();
 st.busy=true;gameplay(false);
 return(async()=>{try{await countdown(adCount());const shown=await wrapAd(showInterstitial);if(shown){st.lastInter=st.lastAt=Date.now();st.lastKind='interstitial'}}catch(e){}finally{st.busy=false;fn()}})()}

/* кнопка «Удвоить жетоны» на итогах партии с ботами: только если реклама доступна; награда только за просмотр до конца */
export function platOffer(slot,tok){if(!st.on||!slot||!(tok>0))return;
 if(rewardWhy({available:isAvailable('rewarded'),now:Date.now(),lastAt:st.lastAt,lastKind:st.lastKind}))return;
 slot.innerHTML='<button type="button" class="alt" id="dblBtn">Удвоить жетоны (+'+tok+') за рекламу</button><p class="hint" id="dblMsg"></p>';
 $('dblBtn').onclick=async()=>{const b=$('dblBtn');b.disabled=true;const ok=await wrapAd(showRewarded);st.lastAt=Date.now();st.lastKind='rewarded';
  if(ok){const got=tokAdd(tok);b.remove();$('dblMsg').textContent='Жетоны удвоены: +'+got+(got<tok?' (суточный предел)':'')}
  else{$('dblMsg').textContent='Реклама сейчас недоступна';b.disabled=false}}}

/* «Убрать рекламу» в настройках: только если платежи доступны и покупки ещё нет */
/* «Убрать рекламу»: кнопка, пока не куплено; после покупки (в том числе выданной в песочнице) надпись «Реклама отключена». Только сборка площадки и только если платежи доступны. */
async function buy(b){b.disabled=true;const ok=await buyNoAds();b.disabled=false;if(ok){st.noAds=true;rawSet('bm-noads','1');drawNoAds()}}
function drawNoAds(){const b=$('noAdsBtn'),k=$('noAdsOk'),can=st.on&&paymentsOn();if(b){b.hidden=!(can&&!st.noAds);b.onclick=()=>buy(b)}if(k)k.hidden=!(can&&st.noAds);
 const e=$('rwAds');if(e)platNoAdsLine(e)}
/* неброская строка на экране конца партии */
export function platNoAdsLine(slot){if(!slot)return;if(!st.on||!paymentsOn()){slot.innerHTML='';return}
 if(st.noAds){slot.innerHTML='<p class="hint">Реклама отключена</p>';return}
 slot.innerHTML='<button type="button" class="alt" id="noAdsEnd">Убрать рекламу</button>';$('noAdsEnd').onclick=()=>buy($('noAdsEnd'))}

/* api: {sndGet,sndSet(v,persist),audioHold,audioRelease}; зовёт main.js после первой отрисовки */
export function platInit(api){if(!PLATFORM||!GP.gp||st.on)return;st.on=true;st.api=api;
 /* покупки проверяем на каждом старте: выданная в песочнице покупка отключает межстраничную после перезагрузки */
 st.noAds=paymentsOn()?hasNoAds():rawGet('bm-noads')==='1';if(st.noAds)rawSet('bm-noads','1');else if(rawGet('bm-noads')!==null)rawDel('bm-noads');
 gpListen('pause',onPause);gpListen('resume',onResume);gpListen('sound',syncSound);gpListen('lang',()=>langSet(gpLang()));
 langSet(gpLang());syncSound();if(gpPaused())onPause();
 let wasOver=false;setInterval(()=>{gameplay(!!S&&!S.over&&!!$('setup')&&$('setup').hidden&&!NET.dead&&!st.busy);const o=!!S&&!!S.over;if(o&&!wasOver)cloud.flush();wasOver=o},400);
 cloudAttach();const save=()=>cloud.flush();document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});addEventListener('pagehide',save);
 drawNoAds();for(const id of ['optBtn','setOptBtn']){const o=$(id);if(o)o.addEventListener('click',drawNoAds)}}
