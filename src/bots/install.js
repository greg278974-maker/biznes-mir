/* Подключает решения ботов к точкам hooks, через которые их зовут правила. Вызывать один раз при старте (main.js, безголовый движок, тесты). */
import {hooks} from '../rules/hooks.js';
import {auMax,botJudge,takeAnswer,raise,takeLimit} from './bot.js';
export function installBots(){hooks.botAuMax=auMax;hooks.botJudge=botJudge;hooks.botTakeAnswer=takeAnswer;hooks.botTakeLimit=takeLimit;hooks.botRaise=raise}
