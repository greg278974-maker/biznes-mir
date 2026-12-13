import {PUBLIC_NAMES} from './flags.js';
/* Компании: пародийные названия и тикеры, запас и пул для замены, настройки смены. Только данные. */
/* PUB_CODE выводится из PUB; BENCH в публичной версии подменяется в main.js (зависит от PUBLIC_NAMES) */
export const PUB={
'Starbucks':['Бодрое утро','БДР'],'McDonald’s':['Сытый кот','СЫТ'],'Airbnb':['Ночлег','НЧЛ'],'Pepsi':['Пузырёк','ПЗР'],'Nestlé':['Кладовая','КЛД'],'Coca-Cola':['Шипучка','ШИП'],
'Adidas':['Финиш','ФНШ'],'Nike':['Рывок','РВК'],'Intel':['Кристалл','КРС'],'Zara (Inditex)':['Гардероб','ГРД'],'Take-Two (GTA)':['Мегаквест','МГК'],'Booking':['Чемодан','ЧМД'],
'Nintendo':['Джойстик','ДЖС'],'Sony (PlayStation)':['Респаун','РСП'],'Spotify':['Плейлист','ПЛТ'],'AMD':['Кремний','КРМ'],'Netflix':['Киновечер','КНВ'],'Meta (Instagram)':['Френдзона','ФРН'],
'Mercedes-Benz':['Статус','СТС'],'Toyota':['Надёжа','НДЖ'],'Tesla':['Вольтаж','ВЛТ'],'Uber':['Поехали','ПХЛ'],'PDD (Temu)':['Уценка','УЦН'],'Alibaba (AliExpress)':['Базарище','БЗР'],
'NVIDIA':['Графит','ГРФ'],'Amazon':['Посылкин','ПСЛ'],'LG':['Экранус','ЭКР'],'Xiaomi':['Гаджетко','ГДЖ'],'Samsung':['Смартон','СМТ'],'Microsoft':['Софтдом','СФТ'],
'SpaceX':['Орбита','ОРБ'],'Google':['Искалка','ИСК'],'Apple':['Глянец','ГЛН'],'OpenAI (ChatGPT)':['Умник','УМН'],'Anthropic (Claude)':['Мудрец','МДР'],
'KFC':['Крылышко','КРЛ'],'Burger King':['Котлетная','КТЛ'],'Danone':['Йогуртия','ЙГР'],'Unilever':['Чистюля','ЧСТ'],'Puma':['Прыжок','ПРЖ'],'H&M':['Вешалка','ВШЛ'],
'Ubisoft':['Аркадия','АРК'],'Roblox':['Кубомир','КУБ'],'Disney':['Сказкино','СКЗ'],'Snapchat':['Миг-чат','МИГ'],'BMW':['Вираж','ВРЖ'],'BYD':['Заряд','ЗРД'],
'eBay':['Барахолка','БРХ'],'Walmart':['Гипермаг','ГПМ'],'Huawei':['Сигнал','СГН'],'Lenovo':['Ноутбург','НБГ'],'Oracle':['Датацех','ДТЦ'],'IBM':['Мейнфрейм','МНФ'],
/* пул плановой замены (POOL) */
'Subway':['Бублик','БУБ'],'Domino’s':['Пышка','ПЫШ'],'Chipotle':['Шаурмания','ШРМ'],'Mars':['Варенье','ВРН'],'Red Bull':['Лимонадик','ЛМН'],'Ferrero':['Сырок','СРК'],
'Uniqlo':['Кедики','КДК'],'Lacoste':['Свитерок','СВТ'],'New Balance':['Марафон','МРФ'],'Capcom':['Пиксель','ПКС'],'Electronic Arts':['Босс-файт','БСФ'],'Sega':['Геймпад','ГМП'],
'Pinterest':['Лайкер','ЛЙК'],'Reddit':['Сторис','СТР'],'Porsche':['Турбина','ТРБ'],'Hyundai':['Кабриолет','КБР'],'MercadoLibre':['Прилавок','ПРЛ'],'Shein':['Доставляй','ДСТ'],
'Panasonic':['Батарейка','БТР'],'ASUS':['Штекер','ШТК'],'Salesforce':['Облакотех','ОБЛ'],'SAP':['Серверград','СРВ'],'Palantir':['Нейрошка','НЙР'],'ServiceNow':['Разумник','РЗМ']};
export const ROTATE_EVERY=6,ROTATE_COUNT=1,ROTATE_PRICE_VAR=0.1;
export const BENCH={g1:[['KFC','KFS'],['Burger King','Burger Kink']],g2:[['Danone','Danon'],['Unilever','Unilevr']],g3:[['Puma','Pumma'],['H&M','H&N']],g4:[['Ubisoft','Yubisoft'],['Roblox','Robloxx']],g5:[['Disney','Dizney'],['Snapchat','Snapchet']],g6:[['BMW','BMV'],['BYD','BYDD']],g7:[['eBay','iBay'],['Walmart','Wolmart']],g8:[['Huawei','Huawai'],['Lenovo','Lenova']],g9:[['Oracle','Orakl'],['IBM','IVM']],g10:[]};
export const PUB_CODE=Object.fromEntries(Object.values(PUB));
export const POOL={g1:[['Subway','Subwey','SUB'],['Domino’s','Dominoz','DOM'],['Chipotle','Chipotel','CMG']],g2:[['Mars','Marz','MRS'],['Red Bull','Red Bool','RBL'],['Ferrero','Ferero','FER']],
 g3:[['Uniqlo','Uniklo','UNQ'],['Lacoste','Lakost','LAC'],['New Balance','Nyu Balans','NWB']],g4:[['Capcom','Kapkom','CAP'],['Electronic Arts','Elektronic Arts','EA'],['Sega','Siga','SEG']],
 g5:[['Pinterest','Pinteres','PIN'],['Reddit','Redit','RDT']],g6:[['Porsche','Porshe','PRS'],['Hyundai','Hundai','HYU']],g7:[['MercadoLibre','MercadoLibro','MELI'],['Shein','Shain','SHN']],
 g8:[['Panasonic','Panasonik','PAN'],['ASUS','AZUS','ASU']],g9:[['Salesforce','Saleforse','CRM'],['SAP','SAPP','SAP']],g10:[['Palantir','Palantyr','PLTR'],['ServiceNow','ServisNow','NOW']]};
/* публичная версия: запас BENCH с пародийными названиями (зависит только от флага и PUB) */
if(PUBLIC_NAMES)for(const g in BENCH)BENCH[g]=BENCH[g].map(([rn])=>[PUB[rn][0],PUB[rn][0]]);
