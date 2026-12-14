/* Поля лиг (9ж). Картинка 1600x1600 в public/assets/boards/: плоский квадрат без декора, тонкая внешняя рамка (0..0.047),
   плита под кольцо клеток (0.047..0.167), внутренний квадрат с материалом лиги (0.177..0.823). Замеры одинаковы для всех шести лиг, доли ширины картинки.
   RING: внешняя граница кольца клеток (x=y=0.055, w=h=0.89); внутренняя граница кольца: x=y=0.167, w=h=0.666.
   CENTER: внутренний квадрат под центр поля. cell: цвет карточки клетки, edge: тонкая кромка (подобраны под плиту своей лиги). */
export const RING={x:.055,y:.055,w:.89,h:.89};
export const RING_IN={x:.167,y:.167,w:.666,h:.666};
export const CENTER={x:.177,y:.177,w:.646,h:.646};
export const BOARDS=[
 {file:'league1.webp',cell:'#fbf4e4',edge:'#8f5a35'},
 {file:'league2.webp',cell:'#fbfcfc',edge:'#7f8c93'},
 {file:'league3.webp',cell:'#f6ece6',edge:'#d0a15e'},
 {file:'league4.webp',cell:'#eef1f6',edge:'#c5a96a'},
 {file:'league5.webp',cell:'#f1ecf5',edge:'#b9a0cc'},
 {file:'league6.webp',cell:'#fffaf0',edge:'#a8895a'}
];
