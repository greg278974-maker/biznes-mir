/* Хранилище состояния партии. S живёт здесь; правила и интерфейс читают его через get() или через живую привязку S,
   меняется оно только через set(). Никакого DOM. */
export let S = null;
export function get() { return S; }
export function set(v) { S = v; }
