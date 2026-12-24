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
 {file:'league1.webp',card:'card1.webp',cell:'#e4cfa5',edge:'#8a6a2e',rim:'#a8623e'},
 {file:'league2.webp',card:'card2.webp',cell:'#e4cfa5',edge:'#8a6a2e',rim:'#8d9290'},
 {file:'league3.webp',card:'card3.webp',cell:'#e4cfa5',edge:'#8a6a2e',rim:'#9c6c38'},
 {file:'league4.webp',card:'card4.webp',cell:'#e4cfa5',edge:'#8a6a2e',rim:'#b2b6b6'},
 {file:'league5.webp',card:'card5.webp',cell:'#e4cfa5',edge:'#8a6a2e',rim:'#c9a45c'},
 {file:'league6.webp',card:'card6.webp',cell:'#e4cfa5',edge:'#8a6a2e',rim:'#e4b854'}
];
/* Угловая клетка: рамка поля Dealtown прямоугольная у всех званий, поэтому клетка заполняет угол целиком. Точки в долях стороны клетки. */
export const CORNER_BL=Array.from({length:6},()=>[[0,0],[0,1],[1,1],[1,0]]);

/* контур видимой карточки угла (доли стороны клетки): id 12 - нижний левый, остальные зеркалом. Нужен и раскладке (clip-path), и привязке фишек */
export const cornerPts=(id,lg)=>{const P=CORNER_BL[(lg||1)-1]||CORNER_BL[2];return P.map(([x,y])=>id===12?[x,y]:id===24?[x,1-y]:id===36?[1-x,1-y]:[1-x,y])};
