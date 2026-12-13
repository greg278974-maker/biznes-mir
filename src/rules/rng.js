/* Единственный источник случайности для правил и ботов. Math.random вызывается каждый раз заново,
   чтобы подмена Math.random (golden) и подмена rnd симулятором продолжали работать. */
export function rnd() { return Math.random(); }
