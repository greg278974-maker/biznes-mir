/* Хранилище состояния партии. S живёт здесь; правила и интерфейс читают его через get() или через живую привязку S,
   меняется оно только через set(). Никакого DOM. */
export let S = null;
export function get() { return S; }
export function set(v) { S = v; }

/* состояние сетевой игры; в одиночной on=false и ничего не меняется */
export const NET={on:false,host:false,me:null,code:'',uid:'',t:null,seats:null,ver:0,status:'',mkey:'',spin:0,anim:false,next:null,pend:null,trN:0,seen:{},miss:{},tk:'',rep:false,hum:false,auto:false};

/* Общие изменяемые объекты интерфейса: мутируются на месте, не переприсваиваются */
/* бросок кубиков идёт (раньше переменная rolling в main.js) */
export const UI={rolling:false,view:'tape',mobSel:null,pick:null};
/* серые копии картинок зданий для залога */
export const GREY={};
/* три замера подряд ниже 30 кадров в секунду отключают анимации до перезагрузки */
export const PERF={bad:0,run:false,on:false};
/* журнал перемещений для отрисовки пути; по сети уезжает гостям вместе с S */
export const FX={S:null,n:0,run:{},new:{},el:{},own:{},cash:{},out:{},until:0,bd:{},br:{},build:{}};
/* перелёт фишки на ленте (телефон) */
export const TFLY={id:null,els:[],to:0};
