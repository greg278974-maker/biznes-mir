/* Библиотека supabase-js. Обычная сборка грузит её с CDN по первому обращению; сборка для площадки подменяет этот файл
   на platform/pikabu/supalib.js, где библиотека вшита в бандл (запросы к чужим CDN на площадке не нужны). */
const SUPA_JS='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/dist/umd/supabase.js';
let supaLoad=null;
export function supaLib(){if(window.supabase)return Promise.resolve(window.supabase);
 return supaLoad||(supaLoad=new Promise((ok,no)=>{const s=document.createElement('script');s.src=SUPA_JS;s.onload=()=>ok(window.supabase);s.onerror=()=>{supaLoad=null;s.remove();no(new Error('не загрузилась библиотека связи'))};document.head.appendChild(s)}))}
