/* Флаги сборки. */
/* PUBLIC_NAMES: true — вымышленные названия, тикеры и новости для публичной версии; false — настоящие компании (для игры с друзьями) */
export const PUBLIC_NAMES=true;
/* PLATFORM: площадка публикации (pikabu, yandex, vk, ok), сборка VITE_PLATFORM=pikabu npm run build; пусто — обычная сборка.
   На площадке сетевая игра есть, но без кнопок соцсетей и ссылок на сайты. */
/* __PLATFORM__ подставляет Vite (PLATFORM=pikabu); в Node и в обычной сборке пусто */
export const PLATFORM=(typeof __PLATFORM__!=='undefined'?__PLATFORM__:'')||(typeof import.meta!=='undefined'&&import.meta.env&&import.meta.env.VITE_PLATFORM)||'';
/* false полностью убирает сетевую игру */
export const NETWORK_ENABLED=true;
