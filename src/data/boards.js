/* Рамки поля по лигам (9г). file: картинка 1600x1600 в public/assets/boards/.
   x,y,w,h: окно под поле как доли картинки (плита под поле; замер по альфа-каналу исходных 2048 px: край плиты 294..1754, внутренняя золотая линия около 330..1720).
   cell: цвет карточки клетки, edge: тонкая кромка клетки (цвет по ободку рамки лиги). Только цвета, размеры и тексты не меняются. */
const WIN={x:330/2048,y:330/2048,w:1390/2048,h:1390/2048};
export const BOARDS=[
 {file:'league1.webp',...WIN,cell:'#f7f0e1',edge:'#bc8c51'},
 {file:'league2.webp',...WIN,cell:'#f0f2f1',edge:'#8fa3a0'},
 {file:'league3.webp',...WIN,cell:'#f1efec',edge:'#80847c'},
 {file:'league4.webp',...WIN,cell:'#eef1f6',edge:'#ae9567'},
 {file:'league5.webp',...WIN,cell:'#eff4ee',edge:'#a89b78'},
 {file:'league6.webp',...WIN,cell:'#f2f0f8',edge:'#d2ae74'}
];
