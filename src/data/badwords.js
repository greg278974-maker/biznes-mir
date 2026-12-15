/* Фильтр оскорбительных слов в имени игрока (только сборка для площадки). Простой список корней: русских и английских. */
const ROOTS=['хуй','хуе','хуя','хуё','пизд','ебан','ебат','ебал','ебуч','ебну','еблан','ёбан','ёб ','блят','бляд','мудак','мудил','залуп','гандон','пидор','пидар','пидр','педик','шлюх','долбоеб','долбоёб','fuck','shit','bitch','cunt','asshole','nigg','whore','slut','porn','faggot','pizd','eban','ebat','ebal','blyat','blyad','huy','hui','mudak','pidor','pidar'];
/* короткие корни ищем только как целое слово, чтобы не задеть обычные имена */
const WORDS=['сука','суки','сучка','ебя','дик','cock','dick','suka','анал','гей','хер','хрен','срать'];
const MAP={'0':'о','3':'з','4':'ч','6':'б','@':'а','$':'с','a':'а','e':'е','o':'о','p':'р','c':'с','x':'х','y':'у','k':'к','m':'м','t':'т','h':'н','b':'в','u':'и'};
const norm=s=>String(s||'').toLowerCase().replace(/ё/g,'е');
/* вариант с латинскими «двойниками» русских букв (xуй, пиzда не ловим: только простая подмена) */
const lat=s=>norm(s).replace(/[0346@$aeopcxykmthbu]/g,ch=>MAP[ch]||ch);
export function isBadName(name){const variants=[norm(name),lat(name)];for(const v of variants){const flat=v.replace(/[^a-zа-я]/g,'');if(ROOTS.some(r=>flat.includes(norm(r).replace(/\s/g,''))))return true;
 const toks=v.split(/[^a-zа-я]+/).filter(Boolean);if(toks.some(t=>WORDS.includes(t)))return true}return false}
/* при совпадении имя заменяется на «Игрок» */
export const cleanName=name=>isBadName(name)?'Игрок':name;
