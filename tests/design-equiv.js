// Правила не изменились: партии из одних ботов с одними случайными числами дают тот же журнал
const {chromium}=require('playwright-core');const serve=require('./serve');
async function run(b,url,seed){const ctx=await b.newContext({viewport:{width:1366,height:768}}),p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/Failed to load/.test(m.text())&&errs.push(m.text()));
 await p.addInitScript(sd=>{localStorage.setItem('bm-snd','0');let a=sd;Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}},seed);
 await p.clock.install({time:0});await p.goto(url);await p.clock.pauseAt(60000);
 for(let k=0;k<4;k++)await p.selectOption('#ty'+k,'b');await p.evaluate(()=>{document.getElementById('hmore').open=true});await p.selectOption('#rounds','12');await p.click('#go');
 for(let k=0;k<600;k++){await p.clock.runFor(5000);if(await p.evaluate(()=>window.__t('!!S&&!!S.over')))break}
 const out=await p.evaluate(()=>window.__t('JSON.stringify({over:!!S.over,round:S.round,log:S.log,own:S.own,price:S.price,ps:S.ps.map(q=>[q.name,q.cash,q.pos,q.out,q.cards])})'));
 await ctx.close();return{out,errs}}
(async()=>{process.env.BM_ROOT=process.argv[2];delete require.cache[require.resolve('./serve')];const A=await require('./serve')();
 process.env.BM_ROOT='';delete require.cache[require.resolve('./serve')];const B=await require('./serve')();
 const br=await chromium.launch({channel:'msedge'});let bad=0;
 for(const seed of(process.env.SEEDS||'1,2,3,4,5,6').split(',').map(Number)){const a=await run(br,A.url,seed),b=await run(br,B.url,seed),j=JSON.parse(b.out),same=a.out===b.out;if(!same||b.errs.length||!j.over)bad++;
  if(!same){const x=JSON.parse(a.out).log.slice().reverse(),y=j.log.slice().reverse();let k=0;while(k<x.length&&x[k]===y[k])k++;console.log('     строк',x.length,y.length,'расхождение с',k);console.log('     было ',JSON.stringify(x.slice(Math.max(0,k-12),k+14)));console.log('     стало',JSON.stringify(y.slice(Math.max(0,k-12),k+14)))}
  console.log((same&&j.over&&!b.errs.length?'ОК   ':'СБОЙ ')+'зерно '+seed+': совпадает '+same+', партия окончена '+j.over+', круг '+j.round+', ошибок '+b.errs.length,b.errs.slice(0,2).join('|'))}
 console.log(bad?'НЕ ПРОЙДЕНО: '+bad:'всё совпало');await br.close();A.close();B.close()})();
