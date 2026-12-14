/* Единственный источник случайности для правил и ботов. Math.random вызывается каждый раз заново,
   чтобы подмена Math.random (golden) и подмена rand01 симулятором продолжали работать. */
export function rand01() { return Math.random(); }
/* бросок: целое от 1 до n */
export const rnd = n => 1 + Math.floor(rand01() * n);
