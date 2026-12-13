/* Поле: геометрия клеток (позиции в сетке и сторона поля). Остальное из buildBoard переедет сюда на шаге 5в-5. */
export function cellPos(i){if(i===0)return'14/14/16/16';if(i===12)return'14/1/16/3';if(i===24)return'1/1/3/3';if(i===36)return'1/14/3/16';if(i<12)return(15)+'/'+(14-i);if(i<24)return(26-i)+'/1';if(i<36)return'1/'+(i-22);return(i-34)+'/15'}
export function lanePos(i){if(i<12)return'14/'+(14-i);if(i<24)return(26-i)+'/2';if(i<36)return'2/'+(i-22);return(i-34)+'/14'}
export function side(i){if(i%12===0)return'corner';if(i<12)return'b';if(i<24)return'l';if(i<36)return't';return'r'}
