/* PUBLIC_NAMES: true — вымышленные названия, тикеры и новости для публичной версии; false — настоящие компании (для игры с друзьями) */
const PUBLIC_NAMES=true;
/* NETWORK_ENABLED: false полностью убирает сетевую игру (для сборки под Яндекс Игры) */
const NETWORK_ENABLED=true;
const PUB={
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
const ROTATE_EVERY=6,ROTATE_COUNT=1,ROTATE_PRICE_VAR=0.1;
/* как часто меняется новость в строке */
const NEWS_ROTATE_MS=4500;
/* сколько предложений сделки игрок может отправить за свой ход */
const TRADE_LIMIT=2;
{
let snd=true;try{snd=localStorage.getItem('bm-snd')!=='0'}catch(e){}
let AC=null;function tone(f,d,t,v,dl){if(!snd)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();const o=AC.createOscillator(),g=AC.createGain();o.type=t||'sine';o.frequency.value=f;const st=AC.currentTime+(dl||0);g.gain.setValueAtTime(0.0001,st);g.gain.exponentialRampToValueAtTime(v||.08,st+.012);g.gain.exponentialRampToValueAtTime(.0001,st+d);o.connect(g);g.connect(AC.destination);o.start(st);o.stop(st+d+.03)}catch(e){}}
const SFX={dice:()=>{for(let k=0;k<9;k++)tone(240+Math.random()*560,.04,'square',.03,k*.06)},land:()=>{tone(180,.07,'triangle',.12);tone(140,.09,'triangle',.1,.09);tone(320,.04,'square',.03,.16)},dbl:()=>{[784,988,1175,1568].forEach((f,k)=>tone(f,.16,'triangle',.08,k*.07))},deal:()=>{tone(1047,.1,'triangle',.09);tone(1319,.1,'triangle',.09,.08);tone(1568,.3,'triangle',.1,.16);for(let k=0;k<5;k++)tone(2600+Math.random()*900,.05,'sine',.03,.2+k*.05)},coin:()=>{tone(1568,.08,'sine',.07);tone(2093,.22,'sine',.07,.07)},bid:()=>{tone(880,.06,'triangle',.06);tone(1175,.09,'triangle',.06,.05)},gavel:()=>{tone(150,.12,'square',.06);tone(110,.18,'triangle',.1,.02)},buy:()=>{tone(1318,.12,'triangle',.09);tone(1760,.28,'triangle',.09,.09)},pay:()=>{tone(233,.16,'sawtooth',.035);tone(175,.24,'sawtooth',.035,.1)},card:()=>{tone(660,.1,'sine',.07);tone(990,.16,'sine',.07,.08)},bust:()=>{[392,330,262,196].forEach((f,k)=>tone(f,.28,'triangle',.08,k*.15))},win:()=>{[523,659,784,1047].forEach((f,k)=>tone(f,.3,'triangle',.08,k*.12))}};

const G={g1:{n:'Кофе и фастфуд',c:'#8a5a3c',b:50},g2:{n:'Еда и напитки',c:'#4db6e2',b:50},g3:{n:'Одежда и спорт',c:'#e0609e',b:100},g4:{n:'Гейминг',c:'#f08a24',b:100},g5:{n:'Соцсети и стриминг',c:'#d63c3c',b:150},g6:{n:'Автомобили',c:'#e8b923',b:150},g7:{n:'Маркетплейсы',c:'#24996a',b:200},g8:{n:'Электроника',c:'#2b4c9b',b:200},g9:{n:'Бигтех',c:'#0f9c9c',b:250},g10:{n:'Искусственный интеллект',c:'#7a3fd6',b:250},tr:{n:'Сервисы',c:'#56656e'},ut:{n:'Инфраструктура',c:'#8b7fb8'}};
const rentT=p=>{const b=Math.max(2,Math.round(p*(0.06+p/8000)));return[b,b*5,b*14,b*38,b*48,b*58]};
const D=[['go','Старт'],['p','Starbucks|Starbax|≈ $100 млрд','g1',60],['news','Новости'],['p','McDonald’s|McDonut|≈ $220 млрд','g1',60],['tax','Подоходный налог',200],['tr','Airbnb|Airbnd|≈ $80 млрд'],['p','Pepsi|Pepsy|≈ $200 млрд','g2',100],['case','Бизнес-случай'],['p','Nestlé|Nestly|≈ $250 млрд','g2',100],['p','Coca-Cola|Koka-Kolo|≈ $300 млрд','g2',120],['p','Adidas|Adibas|≈ $35 млрд','g3',140],['news','Новости'],
['jail','Налоговая проверка'],['p','Nike|Naik|≈ $90 млрд','g3',140],['ut','Intel|Intell|≈ $150 млрд'],['p','Zara (Inditex)|Zaraa|≈ $170 млрд','g3',160],['p','Take-Two (GTA)|Take-Too|≈ $40 млрд','g4',180],['tr','Booking|Bookink|≈ $170 млрд'],['p','Nintendo|Nintendu|≈ $80 млрд','g4',180],['case','Бизнес-случай'],['p','Sony (PlayStation)|Soni|≈ $130 млрд','g4',200],['p','Spotify|Spotifly|≈ $120 млрд','g5',220],['ut','AMD|AMB|≈ $830 млрд'],['p','Netflix|Netflex|≈ $400 млрд','g5',220],
['park','Мальдивы: телепорт'],['p','Meta (Instagram)|Metta|≈ $1,7 трлн','g5',240],['p','Mercedes-Benz|Mersedes|≈ $60 млрд','g6',260],['case','Бизнес-случай'],['p','Toyota|Toyotta|≈ $250 млрд','g6',260],['p','Tesla|Teslo|≈ $1,7 трлн','g6',280],['tr','Uber|Uberr|≈ $180 млрд'],['p','PDD (Temu)|Temmu|≈ $150 млрд','g7',300],['p','Alibaba (AliExpress)|Alibabba|≈ $300 млрд','g7',300],['ut','NVIDIA|Nvidea|≈ $3,9 трлн'],['p','Amazon|Amazoom|≈ $2,9 трлн','g7',320],['p','LG|LJ|≈ $10 млрд','g8',340],
['gojail','Донос в налоговую'],['p','Xiaomi|Xiaomy|≈ $100 млрд','g8',340],['case','Бизнес-случай'],['p','Samsung|Samsang|≈ $800 млрд','g8',360],['p','Microsoft|Microsoff|≈ $3,6 трлн','g9',380],['tr','SpaceX|SpaceZ|≈ $1,95 трлн'],['p','Google|Gogle|≈ $3,7 трлн','g9',380],['news','Новости'],['p','Apple|Applo|≈ $5,1 трлн','g9',400],['tax','Налог на роскошь',100],['p','OpenAI (ChatGPT)|ClosedAI|≈ $1,25 трлн (оценка, ещё не на бирже)','g10',440],['p','Anthropic (Claude)|Antropik|≈ $1,75 трлн','g10',480]];
const cells=D.map((d,i)=>{const[rn,pn,rv]=String(d[1]).split('|');const c={i,t:d[0],n:rn,rn,pn:pn||rn,rv:rv||'',rn0:rn,pn0:pn||rn,rv0:rv||''};if(c.t==='p'){c.g=d[2];c.cost=d[3];c.rent=rentT(d[3])}if(c.t==='tr'){c.g='tr';c.cost=200}if(c.t==='ut'){c.g='ut';c.cost=150}if(c.t==='tax')c.amt=d[2];return c});
if(PUBLIC_NAMES)cells.forEach(c=>{if(!c.g)return;const n=PUB[c.rn][0];c.n=c.rn=c.pn=c.rn0=c.pn0=n;c.rv=c.rv0=''});
const OWN=cells.filter(c=>c.g).map(c=>c.i);
const PC=['#e63946','#1d7bd8','#2fbf71','#f5a300'];
/* ===== вымышленные новости: курс компаний меняется по ним ===== */
/* [сила со знаком, событие]; 1 слабая, 2 средняя, 3 сильная. Название подставляется впереди */
const NEWS_T={
g1:[[1,'сезонный напиток вернулся в меню'],[1,'утренние очереди растут вторую неделю'],[2,'приложение с бонусами бьёт рекорд скачиваний'],[2,'открываются сотни точек в новом регионе'],[3,'новое блюдо раскупают по всему миру'],[-1,'подорожали зёрна и упаковка'],[-1,'гости жалуются на долгое ожидание'],[-2,'сбой касс остановил продажи на полдня'],[-2,'сотрудники нескольких точек вышли на забастовку'],[-3,'проверка нашла нарушения на кухнях']],
g2:[[1,'новый вкус хорошо пошёл на пробных продажах'],[1,'заводы перешли на более дешёвую упаковку'],[2,'контракт на поставки крупной сети супермаркетов'],[2,'выход на рынок нескольких новых стран'],[3,'рекордные продажи за всё время'],[-1,'подорожали сахар и сырьё'],[-1,'рекламная кампания не понравилась покупателям'],[-2,'остановка крупного завода из-за поломки'],[-2,'власти обсуждают новый налог на продукцию'],[-3,'отзыв крупной партии товара из магазинов']],
g3:[[1,'новая коллекция получила хорошие отзывы'],[1,'открыт флагманский магазин в центре столицы'],[2,'контракт со звездой мирового спорта'],[2,'интернет-продажи выросли в разы'],[3,'новую линейку раскупили за один день'],[-1,'склады забиты прошлогодней коллекцией'],[-1,'задержка поставок перед сезоном'],[-2,'скандал вокруг условий труда у подрядчика'],[-2,'неудачный ребрендинг высмеяли в сети'],[-3,'отзыв партии из-за брака в материалах']],
g4:[[1,'вышло крупное обновление, игроки довольны'],[1,'распродажа привлекла новых покупателей'],[2,'показан трейлер долгожданной игры'],[2,'к компании присоединяется известная студия'],[3,'новинка бьёт рекорды продаж в первую неделю'],[-1,'релиз небольшой игры перенесён'],[-1,'игроки ругают платные дополнения'],[-2,'серверы не выдержали наплыва и упали'],[-2,'ведущие разработчики ушли из компании'],[-3,'долгожданный проект отложен на год']],
g5:[[1,'новая функция понравилась пользователям'],[1,'подросло число платных подписчиков'],[2,'рекламодатели увеличили бюджеты'],[2,'эксклюзивный проект стал хитом'],[3,'резкий приток миллионов новых пользователей'],[-1,'повышение цены подписки вызвало ворчание'],[-1,'популярный автор ушёл к конкуренту'],[-2,'сервис не работал несколько часов'],[-2,'регулятор начал проверку обращения с данными'],[-3,'утечка данных пользователей']],
g6:[[1,'обновлённая модель получила высокие оценки'],[1,'сервисные центры открылись в новых городах'],[2,'крупный заказ от таксопарков'],[2,'новый завод заработал раньше срока'],[3,'новая модель собрала рекордные предзаказы'],[-1,'подорожали сталь и электроника'],[-1,'покупатели жалуются на очереди на сервис'],[-2,'конвейер остановлен из-за нехватки деталей'],[-2,'неудачный краш-тест новой модели'],[-3,'отзыв сотен тысяч машин из-за дефекта']],
g7:[[1,'доставка стала на день быстрее'],[1,'добавились тысячи новых продавцов'],[2,'большая распродажа собрала рекордную выручку'],[2,'открыт крупный склад в новом регионе'],[3,'выход на огромный новый рынок'],[-1,'продавцы недовольны новой комиссией'],[-1,'подорожала доставка'],[-2,'пожар на крупном складе'],[-2,'жалобы на подделки привели к проверке'],[-3,'новые пошлины бьют по главным поставкам']],
g8:[[1,'свежее обновление прошивки хвалят'],[1,'цены подняли, а спрос остался'],[2,'крупный контракт на поставку экранов'],[2,'представлено устройство, удивившее всех'],[3,'новый флагман раскуплен за выходные'],[-1,'запуск новинки сдвинут на месяц'],[-1,'конкурент резко снизил цены'],[-2,'нехватка деталей тормозит заводы'],[-2,'покупатели жалуются на брак экранов'],[-3,'отзыв устройства из-за перегрева батарей']],
g9:[[1,'обновление программ принято хорошо'],[1,'открыт новый исследовательский центр'],[2,'крупный государственный контракт'],[2,'облачный сервис растёт быстрее ожиданий'],[3,'квартальная прибыль намного выше прогнозов'],[-1,'пользователи ругают новый дизайн'],[-1,'несколько проектов закрыто'],[-2,'глобальный сбой облачных сервисов'],[-2,'неожиданный уход руководителя'],[-3,'антимонопольное дело с огромным штрафом']],
g10:[[1,'новая версия отвечает заметно быстрее'],[1,'открыт офис в новой стране'],[2,'партнёрство с крупной корпорацией'],[2,'привлечён большой раунд инвестиций'],[3,'новая разработка обошла всех на тестах'],[-1,'вычисления снова подорожали'],[-1,'пользователи жалуются на ошибки в ответах'],[-2,'несколько ведущих исследователей ушли'],[-2,'спор с авторами о данных для обучения'],[-3,'большой запуск отменён после сбоев']],
tr:[[1,'в приложении появились удобные тарифы'],[1,'праздники принесли всплеск заказов'],[2,'запуск сервиса в новых городах'],[2,'слияние с местным конкурентом'],[3,'рекордное число заказов за всю историю'],[-1,'клиенты недовольны наценками'],[-1,'расходы на поддержку выросли'],[-2,'приложение не работало полдня'],[-2,'громкий скандал с обслуживанием клиента'],[-3,'крупный город ограничил работу сервиса']],
ut:[[1,'новые драйверы дали прибавку скорости'],[1,'производство стало чуть дешевле'],[2,'крупный заказ от дата-центров'],[2,'запущена новая фабрика'],[3,'новый процессор намного обогнал конкурентов'],[-1,'поставки отдельных моделей задерживаются'],[-1,'конкурент представил похожий чип дешевле'],[-2,'брак в партии процессоров'],[-2,'авария на производственной линии'],[-3,'запрет на экспорт в крупную страну']]};
/* разброс процента по силе; сколько новостей помним; во сколько раз чаще берём компании игроков; новостей на старте */
const NEWS_PCT={1:[2,4],2:[5,8],3:[9,15]},NEWS_KEEP=12,NEWS_OWNED=3,NEWS_START=3;
const BENCH={g1:[['KFC','KFS'],['Burger King','Burger Kink']],g2:[['Danone','Danon'],['Unilever','Unilevr']],g3:[['Puma','Pumma'],['H&M','H&N']],g4:[['Ubisoft','Yubisoft'],['Roblox','Robloxx']],g5:[['Disney','Dizney'],['Snapchat','Snapchet']],g6:[['BMW','BMV'],['BYD','BYDD']],g7:[['eBay','iBay'],['Walmart','Wolmart']],g8:[['Huawei','Huawai'],['Lenovo','Lenova']],g9:[['Oracle','Orakl'],['IBM','IVM']],g10:[]};
const PUB_CODE=Object.fromEntries(Object.values(PUB));
if(PUBLIC_NAMES)for(const g in BENCH)BENCH[g]=BENCH[g].map(([rn])=>[PUB[rn][0],PUB[rn][0]]);
const POOL={g1:[['Subway','Subwey','SUB'],['Domino’s','Dominoz','DOM'],['Chipotle','Chipotel','CMG']],g2:[['Mars','Marz','MRS'],['Red Bull','Red Bool','RBL'],['Ferrero','Ferero','FER']],
 g3:[['Uniqlo','Uniklo','UNQ'],['Lacoste','Lakost','LAC'],['New Balance','Nyu Balans','NWB']],g4:[['Capcom','Kapkom','CAP'],['Electronic Arts','Elektronic Arts','EA'],['Sega','Siga','SEG']],
 g5:[['Pinterest','Pinteres','PIN'],['Reddit','Redit','RDT']],g6:[['Porsche','Porshe','PRS'],['Hyundai','Hundai','HYU']],g7:[['MercadoLibre','MercadoLibro','MELI'],['Shein','Shain','SHN']],
 g8:[['Panasonic','Panasonik','PAN'],['ASUS','AZUS','ASU']],g9:[['Salesforce','Saleforse','CRM'],['SAP','SAPP','SAP']],g10:[['Palantir','Palantyr','PLTR'],['ServiceNow','ServisNow','NOW']]};
/* какой набор названий в этой партии */
const rotName=(c,real,typo)=>PUBLIC_NAMES?PUB[real][0]:c.b.n===c.b.rn?real:typo;
/* единственное место, где решается, какая компания сейчас стоит на клетке */
function cellInfo(i){const c=cells[i],r=S&&S.rot&&S.rot[i],b=c.b||c;return{n:r?r.n:b.n,code:r?r.code:'',cost:r?r.cost:b.cost,rent:r?r.rent:b.rent,rv:r?'':b.rv}}
function rotSet(i,e){S.rot=S.rot||{};S.used=S.used||[];S.rot[i]=e;S.used.push(e.n);S.ipo[i]=e.cost/10;S.price[i]=S.prev[i]=S.ipo[i];if(S.feed)S.feed=S.feed.filter(e=>e.i!==i)}
const rotUsed=n=>!!(S.used&&S.used.includes(n));
const rotPool=g=>(POOL[g]||[]).filter(([real,typo])=>!rotUsed(rotName(cells.find(c=>c.g===g),real,typo)));
/* заменять можно обычную компанию без филиалов, если отрасль не собрана одним игроком */
function rotAllowed(i){const c=cells[i];if(c.t!=='p')return false;const o=S.own[i];if(o&&o.br)return false;
 const gc=cells.filter(x=>x.g===c.g),f=S.own[gc[0].i];return!(f&&gc.every(x=>S.own[x.i]&&S.own[x.i].o===f.o))}
function rotReplace(i){const c=cells[i],list=rotPool(c.g),[real,typo,realCode]=list[Math.floor(Math.random()*list.length)],name=rotName(c,real,typo);
 const old=c.n.replace(/\u00ad/g,''),o=S.own[i];let text='Уходит с рынка: '+old+'. Вместо неё: '+name+'. ';
 /* владелец получает стоимость компании; coVal у заложенной уже за вычетом долга банку */
 if(o){const ow=S.ps[o.o],sum=coVal(i);gain(ow,sum);delete S.own[i];text+='Владелец получает '+fmt(sum)+' ('+ow.name+')'}else text+='Владельца не было';
 for(const q of S.ps){const n=q.sh[i];if(!n)continue;const sum=money(n*S.price[i]);q.cash+=sum;delete q.sh[i];log(q.name+' получает '+fmt(sum)+' за акции '+old)}
 /* цена и аренда нового отличаются от ушедшего не больше чем на ROTATE_PRICE_VAR */
 const V=ROTATE_PRICE_VAR,was=c.cost,lo=Math.ceil(was*(1-V)/5-1e-9),hi=Math.floor(was*(1+V)/5+1e-9),cost=5*(lo+Math.floor(Math.random()*(hi-lo+1)));
 const rent=c.rent.map(r=>Math.min(Math.floor(r*(1+V)+1e-9),Math.max(Math.ceil(r*(1-V)-1e-9),Math.round(r*cost/was))));
 rotSet(i,{n:name,code:PUBLIC_NAMES?PUB[real][1]:realCode,cost,rent});if(S.hot)delete S.hot[i];if(S.blk)delete S.blk[i];
 log(text);return{i,text}}
/* конец круга: считает только ведущий (или одиночная игра) */
function rotateRound(){const done=[];for(let k=0;k<ROTATE_COUNT;k++){
  const can=cells.filter(c=>rotAllowed(c.i)&&rotPool(c.g).length&&!done.some(d=>d.i===c.i));if(!can.length)break;
  done.push(rotReplace(can[Math.floor(Math.random()*can.length)].i))}
 if(done.length)S.rotNews={id:((S.rotNews&&S.rotNews.id)||0)+1,list:done}}
function rotate(){const free=g=>cells.filter(c=>c.g===g).slice(0,-1).filter(c=>!S.own[c.i]&&!(S.rot&&S.rot[c.i]));
 const next=g=>BENCH[g].find(([rn,pn])=>{const c=cells.find(x=>x.g===g);return!rotUsed(c.b.n===c.b.rn?rn:pn)});
 const gs=Object.keys(BENCH).filter(g=>free(g).length&&next(g));if(!gs.length){log('Смена состава: все компании уже заняты, состав прежний');return}
 const g=gs[Math.floor(Math.random()*gs.length)],c=free(g)[0],[rn,pn]=next(g),name=c.b.n===c.b.rn?rn:pn,old=c.n;
 rotSet(c.i,{n:name,code:PUBLIC_NAMES&&PUB_CODE[name]||'',cost:c.cost,rent:c.rent});log('Смена состава: '+name+' выходит на поле вместо '+old+' (отрасль «'+G[g].n+'»)')}
const M=n=>'$'+(n*1000).toLocaleString('ru-RU');
const EV=[['Смена состава на рынке',p=>rotate()],['Смена состава на рынке',p=>rotate()],['Экономический бум: все получают '+M(100),p=>alive().forEach(q=>gain(q,100))],
['Кризис: каждый теряет 10% наличных',p=>alive().forEach(q=>pay(q,Math.round(q.cash*.1)))],
['Ажиотаж на рынке: до конца круга вся аренда двойная',p=>{S.surge=S.round}],
['Антимонопольная служба: самый богатый продаёт банку свою самую дешёвую компанию без филиалов',p=>{const r=richest();const list=OWN.filter(i=>S.own[i]&&S.own[i].o===r.id&&!S.own[i].br).sort((a,b)=>cells[a].cost-cells[b].cost);if(list.length){const i=list[0];r.cash+=money(value(i)/2);delete S.own[i];log(r.name+' лишается '+cells[i].n+' и получает половину цены')}else log('У самого богатого нечего забирать')}],
['ИИ-бум: владельцы ИИ и бигтеха получают по '+M(150),p=>alive().forEach(q=>{if(cells.some(c=>(c.g==='g10'||c.g==='g9')&&S.own[c.i]&&S.own[c.i].o===q.id))gain(q,150)})],
['Вирусный тренд: владельцы соцсетей и стриминга получают по '+M(100),p=>alive().forEach(q=>{if(cells.some(c=>(c.g==='g5')&&S.own[c.i]&&S.own[c.i].o===q.id))gain(q,100)})],
['Слияние рынков: каждый игрок получает приём',p=>alive().forEach(q=>giveCard(q))],
['@CO: скандал в совете директоров, гендиректора отстранили. До конца круга аренда за компанию не платится',(p,i)=>{S.blk[i]=S.round}],
['@CO выпускает хит-продукт: до конца круга аренда за компанию тройная',(p,i)=>{S.hot[i]=S.round}],
['Утечка данных в @CO: владелец платит штраф '+M(100),(p,i)=>{const o=S.own[i];if(o)pay(S.ps[o.o],100)}],
['@CO поглощает модный стартап: владелец получает '+M(150),(p,i)=>{const o=S.own[i];if(o)gain(S.ps[o.o],150)}],
['Гендиректор @CO вернулся после скандала: акционеры ликуют, владелец получает '+M(100),(p,i)=>{const o=S.own[i];if(o)gain(S.ps[o.o],100)}]];
const CARDS={x2:['Двойная аренда','До начала вашего следующего хода все платят вам вдвое больше.'],frz:['Заморозка','Выбранный соперник пропустит свой следующий ход.'],law:['Юрист','Следующую аренду вы не платите.']};
function giveCard(p){if(p.cards.length>=3)return;const k=Object.keys(CARDS)[Math.floor(Math.random()*3)];p.cards.push(k);log(p.name+' получает приём «'+CARDS[k][0]+'»')}
function cardCost(p){return Math.max(20,Math.round(p.cash*.1))}
function useCard(p,k,target){const j=p.cards.indexOf(k);if(j<0)return;const cc=cardCost(p);if(p.cash<cc){log(p.name+': не хватает денег на приём');return}p.cash-=cc;{const a=AN();if(a)a.st[p.id].cards++}SFX.card();log(p.name+' платит '+fmt(cc)+' за приём');p.cards.splice(j,1);if(k==='x2'){p.x2=true;log(p.name+' включает «Двойную аренду»')}if(k==='law'){p.shield=true;log(p.name+' нанимает юриста: следующая аренда бесплатно')}if(k==='frz'){const t=S.ps[target];t.frozen=true;log(p.name+' замораживает '+t.name+': тот пропустит ход')}PICK=null}
const CASES=[['Венчурные инвестиции: +'+M(150),p=>gain(p,150)],['Штраф регулятора: −'+M(100),p=>pay(p,100)],
['Деловая встреча в @47',p=>moveTo(p,47)],['Срочный перелёт: можно переместиться на любую из 12 клеток впереди',p=>{S.tele=teleAhead(p);S.phase='tele'}],
['Хакерская атака: '+M(30)+' за каждый филиал',p=>pay(p,30*brCount(p))],['Краудфандинг: каждый игрок платит вам '+M(30),p=>alive().forEach(q=>{if(q!==p)pay(q,30,p)})],
['Инвестор дарит новый приём',p=>giveCard(p)],['Отступите на 3 клетки назад',p=>{mvAdd(p,p.pos,(p.pos+45)%48,'back');p.pos=(p.pos+45)%48;land(p)}],
['Бесплатный филиал',p=>{const opts=OWN.filter(i=>{const o=S.own[i];return o&&o.o===p.id&&cells[i].t==='p'&&o.br<5&&groupOwned(p,cells[i].g)});if(opts.length){S.own[opts[0]].br++;log(p.name+' открывает бесплатный филиал в '+cells[opts[0]].n)}else{gain(p,100);log('Отрасль не собрана, вместо филиала +'+M(100))}}],
['Вернитесь на Старт',p=>moveTo(p,0)],['Презентация в @44',p=>moveTo(p,44)],['Конференция в @46',p=>moveTo(p,46)],['Переговоры в @40',p=>moveTo(p,40)]];
function richest(){return alive().slice().sort((a,b)=>worth(b)-worth(a))[0]}
function audit(p,t){const f=Math.max(20,Math.round(t.cash*.15));log(p.name+' сообщает в налоговую про '+t.name+': штраф '+fmt(f));pay(t,f)}
const teleAhead=p=>Array.from({length:12},(_,k)=>(p.pos+k+1)%48);
function teleTargets(p){return S.tele||teleAhead(p)}
/* Мальдивы: 12 случайных клеток всего поля, из них не меньше трёх свободных компаний. Считается только у ведущего */
function teleRandom(p){const mix=a=>{for(let k=a.length-1;k>0;k--){const j=Math.floor(Math.random()*(k+1));[a[k],a[j]]=[a[j],a[k]]}return a};
 const all=cells.map(c=>c.i).filter(i=>cells[i].t!=='park'&&i!==p.pos),free=mix(all.filter(i=>cells[i].g&&!S.own[i])).slice(0,3);
 return free.concat(mix(all.filter(i=>!free.includes(i))).slice(0,12-free.length)).sort((a,b)=>(a-p.pos+48)%48-(b-p.pos+48)%48)}
function teleport(p,i){if(!teleTargets(p).includes(i))return false;if(i<p.pos)passStart(p);mvAdd(p,p.pos,i,'fly');p.pos=i;log(p.name+' перемещается на '+cells[i].n);S.phase='end';land(p);if(!['buy','take','tele','audit','auction'].includes(S.phase))afterLand()}

const $=id=>document.getElementById(id);
const money=v=>Math.round(v); /* единое округление денег до $1 000 (суммы в игре — в тысячах) */
const fmt=n=>(n<0?'−$':'$')+(Math.abs(money(n))*1000).toLocaleString('ru-RU');
const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const rnd=n=>1+Math.floor(Math.random()*n);
let S=null,tab='my',busy=false;
cells.forEach(c=>{if(!c.g)return;c.b={n:c.n,rn:c.rn,pn:c.pn,rv:c.rv,cost:c.cost,rent:c.rent};
 for(const k of['n','rv','cost','rent'])Object.defineProperty(c,k,{enumerable:true,get:()=>cellInfo(c.i)[k],set:v=>{c.b[k]=v}})});
/* состояние сетевой игры; в одиночной on=false и ничего не меняется */
const NET={on:false,host:false,me:null,code:'',token:'',t:null,seats:null,ver:0,status:'',mkey:'',spin:0,anim:false,next:null,pend:null,trN:0};
const myTurn=()=>{const p=cur();return!p.bot&&(!NET.on||p.id===NET.me)};
let PICK=null; /* выбранный приём ждёт цель: только на этом устройстве */

function cellPos(i){if(i===0)return'14/14/16/16';if(i===12)return'14/1/16/3';if(i===24)return'1/1/3/3';if(i===36)return'1/14/3/16';if(i<12)return(15)+'/'+(14-i);if(i<24)return(26-i)+'/1';if(i<36)return'1/'+(i-22);return(i-34)+'/15'}
function lanePos(i){if(i<12)return'14/'+(14-i);if(i<24)return(26-i)+'/2';if(i<36)return'2/'+(i-22);return(i-34)+'/14'}
function side(i){if(i%12===0)return'corner';if(i<12)return'b';if(i<24)return'l';if(i<36)return't';return'r'}

/* ===== косметика: каталог (условие открытия и цена пригодятся для наград) и выбор ===== */
const TOKEN_H={t:[143,168,193,162,166,158,226,162],p:[261,270,245,241,253,258]};
const CAT=['Портфель','Монеты','Ракета','Кубок','Шестерёнка','Сейф','Ключ','Весы','Строитель','Повар','Пилот','Курьер','Инженер','Бизнес-леди'].map((name,k)=>({id:k<8?'t'+(k+1):'p'+(k-7),type:'token',name,unlock:'free',price:null,premium:k>7}));
CAT.push({id:'classic',type:'dice',name:'Классические кубики',unlock:'free',price:null});
const FIG_W=[234,225,242,225,237,228,225,224,236,227,256,222];
const FACES=[1,2,3,4,5,6,7,8,9,10,11,12],isFace=n=>FACES.includes(n);
CAT.push(...FACES.map(n=>({id:'a'+n,type:'avatar',name:'Аватар '+n,unlock:'free',price:null})));
/* у старых сохранений и снимков поля avatar нет: назначаем по порядку игроков, без повторов */
const avatarNo=q=>isFace(q.avatar)?q.avatar:q.id%12+1;
/* свободные аватары раздаются без Math.random, чтобы не сдвигать случайности самой игры */
function giveAvatars(ps,wish){const used=[];for(const p of ps){const w=wish[p.id];if(isFace(w)&&!used.includes(w)){p.avatar=w;used.push(w)}else delete p.avatar}
 for(const p of ps)if(!p.avatar){const f=FACES.filter(n=>!used.includes(n)),a=new Uint32Array(1);crypto.getRandomValues(a);p.avatar=f[a[0]%f.length];used.push(p.avatar)}}
const facePic=n=>sprite('avatars','a'+n,512,512).replace('<img','<img class="face"');
/* что стоит на поле: на широком экране фигурка выбранного аватара, на телефоне пока прежняя фишка */
function piece(q){const n=avatarNo(q),key='figures/g'+n;if(!MQ.matches&&!BAD[key])return{html:sprite('figures','g'+n,FIG_W[n-1],512),ratio:512/FIG_W[n-1]};
 const t=tokenOf(q);return{html:tokPic(t,q.col,initial(q)),ratio:BAD['tokens/'+t]?1:tokH(t)/126}}
function pickFace(now,taken,done){const box=$('pickov');box.innerHTML='<div class="dlg faces" role="dialog"><h2>Ваш аватар</h2><p class="hint">Фигурка на поле меняется вместе с аватаром.</p><div class="fgrid">'+FACES.map(n=>'<button type="button" class="alt'+(n===now?' on':'')+'" data-face="'+n+'" aria-label="Аватар '+n+'"'+(taken.includes(n)?' disabled':'')+'>'+facePic(n)+(BAD['figures/g'+n]?'':sprite('figures','g'+n,FIG_W[n-1],512).replace('<img','<img class="fig"'))+'</button>').join('')+'</div><button type="button" class="alt" data-x="1">Закрыть</button></div>';
 box.onclick=e=>{const b=e.target.closest('button');if(!b&&e.target!==box)return;box.hidden=true;if(b&&b.dataset.face)done(+b.dataset.face)};box.hidden=false}
const THEMES=[['night','Ночь'],['day','День'],['bright','Яркая'],['maket','Макет']];
CAT.push(...THEMES.map(([id,name])=>({id,type:'theme',name,unlock:'free',price:null})));
const themeNow=()=>{const t=document.documentElement.dataset.bm;return THEMES.some(x=>x[0]===t)?t:'night'};
const TOKENS=CAT.filter(c=>c.type==='token').map(c=>c.id),isTok=t=>TOKENS.includes(t);
/* у старых сохранений поля token нет: назначаем по порядку */
const tokenOf=q=>isTok(q.token)?q.token:'t'+(q.id%8+1);
const COS={slots:['t1','t2','t3','t4'],faces:[1,2,3,4],dice:'classic'};try{Object.assign(COS,JSON.parse(localStorage.getItem('bm-cos')))}catch(e){}
/* запись прежней версии или испорченная: недостающее берём по умолчанию */
if(!Array.isArray(COS.faces))COS.faces=[];for(let k=0;k<4;k++){const n=COS.faces[k];if(!Number.isInteger(n)||n<1||n>12)COS.faces[k]=k+1}
const cosSave=()=>{try{localStorage.setItem('bm-cos',JSON.stringify(COS))}catch(e){}};
/* картинки, которые не загрузились: вместо них рисуем запасной вариант */
const BAD={};
const sprite=(dir,id,w,h)=>'<img src="assets/'+dir+'/'+id+'.webp" width="'+w+'" height="'+h+'" data-spr="'+dir+'/'+id+'" alt="" draggable="false">';
const tokH=t=>TOKEN_H[t[0]][+t.slice(1)-1];
const tokPic=(t,col,ch)=>BAD['tokens/'+t]?'<i data-ch="'+esc(ch||'')+'" style="background:'+col+'"></i>':sprite('tokens',t,126,tokH(t));
function sprFail(n){if(BAD[n])return;BAD[n]=1;drawSlots();if(S&&!S.over&&$('board').firstChild)render()}
document.addEventListener('error',e=>{const n=e.target.dataset&&e.target.dataset.spr;if(n)sprFail(n)},true);
const preload=list=>list.forEach(n=>{const i=new Image();i.onerror=()=>sprFail(n);i.src='assets/'+n+'.webp'});
function preloadGame(){preload([1,2,3,4,5,6].map(n=>'frames/f'+n));preload(S.ps.map(q=>'tokens/'+tokenOf(q)).concat(['b1','b2','b3','b4','b5','f4'].map(n=>'buildings/'+n)));let left=6;for(let k=1;k<=6;k++){const i=new Image();i.onload=()=>{if(!--left)document.body.classList.add('tex')};i.src='assets/dice/d'+k+'.webp'}}
/* свободные фишки раздаются без Math.random, чтобы не сдвигать случайности самой игры */
function giveTokens(ps,wish){const used=[];for(const p of ps){const w=wish[p.id];if(isTok(w)&&!used.includes(w)){p.token=w;used.push(w)}else delete p.token}
 for(const p of ps)if(!p.token){const f=TOKENS.filter(t=>!used.includes(t)),a=new Uint32Array(1);crypto.getRandomValues(a);p.token=f[a[0]%f.length];used.push(p.token)}}
function pickToken(now,taken,done){let tab=now[0];const box=$('pickov');
 const draw=()=>{box.innerHTML='<div class="dlg" role="dialog"><h2>Ваша фишка</h2><div class="tabs">'+[['t','Предметы'],['p','Персонажи']].map(([k,n])=>'<button type="button" class="'+(k===tab?'gold':'alt')+'" data-kind="'+k+'">'+n+'</button>').join('')+'</div><div class="pgrid">'+CAT.filter(c=>c.type==='token'&&c.id[0]===tab).map(c=>'<button type="button" class="alt'+(c.id===now?' on':'')+'" data-skin="'+c.id+'"'+(taken.includes(c.id)?' disabled':'')+'>'+tokPic(c.id,'#e2c27a')+c.name+'</button>').join('')+'</div><button type="button" class="alt" data-x="1">Закрыть</button></div>'};
 box.onclick=e=>{const b=e.target.closest('button');if(!b&&e.target!==box)return;if(b&&b.dataset.kind){tab=b.dataset.kind;return draw()}box.hidden=true;if(b&&b.dataset.skin)done(b.dataset.skin)};draw();box.hidden=false}
function drawSlots(){for(let k=0;k<4;k++){const b=$('tk'+k);if(!b)return;const man=$('ty'+k).value==='h',t=COS.slots[k];
  {const el=$('tt'+k),f=fameOf($('nm'+k).value.trim()||'Игрок '+(k+1)),x=titleBar(f.total);el.innerHTML=man?TITLES[x.n][1]+' · '+x.to+x.bar:''}$('nm'+k).placeholder=$('ty'+k).value==='b'?'Бот Роза':'Игрок '+(k+1);/* меню рисуется раньше объявления MQ, поэтому запрос здесь свой */
  const wide=!matchMedia('(max-width:600px), (orientation:portrait) and (max-width:700px), (orientation:landscape) and (max-height:520px)').matches,face=COS.faces[k];b.disabled=!man;{/* без перерисовки под курсором: иначе нажатие сразу после ввода имени теряется */const pic=man?wide?facePic(face):tokPic(t,PC[k]):'бот';if(b._h!==pic){b._h=pic;b.innerHTML=pic}}b.setAttribute('aria-label',(wide?'Аватар: ':'Фишка: ')+(man?wide?face:CAT.find(c=>c.id===t).name:'случайный'))}}
/* ===== настройки анимаций: f полная, s короткая, o выкл ===== */
const OPT={move:'s',dice:'s',build:'s'};try{Object.assign(OPT,JSON.parse(localStorage.getItem('bm-anim')))}catch(e){}
const autoOn=()=>{try{return localStorage.getItem('bm-auto')!=='0'}catch(e){return true}};
const OPT_N={move:'Анимация хода',dice:'Анимация кубиков',build:'Анимация стройки'};
function drawOpts(){const h=Object.entries(OPT_N).map(([k,n])=>'<label>'+n+'<select data-opt="'+k+'">'+[['f','полная'],['s','короткая'],['o','выкл']].map(([v,t])=>'<option value="'+v+'"'+(OPT[k]===v?' selected':'')+'>'+t+'</option>').join('')+'</select></label>').join('');const allV=['f','s','o'].find(v=>Object.keys(OPT_N).every(k=>OPT[k]===v));const all='<label>Анимации<select data-anim-all="1">'+(allV?'':'<option value="" selected>разные</option>')+[['o','выкл'],['s','короткая'],['f','полная']].map(([v,t])=>'<option value="'+v+'"'+(allV===v?' selected':'')+'>'+t+'</option>').join('')+'</select></label><details class="adv"><summary>Настроить по отдельности</summary><div class="advg">'+h+'</div></details>';const th='<label>Тема<select data-skin-theme="1">'+THEMES.map(([v,t])=>'<option value="'+v+'"'+(themeNow()===v?' selected':'')+'>'+t+'</option>').join('')+'</select></label>';const au='<label>Автозавершение хода<select data-auto="1"><option value="1"'+(autoOn()?' selected':'')+'>вкл</option><option value="0"'+(autoOn()?'':' selected')+'>выкл</option></select></label>';document.querySelectorAll('.opts').forEach(e=>e.innerHTML=th+all+au)}
document.addEventListener('change',e=>{if(!e.target.dataset||!e.target.dataset.auto)return;try{localStorage.setItem('bm-auto',e.target.value)}catch(x){}drawOpts();if(S&&!S.over)render()});
document.addEventListener('change',e=>{if(!e.target.dataset||!e.target.dataset.skinTheme)return;document.documentElement.dataset.bm=e.target.value;try{localStorage.setItem('bm-theme',e.target.value)}catch(x){}drawOpts()});
document.addEventListener('change',e=>{if(!e.target.dataset||!e.target.dataset.animAll||!e.target.value)return;Object.keys(OPT_N).forEach(k=>OPT[k]=e.target.value);try{localStorage.setItem('bm-anim',JSON.stringify(OPT))}catch(x){}drawOpts()});
document.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.opt;if(!k)return;OPT[k]=e.target.value;try{localStorage.setItem('bm-anim',JSON.stringify(OPT))}catch(x){}drawOpts()});

