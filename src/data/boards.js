/* Поля лиг (9ж, 9з). Картинка 1600x1600 в public/assets/boards/: плоский квадрат без декора, тонкая внешняя рамка, плита под кольцо клеток, внутренний квадрат с материалом лиги.
   Замеры одинаковы для всех шести лиг, доли ширины картинки.
   RING: плита от тени широкой рамки (0.049) до блика каёмки (0.167), глубина 0.118; клетки занимают плиту по глубине целиком. Внутренняя граница кольца: RING_IN.
   CENTER: внутренний квадрат под центр поля. GAP: зазор между соседними блоками клеток.
   cell: запасной цвет карточки, rim: тонкая обводка карточки цветом каёмки лиги (медь, серебро, золото), card: бесшовная текстура карточки (256x256, на экране плитка 128 px), edge: тонкая кромка (подобраны под плиту своей лиги). */
export const RING={x:.049,y:.049,w:.902,h:.902};
export const RING_IN={x:.167,y:.167,w:.666,h:.666};
export const CENTER={x:.177,y:.177,w:.646,h:.646};
export const GAP=.0035;
export const BOARDS=[
 {file:'league1.webp',card:'card1.webp',cell:'#d8c3aa',edge:'#8f5a35',rim:'#b0623f'},
 {file:'league2.webp',card:'card2.webp',cell:'#cfceca',edge:'#7f8c93',rim:'#9aa3a8'},
 {file:'league3.webp',card:'card3.webp',cell:'#e4dbdc',edge:'#d0a15e',rim:'#d9946f'},
 {file:'league4.webp',card:'card4.webp',cell:'#dee0e2',edge:'#c5a96a',rim:'#c9a45c'},
 {file:'league5.webp',card:'card5.webp',cell:'#dddade',edge:'#b9a0cc',rim:'#aeb3bd'},
 {file:'league6.webp',card:'card6.webp',cell:'#ece6d6',edge:'#a8895a',rim:'#c9a86a'}
];
