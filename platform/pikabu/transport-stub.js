/* Заглушка сетевого транспорта для сборки на площадку: сетевой игры нет, Supabase и локальный обмен вкладок в бандл не попадают. */
export const netRandom=n=>{const a=new Uint32Array(n);crypto.getRandomValues(a);return Array.from(a,v=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[v%32]).join('')};
export const netIsLocal=()=>true;
export const netTransport=()=>{throw new Error('Сетевая игра отключена')};
