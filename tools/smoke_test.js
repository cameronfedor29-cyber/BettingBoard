// Smoke test for a rebuilt docs/index.html. usage: node tools/smoke_test.js [docs/index.html]
// Loads the page with the network blocked (so no Firebase or ESPN) and checks that the page itself is healthy.
const {chromium}=require('playwright');const path=require('path');
const file=path.resolve(process.argv[2]||path.join(__dirname,'..','docs','index.html'));
const NET=/Failed to load resource|net::ERR|ERR_|fonts\.|Failed to fetch|NetworkError|Load failed|firebase|firestore|identitytoolkit|googleapis|espn/i;
(async()=>{
 const bad=[];const ok=(c,m)=>{if(!c)bad.push(m)};
 const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1100,height:900}});
 await ctx.route(u=>u.protocol!=='file:',r=>r.abort());
 const pg=await ctx.newPage();const errs=[];
 pg.on('pageerror',e=>{const m=String(e&&e.message||e);if(!NET.test(m))errs.push('uncaught: '+m)});
 pg.on('console',x=>{if(x.type()==='error'&&!NET.test(x.text()))errs.push('console: '+x.text())});
 await pg.goto('file://'+file);await pg.waitForTimeout(1500);
 const r=await pg.evaluate(()=>{const o={};
  o.hasP=typeof P!=='undefined'&&Array.isArray(P);o.np=o.hasP?P.length:-1;
  o.cards=document.querySelectorAll('#grid .card').length;
  o.tabs=['tabC','tabG','tabPP','tabS','tabL','tabH','tabR'].filter(id=>!document.getElementById(id));
  o.gridText=(document.getElementById('grid')||{textContent:''}).textContent;
  o.h1=(document.querySelector('h1')||{textContent:''}).textContent;
  o.moved=!!document.getElementById('bbmoved');
  return o});
 ok(r.hasP,'the page has no pick list (P)');
 ok(r.cards===r.np,'card count '+r.cards+' does not match P.length '+r.np);
 ok(r.tabs.length===0,'missing tabs: '+r.tabs.join(','));
 ok(!/undefined|NaN/.test(r.gridText),'a card shows undefined or NaN');
 ok(r.h1==='BettingBoard','h1 is "'+r.h1+'"');
 ok(!r.moved,'the old "we moved" note leaked into the site');
 await pg.click('#tabG').catch(e=>bad.push('could not open All games: '+e.message));await pg.waitForTimeout(500);
 const g=await pg.evaluate(()=>(document.getElementById('agb')||{textContent:'missing'}).textContent);
 ok(g!=='missing'&&!/undefined|NaN|null/.test(g),'All games shows undefined, NaN or null');
 const gq=await pg.evaluate(()=>({bar:!!document.getElementById('gqs'),fn:typeof gqStage==='function'&&typeof gqRender==='function'}));
 ok(gq.bar&&gq.fn,'the All games parlay bar or its code is missing');
 await pg.click('#tabPP').catch(e=>bad.push('could not open Player props: '+e.message));await pg.waitForTimeout(500);
 const pp=await pg.evaluate(()=>({shown:!!document.getElementById('viewPP')&&!document.getElementById('viewPP').hidden,body:!!document.getElementById('ppb')}));
 ok(pp.shown&&pp.body,'the Player props tab did not open');
 await pg.click('#tabL').catch(e=>bad.push('could not open Friends league: '+e.message));await pg.waitForTimeout(500);
 errs.forEach(e=>bad.push(e));
 await b.close();
 if(bad.length){console.log('SMOKE FAIL\n - '+bad.join('\n - '));process.exit(1)}
 console.log('SMOKE OK ('+r.np+' picks, '+r.cards+' cards)');
})().catch(e=>{console.log('SMOKE FAIL: '+e.message);process.exit(1)});
