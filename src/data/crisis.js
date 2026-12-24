/* Кризисы рынка: названия и тексты эффектов для баннера и журнала. Числа эффектов здесь же, чтобы текст и расчёт не расходились. */
export const CRISIS_GAP_MIN=8,CRISIS_GAP_MAX=10,CRISIS_LEN=3;
export const CRISIS_RENT=1.5,CRISIS_BUY=.8,CRISIS_TAX=.05,CRISIS_START_CUT=50;
export const CRISES=[
 {k:'currency',name:'Валютный кризис',text:'Аренда в полтора раза выше'},
 {k:'boom',name:'Бум стартапов',text:'Свободные компании дешевле на 20%'},
 {k:'sanctions',name:'Санкции',text:'Отрасль «@G» не берёт аренду'},
 {k:'tax',name:'Налоговая проверка',text:'Все разом платят 5% наличных'},
 {k:'meme',name:'Мемный дефолт',text:'Всё ушло в мемы: за Старт на $50 000 меньше'}];
