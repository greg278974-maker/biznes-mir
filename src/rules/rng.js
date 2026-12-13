/* Единственный источник случайности для правил и ботов. Math.random вызывается каждый раз заново,
   чтобы подмена Math.random (golden) и подмена rand01 симулятором продолжали работать. */
export function rand01() { return Math.random(); }
