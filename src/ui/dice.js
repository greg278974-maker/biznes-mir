/* Кубики: объёмная модель, поворот граней, бросок с анимацией и звуком. Звук и рассылка снимка идут через hooks (sfx, netPublish). */
import {S,NET,UI} from '../state/store.js';
import {hooks} from '../rules/hooks.js';
import {rnd} from '../rules/rng.js';
import {$} from './dom.js';
import {animMode,fxProbe} from './anim.js';
export const PIPS={0:[],1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
export const DROT={1:[0,0],2:[0,-90],3:[-90,0],4:[90,0],5:[0,90],6:[0,180]},dang=[[0,0,0],[0,0,0]];
export const dRot=a=>'rotateX('+a[0]+'deg) rotateY('+a[1]+'deg) rotateZ('+a[2]+'deg)';
export function cubeHTML(){return '<div class="cube"><b></b><b></b><b></b>'+[1,2,3,4,5,6].map(v=>`<div class="f f${v}">${[...Array(9)].map((_,j)=>`<span class="${PIPS[v].includes(j)?'on':''}"></span>`).join('')}</div>`).join('')+'</div>'}
export function setDie(k,v,turns){const e=$('d'+k);if(!e)return;if(!e.firstChild)e.innerHTML=cubeHTML();e.classList.toggle('off',!v);if(!v)return;const c=e.firstChild,[x,y]=DROT[v],A=dang[k];
 if(turns){const nx=x+360*(Math.ceil((A[0]-x)/360)+turns[0]),ny=y+360*(Math.ceil((A[1]-y)/360)+turns[1]);A[0]=nx;A[1]=ny;A[2]+=k?-360:360;c.style.transform=dRot(A)}
 else{const nx=A[0]-((A[0]-x)%360+360)%360,ny=A[1]-((A[1]-y)%360+360)%360;if(nx!==A[0]||ny!==A[1]||!c.style.transform){A[0]=nx;A[1]=ny;c.style.transition='none';c.style.transform=dRot(A);void c.offsetWidth;c.style.transition=''}}}
export function burst(txt){const box=$('dice');if(!box)return;const t=document.createElement('div');t.className='dblb';t.textContent=txt;box.appendChild(t);for(let k=0;k<16;k++){const sp=document.createElement('i');sp.className='spark';const an=k/16*6.283,r=60+Math.random()*50;sp.style.setProperty('--dx',Math.cos(an)*r+'px');sp.style.setProperty('--dy',Math.sin(an)*r+'px');box.appendChild(sp);setTimeout(()=>sp.remove(),850)}setTimeout(()=>t.remove(),1350)}
export function spin(one,cb){UI.rolling=true;hooks.sfx('dice');const a=rnd(6),b=one?0:rnd(6);if(NET.on&&NET.host){S.dice=[a,b];S.spin={n:((S.spin&&S.spin.n)||0)+1,a,b,one:!!one};hooks.netPublish()}
 throwDice(one,a,b,()=>{if(S&&!S.over){if(NET.on&&S.spin)S.spin.done=true;cb(a,b)}})}
export function throwDice(one,a,b,done){UI.rolling=true;if(NET.on&&!NET.host)hooks.sfx('dice');const ks=one?[0]:[0,1];if(one)setDie(1,0);
 const mode=animMode('dice'),ms=mode==='o'?0:mode==='f'?1000:700;if(ms){fxProbe();$('dice').style.setProperty('--dt',ms+'ms')}
 ks.forEach(k=>{const e=$('d'+k);e.classList.remove('throw');void e.offsetWidth;if(!ms)return setDie(k,k?b:a);e.classList.add('throw');setDie(k,k?b:a,[2+Math.floor(Math.random()*2),2+Math.floor(Math.random()*3)])});
 setTimeout(()=>hooks.sfx('land'),ms?ms*.55:20);
 setTimeout(()=>{ks.forEach(k=>$('d'+k).classList.remove('throw'));UI.rolling=false;if(!one&&a===b){hooks.sfx('dbl');if(ms){burst('ДУБЛЬ!');const box=$('dice');box.classList.add('dblg');setTimeout(()=>box.classList.remove('dblg'),900)}}done()},ms?ms+20:60)}
