/* Хранилище состояния партии. S живёт здесь; правила и интерфейс читают его через get() или через живую привязку S,
   меняется оно только через set(). Никакого DOM. */
export let S = null;
export function get() { return S; }
export function set(v) { S = v; }

/* состояние сетевой игры; в одиночной on=false и ничего не меняется */
export const NET={on:false,host:false,me:null,code:'',uid:'',t:null,seats:null,ver:0,status:'',mkey:'',spin:0,anim:false,next:null,pend:null,trN:0};
