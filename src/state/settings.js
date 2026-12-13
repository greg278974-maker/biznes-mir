/* Настройки на этом устройстве: звук (bm-snd), анимации (bm-anim), косметика (bm-cos), автодействия (bm-auto), вид (bm-view), тема (bm-theme), имя (bm-name). */
import {rawGet,rawSet,jsonGet,jsonSet} from './storage.js';
export const sndLoad=()=>rawGet('bm-snd')!=='0';
export const sndSave=on=>{rawSet('bm-snd',on?'1':'0')};
export function cosLoad(COS){const v=jsonGet('bm-cos',null);if(v)Object.assign(COS,v)}
export const cosSave=COS=>{jsonSet('bm-cos',COS)};
export function animLoad(OPT){const v=jsonGet('bm-anim',null);if(v)Object.assign(OPT,v)}
export const animSave=OPT=>{jsonSet('bm-anim',OPT)};
export const autoLoad=()=>rawGet('bm-auto')!=='0';
export const autoSave=v=>{rawSet('bm-auto',v)};
export const themeSave=v=>{rawSet('bm-theme',v)};
export const viewLoad=()=>rawGet('bm-view')==='field'?'field':'tape';
export const viewSave=v=>{rawSet('bm-view',v)};
export const nameLoad=()=>rawGet('bm-name')||'';
export const nameSave=v=>{rawSet('bm-name',v)};