/* ===== здания. Уровень по числу филиалов (0..5): b1, b2, b3, b3, b4, b5. Инфраструктура без филиалов: технопарк ===== */
const B_SIZE={b:[[109,97],[109,112],[109,156],[109,191],[109,266]],f:[[146,142],[146,104],[146,112],[146,124]],c:[[190,121],[190,163],[189,209]]};
const bldId=i=>cells[i].g==='ut'?'f4':'b'+[1,2,3,3,4,5][S.own[i].br];
const bSize=id=>B_SIZE[id[0]][+id.slice(1)-1];
/* серая копия для залога считается один раз, чтобы не вешать filter на картинку; не вышло (file://) — тогда filter */
const GREY={};
function greyOf(n){if(n in GREY)return GREY[n];GREY[n]=false;const i=new Image();i.onload=()=>{try{const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d');x.drawImage(i,0,0);const d=x.getImageData(0,0,c.width,c.height),p=d.data;for(let k=0;k<p.length;k+=4)p[k]=p[k+1]=p[k+2]=p[k]*.3+p[k+1]*.59+p[k+2]*.11;x.putImageData(d,0,0);GREY[n]=c.toDataURL();if(S&&!S.over)render()}catch(e){}};i.src='assets/'+n+'.webp';return false}
function bldPic(i){const o=S.own[i],id=bldId(i),[w,h]=bSize(id),n='buildings/'+id;
 let pic=BAD[n]?'<i class="bx" style="aspect-ratio:'+(w*.64/h).toFixed(3)+'"></i>':sprite('buildings',id,w,h);
 if(o.m&&!BAD[n]){const g=greyOf(n);pic=g?pic.replace(/src="[^"]*"/,'src="'+g+'"'):pic.replace('<img','<img class="gr"')}
 return pic+(o.br&&o.br<5?'<em>'+o.br+'</em>':'')}
/* значок здания для боксов фиксированной высоты: масштаб общий, поэтому уровни различаются ростом */
function bldBox(i){const o=S.own[i];if(!o)return'';return'<u class="bd'+(o.m?' mg':'')+'" style="--pc:'+S.ps[o.o].col+';--bh:'+Math.round(bSize(bldId(i))[1]/2.66)+'%">'+bldPic(i)+'</u>'}
/* на поле: один постоянный элемент на купленную клетку, основание на дорожке у клетки */
function bldDraw(){const l=$('bxl'),c1=$('c1');if(!l||!c1||!c1.offsetWidth)return;
 if(MQ.matches){l.textContent='';FX.bd={};FX.build={};return}
 const base=c1.offsetWidth*.98,top=$('c25'),lim=top.offsetTop+top.offsetHeight-11,board=$('board'),b3=document.body.classList.contains('b3d'),
  /* высокие башни ограничены, чтобы не накрывать центр с кнопками */
  cap=c1.offsetWidth*(!b3?1.35:board.offsetWidth>=720?1.9:1.25),tan=Math.tan(18*Math.PI/180),persp=innerHeight*2.5;
 for(const i of OWN){const o=S.own[i];let e=FX.bd[i];
  if(!o){if(e){delete FX.bd[i];bldGone(e)}continue}
  if(!e||!e.isConnected){e=FX.bd[i]=document.createElement('u');e.className='bd';l.appendChild(e)}
  const pic=bldPic(i);if(e._h!==pic){e._h=pic;e.innerHTML=pic}
  const id=bldId(i),[sw,sh]=bSize(id),wide=id[0]==='f'?base*1.05:base,h=Math.min(cap,wide*sh/sw),w=h*sw/sh,ln=$('l'+i),y=Math.max(ln.offsetTop+ln.offsetHeight-2,lim+h),
  /* контр-поворот к наклону: высота без сжатия, вертикаль без завала к середине */
  up=b3?';transform:skewX('+(-Math.atan((ln.offsetLeft+ln.offsetWidth/2-board.clientWidth/2)*tan/persp)).toFixed(4)+'rad) scaleY(1.05)':'';
  e.classList.toggle('mg',!!o.m);e.style.cssText='--pc:'+S.ps[o.o].col+';width:'+w+'px;height:'+h+'px;left:'+(ln.offsetLeft+ln.offsetWidth/2-w/2)+'px;top:'+(y-h)+'px;z-index:'+Math.round(y)+up;
  if(FX.build[i])bldBuild(e,FX.build[i])}
 FX.build={}}
/* стройка: полная c1, c2, c3 и здание за 1,2 с; короткая c3 и здание за 0,5 с */
function bldBuild(e,kind){const mode=animMode('build');if(mode==='o')return;fxProbe();e.querySelectorAll('.stg').forEach(x=>x.remove());
 const plan=kind==='grow'?[]:mode==='f'?[['c1',0,350],['c2',300,350],['c3',600,350]]:[['c3',0,300]],start=kind==='grow'?0:mode==='f'?900:200,total=start+300;
 for(const[id,from,ms]of plan){if(BAD['buildings/'+id])continue;const[w,h]=bSize(id),box=document.createElement('div');box.innerHTML=sprite('buildings',id,w,h);const s=box.firstChild;s.className='stg';e.appendChild(s);
  s.animate([{opacity:0},{opacity:1,offset:.25},{opacity:1,offset:.7},{opacity:0}],{duration:ms,delay:from});setTimeout(()=>s.remove(),from+ms)}
 const f=e.firstElementChild;if(f)f.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:300,delay:start,fill:'backwards'});
 FX.until_b=Date.now()+total}
function bldGone(e){if(STILL.matches||PERF.on||!e.isConnected)return e.remove();e.animate([{opacity:1},{opacity:0}],{duration:300,fill:'forwards'});setTimeout(()=>e.remove(),300)}
function bldFinish(){let did=false;for(const e of Object.values(FX.bd)){const a=e.getAnimations?e.getAnimations({subtree:true}):[];if(!a.length)continue;did=true;a.forEach(x=>x.finish());e.querySelectorAll('.stg').forEach(x=>x.remove())}return did}

/* ===== анимации и эффекты: только отображение, правила игры их не читают ===== */
const STILL=matchMedia('(prefers-reduced-motion:reduce)');
/* три замера подряд ниже 30 кадров в секунду отключают анимации до перезагрузки */
const PERF={bad:0,run:false,on:false};
const animMode=k=>STILL.matches||PERF.on?'o':OPT[k]||'s';
function fxProbe(){if(PERF.on||PERF.run||document.hidden||STILL.matches)return;PERF.run=true;let n=0,t0=0;
 const tick=t=>{if(!t0)t0=t;else n++;const d=t-t0;if(d<600)return requestAnimationFrame(tick);PERF.run=false;if(document.hidden||d>3000)return;PERF.bad=n*1000/d<30?PERF.bad+1:0;if(PERF.bad>=3){PERF.on=true;document.body.classList.add('lite')}};requestAnimationFrame(tick)}
/* журнал перемещений для отрисовки пути; по сети уезжает гостям вместе с S */
function mvAdd(p,from,to,k){if(from===to)return;S.mvN=(S.mvN||0)+1;S.mv=[...(S.mv||[]),{n:S.mvN,id:p.id,from,to,k}].slice(-8)}
const FX={S:null,n:0,run:{},new:{},el:{},own:{},cash:{},out:{},until:0,bd:{},br:{},build:{}};
const FX_WAIT=1500;
const fxWait=()=>Date.now()<FX.until;
const fxBusy=()=>Object.keys(FX.run).length>0||Object.keys(FX.new).length>0&&$('board').offsetWidth>0;
const initial=q=>(q.name.replace(/^Бот\s+/,'').trim()[0]||'').toUpperCase();
function cellName(i){const c=cells[i];return CORNER[c.t]?CORNER[c.t].n:c.t==='news'?'Новости':c.t==='case'?'Случай':c.n.replace(/\u00ad/g,'').split(' (')[0]}
/* путь по клеткам: вперёд для кубиков, назад для карточки */
function fxPath(s){if(s.k==='fly')return[s.from,s.to];const d=s.k==='back'?47:1,a=[s.from];let i=s.from;while(i!==s.to&&a.length<48){i=(i+d)%48;a.push(i)}return a}
function fxDur(s){const full=animMode('move')==='f';if(s.k==='fly')return full?1000:900;const h=fxPath(s).length-1;return h*Math.max(120,Math.min(full?180:150,(full?1700:1400)/h))}
function bldDiff(first){for(const i of OWN){const o=S.own[i],a=FX.br[i],b=o?[o.o,o.br]:null;FX.br[i]=b;if(first||!b)continue;if(!a||b[1]>a[1])FX.build[i]='new';else if(a[0]!==b[0])FX.build[i]='grow'}}
/* начало render: новые перемещения */
function fxCollect(){if(FX.S!==S){fxSkip();Object.values(FX.el).forEach(e=>e.remove());Object.values(FX.bd).forEach(e=>e.remove());FX.bd={};FX.br={};FX.build={};bldDiff(true);Object.assign(FX,{S,n:S.mvN||0,run:{},new:{},el:{},own:{},cash:{},out:{},until:0});for(const i of OWN)FX.own[i]=S.own[i]?S.own[i].o:-1;for(const q of S.ps){FX.cash[q.id]=q.cash;FX.out[q.id]=q.out}return}
 bldDiff();
 const list=(S.mv||[]).filter(m=>m.n>FX.n);FX.n=S.mvN||0;if(!list.length)return;
 const by={};for(const m of list)(by[m.id]=by[m.id]||[]).push(m);
 for(const id in by){fxStop(id);const q=S.ps[id];if(!q||q.out)continue;const fly=by[id].filter(s=>s.k==='fly').pop();if(fly)fxCaption(fly);
  if(animMode('move')!=='o'&&!document.hidden){FX.new[id]=by[id];FX.until=Math.max(FX.until,Date.now()+Math.min(FX_WAIT,by[id].reduce((t,s)=>t+fxDur(s),0)));fxProbe()}else if(fly)fxHit(fly.to)}}
function fxCaption(s){let e=$('fxcap');if(!e){e=document.createElement('div');e.id='fxcap';e.setAttribute('role','status');document.body.appendChild(e)}
 e.textContent=cellName(s.from)+' → '+cellName(s.to);e.hidden=false;clearTimeout(fxCaption.t);fxCaption.t=setTimeout(()=>{e.hidden=true},1500);
 if(!STILL.matches&&e.animate)e.animate([{opacity:0,transform:'translate(-50%,-8px)'},{opacity:1,transform:'translate(-50%,0)',offset:.12},{opacity:1,transform:'translate(-50%,0)',offset:.85},{opacity:0,transform:'translate(-50%,-4px)'}],{duration:1500})}
function fxBox(i,cls,color){const c=$('c'+i),l=$('fxl');if(!c||!l||!c.offsetWidth)return null;const d=document.createElement('div');d.className='fbox '+cls;
 d.style.cssText='left:'+c.offsetLeft+'px;top:'+c.offsetTop+'px;width:'+c.offsetWidth+'px;height:'+c.offsetHeight+'px'+(color?';background:'+color:'');l.appendChild(d);return d}
/* подсветка места прибытия */
function fxHit(i){const d=fxBox(i,'hit');if(d){if(!STILL.matches)d.animate([{opacity:1},{opacity:.35},{opacity:1},{opacity:.35},{opacity:1},{opacity:0}],{duration:1500});setTimeout(()=>d.remove(),1500)}
 document.querySelectorAll('.tc[data-i="'+i+'"]').forEach(e=>{e.classList.add('fxhit');setTimeout(()=>e.classList.remove('fxhit'),1500)})}
/* где стоит фишка: середина всегда внутри своей клетки. Угол — центр; обычная клетка — цветная полоса, где нет названия и цены.
   k и n: место в веере, когда фишек на клетке несколько. Возвращает [x, y] середины */
function fxSpot(i,k,n){const c=$('c'+i),L=c.offsetLeft,T=c.offsetTop,W=c.offsetWidth,H=c.offsetHeight,s=side(i),d=n>1?k-(n-1)/2:0,m=MQ.matches;
 const fan=(len,share)=>n>1?d*Math.min(len*.24,len*share/(n-1)):0,up=lift(i);
 if(s==='corner')return[L+W/2+fan(W,.56),T+H/2+Math.abs(d)*3-up];
 const e=m?4:9;
 if(s==='b'||s==='t')return[L+W/2+fan(W,.76),(s==='b'?T+e+Math.abs(d)*2:T+H-e-Math.abs(d)*2)-up];
 return[s==='l'?L+W-e-Math.abs(d)*2:L+e+Math.abs(d)*2,T+H/2+fan(H,.76)-up]}
/* конец render: по одному постоянному элементу на игрока; движение анимирует его же */
function fxTokens(){const l=$('fxl'),c1=$('c1');if(!l||!c1||!c1.offsetWidth)return;const w=Math.max(14,Math.round(c1.offsetWidth*.58)),me=cur(),live=S.ps.filter(q=>!q.out);
 for(const id in FX.el)if(!live.some(q=>q.id==id)){fxStop(id);FX.el[id].remove();delete FX.el[id]}
 for(const q of live){let e=FX.el[q.id];if(!e||!e.isConnected){e=FX.el[q.id]=document.createElement('u');e.className='tk';e.dataset.p=q.id;l.appendChild(e)}
  const pc=piece(q),pic=pc.html;if(e._h!==pic){e._h=pic;e.innerHTML=pic}e.style.width=w+'px';e.style.setProperty('--pc',q.col);e.classList.toggle('me',q===me);
  const h=w*pc.ratio,same=live.filter(x=>x.pos===q.pos).sort((a,b)=>(a===me)-(b===me)),[x,y]=fxSpot(q.pos,same.indexOf(q),same.length),end=[Math.max(w*.11,Math.min(l.clientWidth-w*1.11,x-w/2)),y-h/2];/* кольцо не выходит за поле: иначе телефон расширяет страницу */
  e.style.transform='translate('+end[0]+'px,'+end[1]+'px)';e.style.zIndex=Math.round(y+h/2)+same.indexOf(q);
  if(FX.new[q.id])fxMove(q,e,w,h,end)}}
function fxMove(q,e,w,h,end){const segs=FX.new[q.id],durs=segs.map(fxDur),sum=durs.reduce((a,b)=>a+b,0),T=[],G=[],timers=[],lift=Math.max(w,h*.6);
 const sh=document.createElement('i');sh.className='fsh';sh.style.cssText='width:'+w+'px;height:'+w*.5+'px';$('fxl').insertBefore(sh,e);
 const spot=i=>{const[x,y]=fxSpot(i,0,1);return[x-w/2,y-h/2]},tr=(p,up,sc)=>'translate('+p[0]+'px,'+(p[1]-up)+'px) scale('+sc+')',gr=(p,sc)=>'translate('+p[0]+'px,'+(p[1]+h-w*.36)+'px) scale('+sc+')';
 let t0=0;segs.forEach((s,n)=>{const path=fxPath(s),pts=path.map((i,k)=>n===segs.length-1&&k===path.length-1?end:spot(i)),d=durs[n]/sum,at=x=>Math.min(1,t0+x*d);
  const add=(x,p,up,sc,op,ease,gsc,gop)=>{T.push({transform:tr(p,up,sc),opacity:op,offset:at(x),easing:ease||'linear'});G.push({transform:gr(p,gsc),opacity:gop,offset:at(x)})};
  if(s.k==='fly'){const p=pts[0],r=pts[pts.length-1],o=[r[0]+(p[0]-r[0])*.18,r[1]+(p[1]-r[1])*.18];
   add(0,p,0,1,1,'ease-out',1,1);add(.3,p,lift*1.6,1.45,1,0,.5,.4);add(.42,p,lift*2.2,1.45,0,0,.2,0);add(.54,o,lift*2.2,1.45,0,0,.2,0);add(.68,o,lift*1.8,1.4,1,'ease-in',.5,.5);add(1,r,0,1,1,0,1,1);
   timers.push(setTimeout(()=>fxHit(s.to),(t0+d)*sum))}
  else{const H=pts.length-1;for(let k=0;k<H;k++){const p=pts[k],r=pts[k+1];add(k/H,p,0,1,1,'ease-out',1,1);add((k+.5)/H,[(p[0]+r[0])/2,(p[1]+r[1])/2],lift*.7,1.15,1,'ease-in',.65,.6)}add(1,pts[H],0,1,1,0,1,1)}
  t0+=d});
 T[T.length-1].offset=G[G.length-1].offset=1;e.style.zIndex=9999;
 const run=FX.run[q.id]={a:e.animate(T,{duration:sum}),sh,timers};sh.animate(G,{duration:sum,fill:'forwards'});
 timers.push(setTimeout(()=>{run.done=true;fxStop(q.id);fxReveal(q.id);if(!fxBusy()&&S&&!S.over&&S.phase==='tele')render()},sum))}
function fxStop(id){const r=FX.run[id];if(r){delete FX.run[id];r.timers.forEach(clearTimeout);if(!r.done)r.a.cancel();r.sh.remove()}delete FX.new[id]}
/* приземлился */
function fxReveal(id){document.querySelectorAll('[data-p="'+id+'"]').forEach(e=>{e.classList.remove('away');const f=e.firstElementChild;if(f&&!STILL.matches)f.animate([{transform:'scale(1.18,.8)'},{transform:'scale(.94,1.08)',offset:.55},{transform:'scale(1)'}],{duration:260})})}
/* тап по экрану пропускает движение. Без перерисовки, чтобы нажатая кнопка не исчезла из-под пальца */
function fxSkip(){let did=false;for(const id of Object.keys(FX.run)){fxStop(id);did=true}FX.until=0;
 if(typeof TFLY!=='undefined'&&TFLY.id!==null){tapeStop();did=true}
 bldFinish();return did}
document.addEventListener('click',()=>{if(fxSkip()&&S&&!S.over&&S.phase==='tele')setTimeout(()=>{if(S)render()},0)},true);
function fxRun(){bldDraw();fxTokens();FX.new={};fxEffects()}
/* покупки, деньги и банкротства: сравниваем с прошлой перерисовкой */
function fxEffects(){
 for(const i of OWN){const o=S.own[i]?S.own[i].o:-1;if(FX.own[i]===o)continue;FX.own[i]=o;if(o<0||STILL.matches)continue;const col=S.ps[o].col;
  const d=fxBox(i,'buy',col);if(d){d.animate([{opacity:0,transform:'scale(1.35)'},{opacity:.9,transform:'scale(1.12)',offset:.2},{opacity:0,transform:'scale(1)'}],{duration:850,easing:'ease-out'});setTimeout(()=>d.remove(),860)}
  const ln=$('l'+i);if(ln&&ln.animate)ln.animate([{transform:'scale(1.8)'},{transform:'scale(1)'}],{duration:500,easing:'cubic-bezier(.3,1.6,.5,1)'});
  document.querySelectorAll('.tc[data-i="'+i+'"]').forEach(e=>{e.classList.remove('fxbuy');void e.offsetWidth;e.classList.add('fxbuy');setTimeout(()=>e.classList.remove('fxbuy'),820)})}
 for(const q of S.ps){const was=FX.cash[q.id],d=q.cash-was;FX.cash[q.id]=q.cash;const bust=q.out&&!FX.out[q.id];FX.out[q.id]=q.out;
  if(was===undefined)continue;if(bust)fxBust(q);else if(d)fxMoney(q,d)}}
/* где сейчас видна строка игрока: плашка над полем или правая панель */
function fxRow(q){const k=S.ps.indexOf(q);for(const s of['#psum .pc','#players .pl']){const e=document.querySelectorAll(s)[k];if(!e||!e.getClientRects().length)continue;const r=e.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight&&r.width)return r}return null}
function fxMoney(q,d){const r=fxRow(q);if(!r)return;const e=document.createElement('div');e.className='fxm'+(d<0?' neg':'');e.textContent=(d>0?'+':'−')+fmt(Math.abs(d));e.setAttribute('aria-hidden','true');document.body.appendChild(e);
 const w=e.offsetWidth,x=Math.max(4,Math.min(innerWidth-w-4,r.left+r.width/2-w/2)),y=Math.max(22,r.top+4),at=up=>'translate('+x+'px,'+(y-up)+'px)';
 e.style.transform=at(14);
 if(!STILL.matches)e.animate([{opacity:0,transform:at(0)},{opacity:1,transform:at(12),offset:.2},{opacity:1,transform:at(18),offset:.75},{opacity:0,transform:at(24)}],{duration:1000,fill:'forwards'});
 setTimeout(()=>e.remove(),1000)}
function fxBust(q){const r=fxRow(q);if(!r)return;const e=document.createElement('div');e.className='fxout';e.textContent=q.name+': выбывает';e.style.cssText='width:'+r.width+'px;height:'+r.height+'px';document.body.appendChild(e);
 const at=dx=>'translate('+(r.left+dx)+'px,'+r.top+'px)';e.style.transform=at(0);
 if(!STILL.matches)e.animate([{transform:at(0),opacity:0},{transform:at(-9),opacity:1,offset:.1},{transform:at(8),offset:.2},{transform:at(-6),offset:.3},{transform:at(4),offset:.4},{transform:at(0),opacity:1,offset:.5},{transform:at(0),opacity:1,offset:.8},{transform:at(0),opacity:0}],{duration:1400,fill:'forwards'});
 setTimeout(()=>e.remove(),1400)}

/* setup */
/* окно со справкой поверх всего: правила, зал славы, приёмы */
function infoBox(html){const box=$('pickov');box.innerHTML='<div class="dlg" role="dialog">'+html+'<button type="button" class="alt" data-x="1" style="width:100%;margin-top:10px">Закрыть</button></div>';box.onclick=e=>{if(e.target===box||e.target.closest('[data-x]'))box.hidden=true};box.hidden=false}
$('rulesBtn').onclick=()=>infoBox('<h2>Правила</h2><p class="rtext">'+$('rules').innerHTML+'</p>');
$('fameBtn').onclick=()=>infoBox($('fame').innerHTML);
if(PUBLIC_NAMES){document.body.classList.add('pub');const row=$('names').closest('.row');row.nextElementSibling.nextElementSibling.remove();row.style.display='none'}
const defs=[['Игрок','h'],['Бот Алия','b'],['Бот Арман','b'],['','x']];
$('slots').innerHTML=defs.map((d,k)=>`<div class="row"><button type="button" class="pickb" id="tk${k}" style="--pc:${PC[k]}"></button><span class="nmw"><input id="nm${k}" value="${d[0]}" placeholder="Игрок ${k+1}"><span class="nmt" id="tt${k}"></span></span><select id="ty${k}"><option value="h"${d[1]==='h'?' selected':''}>Человек</option><option value="b"${d[1]==='b'?' selected':''}>Бот</option><option value="x"${d[1]==='x'?' selected':''}>Пусто</option></select></div>`).join('');
$('slots').addEventListener('change',drawSlots);$('slots').addEventListener('input',drawSlots);
$('quick').onclick=()=>{['h','b','b','x'].forEach((v,k)=>{$('ty'+k).value=v});$('rounds').value='12';drawSlots();$('go').click()};
$('setOptBtn').onclick=()=>{drawOpts();$('optov').hidden=false};
$('cardQ').onclick=e=>{e.stopPropagation();infoBox('<h2>Приёмы</h2><p>Приём можно сыграть в свой ход, он стоит 10% ваших наличных (минимум $20 000). Новый выдаётся на каждом Старте, держать можно до трёх.</p>'+Object.values(CARDS).map(([n,d])=>'<p><b>'+n+'.</b> '+d+'</p>').join(''))};
$('optBtn').onclick=e=>{e.stopPropagation();drawOpts();$('optov').hidden=false};$('optov').onclick=e=>{if(e.target.id==='optov'||e.target.id==='optX')$('optov').hidden=true};
$('slots').addEventListener('click',e=>{const b=e.target.closest('.pickb');if(!b)return;const k=+b.id.slice(2);
 if(!MQ.matches)return pickFace(COS.faces[k],[0,1,2,3].filter(j=>j!==k&&$('ty'+j).value==='h').map(j=>COS.faces[j]),n=>{COS.faces[k]=n;cosSave();drawSlots()});
 const taken=[0,1,2,3].filter(j=>j!==k&&$('ty'+j).value==='h').map(j=>COS.slots[j]);
 pickToken(COS.slots[k],taken,t=>{COS.slots[k]=t;cosSave();drawSlots()})});
const TITLES=[[0,'Стартапер'],[5000,'Бизнесмен'],[15000,'Магнат'],[40000,'Олигарх'],[100000,'Мультимиллионер'],[1000000,'Миллиардер']];
function titleOf(t){let r=TITLES[0][1];for(const[x,n]of TITLES)if(t>=x)r=n;return r}
function nextTitle(t){return TITLES.find(([x])=>x>t)}
/* номер титула по накопленной сумме; он же номер рамки assets/frames/fN.webp */
const titleIdx=t=>TITLES.reduce((n,[x],k)=>t>=x?k:n,0);
const TITLE_TO=['','Бизнесмена','Магната','Олигарха','Мультимиллионера','Миллиардера'];
const fameOf=n=>fameLoad()[fkey(n)]||{name:n,total:0,wins:0,games:0};
/* у ботов титулов нет */
const titleNo=q=>q.bot?-1:Number.isInteger(q.title)&&q.title>=0&&q.title<TITLES.length?q.title:titleIdx(fameOf(q.name).total);
const stageOf=total=>{const n=titleIdx(total),next=TITLES[n+1];if(!next)return 3;const k=(total-TITLES[n][0])/(next[0]-TITLES[n][0]);return k<1/3?1:k<2/3?2:3};
const stageNo=q=>[1,2,3].includes(q.stage)?q.stage:stageOf(fameOf(q.name).total);
/* широкий экран: рамка по стадии f{титул}_{стадия}, без неё старая f{титул} */
const frameId=(n,st)=>{const id='f'+(n+1)+'_'+st;return!MQ.matches&&!BAD['frames/'+id]?id:'f'+(n+1)};
/* аватар: картинка в окне (72% рамки, скруглённый квадрат) и рамка поверх. Форма рамки коду не важна */
function ava(q,n,size,st){const id=n<0?'':frameId(n,st||stageNo(q)),f='frames/'+id;return'<span class="ava'+(n<0||BAD[f]?' plain':'')+'" style="--s:'+size+'px;--pc:'+q.col+'"><span class="avw">'+(!MQ.matches&&!BAD['avatars/a'+avatarNo(q)]?facePic(avatarNo(q)):tokPic(tokenOf(q),q.col,initial(q)))+'</span>'+(n<0||BAD[f]?'':sprite('frames',id,512,512))+'</span>'}
/* эмблема лиги рядом с названием лиги и титула (только широкий экран) */
const emblem=n=>!MQ.matches&&!BAD['emblems/e'+(n+1)]?sprite('emblems','e'+(n+1),512,512).replace('<img','<img class="emb"'):'';
const leagueLine=n=>emblem(n)+'<span>'+(MQ.matches?'':'Лига '+(n+1)+' · ')+TITLES[n][1]+'</span>';
/* полоса до следующего титула */
function titleBar(total){const n=titleIdx(total),next=TITLES[n+1],k=next?(total-TITLES[n][0])/(next[0]-TITLES[n][0]):1;
 return{n,bar:'<span class="tbar"><i style="transform:scaleX('+Math.max(0,Math.min(1,k)).toFixed(3)+')"></i></span>',to:next?'до '+TITLE_TO[n+1]+' '+fmt(next[0]-total):'высший титул'}}
function fameLoad(){try{return JSON.parse(localStorage.getItem('bm-fame')||'{}')}catch(e){return{}}}
function fameSave(f){try{localStorage.setItem('bm-fame',JSON.stringify(f))}catch(e){}}
const fkey=n=>n.trim().toLowerCase();
function drawFame(){const f=Object.values(fameLoad()).sort((a,b)=>b.total-a.total).slice(0,8);
 $('fame').innerHTML=f.length?`<h3 style="font:600 15px/1.2 Unbounded,sans-serif;margin:0 0 6px">Зал славы</h3><table><tbody>${f.map((x,k)=>`<tr><td>${k+1}. ${esc(x.name)}<br><small style="color:var(--soft)">${titleOf(x.total)} · побед: ${x.wins} из ${x.games}</small></td><td class="r num"><b>${fmt(x.total)}</b></td></tr>`).join('')}</tbody></table><p class="hint">Состояние копится от партии к партии и даёт титулы. В самой партии все стартуют на равных. Хранится на этом устройстве, считается по имени игрока.</p>`:'<p class="hint">Зал славы пуст. После каждой партии итоговый капитал игроков добавляется к их состоянию за всё время, а растущее состояние даёт титулы: от Стартапера до Миллиардера.</p>'}
drawSlots();drawOpts();
drawFame();sndLabel();$('sndBtn').onclick=()=>{snd=!snd;try{localStorage.setItem('bm-snd',snd?'1':'0')}catch(e){}sndLabel();if(snd)SFX.card()};
{let sv=null;try{sv=JSON.parse(localStorage.getItem('bm-save')||'null')}catch(e){}
 if(sv&&sv.S&&!!sv.pub===PUBLIC_NAMES&&sv.cells&&sv.cells.length===cells.length){const b=$('resume');b.hidden=false;b.classList.replace('alt','gold');$('go').classList.replace('gold','alt');$('go').parentNode.prepend(b);$('overwrite').hidden=false;const d=new Date(sv.t);b.textContent='Продолжить партию: круг '+sv.S.round+' · '+d.toLocaleString('ru-RU',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
  b.onclick=()=>{sv.cells.forEach(([n,rn,pn,rv,fr],i)=>{Object.assign(cells[i],{n,rn,pn,rv,fresh:fr})});S=sv.S;if(S.phase0){S.phase=S.phase0;delete S.phase0}$('setup').hidden=true;buildBoard();render();const p=cur();if(S.debts&&S.debts.length)debtUI();else if(S.phase==='offer')askOwner();else if(S.phase==='auction'&&S.au){rolling=false;auNext()}else if(p.bot)setTimeout(botAct,750)}}}
const newPlayer=(id,name,bot,col)=>({id,name,bot,col,cash:1500,pos:0,jail:0,jt:0,free:0,out:false,sh:{},cards:[],x2:false,shield:false,frozen:false});
function startGame(ps,rounds,real){cells.forEach(c=>{c.fresh=false;c.rn=c.rn0;c.pn=c.pn0;c.rv=c.rv0;c.n=real?c.rn:c.pn});
 ps.forEach(p=>{const k=['x2','frz','law'][Math.floor(Math.random()*3)];p.cards.push(k)});ps.forEach(p=>{if(!p.bot&&p.title===undefined){const total=fameOf(p.name).total;p.title=titleIdx(total);p.stage=stageOf(total)}});
 const price={},ipo={},prev={};OWN.forEach(i=>{ipo[i]=price[i]=prev[i]=cells[i].b.cost/10});
 S={ps,blk:{},hot:{},surge:0,own:{},price,ipo,prev,turn:0,round:1,limit:rounds,phase:'roll',dice:[1,1],again:false,dbl:0,offer:null,log:[],msg:'Бросайте кубики'};
 $('setup').hidden=true;buildBoard();AN();log('Игра началась. У каждого '+fmt(1500)+'.');for(let k=0;k<NEWS_START;k++)newsAdd();startTurn()}
const BOT_NAMES=['Бот Роза','Бот Вера','Бот Дана','Бот Алия','Бот Арман'];
$('go').onclick=()=>{const ps=[],wish={},faceWish={},typed=[0,1,2,3].map(k=>$('nm'+k).value.trim());const botName=()=>{const n=BOT_NAMES.find(x=>!typed.includes(x));typed.push(n);return n};for(let k=0;k<4;k++){const t=$('ty'+k).value;if(t==='x')continue;if(t==='h'){wish[ps.length]=COS.slots[k];faceWish[ps.length]=COS.faces[k]}ps.push(newPlayer(ps.length,($('nm'+k).value.trim()||(t==='b'?botName():'Игрок '+(k+1))).slice(0,18),t==='b',PC[k]))}
 if(ps.length<2){$('go').textContent='Нужно минимум 2 игрока';return}
 giveTokens(ps,wish);giveAvatars(ps,faceWish);startGame(ps,+$('rounds').value,$('names').value==='real')};

/* dev analytics: hidden */
const AV=1;
function AN(){if(!S)return null;if(!S.an){const n=S.ps.length;S.an={id:Date.now().toString(36)+Math.random().toString(36).slice(2,7),v:AV,t0:Date.now(),lim:S.limit,names:$('names')?$('names').value:'',
 ps:S.ps.map(q=>({bot:q.bot,n:q.name})),st:S.ps.map(()=>({rentPaid:0,rentGot:0,bought:0,boughtSum:0,auWon:0,auSum:0,take:0,takeSum:0,sold:0,soldSum:0,tax:0,cards:0,dbl:0,jail:0,refuse:0,outR:0})),
 land:Array(48).fill(0),rentCell:Array(48).fill(0),buys:[],au:[],ev:{},wr:[],L:[]}}return S.an}
function anLog(t){const a=AN();if(!a)return;a.L.push(S.round+'|'+t);if(a.L.length>4000)a.L.splice(0,a.L.length-4000)}
function anSnap(){const a=AN();if(!a)return;a.wr.push(S.ps.map(q=>q.out?0:worth(q)))}
function anRec(fin){const a=AN();if(!a)return null;const r=[...S.ps].sort((x,y)=>(x.out-y.out)||worth(y)-worth(x));
 return{id:a.id,v:a.v,t0:a.t0,t1:Date.now(),fin:!!fin,lim:a.lim,names:a.names,rounds:S.round,
  players:S.ps.map(q=>({bot:q.bot,cash:q.cash,worth:q.out?0:worth(q),cos:Object.values(S.own).filter(o=>o.o===q.id).length,place:r.indexOf(q)+1,out:q.out})),
  winner:fin?r[0].id:null,st:a.st,land:a.land,rentCell:a.rentCell,buys:a.buys,au:a.au,ev:a.ev,wr:a.wr}}
function anArchive(fin){const rec=anRec(fin);if(!rec)return;const a=S.an;
 try{let arr=JSON.parse(localStorage.getItem('bm-arch')||'[]');arr=arr.filter(x=>x.id!==rec.id);arr.unshift(Object.assign({},rec,{pn:a.ps.map(x=>x.n),L:a.L}));
  for(;;){try{localStorage.setItem('bm-arch',JSON.stringify(arr.slice(0,25)));break}catch(e){if(arr.length<=1)break;arr=arr.slice(0,Math.max(1,Math.min(arr.length,25)-1))}}}catch(e){}
 anSend(rec)}
function anon(L,ps){const nm=ps.map((q,k)=>[q.n,(q.bot?'Бот':'Игрок')+(k+1)]).filter(x=>x[0]).sort((x,y)=>y[0].length-x[0].length);return L.map(t=>{nm.forEach(([n,l])=>{t=t.split(n).join(l)});return t})}
let anDb=null,anBusy=false;
(async()=>{for(let k=0;k<20&&!(window.claude&&window.claude.use);k++)await new Promise(r=>setTimeout(r,250));try{if(window.claude&&window.claude.use)anDb=await window.claude.use('db')}catch(e){anDb=null}})();
async function anSend(rec){if(!anDb||anBusy)return;anBusy=true;try{await anDb.doc('games/'+rec.id).set(Object.assign({},rec,{L:(S&&S.an?anon(S.an.L.slice(-400),S.an.ps):[])}))}catch(e){}anBusy=false}
function devPanel(){let arr=[];try{arr=JSON.parse(localStorage.getItem('bm-arch')||'[]')}catch(e){}
 const fin=arr.filter(g=>g.fin),avgR=fin.length?Math.round(fin.reduce((s,g)=>s+g.rounds,0)/fin.length):0;
 const botW=fin.filter(g=>g.players[g.winner]&&g.players[g.winner].bot).length;
 const land=Array(48).fill(0),rent=Array(48).fill(0);arr.forEach(g=>{g.land.forEach((v,i)=>land[i]+=v);g.rentCell.forEach((v,i)=>rent[i]+=v)});
 const top=rent.map((v,i)=>[i,v]).filter(x=>x[1]>0).sort((x,y)=>y[1]-x[1]).slice(0,8);
 $('mbody').innerHTML=`<h2>Статистика (разработчик)</h2><p class="hint">Партий в архиве этого браузера: ${arr.length}, завершённых: ${fin.length}. Средняя длина: ${avgR} кругов. Боты выиграли: ${botW} из ${fin.length}. База игры: ${anDb?'подключена':'недоступна'}.</p>
 <p><b>Самые доходные клетки</b><br>${top.map(([i,v])=>esc(cells[i].n.replace('­',''))+' '+fmt(v)).join(', ')||'нет данных'}</p>
 <table><tbody>${arr.slice(0,12).map(g=>`<tr><td>${new Date(g.t0).toLocaleString('ru-RU',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}</td><td>${g.rounds} кр.</td><td>${g.fin?'победил '+esc((g.pn||[])[g.winner]||'?'):'не закончена'}${g.players.some(x=>!x.bot&&x.out)?' · человек выбыл в '+(g.st[g.players.findIndex(x=>!x.bot&&x.out)]||{}).outR+' кр.':''}</td></tr>`).join('')}</tbody></table>
 <div class="acts" style="margin-top:12px"><button class="alt" id="devX">Закрыть</button></div>`;
 $('modal').hidden=false;$('devX').onclick=modalClose;}
document.addEventListener('keydown',e=>{if(e.code==='F9'||(e.altKey&&e.shiftKey&&e.code==='KeyS')){e.preventDefault();devPanel()}});
{let n=0,t=0;document.addEventListener('click',e=>{if(!e.target.closest('.mid h1'))return;const now=Date.now();n=now-t<600?n+1:1;t=now;if(n>=5){n=0;devPanel()}})}
if(/[#?&]dev\b/.test(location.href))setTimeout(devPanel,300);
/* core */
const cur=()=>S.ps[S.turn];const alive=()=>S.ps.filter(p=>!p.out);
function log(t){anLog(t);S.log.unshift(t);S.log.length=Math.min(S.log.length,200);S.msg=t}
function gain(p,a){p.cash+=a}
function value(i){return money(S.price[i]*10)}
function shareVal(p){return Object.entries(p.sh).reduce((s,[i,n])=>s+n*S.price[i],0)}
function worth(p){let w=p.cash+shareVal(p);for(const[i,o]of Object.entries(S.own))if(o.o===p.id)w+=(o.m?value(i)/2:value(i))+o.br*(G[cells[i].g].b||0);return Math.round(w)}
function brCount(p){return Object.values(S.own).filter(o=>o.o===p.id).reduce((s,o)=>s+o.br,0)}
function groupOwned(p,g){return cells.filter(c=>c.g===g).every(c=>S.own[c.i]&&S.own[c.i].o===p.id)}
function factor(i){return Math.min(2.5,Math.max(.5,S.price[i]/S.ipo[i]))}
/* аренда сервисов по числу компаний у владельца, множитель кубиков у инфраструктуры, поправка на курс */
const TR_RENT=n=>25*2**(n-1),UT_X=[0,4,7,12];
const priced=(i,r)=>Math.max(1,money(r*factor(i)));
function rentOf(i,roll){const c=cells[i],o=S.own[i],ow=S.ps[o.o];let r;if(o.m)return 0;
 if(c.t==='p'){r=c.rent[o.br];if(o.br===0&&groupOwned(ow,c.g))r*=2}
 else if(c.t==='tr'){const n=cells.filter(x=>x.t==='tr'&&S.own[x.i]&&S.own[x.i].o===o.o).length;r=TR_RENT(n)}
 else{const n=cells.filter(x=>x.t==='ut'&&S.own[x.i]&&S.own[x.i].o===o.o).length;r=roll*UT_X[n]}
 return priced(i,r)}
const mgVal=i=>money(value(i)/2),umVal=i=>money(value(i)*.55);
function mortgage(p,i){const o=S.own[i];if(!o||o.o!==p.id||o.m||o.br)return;o.m=1;p.cash+=mgVal(i);log(p.name+' закладывает '+cells[i].n.replace('­','')+' в банк за '+fmt(mgVal(i)))}
function unmortgage(p,i){const o=S.own[i];if(!o||o.o!==p.id||!o.m||p.cash<umVal(i))return;p.cash-=umVal(i);o.m=0;log(p.name+' выкупает '+cells[i].n.replace('­','')+' из залога за '+fmt(umVal(i)))}
function liquid(p){let v=shareVal(p);for(const[i,o]of Object.entries(S.own))if(o.o===p.id){v+=o.br*((G[cells[i].g]||{}).b||0)/2;if(!o.m)v+=mgVal(i)}return Math.floor(v)||0}
function raise(p,amt){
 for(const i of Object.keys(p.sh)){if(p.cash>=amt)return;p.cash+=money(p.sh[i]*S.price[i]);log(p.name+' продаёт акции '+cells[i].n.replace('­','')+' для оплаты');delete p.sh[i]}
 const mine=()=>Object.entries(S.own).filter(([,o])=>o.o===p.id).map(([i,o])=>[+i,o]);
 const full=i=>{const c=cells[i];return c.t==='p'&&groupOwned(p,c.g)};
 for(const[i,o]of mine().filter(([i,o])=>!o.m&&!o.br&&!full(i)).sort((x,y)=>value(x[0])-value(y[0]))){if(p.cash>=amt)return;mortgage(p,i)}
 for(const[i,o]of mine().sort((x,y)=>y[1].br-x[1].br)){while(o.br>0&&p.cash<amt){o.br--;p.cash+=G[cells[i].g].b/2;log(p.name+' закрывает филиал '+cells[i].n.replace('­','')+' для оплаты')}}
 for(const[i,o]of mine().filter(([i,o])=>!o.m).sort((x,y)=>value(x[0])-value(y[0]))){if(p.cash>=amt)return;mortgage(p,i)}}
function goBust(p,to,why){if(to)to.cash+=Math.max(0,p.cash);p.cash=0;p.out=true;{const a=AN();if(a)a.st[p.id].outR=S.round}SFX.bust();p.sh={};for(const[i,o]of Object.entries(S.own))if(o.o===p.id)delete S.own[i];log(p.name+(why||' обанкротился и выбывает'))}
function pay(p,amt,to,quiet){amt=Math.round(amt);if(amt<=0||p.out)return;if(!p.bot&&!quiet)SFX.pay();
 if(!p.bot&&p.cash<amt){if(p.cash+liquid(p)>=amt){p.cash-=amt;if(to)to.cash+=amt;S.debts=S.debts||[];if(!S.debts.includes(p.id))S.debts.push(p.id);log(p.name+': не хватает '+fmt(-p.cash)+', нужно продать или заложить имущество');setTimeout(debtUI,50);return}return goBust(p,to)}
 if(p.cash<amt)raise(p,amt);
 if(p.cash>=amt){p.cash-=amt;if(to)to.cash+=amt}else goBust(p,to)}
function passStart(p){p.cash+=200;log(p.name+' проходит Старт: +'+fmt(200));giveCard(p)}
function toJail(p){mvAdd(p,p.pos,12,'fly');p.pos=12;p.jail=1;{const a=AN();if(a)a.st[p.id].jail++}p.jt=0;S.again=false;log(p.name+' отправляется на налоговую проверку')}
function moveTo(p,t){if(t<p.pos)passStart(p);mvAdd(p,p.pos,t,'fly');p.pos=t;land(p)}
const clampPrice=(i,v)=>Math.min(S.ipo[i]*4,Math.max(S.ipo[i]*.25,v));
/* новая новость: только у ведущего (или в одиночной игре), гости получают готовые вместе с состоянием */
/* кто что получил от новости: владелец компании (её стоимость) и держатели акций */
function newsEff(i,pOld){const pNew=S.price[i],r=[],o=S.own[i];if(o&&S.ps[o.o]){const d=(money(pNew*10)-money(pOld*10))*(o.m?.5:1);if(d)r.push(S.ps[o.o].name+' '+(d>0?'+':'')+fmt(d))}for(const q of S.ps){const n=q.sh&&q.sh[i];if(!n||q.out)continue;const d=money(n*pNew)-money(n*pOld);if(d)r.push(q.name+' (акции) '+(d>0?'+':'')+fmt(d))}return r.length?' → '+r.join(', '):' → никого не касается'}
function newsAdd(){if(NET.on&&!NET.host)return;const last=S.lastNews||{},pool=OWN.filter(i=>i!==last.i),w=pool.map(i=>S.own[i]?NEWS_OWNED:1);
 let r=Math.random()*w.reduce((a,b)=>a+b,0),k=0;while(k<pool.length-1&&(r-=w[k])>=0)k++;
 const i=pool[k],g=cells[i].g,full=S.price[i]>=S.ipo[i]*3.99,low=S.price[i]<=S.ipo[i]*.2501;
 const list=NEWS_T[g].map((t,j)=>[t,g+':'+j]).filter(([[lv],id])=>id!==last.t&&!(full&&lv>0)&&!(low&&lv<0));
 const[[lv,body],id]=list[Math.floor(Math.random()*list.length)],[lo,hi]=NEWS_PCT[Math.abs(lv)],pc=Math.sign(lv)*(lo+Math.floor(Math.random()*(hi-lo+1)));
 const name=cellInfo(i).n.replace(/­/g,'');
 const pOld=S.price[i];S.price[i]=Math.round(clampPrice(i,S.price[i]*(1+pc/100))*100)/100;const eff=newsEff(i,pOld);S.lastNews={i,t:id};S.feedN=(S.feedN||0)+1;
 S.feed=[{n:S.feedN,i,pc,text:name+': '+body,round:S.round},...(S.feed||[])].slice(0,NEWS_KEEP);
 log('Новости: '+name+' '+(pc>0?'+':'−')+Math.abs(pc)+'%: '+body+eff)}
function applyNews(fx){for(const i of OWN){const c=cells[i];let pct=(fx.all||0)+(fx[c.g]||0)+(fx[i]||0);if(pct)S.price[i]=clampPrice(i,S.price[i]*(1+pct/100))}}
function land(p){const i=p.pos,c=cells[i];{const a=AN();if(a)a.land[i]++}
 if(c.g){const o=S.own[i];const cost=value(i);
  if(!o){if(p.cash>=cost||!p.bot){S.phase='buy';S.offer=i;log(p.name+' на клетке '+c.n.replace('­','')+'. Купить за '+fmt(cost)+'?')}else{log(p.name+': не хватает денег на '+c.n.replace('­',''));startAuction(i)}}
  else if(o.o!==p.id){const ow=S.ps[o.o];let r=rentOf(i,S.dice[0]+S.dice[1]);if(ow.x2)r*=2;if(S.surge===S.round)r*=2;if(S.hot&&S.hot[i]===S.round)r*=3;if(S.blk&&S.blk[i]===S.round){r=0;log('Аренда за '+c.n+' не платится: скандал в компании')}if(p.shield){p.shield=false;log(p.name+': юрист отбил аренду '+fmt(r)+' за '+c.n.replace('­',''))}else if(r>0){log(p.name+' платит '+ow.name+' аренду '+fmt(r)+' за '+c.n.replace('­','')+(ow.x2?' (двойная)':''));pay(p,r,ow);{const a=AN();if(a){a.st[p.id].rentPaid+=r;a.st[ow.id].rentGot+=r;a.rentCell[i]+=r}}}
   const tk=money(value(i)*1.5);if(!p.out&&S.own[i]&&S.own[i].br===0&&S.own[i].o!==p.id&&p.cash>=tk){S.phase='take';S.offer=i;S.tk=tk}}
  else log(p.name+' на своей клетке '+c.n.replace('­',''));return}
 if(c.t==='tax'){log(p.name+': '+c.n+' '+fmt(c.amt));{const a=AN();if(a)a.st[p.id].tax+=c.amt}pay(p,c.amt)}
 else if(c.t==='news'){const n=EV[Math.floor(Math.random()*EV.length)];let t=n[0],ci=null;if(t.includes('@CO')){const owned=OWN.filter(i=>S.own[i]&&cells[i].t==='p');const pool=owned.length?owned:OWN.filter(i=>cells[i].t==='p');ci=pool[Math.floor(Math.random()*pool.length)];t=t.replace('@CO',cells[ci].n)}log('Новости: '+t);{const a=AN();if(a){const key=n[0].slice(0,40);a.ev[key]=(a.ev[key]||0)+1}}n[1](p,ci);newsAdd()}
 else if(c.t==='case'){const k=CASES[Math.floor(Math.random()*CASES.length)];log(p.name+': '+k[0].replace(/@(\d+)/,(m,x)=>cells[+x].n));k[1](p)}
 else if(c.t==='gojail'){S.phase='audit';log(p.name+' может сообщить в налоговую на соперника')}
 else if(c.t==='jail'){const r=richest();const f=Math.round(r.cash*.1);log('Налоговая проверка у самого богатого: '+r.name+' платит '+fmt(f));pay(r,f)}
 else if(c.t==='park'){S.tele=teleRandom(p);S.phase='tele';log(p.name+' на Мальдивах: можно переместиться на одну из 12 случайных клеток')}
 else log(p.name+': '+c.n)}
function afterLand(){const p=cur();S.offer=null;S.phase=(S.again&&!p.jail&&!p.out)?'roll':'end';if(S.phase==='roll')S.msg+=' Дубль, бросайте ещё раз.'}
let rolling=false;const DROT={1:[0,0],2:[0,-90],3:[-90,0],4:[90,0],5:[0,90],6:[0,180]},dang=[[0,0,0],[0,0,0]];
const dRot=a=>'rotateX('+a[0]+'deg) rotateY('+a[1]+'deg) rotateZ('+a[2]+'deg)';
function cubeHTML(){return '<div class="cube"><b></b><b></b><b></b>'+[1,2,3,4,5,6].map(v=>`<div class="f f${v}">${[...Array(9)].map((_,j)=>`<span class="${PIPS[v].includes(j)?'on':''}"></span>`).join('')}</div>`).join('')+'</div>'}
function setDie(k,v,turns){const e=$('d'+k);if(!e)return;if(!e.firstChild)e.innerHTML=cubeHTML();e.classList.toggle('off',!v);if(!v)return;const c=e.firstChild,[x,y]=DROT[v],A=dang[k];
 if(turns){const nx=x+360*(Math.ceil((A[0]-x)/360)+turns[0]),ny=y+360*(Math.ceil((A[1]-y)/360)+turns[1]);A[0]=nx;A[1]=ny;A[2]+=k?-360:360;c.style.transform=dRot(A)}
 else{const nx=A[0]-((A[0]-x)%360+360)%360,ny=A[1]-((A[1]-y)%360+360)%360;if(nx!==A[0]||ny!==A[1]||!c.style.transform){A[0]=nx;A[1]=ny;c.style.transition='none';c.style.transform=dRot(A);void c.offsetWidth;c.style.transition=''}}}
function burst(txt){const box=$('dice');if(!box)return;const t=document.createElement('div');t.className='dblb';t.textContent=txt;box.appendChild(t);for(let k=0;k<16;k++){const sp=document.createElement('i');sp.className='spark';const an=k/16*6.283,r=60+Math.random()*50;sp.style.setProperty('--dx',Math.cos(an)*r+'px');sp.style.setProperty('--dy',Math.sin(an)*r+'px');box.appendChild(sp);setTimeout(()=>sp.remove(),850)}setTimeout(()=>t.remove(),1350)}
function spin(one,cb){rolling=true;SFX.dice();const a=rnd(6),b=one?0:rnd(6);if(NET.on&&NET.host){S.dice=[a,b];S.spin={n:((S.spin&&S.spin.n)||0)+1,a,b,one:!!one};netPublish()}
 throwDice(one,a,b,()=>{if(S&&!S.over){if(NET.on&&S.spin)S.spin.done=true;cb(a,b)}})}
function throwDice(one,a,b,done){rolling=true;if(NET.on&&!NET.host)SFX.dice();const ks=one?[0]:[0,1];if(one)setDie(1,0);
 const mode=animMode('dice'),ms=mode==='o'?0:mode==='f'?1000:700;if(ms){fxProbe();$('dice').style.setProperty('--dt',ms+'ms')}
 ks.forEach(k=>{const e=$('d'+k);e.classList.remove('throw');void e.offsetWidth;if(!ms)return setDie(k,k?b:a);e.classList.add('throw');setDie(k,k?b:a,[2+Math.floor(Math.random()*2),2+Math.floor(Math.random()*3)])});
 setTimeout(()=>SFX.land(),ms?ms*.55:20);
 setTimeout(()=>{ks.forEach(k=>$('d'+k).classList.remove('throw'));rolling=false;if(!one&&a===b){SFX.dbl();if(ms){burst('ДУБЛЬ!');const box=$('dice');box.classList.add('dblg');setTimeout(()=>box.classList.remove('dblg'),900)}}done()},ms?ms+20:60)}
function roll(one,fa,fb){const p=cur();const a=fa||rnd(6),b=one?0:(fb||rnd(6));S.dice=[a,b];const dbl=!one&&a===b;if(dbl){const z=AN();if(z)z.st[p.id].dbl++}if(one)log(p.name+' бросает один кубик');
 if(p.jail){if(dbl){p.jail=0;log(p.name+' выбросил дубль и выходит с проверки');S.again=false;step(p,a+b)}
  else{p.jt++;if(p.jt>=3){p.jail=0;log(p.name+' платит '+fmt(50)+' и выходит с проверки');pay(p,50);S.again=false;step(p,a+b)}else{log(p.name+' остаётся на проверке ('+a+'+'+b+')');S.again=false;S.phase='end'}}return}
 S.dbl=dbl?S.dbl+1:0;S.again=dbl;if(S.dbl===3){log('Третий дубль подряд: '+p.name+' слишком везёт, это подозрительно!');toJail(p);S.dbl=0;S.again=false;S.phase='end';return}step(p,a+b)}
function step(p,n){const o=p.pos;p.pos=(p.pos+n)%48;mvAdd(p,o,p.pos,'walk');if(p.pos<o)passStart(p);land(p);if(!['buy','take','tele','audit','auction'].includes(S.phase))afterLand()}
function buy(yes){const p=cur(),i=S.offer;if(yes&&p.cash<value(i))return;if(yes){SFX.buy();const cost=value(i);p.cash-=cost;S.own[i]={o:p.id,br:0};{const a=AN();if(a){a.st[p.id].bought++;a.st[p.id].boughtSum+=cost;a.buys.push([S.round,p.id,i,cost,'b'])}}log(p.name+' покупает '+cells[i].n.replace('­','')+' за '+fmt(cost))}else{{const a=AN();if(a)a.st[p.id].refuse++}log(p.name+' отказывается от покупки');if(startAuction(i))return}afterLand()}
function take(yes){const p=cur(),i=S.offer;if(!yes)return afterLand();const ow=S.ps[S.own[i].o];log(p.name+' предлагает '+ow.name+' продать '+cells[i].n.replace('­','')+' за '+fmt(S.tk));
 if(ow.bot){const c=cells[i];const others=cells.filter(x=>x.g===c.g&&x.i!==i);const keeps=others.length&&others.every(x=>S.own[x.i]&&S.own[x.i].o===ow.id);answer(!keeps&&(ow.cash<200||Math.random()<.55))}
 else{S.phase='offer';render();askOwner()}}
function answer(ok){const p=cur(),i=S.offer,ow=S.ps[S.own[i].o],waited=S.phase==='offer';$('modal').hidden=true;
 if(ok){pay(p,S.tk,ow,true);S.own[i].o=p.id;{const a=AN();if(a){a.st[p.id].take++;a.st[p.id].takeSum+=S.tk;a.st[ow.id].sold++;a.st[ow.id].soldSum+=S.tk;a.buys.push([S.round,p.id,i,S.tk,'t'])}}if(!p.bot)SFX.deal();else if(!ow.bot)SFX.coin();log(ow.name+' соглашается: '+cells[i].n.replace('­','')+' переходит к '+p.name+' за '+fmt(S.tk))}else log(ow.name+' отказывается продавать '+cells[i].n.replace('­',''));
 afterLand();render();if(p.bot&&waited)setTimeout(botAct,750)}
function askOwner(){const p=cur(),i=S.offer,ow=S.ps[S.own[i].o],c=cells[i];if(NET.on&&ow.id!==NET.me)return;
 $('mbody').innerHTML=`<h2>Предложение для ${esc(ow.name)}</h2><p><b>${esc(p.name)}</b> хочет купить вашу компанию <b>${esc(c.n.replace('­',''))}</b> за <b class="num">${fmt(S.tk)}</b>. Это в полтора раза дороже её цены.</p><p class="hint">Если согласитесь, деньги сразу поступят вам, а компания перейдёт к покупателю. Отрасль: ${G[c.g].n}.</p><div class="acts" style="margin-top:12px"><button class="gold" id="offOk">Продать за ${fmt(S.tk)}</button><button class="alt" id="offNo">Отказаться</button></div>`;
 $('modal').hidden=false;$('offOk').onclick=()=>dispatch({t:'offer',ok:true});$('offNo').onclick=()=>dispatch({t:'offer',ok:false})}
/* окно, ответа в котором ждёт игра (на этом устройстве): определяется по состоянию, а не по тому, что нарисовано */
function waiting(){if(!S||S.over)return null;const mine=q=>!!q&&!q.bot&&!q.out&&(!NET.on||q.id===NET.me);
 if(S.debts&&S.debts.length)return mine(S.ps[S.debts[0]])?['Вернуться к долгу',debtUI]:null;
 if(S.trq){const q=S.ps[S.trq.to];return mine(q)?['Вернуться к сделке',()=>tradeAsk(S.ps[S.trq.from],q,S.trq.T)]:null}
 if(S.phase==='auction')return S.au&&S.au.cur!==undefined&&S.ps.some(x=>!x.bot&&!x.out)?['Вернуться к аукциону',auDraw]:null;
 if(S.phase==='offer')return S.own[S.offer]&&mine(S.ps[S.own[S.offer].o])?['Вернуться к предложению',askOwner]:null;
 if(S.phase==='tele'&&myTurn())return['',teleUI];
 return null}
/* закрытие информационного окна: если игра ждёт ответа, возвращаем нужное окно */
function modalClose(){$('modal').hidden=true;const w=waiting();if(w){NET.mkey='';NET.on?netModal():w[1]()}}
/* auction */
function auStep(){return 10}
function auMax(q,i){const c=cells[i],v=value(i);const others=cells.filter(x=>x.g===c.g&&x.i!==i);const mine=others.filter(x=>S.own[x.i]&&S.own[x.i].o===q.id).length;const blocks=others.some(x=>S.own[x.i]&&S.own[x.i].o!==q.id);
 let k=.55+Math.random()*.35;if(mine)k+=mine===others.length?.7:.3;if(blocks&&!mine)k-=.15;if(S.price[i]<S.ipo[i]*.8)k+=.15;return Math.min(money(v*k),q.cash-(q.cash>400?120:40))}
function startAuction(i){const p=cur();const v=value(i),start=Math.max(10,Math.round(v*.5/10)*10);const ord=[];for(let k=1;k<=S.ps.length;k++){const q=S.ps[(p.id+k)%S.ps.length];if(!q.out&&q.cash>start)ord.push(q.id)}
 if(!ord.length)return false;S.au={i,bid:start-auStep(),lead:null,act:ord,k:0,feed:[],max:{}};ord.forEach(id=>{const q=S.ps[id];if(q.bot)S.au.max[id]=auMax(q,i)});S.phase='auction';log('Аукцион: '+cells[i].n.replace('­','')+', старт '+fmt(start));render();auNext();return true}
function auNext(){const A=S.au;if(!A)return;
 const live=A.act.filter(id=>id!==A.lead);if(!live.length||(A.lead===null&&!A.act.length))return auEnd();
 let id=A.act[A.k%A.act.length];if(id===A.lead){A.k++;id=A.act[A.k%A.act.length]}
 const q=S.ps[id],nb=A.bid+auStep();A.cur=id;auDraw();
 if(q.cash<nb){const A0=A;return setTimeout(()=>{if(S&&S.au===A0&&A0.cur===id)auPass(id)},350)}
 if(q.bot){const fast=!S.ps.some(x=>!x.bot&&!x.out);setTimeout(()=>{if(!S||S.au!==A)return;(nb<=A.max[id])?auRaise(id,nb):auPass(id)},fast?120:(A.lead===null?700:520+Math.random()*350))}}
function auRaise(id,amt){const A=S.au;A.bid=amt;A.lead=id;A.feed.push(S.ps[id].name+': '+fmt(amt));SFX.bid();A.k=A.act.indexOf(id)+1;saveGame();auNext()}
function auPass(id){const A=S.au;const j=A.act.indexOf(id);A.act.splice(j,1);A.feed.push(S.ps[id].name+': пас');if(A.k>j)A.k--;saveGame();auNext()}
function auEnd(){const A=S.au,i=A.i,c=cells[i];S.au=null;$('modal').hidden=true;
 if(A.lead!==null){const w=S.ps[A.lead];w.cash-=A.bid;S.own[i]={o:w.id,br:0};{const a=AN();if(a){a.st[w.id].auWon++;a.st[w.id].auSum+=A.bid;a.buys.push([S.round,w.id,i,A.bid,'a']);a.au.push([S.round,i,value(i),A.bid,w.id])}}SFX.gavel();if(!w.bot)setTimeout(SFX.deal,150);log('Продано! '+c.n.replace('­','')+' уходит к '+w.name+' за '+fmt(A.bid))}
 else{const a=AN();if(a)a.au.push([S.round,i,value(i),0,-1])}if(A.lead===null)log('На аукционе '+c.n.replace('­','')+' никто не купил');
 if(cur().out)return nextTurn();afterLand();if(alive().length<2)return over();render();if(cur().bot)setTimeout(botAct,750)}
function auDraw(){const A=S.au;if(!A)return;const humans=S.ps.filter(q=>!q.bot&&!q.out);if(!humans.length){$('modal').hidden=true;return}
 const c=cells[A.i],q=S.ps[A.cur],nb=A.bid+auStep(),me=!q.bot&&q.cash>=nb&&(!NET.on||q.id===NET.me);
 const ps=S.ps.filter(x=>!x.out).map(x=>`<span class="${A.lead===x.id?'lead':''}${A.act.includes(x.id)?'':' out'}" style="${A.cur===x.id?'outline:2px solid '+x.col:''}">${esc(x.name)}</span>`).join('');
 $('mbody').innerHTML=`<h2>Аукцион</h2><div class="au-lot"><div><b>${esc(c.n.replace('­',''))}</b><div class="hint">${G[c.g]?G[c.g].n:''} · цена банка ${fmt(value(A.i))}</div></div><div style="text-align:right"><div class="hint">${A.lead===null?'старт':'ставка'}</div><div class="au-bid num">${fmt(A.lead===null?nb:A.bid)}</div><div class="hint">${A.lead===null?'ставок пока нет':'лидер: '+esc(S.ps[A.lead].name)}</div></div></div>
 <div class="au-ps">${ps}</div><div class="au-feed">${A.feed.slice(-3).reverse().map(t=>`<div>${esc(t)}</div>`).join('')}</div>
 ${me?`<p><b>${esc(q.name)}</b>, ваш ход. Шаг ставки ${fmt(auStep())}. У вас ${fmt(q.cash)}.</p><div class="acts"><button class="gold" id="auUp">Ставлю ${fmt(nb)}</button>${q.cash>=nb+40?`<button class="alt" id="auUp5">Сразу ${fmt(nb+40)}</button>`:''}<button class="alt" id="auNo">Пас</button></div>`:`<p class="hint">${NET.on&&!q.bot?'Ждём ставку: ':'Думает '}${esc(q.name)}...</p><div class="au-bar run" style="--t:.6s"></div>`}`;
 $('modal').hidden=false;if(me){$('auUp').onclick=()=>dispatch({t:'bid',amt:nb});if($('auUp5'))$('auUp5').onclick=()=>dispatch({t:'bid',amt:nb+40});$('auNo').onclick=()=>dispatch({t:'pass'})}}
function debtUI(){if(!S||!S.debts||!S.debts.length)return;const p=S.ps[S.debts[0]];
 if(p.out||p.cash>=0){S.debts.shift();if(S.debts.length)return debtUI();if(!NET.on||p.id===NET.me)$('modal').hidden=true;if(cur().out&&S.phase!=='auction')return nextTurn();render();if(cur().bot&&S.phase!=='auction')setTimeout(botAct,600);return}
 if(NET.on&&p.id!==NET.me){saveGame();return}
 const rows=[];for(const[i,n]of Object.entries(p.sh))rows.push(`<div class="debt-row"><span>Акции ${esc(cells[i].n.replace('­',''))} (${n} шт.)</span><button class="alt" data-dsh="${i}">Продать +${fmt(n*S.price[i])}</button></div>`);
 for(const[i,o]of Object.entries(S.own)){if(o.o!==p.id)continue;const c=cells[i],nm=esc(c.n.replace('­',''));
  if(o.br)rows.push(`<div class="debt-row"><span>${nm}: ${o.br===5?'штаб-квартира':o.br+' фил.'}</span><button class="alt" data-dbr="${i}">Закрыть филиал +${fmt(G[c.g].b/2)}</button></div>`);
  else if(!o.m)rows.push(`<div class="debt-row"><span>${nm} <small style="color:var(--soft)">аренда ${fmt(rentOfSafe(+i))}</small></span><button class="gold" data-dmg="${i}">Заложить +${fmt(mgVal(+i))}</button></div>`)}
 $('mbody').innerHTML=`<h2>Не хватает денег</h2><p><b>${esc(p.name)}</b>, ваш долг <b class="num">${fmt(-p.cash)}</b>. Выберите сами, что продать или заложить.</p><p class="hint">Заложенная компания остаётся вашей, но не приносит аренду. Выкупить её можно позже за 55% цены. Филиалы банк покупает за полцены.</p><div class="dlist">${rows.join('')}</div><div class="acts" style="margin-top:12px"><button class="alt" id="dBust">Объявить банкротство</button></div>`;
 $('modal').hidden=false;
 $('mbody').querySelectorAll('[data-dsh]').forEach(b=>b.onclick=()=>dispatch({t:'dsh',i:+b.dataset.dsh}));
 $('mbody').querySelectorAll('[data-dbr]').forEach(b=>b.onclick=()=>dispatch({t:'dbr',i:+b.dataset.dbr}));
 $('mbody').querySelectorAll('[data-dmg]').forEach(b=>b.onclick=()=>dispatch({t:'dmg',i:+b.dataset.dmg}));
 $('dBust').onclick=()=>dispatch({t:'bankrupt'})}
/* trades */
const tradable=(q,i)=>{const o=S.own[i];if(!o||o.o!==q.id)return false;const c=cells[i];return!cells.some(x=>x.g===c.g&&S.own[x.i]&&S.own[x.i].br>0)};
function coVal(i){return S.own[i]&&S.own[i].m?money(value(i)/2):value(i)}
function botWorth(b,i,gain){const c=cells[i];const grp=cells.filter(x=>x.g===c.g);const mine=grp.filter(x=>x.i!=i&&S.own[x.i]&&S.own[x.i].o===b.id).length;
 let k=1+.25*mine;if(gain&&mine===grp.length-1)k=c.t==='p'?2.2:1.6;if(!gain&&mine===grp.length-1)k=c.t==='p'?2.4:1.6;return coVal(i)*k}
function giftRisk(b,to,i){const c=cells[i];const grp=cells.filter(x=>x.g===c.g&&x.i!=i);return grp.length&&grp.every(x=>S.own[x.i]&&S.own[x.i].o===to.id)?coVal(i)*(c.t==='p'?1.3:.5):0}
function botJudge(b,from,T){let get=T.mb,give=T.ma;T.b.forEach(i=>{get+=botWorth(b,i,true)});T.a.forEach(i=>{give+=botWorth(b,i,false)+giftRisk(b,from,i)});
 if(T.ma>b.cash)return{ok:false,need:0,why:'нет столько денег'};const need=Math.round((give*1.1-get)/10)*10;return{ok:need<=0,need}}
function tradeUI(p,q,T){T=T||{a:[],b:[],ma:0,mb:0};// a: companies q gives? -> keep: a = partner's companies to receive, b = mine to give
 const myC=Object.keys(S.own).map(Number).filter(i=>S.own[i].o===p.id),thC=Object.keys(S.own).map(Number).filter(i=>S.own[i].o===q.id);
 const it=(i,owner,arr,key)=>{const ok=tradable(owner,i),c=cells[i];return`<label class="tr-it${ok?'':' dis'}"><input type="checkbox" data-k="${key}" value="${i}" ${arr.includes(i)?'checked':''} ${ok?'':'disabled'}><span class="dot" style="background:${G[c.g].c}"></span>${esc(c.n.replace('­',''))}${S.own[i].m?' (залог)':''}<small>${ok?fmt(coVal(i)):'филиалы'}</small></label>`};
 $('mbody').innerHTML=`<h2>Сделка с ${esc(q.name)}</h2><div class="tr-cols"><div class="tr-col"><h3>Вы отдаёте</h3>${myC.map(i=>it(i,p,T.b,'b')).join('')||'<p class="hint">Компаний нет</p>'}<div class="tr-money">Деньги: $<input type="number" min="0" step="10" id="trMb" value="${T.mb}"> тыс.</div></div>
 <div class="tr-col"><h3>Вы получаете</h3>${thC.map(i=>it(i,q,T.a,'a')).join('')||'<p class="hint">Компаний нет</p>'}<div class="tr-money">Деньги: $<input type="number" min="0" step="10" id="trMa" value="${T.ma}"> тыс.</div></div></div>
 <p class="tr-sum" id="trSum"></p><p class="hint" id="trRes" style="color:var(--gold)">${esc(T.msg||'')}</p><p class="trn">${tradeNote()}</p><div class="acts" style="margin-top:10px"><button class="gold" id="trGo" ${tradesLeft()?'':'disabled'}>Предложить</button><button class="alt" id="trX">Отмена</button></div><p class="hint">Компании из отрасли, где открыты филиалы, обменивать нельзя: сначала закройте филиалы.</p>`;
 $('modal').dataset.kind='';$('modal').hidden=false;
 const read=()=>{T.a=[...$('mbody').querySelectorAll('[data-k=a]:checked')].map(x=>+x.value);T.b=[...$('mbody').querySelectorAll('[data-k=b]:checked')].map(x=>+x.value);T.ma=Math.max(0,Math.round((+$('trMa').value||0)/10)*10);T.mb=Math.max(0,Math.round((+$('trMb').value||0)/10)*10);
  const g=T.b.reduce((s,i)=>s+coVal(i),0)+T.mb,r=T.a.reduce((s,i)=>s+coVal(i),0)+T.ma;$('trSum').textContent='По ценам банка: отдаёте '+fmt(g)+', получаете '+fmt(r)+'.'};
 read();$('mbody').querySelectorAll('input').forEach(x=>x.oninput=read);
 $('trX').onclick=modalClose;
 $('trGo').onclick=()=>{read();if(!T.a.length&&!T.b.length&&!T.ma&&!T.mb)return;if(T.mb>p.cash){$('trRes').textContent='У вас нет '+fmt(T.mb)+' наличными.';return}if(T.ma>q.cash){$('trRes').textContent='У '+q.name+' только '+fmt(q.cash)+' наличными.';return}
  const send={t:'trade',to:q.id,T:{a:T.a,b:T.b,ma:T.ma,mb:T.mb}};
  if(NET.on&&!NET.host){dispatch(send);if(q.bot){NET.pend={q:q.id,T};$('trRes').textContent='Ждём ответа…';$('trGo').disabled=true}else $('modal').hidden=true;return}
  const r=dispatch(send);
  if(r&&(r.ok||r.pending&&NET.on))$('modal').hidden=true;else if(r&&r.msg){T.msg=r.msg;tradeUI(p,q,T)}}}
const tradesLeft=()=>Math.max(0,TRADE_LIMIT-(S.trades||0));
const tradeNote=()=>tradesLeft()?'Осталось сделок: '+tradesLeft():'Сделок в этот ход: '+TRADE_LIMIT+' из '+TRADE_LIMIT;
function proposeTrade(a){const p=cur(),q=S.ps[a.to],T=a.T;
 /* проверка здесь, а не только на кнопке: сюда же приходят действия гостей по сети */
 if(!tradesLeft()){const r={ok:false,msg:tradeNote()};if(NET.on)S.trRes={n:((S.trRes&&S.trRes.n)||0)+1,to:p.id,ok:false,msg:r.msg};render();return r}
 S.trades=(S.trades||0)+1;
 log(p.name+' предлагает сделку '+q.name);
 const note=r=>{if(NET.on)S.trRes={n:((S.trRes&&S.trRes.n)||0)+1,to:p.id,ok:r.ok,msg:r.msg||''};return r};
 if(q.bot){const j=botJudge(q,p,T);if(j.ok){doTrade(p,q,T);const r=note({ok:true});render();return r}
  log(q.name+' отклоняет сделку');SFX.pay();const r=note({ok:false,msg:q.name+(j.why?': '+j.why:' отказывается.'+(j.need>0&&j.need<=p.cash-T.mb?' Согласится, если добавите ещё '+fmt(j.need)+'.':' Нужно предложить больше.'))});render();return r}
 S.trq={from:p.id,to:q.id,T};if(NET.on){S.phase0=S.phase;S.phase='offer'}render();tradeAsk(p,q,T);return{pending:true}}
function tradeAnswer(ok){const Q=S.trq;if(!Q)return;delete S.trq;const p=S.ps[Q.from],q=S.ps[Q.to],T=Q.T;if(!NET.on||Q.to===NET.me)$('modal').hidden=true;
 if(ok){if(T.mb>p.cash||T.ma>q.cash||!T.a.every(i=>tradable(q,i))||!T.b.every(i=>tradable(p,i))){log('Сделка сорвалась: не хватает денег')}else doTrade(p,q,T)}else log(q.name+' отклоняет сделку');
 if(S.phase0){S.phase=S.phase0;delete S.phase0}
 render();if(Q.bot)setTimeout(botAct,700)}
function tradeDesc(T,from,to){const n=a=>a.map(i=>cells[i].n.replace('­','')).join(', ');const g=[],r=[];if(T.b.length)g.push(n(T.b));if(T.mb)g.push(fmt(T.mb));if(T.a.length)r.push(n(T.a));if(T.ma)r.push(fmt(T.ma));return{g:g.join(' и ')||'ничего',r:r.join(' и ')||'ничего'}}
function tradeAsk(p,q,T){if(NET.on&&q.id!==NET.me)return;const d=tradeDesc(T);
 $('mbody').innerHTML=`<h2>Предложение для ${esc(q.name)}</h2><p><b>${esc(p.name)}</b> предлагает сделку.</p><p>Вы получаете: <b>${esc(d.g)}</b></p><p>Вы отдаёте: <b>${esc(d.r)}</b></p><div class="acts" style="margin-top:12px"><button class="gold" id="taOk">Принять</button><button class="alt" id="taNo">Отказаться</button></div>`;
 $('modal').hidden=false;$('taOk').onclick=()=>dispatch({t:'tradeAns',ok:true});$('taNo').onclick=()=>dispatch({t:'tradeAns',ok:false})}
function doTrade(p,q,T){T.a.forEach(i=>{S.own[i].o=p.id});T.b.forEach(i=>{S.own[i].o=q.id});p.cash+=T.ma-T.mb;q.cash+=T.mb-T.ma;const d=tradeDesc(T);log('Сделка: '+p.name+' отдаёт '+d.g+', '+q.name+' отдаёт '+d.r);
 if(!p.bot||!q.bot)SFX.deal();const a=AN();if(a){a.st[p.id].trades=(a.st[p.id].trades||0)+1;a.st[q.id].trades=(a.st[q.id].trades||0)+1;a.tr=a.tr||[];a.tr.push([S.round,p.id,q.id,T.b,T.a,T.mb,T.ma])}}
function botOffer(b){if(!tradesLeft()||S.lastTr&&S.lastTr[b.id]>=S.round-2)return false;
 for(const g of Object.keys(G)){const grp=cells.filter(x=>x.g===g);const mine=grp.filter(x=>S.own[x.i]&&S.own[x.i].o===b.id);if(mine.length!==grp.length-1)continue;
  const miss=grp.find(x=>!S.own[x.i]||S.own[x.i].o!==b.id);if(!S.own[miss.i])continue;const ow=S.ps[S.own[miss.i].o];if(ow.bot||ow.out||!tradable(ow,miss.i))continue;
  const price=Math.round(coVal(miss.i)*(1.35+Math.random()*.4)/10)*10;if(b.cash-price<250)continue;
  S.trades=(S.trades||0)+1;S.lastTr=S.lastTr||{};S.lastTr[b.id]=S.round;const T={a:[miss.i],b:[],ma:0,mb:price};log(b.name+' предлагает '+ow.name+' купить '+cells[miss.i].n.replace('­','')+' за '+fmt(price));S.phase0=S.phase;S.phase='offer';S.trq={from:b.id,to:ow.id,T,bot:true};render();
  tradeAsk(b,ow,T);return true}
 return false}
function canBuild(p,i){const o=S.own[i],c=cells[i];return o&&o.o===p.id&&c.t==='p'&&o.br<5&&groupOwned(p,c.g)&&!cells.some(x=>x.g===c.g&&S.own[x.i]&&S.own[x.i].m)&&!(S.built&&S.built[i])&&p.cash>=G[c.g].b}
function build(p,i){const c=cells[i];S.built=S.built||{};if(S.built[i])return;S.built[i]=1;p.cash-=G[c.g].b;S.own[i].br++;log(p.name+(S.own[i].br===5?' строит штаб-квартиру ':' открывает филиал ')+c.n.replace('­',''))}
function sellBr(p,i){const c=cells[i];if(!S.own[i]||!S.own[i].br)return;S.own[i].br--;p.cash+=G[c.g].b/2;log(p.name+' закрывает филиал '+c.n.replace('­',''))}
function sellCo(p,i){p.cash+=money(value(i)/2);delete S.own[i];log(p.name+' продаёт '+cells[i].n.replace('­','')+' банку')}
function trade(p,i,n){const pr=S.price[i];if(n>0){n=Math.min(n,Math.floor(money(p.cash)/pr));if(n<=0)return;p.cash-=money(n*pr);p.sh[i]=(p.sh[i]||0)+n}else{n=Math.min(-n,p.sh[i]||0);if(!n)return;p.cash+=money(n*pr);p.sh[i]-=n;if(!p.sh[i])delete p.sh[i]}}
function tick(){const tr={};Object.keys(G).forEach(g=>tr[g]=(Math.random()-.5)*.06);
 for(const i of OWN){S.prev[i]=S.price[i];const o=S.own[i];const d=tr[cells[i].g]+(Math.random()-.5)*.1+(o?o.br*.005:0)+(S.ipo[i]-S.price[i])/S.ipo[i]*.03;S.price[i]=Math.max(S.ipo[i]*.25,S.price[i]*(1+d))}}
function nextTurn(){if(S.over)return;S.again=false;S.dbl=0;const prev=S.turn;do S.turn=(S.turn+1)%S.ps.length;while(S.ps[S.turn].out);
 if(S.turn<=prev){anSnap();S.round++;if(S.round%3===0)anArchive(false);if(S.limit&&S.round>S.limit)return over();if((S.round-1)%ROTATE_EVERY===0&&alive().length>1)rotateRound();newsAdd()}
 if(alive().length<2)return over();const np=S.ps[S.turn];if(np.frozen){np.frozen=false;log(np.name+' заморожен и пропускает ход');return nextTurn()}S.phase='roll';startTurn()}
function startTurn(){const p=cur();p.x2=false;S.built={};S.trades=0;if(alive().length<2)return over();if(S.ps.some(q=>!q.bot)&&!S.ps.some(q=>!q.bot&&!q.out))return over();if(p.out)return nextTurn();if(!S.msg.startsWith(p.name))S.msg='Ходит '+p.name;render();if(p.bot)setTimeout(botAct,750)}

/* bots */
function botAct(){if(!S||S.over||S.phase==='offer'||S.phase==='auction'||(S.debts&&S.debts.length))return;const p=cur();if(!p||!p.bot||rolling)return;
 /* после быстрого аукциона цепочек таймеров бывает две: ждём одним таймером и не передаём ход дважды */
 if(botAct.end)return;
 if(tapeWait()||fxWait()){clearTimeout(botAct.w);botAct.w=setTimeout(botAct,150);return}
 if(S.phase==='audit'){const t=alive().filter(q=>q!==p).sort((a,b)=>b.cash-a.cash)[0];if(t)audit(p,t);afterLand();if(alive().length<2)return over();render();return setTimeout(botAct,750)}
 if(S.phase==='tele'){const T=teleTargets(p);const tg=T.filter(i=>OWN.includes(i)&&!S.own[i]&&value(i)<=p.cash-100).sort((a,b)=>cells[b].cost-cells[a].cost)[0];if(tg!==undefined)teleport(p,tg);else{log(p.name+' остаётся на месте');afterLand()}if(alive().length<2)return over();render();return setTimeout(botAct,750)}
 if(S.phase==='roll'){if(p.cards.includes('law')&&!p.shield)useCard(p,'law');if(p.cards.includes('x2')&&Object.values(S.own).filter(o=>o.o===p.id).length>=3)useCard(p,'x2');if(p.cards.includes('frz')){const t=alive().filter(q=>q!==p).sort((a,b)=>worth(b)-worth(a))[0];if(t)useCard(p,'frz',t.id)}if(p.jail&&p.free){p.free--;p.jail=0;log(p.name+' использует карточку «Аудит пройден»')}else if(p.jail&&p.cash>500){p.jail=0;log(p.name+' платит '+fmt(50)+' и выходит с проверки');pay(p,50)}render();return spin(false,(x,y)=>{roll(false,x,y);if(alive().length<2)return over();render();setTimeout(botAct,750)})}
 else if(S.phase==='take'){const i=S.offer,c=cells[i];const completes=cells.filter(x=>x.g===c.g&&x.i!==i).every(x=>S.own[x.i]&&S.own[x.i].o===p.id);take(completes||(p.cash-S.tk>400&&Math.random()<.5))}
 else if(S.phase==='buy'){const i=S.offer,cost=value(i),c=cells[i];const completes=cells.filter(x=>x.g===c.g&&x.i!==i).every(x=>S.own[x.i]&&S.own[x.i].o===p.id);buy(p.cash-cost>=(completes?40:150)||(S.price[i]<S.ipo[i]*.8&&p.cash-cost>60))}
 else{if(botOffer(p))return;botManage(p);render();botAct.end=setTimeout(()=>{botAct.end=0;if(S)nextTurn()},650);return}
 if(alive().length<2)return over();render();setTimeout(botAct,750)}
function botManage(p){for(const[i,o]of Object.entries(S.own))if(o.o===p.id&&o.m&&p.cash-umVal(+i)>=350)unmortgage(p,+i);
 for(const[i,n]of Object.entries(p.sh))if(S.price[i]>S.ipo[i]*1.3||p.cash<120){trade(p,+i,-n);log(p.name+' продаёт '+n+' акц. '+cells[i].n.replace('­',''))}
 let guard=0;for(;guard<20;guard++){const opts=OWN.filter(i=>canBuild(p,i)&&p.cash-G[cells[i].g].b>=250).sort((a,b)=>S.own[a].br-S.own[b].br);if(!opts.length)break;build(p,opts[0])}
 if(p.cash>700){const cheap=OWN.filter(i=>S.price[i]<S.ipo[i]*.85).sort((a,b)=>S.price[a]/S.ipo[a]-S.price[b]/S.ipo[b]);if(cheap.length){const i=cheap[0],n=Math.floor(p.cash*.15/S.price[i]);if(n>0){trade(p,i,n);log(p.name+' покупает '+n+' акц. '+cells[i].n.replace('­',''))}}}}

/* render */
const CPTS={0:[[.28,0],[1,0],[1,1],[0,1],[0,.28]],12:[[0,0],[.72,0],[1,.28],[1,1],[0,1]],24:[[0,0],[1,0],[1,.72],[.72,1],[0,1]],36:[[0,0],[1,0],[1,1],[.28,1],[0,.72]]};
function roundPath(P,r){const n=P.length;let d='';for(let k=0;k<n;k++){const p0=P[(k+n-1)%n],p1=P[k],p2=P[(k+1)%n];const l1=Math.hypot(p0[0]-p1[0],p0[1]-p1[1]),l2=Math.hypot(p2[0]-p1[0],p2[1]-p1[1]);const rr=Math.min(r,l1/2,l2/2);const a=[p1[0]+(p0[0]-p1[0])*rr/l1,p1[1]+(p0[1]-p1[1])*rr/l1],b=[p1[0]+(p2[0]-p1[0])*rr/l2,p1[1]+(p2[1]-p1[1])*rr/l2];d+=(k?'L':'M')+a[0].toFixed(1)+' '+a[1].toFixed(1)+'Q'+p1[0].toFixed(1)+' '+p1[1].toFixed(1)+' '+b[0].toFixed(1)+' '+b[1].toFixed(1)}return d+'Z'}
const FLIP={24:[0,0],36:[1,0],12:[0,1],0:[1,1]};
function cornerClipMobile(el,id){const b=$('board'),B=el.getBoundingClientRect().width;if(!B)return;
 const c1=$('c22').getBoundingClientRect().width,gap=parseFloat(getComputedStyle(b).columnGap)||1,[fx,fy]=FLIP[id];
 /* arc runs from the inner edge of the neighbouring column cell (on the tile edge) to the inner edge of the neighbouring row cell; radius = B - c1 */
 const rho=B-c1,f=n=>n.toFixed(2);b.style.setProperty('--rp',(rho-gap).toFixed(2)+'px');
 const X=x=>fx?B-x:x,Y=y=>fy?B-y:y,sw=(fx!==fy)?1:0;
 el.style.clipPath=`path('M${f(X(0))} ${f(Y(0))}L${f(X(B))} ${f(Y(0))}L${f(X(B))} ${f(Y(B-rho))}A${f(rho)} ${f(rho)} 0 0 ${sw} ${f(X(B-rho))} ${f(Y(B))}L${f(X(0))} ${f(Y(B))}Z')`;
 el.style.setProperty('--tx',f(X(B*.5))+'px');el.style.setProperty('--ty',f(Y(B*.58))+'px')}
function cornerClip(){if(S&&FX.S===S&&$('fxl')){bldDraw();if(!Object.keys(FX.run).length)fxTokens()}for(const id of [0,12,24,36]){const el=$('c'+id);if(!el)continue;if(MQ.matches){cornerClipMobile(el,id);continue}const w=el.clientWidth,h=el.clientHeight;if(!w)continue;const r=7;el.style.clipPath=`path('${roundPath(CPTS[id].map(([x,y])=>[x*w,y*h]),r)}')`}}
const cornerRO=new ResizeObserver(()=>{b3dSet();cornerClip()});
function b3dSet(){const b=$('board'),on=innerWidth>=900&&!MQ.matches&&b.offsetWidth>=640;if(document.body.classList.contains('b3d')===on)return;document.body.classList.toggle('b3d',on);cornerClip()}
const rowOf=i=>i<=12?14:i<24?26-i:i<=36?1:i-34;
const shade=(hex,k)=>{const n=parseInt(hex.slice(1),16),f=c=>Math.round(k<0?c*(1+k):c+(255-c)*k);return'rgb('+f(n>>16)+','+f(n>>8&255)+','+f(n&255)+')'};
const lift=i=>S&&S.own[i]&&!MQ.matches?2+S.own[i].br*1.2:0;
function fullPos(i){if(i<12)return'14/'+(14-i)+'/16/'+(15-i);if(i<24)return(26-i)+'/1/'+(27-i)+'/3';if(i<36)return'1/'+(i-22)+'/3/'+(i-21);return(i-34)+'/14/'+(i-33)+'/16'}
const LS=matchMedia('(orientation:landscape) and (max-height:520px)'),MQ=matchMedia('(max-width:600px), (orientation:portrait) and (max-width:700px), (orientation:landscape) and (max-height:520px)'),TP=matchMedia('(orientation:portrait) and (max-width:700px)');
/* ===== лента: вид поля для телефона в вертикали. Только отображение, всё берётся из S ===== */
let VIEW='tape';try{if(localStorage.getItem('bm-view')==='field')VIEW='field'}catch(e){}
/* телефон горизонтально: лента занимает место квадратного поля */
const TL=matchMedia('(orientation:landscape) and (max-height:500px) and (max-width:999.98px) and (pointer:coarse)');
const tapeOn=()=>(TP.matches||TL.matches)&&VIEW==='tape';
const TW=104,TH=50;/* шаг клетки в ленте и половина её ширины */
const TAPE={S:null,i:-1,key:'',until:0,t0:0,timer:0,h:[],m:[]};
const tapeMoving=()=>tapeOn()&&document.body.classList.contains('tmoving');
/* бот не ходит дальше, пока лента не доехала и клетку не успели увидеть */
const tapeWait=()=>tapeOn()&&Date.now()<Math.min(TAPE.until+450,TAPE.t0+1500);
const miniPos=i=>i<=12?'13/'+(13-i):i<=24?(25-i)+'/1':i<=36?'1/'+(i-23):(i-35)+'/13';
const VSW=document.createElement('div');VSW.id='vsw';VSW.setAttribute('role','group');VSW.setAttribute('aria-label','Вид поля');
VSW.innerHTML='<span>Вид:</span><button type="button" data-view="tape">Лента</button><button type="button" data-view="field">Поле</button>';
VSW.onclick=e=>{e.stopPropagation();/* переключатель лежит поверх миникарты: нажатие не должно выбрать клетку */
 const b=e.target.closest('button');if(!b||b.dataset.view===VIEW)return;VIEW=b.dataset.view;try{localStorage.setItem('bm-view',VIEW)}catch(x){}mobSel=null;relayout()};
function tapeBuild(){let v=$('tapeview');if(v)return v;v=document.createElement('div');v.id='tapeview';
 v.innerHTML='<div id="mini">'+cells.map(c=>'<i data-m="'+c.i+'" style="grid-area:'+miniPos(c.i)+'"></i>').join('')+'<div id="mmid"><div id="mrnd"></div><div id="tdice"></div></div></div><div id="tape"><div id="ttrack">'+[0,1,2].map(k=>cells.map(c=>'<div class="tc" data-i="'+c.i+'" style="left:'+((k*48+c.i)*TW)+'px"></div>').join('')).join('')+'</div></div>';
 const look=i=>{if(!S)return;mobSel=i;render()};
 v.querySelector('#ttrack').onclick=e=>{const el=e.target.closest('.tc');if(el)look(+el.dataset.i)};
 /* по миникарте попадать трудно, поэтому берём ближайшую к пальцу клетку */
 v.querySelector('#mini').onclick=e=>{if(e.target.closest('#mmid'))return;let best=0,d=1e9;v.querySelectorAll('[data-m]').forEach(el=>{const r=el.getBoundingClientRect(),q=Math.hypot(r.left+r.width/2-e.clientX,r.top+r.height/2-e.clientY);if(q<d){d=q;best=+el.dataset.m}});look(best)};
 return v}
/* расстановка при смене ориентации или вида */
function tapePlace(){const b=$('board'),t=document.querySelector('.turn'),mid=b.querySelector('.mid'),cc=$('ccard'),v=tapeBuild(),on=tapeOn();
 if(!v.isConnected)b.before(v);
 document.body.classList.toggle('tape',on);
 const slot=v.querySelector('#tdice'),d=on?(mid.querySelector('.dice')||slot.querySelector('.dice')):(slot.querySelector('.dice')||mid.querySelector('.dice'));
 /* в вертикали карточка уезжает в нижний лист, в горизонтали остаётся в правой колонке */
 if(on&&TP.matches){if(cc.parentNode!==t)t.prepend(cc)}else if(cc.closest('.turn'))b.after(cc);
 if(on){if(d.parentNode!==slot){slot.innerHTML='';slot.appendChild(d)}v.querySelector('#mmid').appendChild(VSW)}
 else{if(d.parentNode!==mid)mid.insertBefore(d,$('msg'));if(TP.matches||TL.matches)mid.appendChild(VSW);else VSW.remove();
  tapeHopEnd();clearTimeout(TAPE.timer);TAPE.until=0;document.body.classList.remove('tmoving')}
 for(const x of VSW.querySelectorAll('button')){x.classList.toggle('on',x.dataset.view===VIEW);x.setAttribute('aria-pressed',x.dataset.view===VIEW)}
 const mode=on?(TL.matches?'land':'port'):'';if(mode!==TAPE.mode){TAPE.mode=mode;TAPE.S=null}}
function tapeCell(c){const o=S.own[c.i],tk=S.ps.filter(q=>!q.out&&q.pos===c.i),cur_=cur();
 const tok=tk.length?'<div class="ttok">'+tk.map(q=>'<u class="tk'+(q===cur_?' me':'')+(TFLY.id===q.id?' away':'')+'" data-p="'+q.id+'" style="--pc:'+q.col+'">'+tokPic(tokenOf(q),q.col,initial(q))+'</u>').join('')+'</div>':'';
 if(!c.g){const k=CORNER[c.t],name=k?k.n:c.t==='news'?'Новости':c.t==='case'?'Случай':c.amt>150?'Налог':'Роскошь',
   sub=c.t==='tax'?'−'+fmt(c.amt):c.t==='go'?'+'+fmt(200):k?k.s:c.t==='news'?'событие рынка':'бизнес-карточка';
  return'<div class="tsp">'+iconSvg(c.t)+'<b>'+name+'</b><small>'+sub+'</small></div>'+tok}
 const[main,sub]=c.n.split(' ('),ow=o?S.ps[o.o]:null;
 return'<i class="ts" style="background:'+G[c.g].c+'"></i><b class="'+(main.replace(/\u00ad/g,'').length>10?'lng':'')+'">'+esc(main)+'</b>'+(sub?'<small>'+esc(sub.replace(')',''))+'</small>':'')
  +'<span class="tbd">'+bldBox(c.i)+'</span><span class="tpz">'+(o?(o.m?'залог':'<em>аренда</em>'+fmt(rentOfSafe(c.i))):'<em>цена</em>'+fmt(value(c.i)))+'</span>'
  +'<span class="town">'+(ow?'<i style="background:'+ow.col+'"></i>'+esc(ow.name):'свободна')+'</span>'
  +'<span class="tbr">'+(o&&o.br?(o.br===5?'штаб-квартира':'филиалов: '+o.br):'')+'</span>'+tok}
function tapeSync(p){if(!tapeOn()||!$('tapeview'))return;
 const fresh=TAPE.S!==S;if(fresh){TAPE.S=S;TAPE.h=[];TAPE.m=[];TAPE.i=-1;TAPE.key='';TAPE.until=0;clearTimeout(TAPE.timer);document.body.classList.remove('tmoving')}
 const track=$('ttrack'),kids=track.children,mini=$('mini').children,sel=mobSel!==null?mobSel:p.pos,tg=S.phase==='tele'&&myTurn()?teleTargets(p):[];
 for(const c of cells){const i=c.i,o=S.own[i],html=tapeCell(c),cls='tc'+(c.g?'':' sp'+(CORNER[c.t]?' corner':''))+(o?' own':'')+(o&&o.m?' mg':'')+(i===sel?' sel':'')+(tg.includes(i)?' tgt':'');
  const key=cls+html+(o?S.ps[o.o].col:'');if(TAPE.h[i]!==key){TAPE.h[i]=key;for(let k=0;k<3;k++){const el=kids[k*48+i];el.className=cls;el.innerHTML=html;el.style.setProperty('--oc',o?S.ps[o.o].col:'transparent')}}
  const tk=S.ps.filter(q=>!q.out&&q.pos===i),mk=(i===sel?'1':'')+(tg.includes(i)?'2':'')+(o?S.ps[o.o].col:'')+tk.map(q=>q.col+(q===p?'*':'')).join();
  if(TAPE.m[i]!==mk){TAPE.m[i]=mk;const el=mini[i];el.className=(CORNER[c.t]?'corner ':'')+(i===sel?'sel ':'')+(tg.includes(i)?'tgt':'');
   el.style.background=c.g?G[c.g].c:'';el.style.setProperty('--oc',o?S.ps[o.o].col:'transparent');
   el.innerHTML=tk.map((q,n)=>'<b class="'+(q===p?'me':'')+(TFLY.id===q.id?' away':'')+'" data-p="'+q.id+'" style="background:'+q.col+';--n:'+(n-(tk.length-1)/2)+'"></b>').join('')}}
 if(!$('mtot'))$('mrnd').textContent=$('rnd').textContent;
 const key=p.id+':'+p.pos,real=mobSel===null&&TAPE.key!==key;TAPE.key=key;
 if(sel!==TAPE.i){TAPE.i=sel;tapeGo(sel,fresh,real&&!fresh)}}
const TFLY={id:null,els:[],to:0};
function tapeHopEnd(){if(TFLY.id===null)return;const id=TFLY.id;TFLY.id=null;TFLY.els.forEach(e=>e.remove());TFLY.els=[];fxReveal(id)}
function tapeStop(){tapeHopEnd();const t=$('ttrack');clearTimeout(TAPE.timer);TAPE.until=0;document.body.classList.remove('tmoving');if(t){t.style.transition='none';t.style.transform='translateX('+(-((48+TFLY.to)*TW+TH))+'px)'}}
/* моменты, когда лента проезжает очередную клетку: обращаем кривую замедления */
function easeTimes(n){const B=(t,a,b)=>3*(1-t)*(1-t)*t*a+3*(1-t)*t*t*b+t*t*t,out=[0];for(let k=1;k<n;k++){let lo=0,hi=1;for(let j=0;j<24;j++){const m=(lo+hi)/2;B(m,.65,1)<k/n?lo=m:hi=m}out.push(Math.max(out[k-1]+.001,B(lo,.15,.25)))}out.push(1);return out}
function tapeHop(q,d,ms){tapeHopEnd();const box=$('tape');if(!box)return;let f=$('tfly');if(!f){f=document.createElement('div');f.id='tfly';box.appendChild(f)}
 const sh=document.createElement('i'),tk=document.createElement('u');sh.className='fsh';sh.style.cssText='width:24px;height:12px';tk.className='tk';tk.style.cssText='width:24px;--pc:'+q.col;tk.innerHTML=tokPic(tokenOf(q),q.col,initial(q));f.append(sh,tk);
 const n=Math.max(1,Math.min(24,Math.abs(d))),at=easeTimes(n),T=[],G=[];for(let k=0;k<n;k++){const mid=(at[k]+at[k+1])/2;T.push({transform:'translateY(0) scale(1)',offset:at[k],easing:'ease-out'},{transform:'translateY(-34px) scale(1.2)',offset:mid,easing:'ease-in'});G.push({transform:'scale(1)',offset:at[k]},{transform:'scale(.55)',offset:mid})}
 T.push({transform:'translateY(0) scale(1)',offset:1});G.push({transform:'scale(1)',offset:1});tk.animate(T,{duration:ms,fill:'forwards'});sh.animate(G,{duration:ms,fill:'forwards'});
 TFLY.id=q.id;TFLY.els=[sh,tk]}
/* прокрутка кратчайшим путём; новый приказ перебивает старый с того места, где лента сейчас */
function tapeGo(i,jump,real){const t=$('ttrack'),at=v=>'translateX('+(-(v*TW+TH))+'px)';
 if(jump||matchMedia('(prefers-reduced-motion:reduce)').matches){t.style.transition='none';t.style.transform=at(48+i);return}
 const m=getComputedStyle(t).transform,now=m&&m!=='none'?(-new DOMMatrix(m).m41-TH)/TW:48+i,base=((now%48)+48)%48+48;
 let d=((i-base)%48+48)%48;if(d>24)d-=48;
 const ms=Math.round(800+600*Math.min(Math.abs(d),12)/12);
 t.style.transition='none';t.style.transform=at(base);void t.offsetWidth;
 t.style.transition='transform '+ms+'ms cubic-bezier(.15,.65,.25,1)';t.style.transform=at(base+d);
 if(!real)return;
 TAPE.t0=Date.now();TAPE.until=TAPE.t0+ms;TFLY.to=i;document.body.classList.add('tmoving');clearTimeout(TAPE.timer);
 const q=cur();if(FX.new[q.id]&&q.pos===i){tapeHop(q,d,ms);document.querySelectorAll('.ttok [data-p="'+q.id+'"],#mini b[data-p="'+q.id+'"]').forEach(e=>e.classList.add('away'))}
 TAPE.timer=setTimeout(()=>{tapeHopEnd();document.body.classList.remove('tmoving');if(S&&!S.over)render()},ms)}
function mapMob(g,corner){let n=g.split('/').map(x=>parseInt(x));if(n.length===2)n=[n[0],n[1],n[0]+1,n[1]+1];const T=j=>j<=2?j:j<=13?j+1:j===14?16:17;
 const ax=(a,e)=>corner?(a===1?[1,4]:[15,18]):[T(a),T(e-1)+1];const[rs,re]=ax(n[0],n[2]),[cs,ce]=ax(n[1],n[3]);return rs+'/'+cs+'/'+re+'/'+ce}
function placeMobile(fresh){const b=$('board');
 {const cc=$('ccard');if(cc&&cc.closest('.turn'))b.after(cc);if(fresh&&$('tdice'))$('tdice').innerHTML=''}
 b.querySelectorAll('.c,.lane').forEach(el=>{if(el.dataset.ga===undefined)el.dataset.ga=el.style.gridArea;el.style.gridArea=MQ.matches?mapMob(el.dataset.ga,el.classList.contains('corner')):el.dataset.ga});
if(fresh)document.querySelectorAll('.turn,.log').forEach(e=>{if(!b.contains(e))e.remove()});
 let ml=$('mlog');if(!ml){ml=document.createElement('div');ml.id='mlog';b.after(ml);const ps=document.createElement('div');ps.id='psum';ml.after(ps);const cc=document.createElement('div');cc.id='ccard';b.after(cc);cc.onclick=e=>{const b=e.target.closest('button');if(!b||!S)return;const p=cur();if(b.dataset.act==='back'){mobSel=null;render()}else if(b.dataset.act==='trade'){tradeUI(p,S.ps[+b.dataset.pl])}}}
 const t=document.querySelector('.turn'),l=$('log'),mid=b.querySelector('.mid');if(!t||!l||!mid)return;
 {const sb=$('sndBtn');(MQ.matches?ml:$('sndSlot')).appendChild(sb);sndLabel()}
 l.onclick=e=>{if(MQ.matches||e.target.closest('.logh'))logWindow(0)};
 if(MQ.matches){t.classList.add('dock');(LS.matches?b.parentNode:document.body).appendChild(t);if(!t._ro){t._ro=new ResizeObserver(()=>document.documentElement.style.setProperty('--dock',t.offsetHeight+'px'));t._ro.observe(t)}ml.appendChild(l)}else{t.classList.remove('dock');mid.appendChild(t);mid.appendChild(l)}
 tapePlace();mePlace()}
function relayout(){if($('board')&&$('board').firstChild){for(const id of Object.keys(FX.run)){fxStop(id);fxReveal(id)}placeMobile();b3dSet();cornerClip();if(typeof S!=='undefined'&&S)render()}}
MQ.addEventListener('change',relayout);LS.addEventListener('change',relayout);TP.addEventListener('change',relayout);TL.addEventListener('change',relayout);
{let t=0;const later=()=>{clearTimeout(t);t=setTimeout(relayout,150)};addEventListener('resize',later);addEventListener('orientationchange',later)}
$('mnav').onclick=e=>{const k=e.target.closest('button');if(!k||!k.dataset.tab)return;newsOpen(false);document.body.dataset.tab=k.dataset.tab;[...$('mnav').children].forEach(x=>x.classList.toggle('on',x===k));scrollTo(0,0);cornerClip()};
function buildBoard(){preloadGame();$('board').innerHTML=cells.map(c=>{const sp=['news','case','tax'].includes(c.t);const pos=cellPos(c.i);return(c.i%12?`<div class="lane${side(c.i)==='l'||side(c.i)==='r'?' v':''}${sp?' sp sp-'+c.t:''}" id="l${c.i}" style="grid-area:${lanePos(c.i)}" data-i="${c.i}"></div>`:'')+`<div class="c ${side(c.i)==='corner'?'corner':'side-'+side(c.i)}${sp?' spc t-'+c.t:''}" id="c${c.i}" style="grid-area:${pos}" data-i="${c.i}"></div>`}).join('')+`<div class="mid"><h1>Бизнес Мир 2.0</h1><div class="sub" id="rnd"></div><div class="cinfo"><div class="cbar"><i id="cbar"></i></div><div class="clead" id="clead"></div></div><div class="dice" id="dice"><div class="die" id="d0"></div><div class="die" id="d1"></div></div><div class="msg" id="msg"></div><div class="turn"><b id="turnT"></b><div class="acts" id="acts"></div><p id="hint"></p></div><div class="log" id="log"></div></div><div class="bxl" id="bxl"></div><div class="fxl" id="fxl"></div>`;
 placeMobile(1);b3dSet();cornerClip();cornerRO.observe($('board'));$('board').onclick=e=>{const el=e.target.closest('.c,.lane');if(!el)return;if(S&&S.phase==='tele'&&myTurn()){const i=+el.dataset.i;if(!teleTargets(cur()).includes(i)){S.msg='Можно выбрать только подсвеченные клетки';return render()}return dispatch({t:'tele',i})}if(MQ.matches){mobSel=+el.dataset.i;return render()}card(+el.dataset.i)}}
const PIPS={0:[],1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
function sndLabel(){const b=document.getElementById('sndBtn');if(!b)return;b.setAttribute('aria-label','Звук: '+(snd?'вкл':'выкл'));
 if(matchMedia('(max-width:600px), (orientation:portrait) and (max-width:700px), (orientation:landscape) and (max-height:520px)').matches)b.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/>'+(snd?'<path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/>':'<path d="M16 9l5 6M21 9l-5 6"/>')+'</svg>';
 else b.textContent='Звук: '+(snd?'вкл':'выкл')}
function saveGame(){if(NET.on){if(NET.host)netPublish();setTimeout(netModal,0);return}try{if(S&&!S.fameDone)localStorage.setItem('bm-save',JSON.stringify({v:1,pub:PUBLIC_NAMES,t:Date.now(),S,cells:cells.map(c=>{const b=c.b||c;return[b.n,c.rn,c.pn,b.rv,!!c.fresh]})}))}catch(e){}}
function clearSave(){if(NET.on)return;try{localStorage.removeItem('bm-save')}catch(e){}}
const AB={'Starbucks':'SBX','McDonald’s':'MCD','Airbnb':'ABN','Pepsi':'PEP','Nestlé':'NES','Coca-Cola':'KO','Adidas':'ADS','Nike':'NKE','Intel':'INT','Zara':'ITX','Take-Two':'TTW','Booking':'BKG','Nintendo':'NTD','Sony':'SNY','Spotify':'SPT','AMD':'AMD','Netflix':'NFX','Meta':'MET','Mercedes-Benz':'MBG','Toyota':'TM','Tesla':'TSL','Uber':'UBR','PDD':'PDD','Alibaba':'BAB','NVIDIA':'NVD','Amazon':'AMZ','LG':'LG','Xiaomi':'XMI','Samsung':'SMS','Microsoft':'MSF','SpaceX':'SPX','Google':'GGL','Apple':'AAP','OpenAI':'OAI','Anthropic':'ANT'};
if(PUBLIC_NAMES)Object.values(PUB).forEach(([n,t])=>AB[n]=t);
const CORNER={go:{n:'Старт',s:'+$200 000 за круг',r:'За каждый проход: $200 000 и новый приём (не больше трёх).'},
 jail:{n:'Проверка',s:'богатый платит 10%',r:'Самый богатый платит 10% наличных. Арест за три дубля: выход по дублю или за $50 000.'},
 park:{n:'Мальдивы',s:'12 клеток на выбор',r:'Перелёт на одну из 12 случайных клеток поля. Можно и остаться.'},
 gojail:{n:'Донос',s:'сопернику −15%',r:'Выберите соперника: штраф 15% наличных, минимум $20 000.'}};
const ICON={go:'<path d="M20 12H5M11 5l-7 7 7 7"/>',
 jail:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>',
 news:'<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M8 9h8M8 12h8M8 15h5"/>',
 case:'<rect x="4.5" y="4.5" width="15" height="15" rx="3"/><path d="M9 9h.01M15 9h.01M12 12h.01M9 15h.01M15 15h.01"/>',
 tax:'<path d="M6 18L18 6"/><circle cx="8" cy="8" r="2"/><circle cx="16" cy="16" r="2"/>',
 park:'<path d="M12 2.5c1 0 1.6 1 1.6 2.2V9l7.4 4.6v2.2l-7.4-2.3v4.8l2.4 1.8v1.600l-4-1.2-4 1.200v-1.600l2.4-1.8v-4.800L3 15.8v-2.200L10.400 9V4.7c0-1.200.6-2.2 1.600-2.200z"/>',
 gojail:'<path d="M4 10v4h3l9 5V5l-9 5zM7 14l1.5 6H11l-1-5.500M19.5 9.500a4 4 0 010 5"/>'};
function abbrMap(){const key=cells.map(c=>c.n).join('|');if(abbr._k===key)return abbr._m;const used=new Set(),m={};
 for(const c of cells){if(!c.g)continue;const main=c.n.replace(/\u00ad/g,'').split(' (')[0],real=PUBLIC_NAMES||c.n===c.rn0;let cand=real&&AB[main]?AB[main]:null;
  if(!cand||used.has(cand)){const L=main.replace(/[^A-Za-zА-Яа-я0-9]/g,'').toUpperCase(),opts=[L.slice(0,3),L[0]+L.slice(2,4),L[0]+L[1]+L.slice(3,4),L[0]+L.slice(-2)];cand=opts.find(x=>x.length>=2&&!used.has(x))||(L.slice(0,2)+(used.size%10))}
  used.add(cand);m[c.i]=cand}
 abbr._k=key;abbr._m=m;return m}
function abbr(c){if(!c.g)return'';return cellInfo(c.i).code||abbrMap()[c.i]||''}
function iconSvg(t){return ICON[t]?'<svg viewBox="0 0 24 24" aria-hidden="true">'+ICON[t]+'</svg>':''}
let mobSel=null;
function cmoney(v){return '$'+(v>=1000?(Math.round(v/100)/10).toString().replace('.',',')+'M':v+'K')}
function rentFree(i,p){if(S.own[i])return rentOfSafe(i);S.own[i]={o:p.id,br:0,m:false};try{return rentOfSafe(i)}catch(e){return 0}finally{delete S.own[i]}}
/* подробности компании: кто владеет, таблица аренды, залог и филиал, отрасль */
function cardInfo(i,p){const c=cells[i],o=S.own[i],ow=o?S.ps[o.o]:null,grp=cells.filter(x=>x.g===c.g),who=o?o.o:p.id,n=grp.filter(x=>S.own[x.i]&&S.own[x.i].o===who).length,f=factor(i);
 const own='<div class="ow">'+(ow?'<i style="background:'+ow.col+'"></i><b>'+esc(ow.name)+'</b><span>'+(o.m?'в залоге, аренды нет':c.t==='ut'?'аренда по кубикам':'аренда '+fmt(rentOfSafe(i)))+'</span>':'<b>Свободна</b><span>цена покупки '+fmt(value(i))+'</span>')+'</div>';
 const prog='<div class="pg">'+(ow?'У владельца '+n+' из '+grp.length+' компаний этой отрасли':(myTurn()?'У вас ':esc(p.name)+': ')+n+' из '+grp.length+' компаний этой отрасли')+'</div>';
 const full=!!ow&&c.t==='p'&&groupOwned(ow,c.g),rows=c.t==='p'?['Без филиалов','1 филиал','2 филиала','3 филиала','4 филиала','Штаб-квартира'].map((l,k)=>[k||!full?l:l+' (вся отрасль, ×2)',fmt(priced(i,!k&&full?c.rent[0]*2:c.rent[k])),!!o&&o.br===k])
  :grp.map((x,k)=>[(k+1)+(k?' компании':' компания'),c.t==='tr'?fmt(priced(i,TR_RENT(k+1))):'кубики × $'+Math.round(UT_X[k+1]*f*1000).toLocaleString('ru-RU'),!!o&&n===k+1]);
 const table='<table class="rt"><caption>Аренда'+(f!==1?' с учётом курса '+(f>1?'+':'−')+Math.round(Math.abs(f-1)*100)+'%':'')+'</caption><tbody>'+rows.map(([l,v,on])=>'<tr'+(on?' class="on"':'')+'><td>'+l+'</td><td class="r num">'+v+'</td></tr>').join('')+'</tbody></table>';
 const money_='<div class="g"><span>Цена<b>'+fmt(value(i))+'</b></span>'+(c.t==='p'?'<span>Филиал<b>'+fmt(G[c.g].b)+'</b></span>':'')+'<span>Залог<b>'+fmt(mgVal(i))+'</b></span></div>';
 return{own,prog,rest:table+money_+(c.rv?'<div class="rv">'+esc(G[c.g].n)+' · в жизни '+esc(c.rv)+'</div>':'<div class="rv">Отрасль: '+esc(G[c.g].n)+'</div>')}}
function mobCard(p){const el=$('ccard');if(!el||!MQ.matches)return;
 const key=p.id+':'+p.pos;if(mobCard._k!==key){mobCard._k=key;mobSel=null}
 const i=mobSel!==null?mobSel:p.pos,c=cells[i],o=S.own[i];
 const LB={news:['Новости','Событие рынка'],case:['Случай','Бизнес-карточка'],tax:['Налог','Платёж в казну']};
 el.style.setProperty('--cc',c.g&&G[c.g]?G[c.g].c:'var(--gold)');
 const view=i!==p.pos;
 let h=view?`<div class="vw"><span class="vb">Просмотр</span><button class="alt" data-act="back">Вернуться к моей клетке</button></div>`:S.phase==='buy'&&S.offer===i?'':`<div class="k">${esc(p.name)} сейчас на клетке ${i+1}</div>`;
 const ev=tapeOn()&&!view&&S.msg&&S.msg!=='Ходит '+p.name&&!/ на клетке .* Купить за /.test(S.msg)?`<div class="ev">${esc(S.msg)}</div>`:'';
 if(c.g){const ow=o?S.ps[o.o]:null,d=cardInfo(i,p);
  h+=`<div class="hd"><div><div class="t">${esc(c.n.replace(/­/g,''))}</div>${d.own}${d.prog}</div><div class="cbd">${bldBox(i)}</div></div>${ev}${d.rest}`;
  const bt=[];
  if(o&&myTurn()&&o.o!==p.id&&!ow.out&&(S.phase==='roll'||S.phase==='end')&&!(S.debts&&S.debts.length))bt.push(`<button class="alt" data-act="trade" data-pl="${o.o}" ${tradesLeft()?'':'disabled'}>Предложить сделку</button>`);
  if(bt.length){const row=`<div class="vw">${bt.join('')}${view?'<button class="alt" data-act="back">К моей клетке</button>':''}</div>`;h=row+`<div class="trn">${tradeNote()}</div>`+h.slice(h.indexOf('<div class="hd">'))}}
 else{const l=CORNER[c.t]?[CORNER[c.t].n,CORNER[c.t].r]:LB[c.t]||[c.n,''];h+=`<div class="t">${l[0]}</div><div class="g"><span class="w3">${c.t==='tax'?'Сумма: '+fmt(c.amt):l[1]}</span></div>`}
 if(!c.g)h+=ev;
 document.querySelectorAll('.c.sel').forEach(x=>x.classList.remove('sel'));if(mobSel!==null)$('c'+i).classList.add('sel');
 if(el._h!==h){const top=el._i===i?el.scrollTop:0;el._h=h;el._i=i;el.innerHTML=h;el.scrollTop=top}
 document.querySelectorAll('.c.curc').forEach(x=>x.classList.remove('curc'));$('c'+p.pos).classList.add('curc')}
function playersBar(p){const ps=$('psum');if(ps){const now=Date.now();if(ps._S!==S){ps._S=S;ps._l={}}const L=ps._l||(ps._l={});
  const t=S.ps.map(q=>{const l=L[q.id]||(L[q.id]={c:q.cash,t:0,u:0});if(l.c!==q.cash){l.u=q.cash>l.c?1:-1;l.t=now;l.c=q.cash}
   const fl=now-l.t<1100?(l.u>0?' fu':' fd'):'';
   const short=q===p&&!q.bot&&S.phase==='buy'&&typeof S.offer==='number'&&q.cash<value(S.offer);
   const n=Object.values(S.own).filter(o=>o.o===q.id).length;
   const sub=short?`<small><em>Не хватает</em><em>${cmoney(value(S.offer)-q.cash)}</em></small>`:q.bot?`<small><em>Капитал ${cmoney(worth(q))}</em><em>компаний ${n}</em></small>`:`<small><em class="ttl">${TITLES[titleNo(q)][1]}</em><em>${cmoney(worth(q))} · комп. ${n}</em></small>`;
   return `<div class="pc${q===p?' cur':''}${q.out?' out':''}${short?' short':''}${fl}">${ava(q,titleNo(q),18)}<span>${esc(q.name)}</span><b>${fmt(q.cash)}</b>${sub}</div>`}).join('');
  if(ps._h!==t){ps._h=t;ps.innerHTML=t}}}
/* прогресс партии (без лимита: круга) и лидер по капиталу */
function centreInfo(){const k=S.limit?(S.round-1+S.turn/S.ps.length)/S.limit:S.turn/S.ps.length;$('cbar').style.transform='scaleX('+Math.min(1,k).toFixed(3)+')';
 const r=richest(),h=r?'Лидер: <i style="background:'+r.col+'"></i><b>'+esc(r.name)+'</b><span class="num">'+fmt(worth(r))+'</span>':'';const e=$('clead');if(e._h!==h){e._h=h;e.innerHTML=h}}
/* чей аватар вверху: по сети свой, за одним устройством тот, кто сейчас смотрит */
const viewer=()=>NET.on?S.ps[NET.me]:!cur().bot?cur():S.ps.find(q=>q.id===S.lastHum&&!q.out)||S.ps.find(q=>!q.bot&&!q.out)||S.ps.find(q=>!q.bot);
const ME=document.createElement('button');ME.type='button';ME.id='me';ME.onclick=e=>{e.stopPropagation();profile()};
/* где стоит: телефон — в полосе с кубиками и видом, широкий экран — верх правой колонки, средний — над игроками */
function mePlace(){const b=$('board'),mid=b.querySelector('.mid');if(!mid)return;
 {const box=$('players').closest('.box'),side=document.querySelector(!MQ.matches&&innerWidth>1250?'.pl-left':'.pl-right');if(box.parentNode!==side)side.prepend(box)}
 const to=MQ.matches?(tapeOn()?$('mmid'):mid):innerWidth>1250?document.querySelector('.pl-right'):document.querySelector('.wrap');
 if(!to||ME.parentNode===to)return;to===mid||to.id==='mmid'?to.appendChild(ME):to.prepend(ME)}
function meDraw(){const q=viewer();ME.hidden=!q;if(!q)return;const f=fameOf(q.name),t=titleBar(f.total),strip=MQ.matches&&tapeOn();
 const h=ava(q,titleNo(q),strip?46:MQ.matches?52:innerWidth>1250?120:68,stageOf(f.total))+'<span class="mi"><span>Капитал в партии: <b class="num">'+fmt(worth(q))+'</b></span><span>Всего: <b class="num">'+fmt(f.total)+'</b> · '+TITLES[t.n][1]+'</span>'+t.bar+'<small>'+t.to+'</small></span>';
 if(ME._h!==h){ME._h=h;ME.innerHTML=h;ME.setAttribute('aria-label','Профиль: '+q.name+', '+TITLES[t.n][1])}
 /* в ленте строки стоят над и под кубиками: рядом с аватаром им нет места */
 if(strip){let e=$('mtot');if(!e){e=document.createElement('div');e.id='mtot';$('mmid').appendChild(e)}const s='Всего '+cmoney(f.total)+' · '+TITLES[t.n][1]+' · '+t.to.replace(/\$[\d\s]+000$/,m=>cmoney(+m.replace(/\D/g,'')/1000))+t.bar;if(e._h!==s){e._h=s;e.innerHTML=s}
  /* на низком экране под кубиками строки нет: накопленное идёт в строку круга */
  $('mrnd').textContent=matchMedia('(orientation:portrait) and (max-height:700px)').matches?(S.over?'Конец партии':'Круг '+S.round+(S.limit?'/'+S.limit:''))+' · в партии '+cmoney(worth(q))+' · всего '+cmoney(f.total):$('rnd').textContent+' · в партии '+cmoney(worth(q))}}
/* окно профиля: информационное, поверх окна с ожидаемым ответом оно открывается отдельным слоем */
function profile(){if(!S)return;const q=viewer();if(!q)return;const f=fameOf(q.name),t=titleBar(f.total),over_=!!waiting()||S.over,box=over_?$('peek'):$('mbody');
 const h='<h2>'+esc(q.name)+'</h2><div class="prof">'+ava(q,titleNo(q),120,stageOf(f.total))+'<div><p class="lg"><b>'+leagueLine(t.n)+'</b></p><p>Всего: <b class="num">'+fmt(f.total)+'</b></p><p>Партий: '+f.games+', побед: '+f.wins+'</p>'+t.bar+'<p class="hint">'+t.to+'</p></div></div><div class="dfoot"><button class="gold" id="profTk" style="width:100%;margin-top:10px">'+(MQ.matches?'Выбрать фишку':'Выбрать аватар')+'</button><button class="alt" id="'+(over_?'peekX':'mclose')+'" style="width:100%;margin-top:8px">Закрыть</button></div>';
 if(over_){box.innerHTML='<div class="dlg" role="dialog">'+h+'</div>';box.hidden=false;$('peekX').onclick=peekClose}else{$('modal').dataset.kind='';box.innerHTML=h;$('modal').hidden=false;$('mclose').onclick=modalClose}
 $('profTk').onclick=()=>!MQ.matches?pickFace(avatarNo(q),S.ps.filter(x=>x!==q).map(avatarNo),n=>{COS.faces[NET.on?0:q.id%4]=n;cosSave();drawSlots();over_?peekClose():modalClose();
  if(NET.on&&!NET.host)return netSend({t:'face',avatar:n});q.avatar=n;if(NET.on){const s=NET.seats.list.find(x=>x&&x.pid===q.id);if(s)s.avatar=n}render()}):pickToken(tokenOf(q),S.ps.filter(x=>x!==q).map(tokenOf),skin=>{COS.slots[NET.on?0:q.id%4]=skin;cosSave();drawSlots();over_?peekClose():modalClose();
  if(NET.on&&!NET.host)return netSend({t:'skin',skin});q.token=skin;if(NET.on){const s=NET.seats.list.find(x=>x&&x.pid===q.id);if(s)s.skin=skin}render()})}
/* весь журнал без прокрутки: страницами по высоте экрана. Информационное окно */
function logWindow(page){if(!S)return;const per=Math.max(6,Math.floor((innerHeight*.9-190)/40)),pages=Math.max(1,Math.ceil(S.log.length/per));page=Math.max(0,Math.min(pages-1,page));
 const over_=!!waiting()||S.over,h='<h2>Журнал</h2><div class="lw">'+S.log.slice(page*per,page*per+per).map(t=>'<div>'+esc(t)+'</div>').join('')+'</div><div class="acts lwn"><button type="button" class="alt" id="lwNew"'+(page?'':' disabled')+'>Новее</button><span>'+(page+1)+' из '+pages+'</span><button type="button" class="alt" id="lwOld"'+(page<pages-1?'':' disabled')+'>Раньше</button></div><button type="button" class="alt" id="'+(over_?'peekX':'mclose')+'" style="width:100%;margin-top:8px">Закрыть</button>';
 if(over_){$('peek').innerHTML='<div class="dlg" role="dialog">'+h+'</div>';$('peek').hidden=false;$('peekX').onclick=peekClose}else{$('modal').dataset.kind='';$('mbody').innerHTML=h;$('modal').hidden=false;$('mclose').onclick=modalClose}
 $('lwNew').onclick=e=>{e.stopPropagation();logWindow(page-1)};$('lwOld').onclick=e=>{e.stopPropagation();logWindow(page+1)}}
const newsPct=pc=>`<b class="num" style="color:${pc>0?'var(--up)':'var(--dn)'}">${pc>0?'▲ +':'▼ −'}${Math.abs(pc)}%</b>`;
/* ===== новости одной строкой: над полем, на телефоне над нижней панелью ===== */
const NEWS={k:0,n:0,hold:false,timer:0,fade:0};
const newsBack=document.createElement('div'),newsPop=document.createElement('div'),newsBar=document.createElement('button');
newsBack.id='newsback';newsPop.id='newspop';newsBar.id='newsbar';newsBar.type='button';newsBack.hidden=newsPop.hidden=newsBar.hidden=true;
newsPop.setAttribute('role','dialog');newsPop.setAttribute('aria-label','Новости');newsBar.setAttribute('aria-expanded','false');newsBar.setAttribute('aria-controls','newspop');
document.body.insertBefore(newsBar,document.querySelector('.wrap'));document.body.append(newsBack,newsPop);
const newsList=()=>(S&&S.feed)||[];
function newsFill(){const h='<h2>Новости</h2>'+(newsList().map(e=>'<div class="nw">'+newsPct(e.pc)+'<span>'+esc(e.text)+'<small>круг '+e.round+'</small></span></div>').join('')||'<p class="hint">Новостей пока нет.</p>')+'<p class="hint">Новости вымышленные, это часть игры. Они меняют курс компании, а от курса зависят цена покупки и аренда.</p>';
 if(newsPop._h!==h){newsPop._h=h;newsPop.innerHTML=h}}
function newsShow(){const f=newsList(),e=f[NEWS.k%(f.length||1)],h=e?newsPct(e.pc)+'<span>'+esc(e.text)+'</span>':'<span>Новостей пока нет</span>';if(newsBar._h!==h){newsBar._h=h;newsBar.innerHTML=h}}
/* свежая новость показывается сразу, дальше по кругу от неё */
function newsDraw(){const f=newsList(),top=f[0]?f[0].n:0;newsBar.hidden=!S;if(top!==NEWS.n){NEWS.n=top;NEWS.k=0;newsPlan()}newsShow();if(!newsPop.hidden)newsFill()}
function newsOpen(on){if(on){newsFill();newsPop.scrollTop=0}
 newsPop.hidden=newsBack.hidden=!on;newsBar.setAttribute('aria-expanded',on);newsPlan()}
/* следующая новость через NEWS_ROTATE_MS; пока палец на строке или открыта панель, не листаем */
function newsPlan(){clearTimeout(NEWS.timer);clearTimeout(NEWS.fade);newsBar.classList.remove('out');NEWS.timer=setTimeout(()=>{
 if(newsList().length<2||NEWS.hold||!newsPop.hidden)return newsPlan();
 newsBar.classList.add('out');NEWS.fade=setTimeout(()=>{NEWS.k=(NEWS.k+1)%(newsList().length||1);newsShow();newsPlan()},300)},NEWS_ROTATE_MS)}
newsPlan();
newsBar.onclick=e=>{e.stopPropagation();newsOpen(newsPop.hidden)};newsBack.onclick=()=>newsOpen(false);
newsBar.addEventListener('pointerdown',()=>{NEWS.hold=true});
for(const e of['pointerup','pointercancel','pointerleave'])newsBar.addEventListener(e,()=>{if(NEWS.hold){NEWS.hold=false;newsPlan()}});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!newsPop.hidden)newsOpen(false)});
/* поворот только закрывает панель: строка и таймер одни на всю игру */
for(const q of['(orientation:portrait)','(max-height:520px)'])matchMedia(q).addEventListener('change',()=>newsOpen(false));
let ROT={S:null,id:0,until:0,at:[],timer:0};
function rotShow(){const N=S.rotNews;let box=$('rotnews');
 if(!box){box=document.createElement('div');box.id='rotnews';box.hidden=true;box.setAttribute('role','status');document.body.appendChild(box);box.onclick=e=>{if(e.target.closest('button'))box.hidden=true}}
 if(ROT.S!==S){ROT={S,id:N?N.id:0,until:0,at:[],timer:0};box.hidden=true}
 else if(N&&N.id!==ROT.id){ROT.id=N.id;ROT.at=N.list.map(x=>x.i);ROT.until=Date.now()+2000;setTimeout(()=>{if(S)render()},2050);
  box.innerHTML='<h3>Новости рынка</h3>'+N.list.map(x=>'<p>'+esc(x.text)+'</p>').join('')+'<button type="button" class="gold">Понятно</button>';box.hidden=false;SFX.card();
  clearTimeout(ROT.timer);ROT.timer=setTimeout(()=>{box.hidden=true},12000)}
 document.querySelectorAll('.rotf').forEach(e=>e.classList.remove('rotf'));
 if(Date.now()<ROT.until)for(const i of ROT.at)document.querySelectorAll('#c'+i+',.tc[data-i="'+i+'"],#mini [data-m="'+i+'"]').forEach(e=>e.classList.add('rotf'))}
function render(){const p=cur(),me=myTurn();saveGame();fxCollect();
 for(const c of cells){const o=S.own[c.i];const g=c.g?G[c.g]:null;let h='';
  if(g)h+=`<div class="st" style="background:${g.c}"></div>`;
  {const LB={news:['Новости','событие рынка'],case:['Случай','бизнес-карточка']};
  if(c.g){const [mn,sub]=c.n.split(' (');h+=`<b class="${mn.length>8?'lng':''}">${esc(mn)}</b>`+(sub?`<small class="pr">${esc(sub.replace(')',''))}</small>`:'')}
  else if(c.t==='tax'){h+=`<b>${c.amt>150?'Налог':'Роскошь'}</b><small>−${fmt(c.amt)}</small>`}
  else if(CORNER[c.t]){const k=CORNER[c.t];h+=`<span class="cic">${iconSvg(c.t)}</span><b>${k.n}</b><small>${c.t==='go'?'+'+fmt(200):k.s}</small>`}
  else{const l=LB[c.t]||[c.n,''];h+=`<b>${l[0]}</b><small>${l[1]}</small>`}}
  if(c.g)h+=o?`<small class="num pz rnt" style="--oc:${S.ps[o.o].col}">${o.m?'залог':'<i>аренда</i>'+fmt(rentOfSafe(c.i)).replace('$','')}</small>`:`<small class="num pz">${fmt(value(c.i)).replace('$','')}</small>`;
  
  const ln=$('l'+c.i);if(ln){if(o){ln.className='lane own'+(side(c.i)==='l'||side(c.i)==='r'?' v':'')+(o.m?' mg':'');ln.style.background=S.ps[o.o].col;ln.title=S.ps[o.o].name+(o.br?', филиалов: '+o.br:'')}else{ln.className='lane'+(side(c.i)==='l'||side(c.i)==='r'?' v':'')+(['news','case','tax'].includes(c.t)?' sp sp-'+c.t:'');ln.style.background='';ln.innerHTML='';ln.title=''}}
  {const ab=abbr(c),ic=CORNER[c.t]?'':iconSvg(c.t);if(ic)h+=`<span class="ab ic">${ic}</span>`;else if(ab)h+=`<span class="ab">${esc(ab)}</span>`}
  if(o)h+=`<i class="od" style="background:${S.ps[o.o].col}"></i>`;
  {const el=$('c'+c.i);if(el._h!==h){el._h=h;el.innerHTML=h}el.style.setProperty('--z',rowOf(c.i));el.style.setProperty('--up',lift(c.i));el.classList.toggle('owned',!!o);if(o)el.style.setProperty('--edge',shade(S.ps[o.o].col,-.2));else el.style.removeProperty('--edge')}$('c'+c.i).classList.toggle('mg',!!(o&&o.m));$('c'+c.i).classList.toggle('tgt',S.phase==='tele'&&me&&teleTargets(p).includes(c.i));$('c'+c.i).title=CORNER[c.t]?CORNER[c.t].n+'. '+CORNER[c.t].r:c.n.replace('­','')+(c.g?'. Цена '+fmt(value(c.i))+', аренда '+(o&&o.m?'не берётся (залог)':fmt(rentFree(c.i,p))+(c.t==='ut'?' при сумме кубиков 7':'')):'')+(c.rv?' — в жизни '+c.rv:'')}
 if(!rolling)S.dice.forEach((v,k)=>setDie(k,v));
 $('rnd').textContent=roundText()+netLabel();{const quiet=t=>t==='Ходит '+p.name||/ на клетке .* Купить за /.test(t),b3=document.body.classList.contains('b3d');$('msg').textContent=!quiet(S.msg)?S.msg:b3?S.log.find(t=>!quiet(t))||'':'';if(b3)centreInfo()}{const lg=$('log'),h='<button type="button" class="logh">Журнал: все записи</button>'+S.log.slice(0,4).map(t=>`<div title="${esc(t)}">${esc(t)}</div>`).join('');if(lg._h!==h){lg.innerHTML=h;lg._h=h}}
 clearTimeout(render.bt);render.bt=setTimeout(()=>{if(S)render()},3100);
 {const el=$('players'),h=S.ps.map(q=>`<div class="pl${q===p?' cur':''}${q.out?' out':''}"><span class="pth">${ava(q,titleNo(q),40)}</span><b><i style="background:${q.col}"></i>${esc(q.name)}${q.bot&&!/^Бот /.test(q.name)?' (бот)':''}${q.jail?' · на проверке':''}</b><span class="num">${fmt(q.cash)}</span><span class="w">${q.bot?'':TITLES[titleNo(q)][1]+' · '}Капитал: <span class="num">${fmt(worth(q))}</span>${q.free?' · карточка выхода':''}</span>${tradeRow(p,q,me)}</div>`).join('');if(el._h!==h||!el.firstChild){el._h=h;el.innerHTML=h}}
 $('turnT').textContent=S.phase==='audit'&&!p.bot&&MQ.matches?'На кого сообщить? Штраф 15% наличных':'Ходит: '+p.name+(NET.on&&p.id===NET.me?' (вы)':'');mobCard(p);tapeSync(p);playersBar(p);
 let a='';const hint=[];
 const w=waiting();
 if(w&&w[0])a='<button class="gold" data-a="auback">'+w[0]+'</button>';
 else if(p.bot)a='<span class="hint wait">Ходит '+esc(p.name)+'…</span>';
 else if(S.phase==='tele'){a='<button class="gold" data-a="telewin">Выбрать клетку</button><button class="alt" data-a="stay">Остаться на месте</button>';hint.push('Можно нажать и на подсвеченную клетку на поле.')}
 else if(S.phase==='audit'){a='<span class="hint" style="font-weight:800;width:100%">На кого сообщить? Он заплатит штраф 15% наличных.</span>'+alive().filter(q=>q!==p).map(q=>`<button data-aud="${q.id}" style="background:${q.col}">${esc(q.name)} · ${fmt(q.cash)}</button>`).join('')}
 else if(S.phase==='offer'){a='<span class="hint wait">Ждём ответа владельца компании.</span>'}else if(S.phase==='auction'){a='<span class="hint wait">Идёт аукцион.</span>'}
 else if(S.phase==='buy'){const i=S.offer,cost=value(i),lack=cost-p.cash;a=`<button class="gold" data-a="buy" ${lack>0?'disabled':''}>Купить ${esc(cells[i].n.replace('­',''))} за ${fmt(cost)}</button><button class="alt" data-a="skip">Не покупать ${esc(cells[i].n.replace(/­/g,'').split(' (')[0])} (аукцион)</button>`;if(lack>0)hint.push('Не хватает '+fmt(lack)+'. Заложите компании или закройте филиалы в панели «Компании» слева, и кнопка «Купить» станет доступна.');hint.push('Соберите всю отрасль одного цвета: аренда удвоится, и можно будет строить филиалы.')}
 else if(S.phase==='roll'){a='<button class="gold" data-a="roll">Бросить 2 кубика</button>'+(p.jail?'':'<button class="alt" data-a="roll1">Бросить 1 кубик</button>');hint.push('Один кубик: ходите на 1–6 клеток, чтобы точнее попасть в нужную компанию или обойти дорогую чужую. Два кубика: 2–12 клеток.');if(p.jail){a+=`<button class="alt" data-a="bail">Заплатить ${fmt(50)}</button>`;if(p.free)a+='<button class="alt" data-a="card">Карточка выхода</button>'}}
 else if(S.phase==='take'){const i=S.offer,ow=S.ps[S.own[i].o];a=`<button class="gold" data-a="take">Предложить выкуп: ${esc(cells[i].n.replace('\u00ad',''))} у ${esc(ow.name)} за ${fmt(S.tk)}</button><button class="alt" data-a="notake">Не надо</button>`;hint.push('Владельцу придёт предложение продать компанию за полторы цены. Он может согласиться или отказаться.')}
 else{a='<button class="gold" data-a="end">Завершить ход</button>';hint.push('Если у вас вся отрасль одного цвета, стройте филиалы в блоке «Компании игрока». Потом завершите ход.')}
 $('acts').innerHTML=a;$('hint').textContent=hint.join(' ');
 /* на небольшом наклонном поле абзаца под кнопками нет: «не хватает денег» уходит в блок события */
 if(S.phase==='buy'&&!p.bot&&value(S.offer)>p.cash&&document.body.classList.contains('b3d')){const t='Не хватает '+fmt(value(S.offer)-p.cash)+'. Заложите компании слева, и «Купить» заработает.';$('hint').textContent=t;if(getComputedStyle($('hint')).display==='none')$('msg').textContent=t}netActs(p);teleSync();rotShow();gameBox();
 const canTrade=me&&(S.phase==='buy'||S.phase==='roll'||S.phase==='end');
 newsDraw();
 if(!p.bot)S.lastHum=p.id;const vw=NET.on?S.ps[NET.me]:!p.bot?p:(S.ps.find(q=>q.id===S.lastHum&&!q.out)||S.ps.find(q=>!q.bot&&!q.out)||p);$('compT').textContent='Компании: '+vw.name;$('cardT').textContent='Приёмы: '+vw.name;
 const cd=$('cards');if(PICK==='frz'&&me)cd.innerHTML='<div class="crow">'+alive().filter(q=>q!==p).map(q=>`<button class="sb" data-frz="${q.id}" style="background:${q.col}">${esc(q.name)}</button>`).join('')+'<button class="sb alt" data-a="unpick">Отмена</button></div><p class="cst">Кого заморозить?</p>';
 else{const can=vw===p&&me&&(S.phase==='roll'||S.phase==='end');cd.innerHTML=(vw.cards.length?'<div class="crow">'+vw.cards.map(k=>`<button class="sb" data-use="${k}" ${can&&vw.cash>=cardCost(vw)?'':'disabled'} title="${CARDS[k][1]}">${CARDS[k][0]}<small>${fmt(cardCost(vw))}</small></button>`).join('')+'</div>':'<p class="hint crow">Приёмов нет. Новый выдаётся на Старте.</p>')+`<p class="cst">${vw.x2||vw.shield?'Действует: '+[vw.x2?'двойная аренда':'',vw.shield?'юрист':''].filter(Boolean).join(', '):''}</p>`}
 if(false){$('tab').innerHTML=`<div class="mk"><table><thead><tr><th>Компания</th><th class="r">Акция</th><th class="r">Круг</th><th class="r">У вас</th><th></th></tr></thead><tbody>${OWN.map(i=>{const c=cells[i],pr=S.price[i],ch=(pr/S.prev[i]-1)*100,o=S.own[i];const n=(me?p.sh[i]:0)||0;
  return`<tr><td><span class="dot" style="background:${G[c.g].c}"></span>${esc(c.n.replace('­',''))}${o?` <span class="dot" style="background:${S.ps[o.o].col};border-radius:50%"></span>`:''}</td><td class="r num">${fmt(pr)}</td><td class="r num ${ch>=0?'up':'dn'}">${ch>=0?'+':''}${ch.toFixed(1)}%</td><td class="r num">${n||''}</td><td class="r" style="white-space:nowrap"><button class="sb" data-t="${i}" data-n="1" ${canTrade&&p.cash>=pr?'':'disabled'}>+1</button> <button class="sb" data-t="${i}" data-n="10" ${canTrade&&p.cash>=pr*10?'':'disabled'}>+10</button> <button class="sb alt" data-t="${i}" data-n="-${n}" ${canTrade&&n?'':'disabled'}>Продать</button></td></tr>`}).join('')}</tbody></table></div><p class="hint">Цены меняются в конце каждого круга и после новостей. На Старте вы получаете дивиденды: 5% стоимости ваших акций.</p>`}
 else{const mine=OWN.filter(i=>S.own[i]&&S.own[i].o===vw.id),tiles=mine.length>3&&!MQ.matches&&innerWidth>1250;
  $('tab').className=mine.length>12?'many':'';
  $('tab').innerHTML=(tiles?`<div class="cl tiles">${mine.map(i=>{const c=cells[i],o=S.own[i],nm=c.n.replace(/\u00ad/g,''),b=G[c.g].b;
   return`<div class="ci${o.m?' mg':''}" title="${esc(nm)}: аренда ${fmt(rentOfSafe(i))}"><div class="ch"><span class="dot" style="background:${G[c.g].c}"></span><b>${esc(nm)}</b><span class="num">${o.br?(o.br===5?'штаб':o.br+' ф.')+' ':''}${o.m?'залог':cmoney(rentOfSafe(i))}</span></div><div class="cb">${c.t==='p'&&!o.m?`<button class="sb" data-b="${i}" ${canTrade&&canBuild(vw,i)?'':'disabled'} title="Филиал ${fmt(b)}">+ фил.</button>`:''}${o.br?`<button class="sb alt" data-sb="${i}" ${canTrade?'':'disabled'} title="Закрыть филиал">− фил.</button>`:o.m?`<button class="sb" data-um="${i}" ${canTrade&&vw.cash>=umVal(i)?'':'disabled'} title="Выкупить ${fmt(umVal(i))}">Выкуп${vw.cash<umVal(i)?'':' '+cmoney(umVal(i))}</button>${vw.cash<umVal(i)?`<span class="umn">Не хватает ${fmt(umVal(i)-vw.cash)}</span>`:''}`:`<button class="sb alt" data-mg="${i}" ${canTrade?'':'disabled'} title="Заложить +${fmt(mgVal(i))}">Залог</button>`}</div></div>`}).join('')}</div>`:mine.length?`<div class="cl">${mine.map(i=>{const c=cells[i],o=S.own[i];return`<div class="ci${o.m?' mg':''}"><div class="ch"><span><span class="dot" style="background:${G[c.g].c}"></span><b>${esc(c.n.replace('\u00ad',''))}</b>${o.br?' · '+(o.br===5?'штаб-квартира':o.br+' фил.'):''}</span><span class="num">аренда <b>${fmt(rentOfSafe(i))}</b></span></div>${c.rv?`<small style="color:var(--soft)">в жизни ${c.rv}</small>`:''}<div class="cb">${c.t==='p'?`<button class="sb" data-b="${i}" ${canTrade&&canBuild(vw,i)?'':'disabled'}>${S.built&&S.built[i]?'Уже строили в этот ход':'Филиал '+fmt(G[c.g].b)}</button>`:''}${o.br?`<button class="sb alt" data-sb="${i}" ${canTrade?'':'disabled'}>Закрыть филиал</button>`:o.m?`<button class="sb" data-um="${i}" ${canTrade&&vw.cash>=umVal(i)?'':'disabled'}>Выкупить ${fmt(umVal(i))}</button>${vw.cash<umVal(i)?`<span class="umn">Не хватает ${fmt(umVal(i)-vw.cash)}</span>`:''}`:`<button class="sb alt" data-mg="${i}" ${canTrade?'':'disabled'}>Заложить +${fmt(mgVal(i))}</button>`}</div></div>`}).join('')}</div><p class="hint">Филиалы можно открывать, когда у вас вся отрасль одного цвета: не больше одного на компанию за ход.</p>`:'<p class="hint">Пока нет компаний. Покупайте их, когда встаёте на свободную клетку.</p>')}
 meDraw();dockFit();fxRun();autoSync()}
let teleKey='';
function teleClose(){const m=$('modal');if(m.dataset.kind&&m.dataset.kind.startsWith('tele')){m.dataset.kind='';m.hidden=true}}
function teleUI(){const p=cur(),kinds={news:'событие рынка',case:'бизнес-карточка',tax:'платёж в казну'};
 const items=teleTargets(p).map(i=>{const c=cells[i],o=S.own[i],name=CORNER[c.t]?CORNER[c.t].n:c.t==='news'?'Новости':c.t==='case'?'Случай':c.n.replace(/\u00ad/g,'');
  let info=CORNER[c.t]?CORNER[c.t].s:kinds[c.t]||'',who='';
  if(c.g){info=o?(o.o===p.id?'цена ':'аренда ')+fmt(o.o===p.id?value(i):o.m?0:rentOfSafe(i)):'цена '+fmt(value(i));
   who=o?`<i style="background:${S.ps[o.o].col}"></i>${o.o===p.id?'ваша':esc(S.ps[o.o].name)}${o.m?' · залог':''}${o.br?' · '+(o.br===5?'штаб-квартира':'филиалов: '+o.br):''}`:'свободна'}
  return`<button class="tp" data-tp="${i}" style="--g:${c.g&&G[c.g]?G[c.g].c:'var(--gold)'}"><b>${esc(name)}</b><span>${esc(info)}</span>${who?`<span class="tw">${who}</span>`:''}${i<p.pos?'<em>через Старт: +$200 000</em>':''}</button>`}).join('');
 $('mbody').innerHTML=`<h2>Куда летим, ${esc(p.name)}?</h2><div class="tp-list">${items}</div><div class="acts tp-foot"><button class="gold" id="tpStay">Остаться на месте</button><button class="alt" id="tpField">Посмотреть поле</button></div>`;
 const m=$('modal');if(!m.dataset.kind||!NET.on)m.dataset.kind='tele';m.hidden=false;m.querySelector('.dlg').scrollTop=0;
 $('mbody').querySelectorAll('[data-tp]').forEach(b=>b.onclick=()=>{if(!rolling)dispatch({t:'tele',i:+b.dataset.tp})});
 $('tpStay').onclick=()=>dispatch({t:'stay'});$('tpField').onclick=()=>{m.hidden=true;NET.hid=NET.mkey}}
/* без сети окно открывается один раз на каждый перелёт; по сети им управляет netModal */
function teleSync(){if(NET.on)return;if(S.phase==='tele'&&myTurn()&&!S.over){if(tapeMoving()||fxBusy())return;const k=S.round+':'+S.turn+':'+teleTargets(cur());if(k!==teleKey){teleKey=k;teleUI()}}else{teleKey='';teleClose()}}
function rentOfSafe(i){const c=cells[i];return c.t==='ut'?rentOf(i,7):rentOf(i,0)}
function cardBody(i){const c=cells[i];let h=`<h2>${CORNER[c.t]?CORNER[c.t].n:esc(c.n.replace('­',''))}</h2>`;
 if(c.g){const o=S.own[i],g=G[c.g];h+=`<div class="mbd">${bldBox(i)}</div><p>Отрасль: <b>${g.n}</b>.${c.rv?` В жизни: <b>${c.rv}</b>.`:''}${factor(i)!==1?` Курс из-за новостей: <b class="num" style="color:${factor(i)>1?'var(--up)':'var(--dn)'}">${factor(i)>1?'+':'−'}${Math.round(Math.abs(factor(i)-1)*100)}%</b>, это меняет цену и аренду.`:''}</p><p>Стоимость компании: <b class="num">${fmt(value(i))}</b>. Владелец: <b>${o?esc(S.ps[o.o].name):'никто'}</b>.</p>`;
  if(c.t==='p')h+=`<table><tbody>${['Без филиалов','1 филиал','2 филиала','3 филиала','4 филиала','Штаб-квартира'].map((l,k)=>`<tr><td>${l}</td><td class="r num">${fmt(money(c.rent[k]*factor(i)))}</td></tr>`).join('')}</tbody></table><p class="hint">Если у владельца вся отрасль, аренда без филиалов вдвое выше. Филиал стоит ${fmt(g.b)}.</p>`;
  if(c.t==='tr')h+='<p class="hint">Аренда $25 000, $50 000, $100 000 или $200 000 в зависимости от того, сколько у владельца транспортных компаний.</p>';
  if(c.t==='ut')h+=`<p class="hint">Аренда: сумма кубиков ×4, если у владельца одна компания из ${cells[33].n}, ${cells[22].n} и ${cells[14].n}, ×7 за две и ×12 за все три. Умножается на курс.</p>`}
 else h+=`<p>${CORNER[c.t]?CORNER[c.t].r:{news:'Случайное событие: деньги, штрафы или новый приём.',case:'Случайное событие для вашего бизнеса.',tax:'Обязательный платёж '+(c.amt?fmt(c.amt):'')}[c.t]}</p>`;
 return h}
/* лёгкое окно поверх: содержимое #modal не трогает */
function peek(i){const e=$('peek');e.innerHTML='<div class="dlg" role="dialog">'+cardBody(i)+'<div class="dfoot"><button class="alt" id="peekX" style="width:100%;margin-top:8px">Закрыть</button></div></div>';e.hidden=false;$('peekX').onclick=peekClose}
function peekClose(){$('peek').hidden=true;const w=waiting();if(w){if(NET.on){NET.mkey='';netModal()}else if($('modal').hidden)w[1]()}}
function card(i){if(waiting())return peek(i);const h=cardBody(i);
 const canBuyHere=S&&S.phase==='buy'&&S.offer===i&&myTurn();$('modal').dataset.kind='';$('mbody').innerHTML=h+'<div class="dfoot">'+(canBuyHere?`<button class="gold" style="width:100%;margin-top:10px" id="mbuy">Купить за ${fmt(value(i))}</button>`:'')+'<button class="alt" style="width:100%;margin-top:8px" id="mclose">Закрыть</button></div>';$('modal').hidden=false;$('mclose').onclick=modalClose;if(canBuyHere)$('mbuy').onclick=()=>{$('modal').hidden=true;dispatch({t:'buy'})};
 {const me=S&&cur();const o=S&&S.own[i];if(me&&myTurn()&&o&&o.o!==me.id&&!S.ps[o.o].out&&(S.phase==='roll'||S.phase==='end')&&!(S.debts&&S.debts.length)){const ow=S.ps[o.o];const bt=document.createElement('button');bt.className='gold';bt.style.cssText='width:100%;margin-top:10px';bt.textContent=tradable(ow,i)?'Предложить сделку: '+ow.name:'У '+ow.name+' здесь филиалы, сделка невозможна';bt.disabled=!tradable(ow,i)||!tradesLeft();bt.onclick=()=>tradeUI(me,ow,{a:[i],b:[],ma:0,mb:Math.round(coVal(i)*1.2/10)*10});$('mclose').before(bt);
  const nt=document.createElement('div');nt.className='trn';nt.textContent=tradeNote();$('mclose').before(nt)}}}
/* фоном и Escape закрываются только информационные окна (карточка клетки, статистика) */
const modalInfo=()=>!!$('mbody').querySelector('#mclose,#devX');
$('modal').onclick=e=>{if(e.target.id!=='modal'||!S)return;if(modalInfo())return modalClose();if(S.over)return;
 /* окно ждёт ответа и закрывает всё поле: нажатие по затемнению над клеткой показывает её карточку */
 for(const x of document.elementsFromPoint(e.clientX,e.clientY)){const c=x.closest('.c,.lane,.tc');if(c&&c.dataset.i!==undefined)return peek(+c.dataset.i)}};
$('peek').onclick=e=>{if(e.target.id==='peek')peekClose()};
addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(!$('askov').hidden)$('askov').hidden=true;else if(!$('pickov').hidden)$('pickov').hidden=true;else if(!$('optov').hidden)$('optov').hidden=true;else if(!$('peek').hidden)peekClose();else if(!$('modal').hidden&&modalInfo())modalClose()});
const GAME_URL='https://claude.ai/artifact/LS9Rg3BMBsbjHfsthfLhhM';
function shareInfo(r){const me=r.find(q=>!q.bot)||r[0];const place=r.indexOf(me)+1;const bust=r.filter(q=>q.out&&q!==me).length;const own=Object.values(S.own).filter(o=>o.o===me.id).length;
 const txt=`Я сыграл в «Бизнес Мир»: ${place===1?'победил':place+'-е место'} и сколотил ${fmt(worth(me))}`+(bust?`, обанкротив ${bust} ${bust===1?'соперника':'соперников'}`:'')+(own?`, ${own} компаний в портфеле`:'')+`. Сможешь лучше?`;return{me,place,txt,own,bust}}
function shareImg(r,info){const c=document.createElement('canvas');c.width=1200;c.height=630;const x=c.getContext('2d');
 const g=x.createLinearGradient(0,0,1200,630);g.addColorStop(0,'#17382f');g.addColorStop(1,'#07110f');x.fillStyle=g;x.fillRect(0,0,1200,630);
 x.strokeStyle='#e2c27a';x.lineWidth=6;x.strokeRect(24,24,1152,582);x.lineWidth=1.5;x.strokeRect(40,40,1120,550);
 x.textAlign='center';x.fillStyle='#e2c27a';x.font='800 64px Manrope, sans-serif';x.fillText('БИЗНЕС МИР',600,140);
 x.fillStyle='#f3eee2';x.font='700 40px Manrope, sans-serif';x.fillText(info.place===1?info.me.name+' — победитель!':info.me.name+': '+info.place+'-е место',600,230);
 x.fillStyle='#e2c27a';x.font='800 96px Manrope, sans-serif';x.fillText(fmt(worth(info.me)),600,350);
 x.fillStyle='#c9d2c9';x.font='600 30px Manrope, sans-serif';x.fillText([info.own?`Компаний: ${info.own}`:'',info.bust?`Обанкротил соперников: ${info.bust}`:''].filter(Boolean).join(' · '),600,420);
 x.font='600 26px Manrope, sans-serif';x.fillStyle='#a9b3ab';x.fillText(r.slice(0,4).map((q,k)=>(k+1)+'. '+q.name+' '+(q.out?'банкрот':fmt(worth(q)))).join('   '),600,490);
 x.fillStyle='#f3eee2';x.font='700 28px Manrope, sans-serif';x.fillText('Сможешь лучше?',600,560);return c.toDataURL('image/png')}
function over(){S.over=true;$('askov').hidden=true;$('peek').hidden=true;if(!S.fameDone){anSnap();anArchive(true)}clearSave();SFX.win();const r=[...S.ps].sort((a,b)=>(a.out-b.out)||worth(b)-worth(a));
 /* строки титулов считает ведущий (или одиночная игра) и кладёт в состояние: у всех они одинаковые */
 if(!S.fameDone){S.fameDone=[];const f=fameLoad();S.rows=[];r.forEach((q,k)=>{if(q.bot)return;const key=fkey(q.name),x=f[key]||{name:q.name,total:0,wins:0,games:0},add=q.out?0:worth(q),seat=NET.on?NET.seats.list.find(s=>s&&s.pid===q.id):null,was=seat&&q.id!==NET.me?seat.total||0:x.total;
   if(seat)seat.total=was+add;x.total+=add;x.games++;if(k===0)x.wins++;x.name=q.name;f[key]=x;S.rows.push({id:q.id,add,was})});fameSave(f);drawFame()}
 /* гость записывает себе только свою строку, один раз на партию */
 if(NET.on&&!NET.host){const mark=NET.code+':'+(S.gid||0),row=(S.rows||[]).find(x=>x.id===NET.me);
  if(row&&netRead('sessionStorage','bm-famed')!==mark){netWrite('sessionStorage','bm-famed',mark);const q=S.ps[NET.me],f=fameLoad(),key=fkey(q.name),x=f[key]||{name:q.name,total:0,wins:0,games:0};x.total+=row.add;x.games++;if(r[0].id===q.id)x.wins++;f[key]=x;fameSave(f);drawFame()}}
 const titles=(S.rows||[]).map(row=>{const q=S.ps[row.id],now=row.was+row.add,a=titleIdx(row.was),t=titleBar(now),up=t.n>a;
  return'<div class="tres">'+ava(q,t.n,up?64:48,stageOf(now))+'<div><p><b>'+esc(q.name)+'</b>: '+(up?TITLES[a][1]+' → <b>'+TITLES[t.n][1]+'</b>':TITLES[t.n][1])+'</p><p><b class="num">+'+fmt(row.add)+'</b> к накопленному, всего <span class="num">'+fmt(now)+'</span></p><p class="lg">'+leagueLine(t.n)+'</p>'+t.bar+'<small>'+t.to+'</small></div></div>'+(up?'<p class="newt'+(animMode('move')==='o'?'':' pop')+'">Новый титул: <b>'+TITLES[t.n][1]+'</b></p>':'')}).join('');
 /* победы за сеанс комнаты считает ведущий; в снимке они видны всем */
 if(NET.on&&NET.host&&!S.score){const sc=NET.seats.score||(NET.seats.score=[]),row=n=>sc.find(x=>x.name===n)||sc[sc.push({name:n,n:0})-1];S.ps.filter(q=>!q.bot).forEach(q=>row(q.name));row(r[0].name).n++;S.score=sc.map(x=>({name:x.name,n:x.n}))}
 const room=!NET.on?'':(S.score?`<p class="rmsc">Счёт комнаты: <b>${S.score.map(x=>esc(x.name)+' '+x.n).join(' : ')}</b></p>`:'')+(NET.host?`<div class="rm"><select id="rmLen" aria-label="Длина новой партии">${[[8,'Быстрая (8 кругов)'],[18,'Полная (18 кругов)'],[0,'До банкротства']].map(([v,t])=>`<option value="${v}"${v===(NET.seats.rounds===0?0:NET.seats.rounds<=12?8:18)?' selected':''}>${t}</option>`).join('')}</select><button class="gold" id="rmGo">Новая партия в этой комнате</button><p class="hint" id="rmSeats">${esc(netTable())}</p></div>`:'<p class="hint" id="rmWait">Ждём, пока ведущий начнёт новую партию.</p>');
 $('mbody').innerHTML=`<h2>Игра окончена</h2><p>Побеждает <b>${esc(r[0].name)}</b>!</p><div class="ovg"><div>${titles}<table><tbody>${r.map((q,k)=>`<tr><td>${k+1}. <span class="dot" style="background:${q.col};border-radius:50%"></span>${esc(q.name)}</td><td class="r num">${q.out?'банкрот':fmt(worth(q))}</td></tr>`).join('')}</tbody></table>${room}</div><div><div class="share"><p style="margin:12px 0 6px;font-weight:800">Поделиться результатом</p><img id="shImg" alt="Карточка с итогами партии" style="width:100%;border-radius:10px;border:1px solid var(--line)"><p class="hint" style="margin:4px 0 8px">Картинку можно сохранить: правой кнопкой мыши или долгим нажатием на телефоне.</p><div class="acts"><a class="btnl" id="shTg" target="_blank" rel="noopener">Telegram</a><a class="btnl" id="shVk" target="_blank" rel="noopener">ВКонтакте</a><button class="alt" id="shCp">Скопировать текст</button></div></div></div></div><button class="${NET.on?'alt':'gold'}" style="width:100%;margin-top:12px" id="again">${NET.on?'Выйти':'Новая игра'}</button>`;
 if($('rmGo'))$('rmGo').onclick=()=>netRematch(+$('rmLen').value);
 {const info=shareInfo(r);try{$('shImg').src=shareImg(r,info)}catch(e){}const u=encodeURIComponent(GAME_URL),t=encodeURIComponent(info.txt);$('shTg').href='https://t.me/share/url?url='+u+'&text='+t;$('shVk').href='https://vk.com/share.php?url='+u+'&title='+t;$('shCp').onclick=async()=>{try{await navigator.clipboard.writeText(info.txt+' '+GAME_URL);$('shCp').textContent='Скопировано'}catch(e){$('shCp').textContent='Не удалось скопировать'}}}
 $('modal').dataset.kind='over';if(NET.on){NET.mkey='over';NET.node=$('mbody').firstChild}
 $('modal').hidden=false;render();$('again').onclick=()=>{if(NET.on)return netExit();$('modal').dataset.kind='';S=null;$('modal').hidden=true;$('setup').hidden=false;$('board').innerHTML='';if($('psum')){$('psum').innerHTML='';$('psum')._h=''}}}

/* ===== досрочный конец партии и «Сдаться» ===== */
/* досрочно завершает только ведущий (или одиночная игра): победит самый богатый */
function endGame(){if(!S||S.over||NET.on&&!NET.host)return;if(rolling)return setTimeout(endGame,300);
 S.over=true;S.au=null;S.debts=[];S.offer=null;delete S.trq;delete S.phase0;S.phase='end';log('Партия завершена досрочно');over()}
/* игрок выбывает: компании банку, всё, что ждало его решения, отменяется */
function resign(id){if(!S||S.over||NET.on&&!NET.host)return;const q=S.ps[id];if(!q||q.bot||q.out)return;if(rolling)return setTimeout(()=>resign(id),300);
 const turn=cur()===q,off=S.phase==='offer'?S.trq?(S.trq.from===id||S.trq.to===id):!!S.own[S.offer]&&(S.own[S.offer].o===id||turn):false;
 const debt=S.debts?S.debts.indexOf(id):-1,A=S.phase==='auction'?S.au:null;
 goBust(q,null,' сдаётся и выбывает');q.jail=0;
 if(alive().length<2||!S.ps.some(x=>!x.bot&&!x.out))return endGame();
 let wake=false;
 if(debt>=0){S.debts.splice(debt,1);if(debt===0&&(!NET.on||id===NET.me))$('modal').hidden=true;wake=debt===0&&!S.debts.length}
 if(off){delete S.trq;if(S.phase0){S.phase=S.phase0;delete S.phase0}else if(S.phase==='offer')afterLand();$('modal').hidden=true;wake=true}
 /* чужое право выкупа на уже ничью компанию */
 if(S.phase==='take'&&!S.own[S.offer]){afterLand();if(!turn&&cur().bot)wake=true}
 if(A){const was=A.cur===id,j=A.act.indexOf(id);
  if(A.lead===id){log('Ставка выбывшего отменена, торги начинаются заново');S.au=null;if(!startAuction(A.i)){$('modal').hidden=true;afterLand();wake=true}}
  else if(j>=0){A.act.splice(j,1);if(A.k>j)A.k--;A.feed.push(q.name+': выбывает');if(was)auNext();else auDraw()}}
 if(turn){S.again=false;if(S.phase!=='auction'&&!(S.debts&&S.debts.length)){teleClose();if(!NET.on)$('modal').hidden=true;return nextTurn()}render();if(S.debts&&S.debts.length)debtUI();return}
 render();if(S.debts&&S.debts.length)return debtUI();
 if(wake&&cur().bot&&S.phase!=='auction')setTimeout(botAct,700)}
/* подтверждение отдельным окном, чтобы не мешать окнам хода */
function ask(text,hint,yes,run){$('askText').textContent=text;$('askHint').textContent=hint;$('askYes').textContent=yes;$('askov').hidden=false;
 $('askYes').onclick=()=>{$('askov').hidden=true;run()};$('askNo').onclick=()=>{$('askov').hidden=true}}
function gameBox(){const el=$('gameActs');if(!el)return;let h='';
 if(!S.over){const live=q=>q&&!q.out&&!q.bot,one=NET.on?S.ps[NET.me]:live(cur())?cur():S.ps.find(q=>q.id===S.lastHum&&live(q))||S.ps.find(live),humans=live(one)?[one]:[];
  h=humans.map(q=>`<button type="button" class="alt" data-resign="${q.id}">Сдаться${NET.on?'':': '+esc(q.name)}</button>`).join('');
  h+=!NET.on||NET.host?'<button type="button" class="alt" data-end="1">Завершить партию</button>':'<p class="hint">Завершить партию может только ведущий.</p>'}
 if(el._h!==h){el._h=h;el.innerHTML=h}}
$('gameActs').onclick=e=>{e.stopPropagation();const b=e.target.closest('button');if(!b||!S||S.over)return;
 if(b.dataset.end)return ask('Завершить партию сейчас? Победит самый богатый','Капитал: деньги, компании, филиалы и акции.','Завершить',endGame);
 const q=S.ps[+b.dataset.resign];ask('Сдаться, '+q.name+'?','Вы выбываете из партии, ваши компании возвращаются банку. Остальные продолжают.','Сдаться',()=>{if(S&&!S.over)dispatch({t:'resign',id:q.id})})};

/* действия игроков: всё, что меняет партию по нажатию, проходит через dispatch */
function dispatch(a){if(a.t==='resign'){if(!NET.on)return resign(a.id);if(!NET.host)return netSend(a);resign(NET.me);return netPublish()}
 if(!NET.on)return apply(a);if(!NET.host){netSend(a);return}if(!can(a,NET.me))return;const r=apply(a);netPublish();return r}
function apply(a){
 switch(a.t){
  case'roll':return spin(a.one,(x,y)=>{roll(a.one,x,y);if(alive().length<2)return over();render()});
  case'end':if(S.phase!=='end'||a.k&&a.k!==turnKey())return;return nextTurn();
  case'offer':return answer(a.ok);
  case'bid':return auRaise(S.au.cur,a.amt);
  case'pass':return auPass(S.au.cur);
  case'trade':return proposeTrade(a);
  case'tradeAns':return tradeAnswer(a.ok);
  case'dsh':{const q=S.ps[S.debts[0]],i=a.i;q.cash+=money(q.sh[i]*S.price[i]);log(q.name+' продаёт акции '+cells[i].n.replace('­',''));delete q.sh[i];return debtUI()}
  case'dbr':sellBr(S.ps[S.debts[0]],a.i);return debtUI();
  case'dmg':mortgage(S.ps[S.debts[0]],a.i);return debtUI();
  case'bankrupt':{const q=S.ps[S.debts[0]];q.cash=0;goBust(q,null);S.debts.shift();$('modal').hidden=true;if(alive().length<2)return over();if(q===cur())return nextTurn();render();if(cur().bot)setTimeout(botAct,600);return}
 }
 const p=cur();
 switch(a.t){
  case'tele':if(!teleTargets(p).includes(a.i)||S.phase!=='tele')return;teleClose();teleport(p,a.i);if(alive().length<2)return over();return render();
  case'stay':if(S.phase==='tele'){teleClose();log(p.name+' остаётся на Мальдивах');afterLand()}break;
  case'audit':if(S.phase==='audit'){audit(p,S.ps[a.id]);afterLand()}break;
  case'take':take(true);break;
  case'notake':take(false);break;
  case'buy':buy(true);break;
  case'skip':buy(false);break;
  case'use':useCard(p,a.k,a.id);break;
  case'bail':p.jail=0;log(p.name+' платит '+fmt(50)+' и выходит с проверки');pay(p,50);break;
  case'card':p.free--;p.jail=0;log(p.name+' использует карточку «Аудит пройден»');break;
  case'shares':trade(p,a.i,a.n);log(p.name+(a.n>0?' покупает ':' продаёт ')+Math.abs(a.n)+' акц. '+cells[a.i].n.replace('­',''));break;
  case'mg':mortgage(p,a.i);break;
  case'um':unmortgage(p,a.i);break;
  case'build':build(p,a.i);break;
  case'sellbr':sellBr(p,a.i);break;
  case'sellco':sellCo(p,a.i);break;
 }
 if(p.out&&S.phase!=='buy'){S.phase='end'}
 if(alive().length<2)return over();render()}

/* ===== сетевая игра по комнатам. Ведущий (создатель комнаты) считает правила и ботов, гости шлют действия и рисуют снимок ===== */
const NET_CHARS='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const SUPA_JS='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/dist/umd/supabase.js';
const NET_BOTS=['Бот Вера','Бот Алия','Бот Арман','Бот Дана'];
const netRandom=n=>{const a=new Uint32Array(n);crypto.getRandomValues(a);return Array.from(a,v=>NET_CHARS[v%NET_CHARS.length]).join('')};
const netIsLocal=()=>{const c=window.BM_CONFIG;return!c||!c.SUPABASE_URL||!c.SUPABASE_ANON_KEY||new URLSearchParams(location.search).has('local')};
/* всё, что пришло из сети, чистим от разметки */
const netClean=v=>JSON.parse(JSON.stringify(v===undefined?null:v),(k,x)=>typeof x==='string'?x.replace(/[<>"]/g,''):x);

/* транспорт: create, get, update, send, listen, close */
function LocalTransport(){const key=c=>'bm-room-'+c;let ch=null,h=null,code='';
 const read=c=>{try{return JSON.parse(localStorage.getItem(key(c)))}catch(e){return null}};
 const open=c=>{if(ch&&code===c)return;if(ch)ch.close();code=c;ch=new BroadcastChannel('bm-net-'+c);ch.onmessage=e=>{const m=e.data;if(!h)return;if(m.k==='move'&&h.move)h.move(netClean(m.action));if(m.k==='room'&&h.room)h.room(netClean(m.room))}};
 return{name:'local',
  async create(room){const old=read(room.code);if(old&&Date.now()-old.t<864e5)return false;localStorage.setItem(key(room.code),JSON.stringify(Object.assign({t:Date.now()},room)));return true},
  async get(c){return netClean(read(c))},
  async update(c,patch){open(c);const r=Object.assign(read(c)||{code:c},patch,{t:Date.now()});localStorage.setItem(key(c),JSON.stringify(r));ch.postMessage({k:'room',room:r})},
  async send(c,seat,action){open(c);ch.postMessage({k:'move',action})},
  async listen(c,handlers){open(c);h=handlers;if(h.status)h.status('в сети')},
  refresh(){if(!code)return;if(ch)ch.close();ch=null;open(code);if(h&&h.status)h.status('в сети')},
  close(){if(ch)ch.close();ch=null}}}
let supaLoad=null;
function loadSupa(){if(window.supabase)return Promise.resolve();return supaLoad||(supaLoad=new Promise((ok,no)=>{const s=document.createElement('script');s.src=SUPA_JS;s.onload=ok;s.onerror=()=>{supaLoad=null;s.remove();no(new Error('не загрузилась библиотека связи'))};document.head.appendChild(s)}))}
function SupabaseTransport(cfg){let db=null,ch=null,timer=null,again=null;
 const client=async()=>{if(db)return db;await loadSupa();return db=window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(u,o)=>fetch(u,o&&o.method==='PATCH'&&String(o.body).length<30000?Object.assign({},o,{keepalive:true}):o)}})};
 const must=r=>{if(r.error)throw new Error(r.error.message);return r.data};
 const now=()=>new Date().toISOString();
 const t={name:'supabase',got:{realtime:0,poll:0},
  async create(room){const d=await client();const r=await d.from('rooms').insert(Object.assign({updated_at:now()},room));if(r.error){if(r.error.code==='23505')return false;throw new Error(r.error.message)}return true},
  async get(c){const d=await client();return netClean(must(await d.from('rooms').select('code,host_token,state,seats,version').eq('code',c).maybeSingle()))},
  async update(c,patch){const d=await client();must(await d.from('rooms').update(Object.assign({updated_at:now()},patch)).eq('code',c))},
  async send(c,seat,action){const d=await client();must(await d.from('moves').insert({room:c,seat,action}))},
  /* основной канал realtime; раз в 2,5 с подстраховка запросом, если realtime молчит */
  async listen(c,h){const d=await client();const seen=new Set();let cursor=0,busy=false;
   if(h.move){const top=must(await d.from('moves').select('id').eq('room',c).order('id',{ascending:false}).limit(1));cursor=top[0]?top[0].id:0}
   const base=cursor;
   const move=(row,via)=>{if(row.id<=base||seen.has(row.id))return;seen.add(row.id);t.got[via]++;h.move(netClean(row.action))};
   const room=(row,via)=>{if(row&&row.seats&&row.version>h.ver()){t.got[via]++;h.room(netClean(row))}};
   const subscribe=()=>{if(ch)d.removeChannel(ch);const mine=ch=d.channel('bm-'+c+'-'+netRandom(4));
    if(h.move)ch.on('postgres_changes',{event:'INSERT',schema:'public',table:'moves',filter:'room=eq.'+c},p=>move(p.new,'realtime'));
    if(h.room)ch.on('postgres_changes',{event:'UPDATE',schema:'public',table:'rooms',filter:'code=eq.'+c},p=>room(p.new,'realtime'));
    mine.subscribe(s=>{if(s==='SUBSCRIBED'&&ch===mine)h.status('в сети')})};
   const poll=async()=>{if(busy)return;busy=true;try{
     if(h.move){const rows=must(await d.from('moves').select('id,action').eq('room',c).gt('id',cursor).order('id'));for(const r of rows){cursor=r.id;move(r,'poll')}}
     if(h.room)room(must(await d.from('rooms').select('code,state,seats,version').eq('code',c).gt('version',h.ver()).maybeSingle()),'poll');
     h.status('в сети')}catch(e){h.status('переподключение')}busy=false};
   subscribe();timer=setInterval(poll,2500);again=()=>{subscribe();poll()}},
  refresh(){if(again)again()},
  close(){clearInterval(timer);if(db&&ch)db.removeChannel(ch);ch=null}};
 return t}
const netTransport=()=>netIsLocal()?LocalTransport():SupabaseTransport(window.BM_CONFIG);

const roundText=()=>S.over||S.limit&&S.round>S.limit?'Партия окончена':'Круг '+S.round+(S.limit?' из '+S.limit:'');
function netLabel(){return NET.on?' · комната '+NET.code+' · '+NET.status:''}
function netSetStatus(s){if(NET.status===s)return;NET.status=s;const a=$('netStat');if(a)a.textContent=s;if(S&&$('rnd'))$('rnd').textContent=roundText()+netLabel()}
const netRead=(store,k)=>{try{return window[store].getItem(k)||''}catch(e){return''}};
const netWrite=(store,k,v)=>{try{v===null?window[store].removeItem(k):window[store].setItem(k,v)}catch(e){}};
function netMyToken(){let t=netRead('sessionStorage','bm-token')||(netIsLocal()?'':netRead('localStorage','bm-token'));if(!t)t=netRandom(20);
 netWrite('sessionStorage','bm-token',t);if(!netIsLocal()&&!netRead('localStorage','bm-token'))netWrite('localStorage','bm-token',t);return t}

/* запись bm-session: куда вернуться. В sessionStorage копия этой вкладки, в localStorage последняя (для закрытой вкладки) */
const NET_TTL=12*3600e3;
const netParse=s=>{try{const r=JSON.parse(s);return r&&/^[A-Z2-9]{4}$/.test(r.code)&&r.token?r:null}catch(e){return null}};
function netSaved(){const r=netParse(netRead('sessionStorage','bm-session'))||netParse(netRead('localStorage','bm-session'));
 if(!r||!!r.local!==netIsLocal())return null;if(!(Date.now()-r.savedAt<NET_TTL)){netForget(r.token);return null}return r}
function netForget(token){netWrite('sessionStorage','bm-session',null);const l=netParse(netRead('localStorage','bm-session'));if(!l||l.token===token)netWrite('localStorage','bm-session',null)}
function netRemember(){if(!NET.on||NET.gone||!NET.seats)return;if(S&&S.over)return netForget(NET.token);
 const seat=NET.seats.list.findIndex(x=>x&&x.token===NET.token);if(seat<0)return;
 const v=JSON.stringify({code:NET.code,token:NET.token,host:NET.host,seat,savedAt:Date.now(),local:netIsLocal()});netWrite('sessionStorage','bm-session',v);netWrite('localStorage','bm-session',v)}
/* открыта ли уже вкладка этого игрока в этом браузере: два ведущих одной комнаты быть не должно */
const netPeer=NETWORK_ENABLED&&window.BroadcastChannel?new BroadcastChannel('bm-alive'):null;
if(netPeer)netPeer.onmessage=e=>{const m=e.data;if(m&&m.ask&&NET.on&&!NET.gone&&m.ask===NET.code&&m.token===NET.token)netPeer.postMessage({here:m.token,code:NET.code})};
function netAlive(code,token){return new Promise(ok=>{if(!netPeer)return ok(false);const c=new BroadcastChannel('bm-alive');const done=v=>{clearTimeout(t);c.close();ok(v)};const t=setTimeout(()=>done(false),300);
 c.onmessage=e=>{if(e.data&&e.data.here===token&&e.data.code===code)done(true)};c.postMessage({ask:code,token})})}
async function netTokenFor(code){const r=netSaved();const t=r&&r.code===code?r.token:netMyToken();
 const fresh=await netAlive(code,t)?netRandom(20):t;netWrite('sessionStorage','bm-token',fresh);return fresh}

/* ведущий: снимок состояния в комнату */
let netTimer=null,netBusy=false,netAgain=false,netLast='';
function netSnapshot(){if(!S)return null;return JSON.parse(JSON.stringify(Object.assign({},S,{cells:cells.map(c=>{const b=c.b||c;return[b.n,c.rn,c.pn,b.rv,!!c.fresh]})}),(k,v)=>k==='an'||k==='fameDone'||k[0]==='_'?undefined:v))}
function netPublish(){if(!NET.host||netTimer)return;netTimer=setTimeout(netFlush,60)}
async function netFlush(){netTimer=null;if(netBusy){netAgain=true;return}
 const state=netSnapshot(),json=JSON.stringify([state,NET.seats]);if(json===netLast)return;netBusy=true;let wait=0;
 try{await NET.t.update(NET.code,{state,seats:NET.seats,version:++NET.ver});netLast=json;netSetStatus('в сети');netRemember()}catch(e){netSetStatus('переподключение');netAgain=true;wait=2000}
 netBusy=false;if(netAgain){netAgain=false;if(!netTimer)netTimer=setTimeout(netFlush,wait)}}

/* ведущий уходит со страницы: дописываем то, что ещё ждёт отправки */
function netLastWord(){if(!NET.host||NET.gone||!NET.seats)return;const state=netSnapshot();if(JSON.stringify([state,NET.seats])===netLast)return;NET.t.update(NET.code,{state,seats:NET.seats,version:++NET.ver}).catch(()=>{})}

/* можно ли игроку номер from выполнить действие a прямо сейчас */
function can(a,from){if(!S||S.over||rolling||!a)return false;const q=S.ps[from];if(!q||q.bot||q.out)return false;
 const own=i=>!!S.own[i]&&S.own[i].o===from;
 if(S.debts&&S.debts.length){if(S.debts[0]!==from)return false;return a.t==='bankrupt'||a.t==='dsh'&&!!q.sh[a.i]||a.t==='dmg'&&own(a.i)&&!S.own[a.i].m&&!S.own[a.i].br||a.t==='dbr'&&own(a.i)&&S.own[a.i].br>0}
 if(S.phase==='auction'){const A=S.au;if(!A||A.cur!==from||!A.act.includes(from))return false;const nb=A.bid+auStep();if(q.cash<nb)return false;return a.t==='pass'||a.t==='bid'&&(a.amt===nb||a.amt===nb+40)&&q.cash>=a.amt}
 if(S.phase==='offer'){if(S.trq)return a.t==='tradeAns'&&S.trq.to===from;return a.t==='offer'&&!!S.own[S.offer]&&S.own[S.offer].o===from}
 if(from!==S.turn)return false;
 const ph=S.phase,manage=ph==='buy'||ph==='roll'||ph==='end',calm=ph==='roll'||ph==='end',rival=id=>{const r=S.ps[id];return!!r&&r!==q&&!r.out};
 switch(a.t){
  case'roll':return ph==='roll'&&!(a.one&&q.jail);
  case'bail':return ph==='roll'&&!!q.jail;
  case'card':return ph==='roll'&&!!q.jail&&q.free>0;
  case'buy':return ph==='buy'&&q.cash>=value(S.offer);
  case'skip':return ph==='buy';
  case'take':case'notake':return ph==='take';
  case'stay':return ph==='tele';
  case'tele':return ph==='tele'&&teleTargets(q).includes(a.i);
  case'audit':return ph==='audit'&&rival(a.id);
  case'end':return ph==='end';
  case'mg':return manage&&own(a.i)&&!S.own[a.i].m&&!S.own[a.i].br;
  case'um':return manage&&own(a.i)&&!!S.own[a.i].m;
  case'build':return manage&&!!canBuild(q,a.i);
  case'sellbr':return manage&&own(a.i)&&S.own[a.i].br>0;
  case'use':return calm&&q.cards.includes(a.k)&&(a.k!=='frz'||rival(a.id));
  case'trade':{const T=a.T,r=S.ps[a.to];if(!calm||!rival(a.to)||!T||!Array.isArray(T.a)||!Array.isArray(T.b))return false;const sum=(v,max)=>Number.isInteger(v)&&v>=0&&v<=Math.max(0,max);
    return T.a.every(i=>tradable(r,i))&&T.b.every(i=>tradable(q,i))&&sum(T.ma,r.cash)&&sum(T.mb,q.cash)&&!!(T.a.length||T.b.length||T.ma||T.mb)}
 }
 return false}

/* ведущий: действия гостей */
function netMove(a){if(!a||!NET.host)return;if(a.t==='join')return netSeat(a);
 if(a.t==='leave'){const L=NET.seats.list,k=L.findIndex(x=>x&&x.token===a.token);if(k<1||!S||!S.over)return;L[k]=null;if($('rmSeats'))$('rmSeats').textContent=netTable();return netPublish()}
 const s=NET.seats.list.find(x=>x&&x.token===a.token);if(!s||s.pid===undefined)return;
 if(a.t==='face'){if(S&&isFace(a.avatar)&&!S.ps.some(q=>q.id!==s.pid&&avatarNo(q)===a.avatar)){s.avatar=S.ps[s.pid].avatar=a.avatar;render();netPublish()}return}
 if(a.t==='skin'){if(S&&isTok(a.skin)&&!S.ps.some(q=>q.id!==s.pid&&tokenOf(q)===a.skin)){s.skin=S.ps[s.pid].token=a.skin;render();netPublish()}return}if(a.t==='resign'){resign(s.pid);return netPublish()}if(!can(a,s.pid))return;apply(a);netPublish()}
function netSeat(a){const L=NET.seats.list;if(S||!a.token||!Number.isInteger(a.seat)||a.seat<0||a.seat>=L.length||L[a.seat]&&L[a.seat].token!==a.token)return;
 L.forEach((x,k)=>{if(x&&x.token===a.token)L[k]=null});L[a.seat]={name:String(a.name||'').trim().slice(0,18)||'Игрок '+(a.seat+1),token:a.token,skin:isTok(a.skin)?a.skin:'',avatar:isFace(a.avatar)?a.avatar:0,total:Number.isFinite(a.total)?Math.max(0,Math.min(1e9,a.total)):0};netPublish();netLobby()}

/* гость: отправка действия и приём снимков */
function netSend(a){if(NET.me===null)return;const m=$('modal');if(m.dataset.kind){m.querySelectorAll('button').forEach(b=>b.disabled=true);clearTimeout(netSend.t);netSend.t=setTimeout(()=>{NET.mkey='';netModal()},6000)}
 NET.t.send(NET.code,NET.me,Object.assign({token:NET.token},a)).catch(()=>netSetStatus('переподключение'))}
function netRoom(r){if(!r||!r.seats||r.version<=NET.ver)return;NET.ver=r.version;NET.seats=r.seats;
 const s=r.seats.list.find(x=>x&&x.token===NET.token);NET.me=s&&s.pid!==undefined?s.pid:null;
 if(!r.state){netLobby();return}
 netRemember();if(r.state.over)netForget(NET.token);
 if(NET.me===null){netForget(NET.token);netOpen(`<h2>Партия уже началась</h2><p>В этой комнате для вас нет места.</p><button class="alt" id="netBack">Назад</button>`);$('netBack').onclick=netLeave;return}
 NET.next=r.state;netTake()}
function netTake(){if(NET.anim||!NET.next)return;const st=NET.next;
 if(S&&(st.gid||0)!==(S.gid||0))netFresh();
 if(S&&st.spin&&st.spin.n>NET.spin){NET.spin=st.spin.n;NET.anim=true;throwDice(st.spin.one,st.spin.a,st.spin.b,()=>{NET.anim=false;netTake()});return}
 NET.next=null;netApply(st)}
function netApply(st){const first=!S,keep=S?S.ps.map(q=>[q._last,q._d,q._t]):null;
 st.cells.forEach(([n,rn,pn,rv,fr],i)=>Object.assign(cells[i],{n,rn,pn,rv,fresh:fr}));delete st.cells;
 if(st.over)st.fameDone=[];
 if(first){S=st;NET.spin=st.spin?st.spin.n:0}else{for(const k of Object.keys(S))if(!(k in st))delete S[k];Object.assign(S,st)}
 if(keep)S.ps.forEach((q,i)=>{if(keep[i])[q._last,q._d,q._t]=keep[i]});
 if(first){$('setup').hidden=true;$('netov').hidden=true;buildBoard();NET.trN=S.trRes?S.trRes.n:0;netRemember()}
 render();
 const R=S.trRes;if(R&&R.n!==NET.trN){NET.trN=R.n;const P=NET.pend;if(R.to===NET.me&&P){NET.pend=null;if(R.ok)$('modal').hidden=true;else tradeUI(S.ps[NET.me],S.ps[P.q],Object.assign(P.T,{msg:R.msg}))}}}

/* окна по снимку: каждое устройство видит только то, что адресовано ему */
function netModal(){if(!NET.on||!S)return;const m=$('modal'),me=NET.me,q=S.ps[me];let want='',draw=null;
 if(S.over){want='over';draw=over}
 else if(S.debts&&S.debts[0]===me&&q&&q.cash<0&&!q.out){want='debt:'+q.cash;draw=debtUI}
 else if(S.phase==='auction'&&S.au&&S.au.cur!==undefined){const A=S.au;want='au:'+[A.i,A.bid,A.cur,A.lead,A.feed.length];draw=auDraw}
 else if(S.phase==='offer'){if(S.trq){if(S.trq.to===me){want='trq:'+JSON.stringify(S.trq);draw=()=>tradeAsk(S.ps[S.trq.from],q,S.trq.T)}}
   else if(S.own[S.offer]&&S.own[S.offer].o===me){want='offer:'+S.offer+':'+S.tk;draw=askOwner}}
 else if(S.phase==='tele'&&S.turn===me&&q&&!q.bot&&!tapeMoving()&&!fxBusy()){want='tele:'+S.round+':'+teleTargets(q);draw=teleUI}
 if(want){if(want!==NET.mkey||NET.hid!==want&&(m.hidden||$('mbody').firstChild!==NET.node)){NET.mkey=want;NET.hid='';m.dataset.kind=want;draw();NET.node=$('mbody').firstChild}}
 else if(NET.mkey){NET.mkey='';if(m.dataset.kind){m.dataset.kind='';m.hidden=true}}}
/* чужой ход: кнопки видны, но неактивны */
function tradeRow(p,q,me){const hide=q===(NET.on?S.ps[NET.me]:p)||q.out,can=me&&!hide&&q!==p&&(S.phase==='roll'||S.phase==='end')&&!(S.debts&&S.debts.length);
 return`<div class="trw${hide?' off':can?'':' dim'}"><button class="sb alt trb" data-trade="${q.id}" ${can&&tradesLeft()?'':'disabled'}>Предложить сделку</button><span class="trn">${can?tradeNote():'Осталось сделок: '+(me?tradesLeft():TRADE_LIMIT)}</span></div>`}
/* вертикальный телефон с лентой: лист всегда одной высоты, от строки игроков до новостей */
function dockFit(){const t=document.querySelector('.turn'),ps=$('psum');if(!t)return;
 if(!(tapeOn()&&TP.matches)){if(t.style.height)t.style.height=t.style.maxHeight='';return}
 if(!ps||!ps.getClientRects().length||!newsBar.getClientRects().length)return;
 const h=Math.max(200,Math.round(newsBar.getBoundingClientRect().top-ps.getBoundingClientRect().bottom-scrollY-8))+'px';
 if(t.style.height!==h){t.style.maxHeight='none';t.style.height=h}}
addEventListener('resize',()=>{if(S)dockFit()});
function netActs(p){if(!NET.on||p.bot||p.id===NET.me)return;const a=$('acts');
 if(S.phase==='tele'||S.phase==='audit')a.innerHTML='<span class="hint wait">Ходит '+esc(p.name)+'…</span>';else a.querySelectorAll('button:not([data-a=auback])').forEach(b=>b.disabled=true);
 $('hint').textContent='Сейчас ходит '+p.name+'. Ваши кнопки станут активны в ваш ход.'}

/* меню и комната ожидания */
function netOpen(html){$('netbody').innerHTML=html;$('netov').hidden=false}
function netLeave(){NET.gone=true;netForget(NET.token);location.href=location.pathname+(new URLSearchParams(location.search).has('local')?'?local':'')}
const netSavedName=()=>{try{return localStorage.getItem('bm-name')||''}catch(e){return''}};
function netKeepName(v){try{localStorage.setItem('bm-name',v)}catch(e){}}
function netError(t){const e=$('netErr');if(e)e.textContent=t}
function netMenu(code){netOpen(`<h2>Игра по сети</h2>
 <label class="nl">Ваше имя<input id="netName" maxlength="18" placeholder="Игрок" value="${esc(netSavedName())}"></label>
 <div class="nl">Ваша фишка<button type="button" class="pickb" id="netTk"></button></div>
 <h3>Создать комнату</h3>
 <label class="nl">Мест за столом<select id="netN"><option>2</option><option>3</option><option selected>4</option></select></label>
 <label class="nl">Длина партии<select id="netRounds">${$('rounds').innerHTML}</select></label>
 <label class="nc"><input type="checkbox" id="netBots" checked> Свободные места займут боты</label>
 <button class="gold" id="netCreate">Создать комнату</button>
 <h3>Войти по коду</h3>
 <label class="nl">Код комнаты<input id="netCode" maxlength="4" autocomplete="off" autocapitalize="characters" placeholder="4 символа" value="${esc(code||'')}"></label>
 <button class="gold" id="netFind">Войти</button>
 <p class="hint" id="netErr">${netIsLocal()?'Проверочный режим: комнаты видны только во вкладках этого браузера.':''}</p>
 <button class="alt" id="netBack">Назад</button>`);
 $('netRounds').value=$('rounds').value;netTkDraw();
 $('netBack').onclick=()=>{$('netov').hidden=true};$('netCreate').onclick=netCreate;$('netFind').onclick=netJoin}
function netTkDraw(){const b=$('netTk');if(!b)return;
 if(!MQ.matches){b.innerHTML=facePic(COS.faces[0]);b.setAttribute('aria-label','Выбрать аватар');b.parentNode.firstChild.textContent='Ваш аватар';
  b.onclick=()=>pickFace(COS.faces[0],[],n=>{COS.faces[0]=n;cosSave();netTkDraw();drawSlots();const L=NET.on&&NET.seats&&NET.seats.list,k=L?L.findIndex(x=>x&&x.token===NET.token):-1;if(k<0)return;
   if(NET.host){L[k].avatar=n;netPublish()}else NET.t.send(NET.code,k,{t:'join',seat:k,name:L[k].name,token:NET.token,skin:COS.slots[0],avatar:n,total:L[k].total}).catch(()=>{})});return}
b.innerHTML=tokPic(COS.slots[0],PC[0]);b.setAttribute('aria-label','Выбрать фишку');b.onclick=()=>pickToken(COS.slots[0],[],t=>{COS.slots[0]=t;cosSave();netTkDraw();drawSlots();
 /* уже сидим за столом: сообщаем новый выбор ведущему */
 const L=NET.on&&NET.seats&&NET.seats.list,k=L?L.findIndex(x=>x&&x.token===NET.token):-1;if(k<0)return;if(NET.host){L[k].skin=t;netPublish()}else NET.t.send(NET.code,k,{t:'join',seat:k,name:L[k].name,token:NET.token,skin:t,avatar:COS.faces[0],total:L[k].total}).catch(()=>{})})}
function netName(){const v=($('netName')?$('netName').value:'').trim().slice(0,18);if(v)netKeepName(v);return v}
async function netCreate(){const btn=$('netCreate'),n=+$('netN').value,name=netName()||'Игрок 1',token=netMyToken(),t=netTransport();
 const seats={list:Array.from({length:n},(_,k)=>k?null:{name,token,skin:COS.slots[0],avatar:COS.faces[0],total:fameOf(name).total}),rounds:+$('netRounds').value,bots:$('netBots').checked,real:$('names').value==='real'};
 btn.disabled=true;netError('Создаём комнату…');
 try{for(let k=0;k<5;k++){const code=netRandom(4);if(!await t.create({code,host_token:token,state:null,seats,version:1}))continue;
   Object.assign(NET,{on:true,host:true,code,token,t,seats,ver:1,status:'подключение'});await t.listen(code,{move:netMove,status:netSetStatus,ver:()=>NET.ver});netLobby();return}
  throw new Error('не удалось подобрать свободный код')}catch(e){btn.disabled=false;netError('Не получилось: '+e.message)}}
async function netJoin(){const btn=$('netFind'),code=$('netCode').value.trim().toUpperCase(),t=netTransport();netName();
 if(!/^[A-Z2-9]{4}$/.test(code))return netError('Код состоит из 4 букв и цифр.');
 btn.disabled=true;netError('Ищем комнату…');
 const token=await netTokenFor(code);
 try{const room=await t.get(code);if(!room||!room.seats)throw new Error('комната '+code+' не найдена');
  if(room.state&&!room.seats.list.some(x=>x&&x.token===token))throw new Error('партия в этой комнате уже началась');
  Object.assign(NET,{on:true,host:false,code,token,t,me:null,ver:0,status:'подключение'});await t.listen(code,{room:netRoom,status:netSetStatus,ver:()=>NET.ver});netRoom(room)}
 catch(e){btn.disabled=false;netError('Не получилось: '+e.message)}}
const netLink=()=>location.href.split(/[?#]/)[0]+'?room='+NET.code+(netIsLocal()?'&local':'');
const netInvite=()=>'Играем в Бизнес Мир. Код комнаты: '+NET.code;
/* копирование: буфер обмена, а где его нет, временное поле и execCommand */
async function netCopyText(text){try{await navigator.clipboard.writeText(text);return true}catch(e){}
 const i=document.createElement('input');i.value=text;i.readOnly=true;i.style.cssText='position:fixed;top:0;left:0;opacity:0';document.body.appendChild(i);i.select();i.setSelectionRange(0,text.length);
 let ok=false;try{ok=document.execCommand('copy')}catch(e){}i.remove();return ok}
/* надпись «скопирована» держится 2 секунды и переживает перерисовку комнаты */
let netCopied={id:'',until:0};
function netShareLabels(){for(const[id,text]of[['netShare','Поделиться'],['netCopy','Скопировать ссылку']]){const b=$(id);if(b)b.textContent=netCopied.id===id&&Date.now()<netCopied.until?'Ссылка скопирована':text}}
async function netCopyLink(id){if(!await netCopyText(netLink()))return netError('Не удалось скопировать. Выделите ссылку ниже и скопируйте вручную.');
 netCopied={id,until:Date.now()+2000};netShareLabels();setTimeout(netShareLabels,2050)}
async function netShare(){if(!navigator.share)return netCopyLink('netShare');
 try{await navigator.share({text:netInvite(),url:netLink()})}catch(e){if(!e||e.name!=='AbortError')netCopyLink('netShare')}}
function netShareHtml(){const link=netLink(),u=encodeURIComponent(link),t=encodeURIComponent(netInvite());
 return`<div class="nshare"><button class="gold" id="netShare">Поделиться</button><button class="alt" id="netCopy">Скопировать ссылку</button><a id="netTg" href="https://t.me/share/url?url=${u}&amp;text=${t}" target="_blank" rel="noopener">Telegram</a><a id="netWa" href="https://wa.me/?text=${encodeURIComponent(netInvite()+' '+link)}" target="_blank" rel="noopener">WhatsApp</a></div>`}
function netLobby(){if(S)return;netRemember();const L=NET.seats.list,mine=L.findIndex(x=>x&&x.token===NET.token),typed=$('netSeatName')?$('netSeatName').value:netSavedName();
 const link=netLink();
 netOpen(`<h2>Комната <span id="netRoomCode">${esc(NET.code)}</span></h2>
 ${netShareHtml()}
 <p class="hint">Код или ссылка для остальных: <a href="${esc(link)}" target="_blank" rel="noopener">${esc(link)}</a></p>
 ${NET.host?'':`<label class="nl">Ваше имя<input id="netSeatName" maxlength="18" placeholder="Игрок" value="${esc(typed)}"></label>`}
 ${NET.host?'':'<div class="nl">Ваша фишка<button type="button" class="pickb" id="netTk"></button></div>'}
 <div id="netSeats">${L.map((s,k)=>`<div class="ns"><i style="background:${PC[k]}"></i><span>${s?esc(s.name)+(k===mine?' (вы)':k===0?' (ведущий)':''):'свободно'}</span>${!s&&!NET.host?`<button class="sb" data-seat="${k}">${mine<0?'Занять':'Пересесть'}</button>`:''}</div>`).join('')}</div>
 ${NET.host?`<p class="hint">Партию считает ваше устройство: не закрывайте и не сворачивайте вкладку. ${NET.seats.bots?'Свободные места займут боты.':''}</p><button class="gold" id="netStart">Начать игру</button>`:`<p class="hint">${mine<0?'Выберите свободное место.':'Место занято за вами. Ждём, пока ведущий начнёт.'}</p>`}
 <p class="hint" id="netErr"></p><p class="hint">Связь: <span id="netStat">${esc(NET.status)}</span></p><button class="alt" id="netBack">Выйти из комнаты</button>`);
 $('netBack').onclick=netLeave;if($('netStart'))$('netStart').onclick=netStart;netTkDraw();
 $('netShare').onclick=netShare;$('netCopy').onclick=()=>netCopyLink('netCopy');netShareLabels();
 $('netbody').querySelectorAll('[data-seat]').forEach(b=>b.onclick=()=>{const name=$('netSeatName').value.trim().slice(0,18);if(name)netKeepName(name);b.disabled=true;
  NET.t.send(NET.code,+b.dataset.seat,{t:'join',seat:+b.dataset.seat,name,token:NET.token,skin:COS.slots[0],total:fameOf(name||'Игрок '+(+b.dataset.seat+1)).total,avatar:COS.faces[0]}).catch(e=>netError('Не получилось: '+e.message))})}
/* кто сядет за стол в новой партии */
const netTable=()=>{const L=NET.seats.list,men=L.filter(Boolean).map(s=>s.name),free=L.length-men.length;return'За столом: '+men.join(', ')+(free?NET.seats.bots?' и боты: '+free:'. Свободных мест: '+free:'')};
function netStart(){const L=NET.seats.list,ps=[],used=new Set(),seatOf=[],bot=NET.seats.bot||{};
 L.forEach((s,k)=>{if(s)delete s.pid;if(!s&&!NET.seats.bots)return;let name=s?s.name:NET_BOTS[k];while(used.has(name))name=name.slice(0,16)+' 2';used.add(name);const p=newPlayer(ps.length,name,!s,PC[k]);if(s){s.pid=p.id;const total=k?s.total||0:fameOf(name).total;p.title=titleIdx(total);p.stage=stageOf(total)}seatOf.push(k);ps.push(p)});
 if(ps.length<2)return netError('Нужно минимум 2 игрока: дождитесь второго или включите ботов.');
 giveTokens(ps,Object.fromEntries(ps.map(p=>[p.id,L[seatOf[p.id]]?L[seatOf[p.id]].skin:bot[seatOf[p.id]]])));
 {const was=NET.seats.botFace||{};giveAvatars(ps,Object.fromEntries(ps.map(p=>[p.id,L[seatOf[p.id]]?L[seatOf[p.id]].avatar:was[seatOf[p.id]]])))}
 NET.seats.bot={};NET.seats.botFace={};ps.forEach(p=>{const k=seatOf[p.id];if(L[k]){L[k].skin=p.token;L[k].avatar=p.avatar}else{NET.seats.bot[k]=p.token;NET.seats.botFace[k]=p.avatar}});
 NET.me=L.find(x=>x&&x.token===NET.token).pid;$('netov').hidden=true;$('setup').hidden=true;startGame(ps,NET.seats.rounds,NET.seats.real);
 /* номер партии в комнате: по нему гости понимают, что началась новая */
 S.gid=NET.seats.gid||0;netPublish()}
/* убрать всё от прошлой партии перед новой */
function netFresh(){S=null;rolling=false;clearTimeout(botAct.w);clearTimeout(botAct.end);botAct.end=0;Object.assign(NET,{anim:false,spin:0,mkey:'',hid:'',pend:null,trN:0});$('modal').dataset.kind='';$('modal').hidden=true;$('peek').hidden=true;$('board').innerHTML='';if($('psum')){$('psum').innerHTML='';$('psum')._h=''}}
function netRematch(rounds){if(!NET.host||!S||!S.over)return;const L=NET.seats.list;
 if(L.filter(Boolean).length<2&&!NET.seats.bots)return $('rmSeats').textContent='Нужно минимум 2 игрока: за столом никого не осталось.';
 NET.seats.rounds=rounds;NET.seats.gid=(NET.seats.gid||0)+1;netFresh();netStart()}
/* «Выйти»: гость сообщает ведущему, чтобы тот освободил место */
async function netExit(){if(!NET.host&&NET.me!==null){try{await Promise.race([NET.t.send(NET.code,NET.me,{t:'leave',token:NET.token}),new Promise(ok=>setTimeout(ok,1200))])}catch(e){}}netLeave()}
/* можно ли вернуться по записи: комната есть, партия не окончена, токен подходит */
const netValid=(rec,room)=>!!room&&!!room.seats&&!(room.state&&room.state.over)&&(rec.host?room.host_token===rec.token:!room.state||room.seats.list.some(x=>x&&x.token===rec.token));
async function netOffer(rec){if(await netAlive(rec.code,rec.token))return false;
 try{if(!netValid(rec,await netTransport().get(rec.code))){netForget(rec.token);return false}}catch(e){/* нет связи: всё равно предложим, проверим при нажатии */}
 if(S||NET.on)return true;
 netOpen(`<h2>Вернуться в комнату <span id="netRoomCode">${esc(rec.code)}</span>?</h2><p class="hint">${rec.host?'Вы вели эту партию: она продолжится с того же места.':'Ваше место за столом сохранено.'}</p><p class="hint" id="netErr"></p><button class="gold" id="netYes">Вернуться</button><button class="alt" id="netBack">Нет</button>`);
 $('netBack').onclick=()=>{netForget(rec.token);$('netov').hidden=true};$('netYes').onclick=()=>netReturn(rec);return true}
async function netReturn(rec){const btn=$('netYes'),t=netTransport();btn.disabled=true;netError('Подключаемся…');
 try{const room=await t.get(rec.code);if(!netValid(rec,room)){netForget(rec.token);btn.remove();return netError('Этой комнаты больше нет или партия окончена.')}
  netWrite('sessionStorage','bm-token',rec.token);
  const base={on:true,host:!!rec.host,code:rec.code,token:rec.token,t,status:'подключение'};
  if(!rec.host){Object.assign(NET,base,{me:null,ver:0});await t.listen(rec.code,{room:netRoom,status:netSetStatus,ver:()=>NET.ver});return netRoom(room)}
  /* ведущий. Версию берём с запасом: запись, отправленная перед перезагрузкой, могла ещё не дойти */
  Object.assign(NET,base,{seats:room.seats,ver:room.version+5});await t.listen(rec.code,{move:netMove,status:netSetStatus,ver:()=>NET.ver});
  netLast='';if(!room.state){netLobby();return netPublish()}
  netRestore(room.state)}
 catch(e){NET.on=false;if(btn.isConnected)btn.disabled=false;netError('Не получилось: '+e.message)}}
function netRestore(st){st.cells.forEach(([n,rn,pn,rv,fr],i)=>Object.assign(cells[i],{n,rn,pn,rv,fresh:fr}));delete st.cells;if(st.over)st.fameDone=[];
 S=st;rolling=false;const s=NET.seats.list.find(x=>x&&x.token===NET.token);NET.me=s&&s.pid!==undefined?s.pid:0;
 $('setup').hidden=true;$('netov').hidden=true;buildBoard();render();netPublish();
 /* возобновляем то, что держалось на таймерах */
 if(S.debts&&S.debts.length)debtUI();
 else if(S.phase==='auction'&&S.au)auNext();
 else if(S.phase==='roll'&&S.spin&&!S.spin.done){const{one,a,b}=S.spin;S.spin.done=true;roll(one,a,b);if(alive().length<2)return over();render();if(cur().bot)setTimeout(botAct,750)}
 else if(S.phase!=='offer'&&cur().bot)setTimeout(botAct,750)}
/* вкладка вернулась из фона или появилась связь: переподписываемся и берём свежий снимок */
let netSyncing=false;
async function netSync(){if(!NET.on||NET.gone||netSyncing)return;netSyncing=true;
 try{NET.t.refresh();if(NET.host){netLast='';netPublish()}else{const room=await NET.t.get(NET.code);if(room)netRoom(room);netSetStatus('в сети')}}catch(e){netSetStatus('переподключение')}netSyncing=false}
async function netBoot(link){const rec=netSaved();if(rec&&(!link||rec.code===link)&&await netOffer(rec))return;if(link&&!S&&!NET.on)netMenu(link)}
if(NETWORK_ENABLED){$('netBtn').hidden=false;$('netBtn').onclick=()=>netMenu();
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')netSync()});
 addEventListener('online',netSync);addEventListener('offline',()=>{if(NET.on)netSetStatus('переподключение')});
 addEventListener('pageshow',e=>{if(e.persisted)netSync()});addEventListener('pagehide',()=>{netRemember();netLastWord()});
 netBoot((new URLSearchParams(location.search).get('room')||'').toUpperCase().slice(0,4))}
else{$('netBtn').remove();$('netov').remove()}

/* ===== автозавершение хода: только у человека, чей ход, в фазе «конец хода» ===== */
const AUTO_IDLE=1200,AUTO_WAIT=8000;
const turnKey=()=>(S.gid||0)+':'+S.round+':'+S.turn;
const AUTO={key:'',sig:'',left:0,at:0,sent:0,mouse:false,touch:false};
const autoCan=()=>!!S&&!S.over&&autoOn()&&S.phase==='end'&&!S.again&&!S.trq&&!(S.debts&&S.debts.length)&&myTurn()&&!cur().out;
/* есть ли чем заняться: построить, выкупить, сыграть приём, предложить сделку */
const autoMoves=p=>OWN.some(i=>canBuild(p,i)||S.own[i]&&S.own[i].o===p.id&&S.own[i].m&&p.cash>=umVal(i))||p.cards.length>0||tradesLeft()>0&&alive().some(q=>q!==p);
/* открытое окно или курсор (палец) над «Компаниями», «Приёмами», «Игроками» ставят отсчёт на паузу */
const autoHold=()=>AUTO.mouse||AUTO.touch||['modal','peek','askov','pickov','optov'].some(id=>$(id)&&!$(id).hidden);
function autoSync(){if(!autoCan()){AUTO.key='';return}
 const p=cur(),key=turnKey(),sig=JSON.stringify([p.cash,p.cards,S.trades,Object.entries(S.own).filter(([,o])=>o.o===p.id)]),total=autoMoves(p)?AUTO_WAIT:AUTO_IDLE;
 /* новый ход или любое действие: отсчёт заново */
 if(AUTO.key!==key||AUTO.sig!==sig){if(AUTO.key!==key)AUTO.sent=0;Object.assign(AUTO,{key,sig,left:total,at:Date.now()})}
 autoPaint()}
function autoPaint(){const b=document.querySelector('#acts [data-a=end]');if(!b)return;const t='Завершить ход'+(AUTO.key&&autoMoves(cur())?' ('+Math.max(1,Math.ceil(AUTO.left/1000))+')':'');if(b.textContent!==t)b.textContent=t}
setInterval(()=>{if(!S||!AUTO.key)return;const now=Date.now(),dt=now-AUTO.at;AUTO.at=now;
 if(!autoCan()||turnKey()!==AUTO.key)return autoSync();
 /* без дел отсчёт начинается после анимаций */
 if(rolling||tapeMoving()||fxBusy()){if(!autoMoves(cur()))AUTO.left=AUTO_IDLE;return}
 if(autoHold())return;AUTO.left-=dt;autoPaint();
 /* гостю повторяем, только если ведущий не ответил за 6 секунд: лишний «конец хода» он отбросит по ключу */
 if(AUTO.left<=0&&now-AUTO.sent>6000){AUTO.sent=now;dispatch({t:'end',k:AUTO.key})}},200);
addEventListener('pointermove',e=>{if(e.pointerType==='mouse')AUTO.mouse=!!(e.target.closest&&e.target.closest('[data-hold]'))},{passive:true});
document.documentElement.addEventListener('mouseleave',()=>{AUTO.mouse=false});
addEventListener('touchstart',e=>{AUTO.touch=!!(e.target.closest&&e.target.closest('[data-hold]'))},{passive:true});
for(const k of['touchend','touchcancel'])addEventListener(k,e=>{if(!e.touches.length)AUTO.touch=false},{passive:true});

/* human input */
document.addEventListener('click',e=>{if(!e.target.closest('.panel,.turn'))return;const b=e.target.closest('button');if(!b||!S||b.disabled||rolling)return;if(b.dataset.a==='auback'){const w=waiting();if(w){NET.mkey='';NET.on?netModal():w[1]()}return}if(S.debts&&S.debts.length){if(!NET.on)return debtUI();NET.mkey='';return netModal()}const p=cur();
 if(!myTurn())return;
 const d=b.dataset,a=d.a;
 if(a==='unpick'){PICK=null;return render()}
 if(a==='telewin')return teleUI();
 if(d.use==='frz'){PICK='frz';return render()}
 if(d.trade)return tradeUI(p,S.ps[+d.trade]);
 if(a==='roll'||a==='roll1'){b.disabled=true;return dispatch({t:'roll',one:a==='roll1'})}
 if(a==='end')return dispatch({t:'end',k:turnKey()});
 if(['stay','take','notake','buy','skip','bail','card'].includes(a))return dispatch({t:a});
 if(d.aud)return dispatch({t:'audit',id:+d.aud});
 if(d.use)return dispatch({t:'use',k:d.use});
 if(d.frz)return dispatch({t:'use',k:'frz',id:+d.frz});
 if(d.t)return dispatch({t:'shares',i:+d.t,n:+d.n});
 for(const [k,t] of [['mg','mg'],['um','um'],['b','build'],['sb','sellbr'],['sc','sellco']])if(d[k])return dispatch({t,i:+d[k]})});
}
