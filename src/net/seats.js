/* Места за столом комнаты. Место принадлежит uid (анонимный вход), токенов нет. Всё синхронно и без DOM: проверяется в Node. */
export const seatOf=(L,uid)=>uid?L.findIndex(x=>x&&x.uid===uid):-1;
/* ведущий: занять место. ok.tok / ok.face проверяют выбор фишки и аватара. Возвращает true, если место записано */
export function seatJoin(L,uid,a,ok){
 if(!uid||!a||!Number.isInteger(a.seat)||a.seat<0||a.seat>=L.length||L[a.seat]&&L[a.seat].uid!==uid)return false;
 L.forEach((x,k)=>{if(x&&x.uid===uid)L[k]=null});
 L[a.seat]={name:String(a.name||'').trim().slice(0,18)||'Игрок '+(a.seat+1),uid,skin:ok.tok(a.skin)?a.skin:'',avatar:ok.face(a.avatar)?a.avatar:0,total:Number.isFinite(a.total)?Math.max(0,Math.min(1e9,a.total)):0};
 return true}
/* ведущий: гость выходит после партии (только не ведущий, место 0 не освобождается). Возвращает номер места или -1 */
export function seatLeave(L,uid){const k=seatOf(L,uid);if(k<1)return -1;L[k]=null;return k}
/* можно ли вернуться по записи сеанса: комната есть, партия не окончена, uid подходит */
export const seatValid=(rec,room,uid)=>!!room&&!!room.seats&&!(room.state&&room.state.over)&&(rec.host?!!uid&&room.host_uid===uid:!room.state||seatOf(room.seats.list,uid)>=0);
