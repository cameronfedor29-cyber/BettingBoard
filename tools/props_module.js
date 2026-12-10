/* ===== Player props from ESPN (DraftKings): a tab, a props slip with a parlay builder, and grading from box scores ===== */
var PPV=0,PPBH='',PPDH='',PPGH='',PPC={},PPQ={},PPB={},PPG={},PPN={},PPT=0,PPMT=0,PPJQ=[],PPJN=0,
PPU={lc:'N',d:'',ev:'',tm:'a',sk:'',op:{},so:false,f:'',msg:'',pp:'',ppt:false},PPS=[],
PPLG={N:{p:'basketball/nba',nm:'NBA'},F:{p:'football/nfl',nm:'NFL'}},
PPST={N:[['pts','Points','PTS'],['reb','Rebounds','REB'],['ast','Assists','AST'],['thr','Threes made','3PM'],['pra','Points + rebounds + assists','PRA'],['pr','Points + rebounds','P+R'],['pa','Points + assists','P+A'],['ra','Rebounds + assists','R+A'],['stl','Steals','STL'],['blk','Blocks','BLK']],
 F:[['pyd','Passing yards','PASS YDS'],['ptd','Passing TDs','PASS TD'],['vyd','Receiving yards','REC YDS'],['rec','Receptions','REC'],['ryd','Rushing yards','RUSH YDS'],['rrv','Rushing + receiving yards','RUSH+REC'],['pat','Pass attempts','PASS ATT'],['pcm','Completions','CMP'],['pin','Interceptions thrown','INT'],['car','Carries','CAR'],['prv','Passing + rushing yards','PASS+RUSH']]},
PPMR={N:[[/^Total Points$/,'pts'],[/^Total Rebounds$/,'reb'],[/^Total Assists$/,'ast'],[/^Total 3-Point Field Goals$/,'thr'],[/^Total Points, Rebounds, and Assists$/,'pra'],[/^Total Points and Rebounds$/,'pr'],[/^Total Points and Assists$/,'pa'],[/^Total Assists and Rebounds$/,'ra'],[/^Total Steals$/,'stl'],[/^Total Blocks$/,'blk']],
 F:[[/^Total Passing Yards\b/,'pyd'],[/^Total Passing Touchdowns\b/,'ptd'],[/^Total Receiving Yards\b/,'vyd'],[/^Total Receptions\b/,'rec'],[/^Total Rushing Yards\b/,'ryd'],[/^Total Rushing Plus Receiving Yards\b/,'rrv'],[/^Total Passing Attempts\b/,'pat'],[/^Total Pass Completions\b/,'pcm'],[/^Total Passing Interceptions\b/,'pin'],[/^Total Carries\b/,'car'],[/^Total Passing Plus Rushing Yards\b/,'prv']]},
PPLR=[[/^Points Milestones$/,'pts'],[/^Rebounds Milestones$/,'reb'],[/^Assists Milestones$/,'ast'],[/^3-Point Field Goals Milestones$/,'thr'],[/^Points \+ Assists \+ Rebounds Milestones$/,'pra'],[/^Points \+ Rebounds Milestones$/,'pr'],[/^Points \+ Assists Milestones$/,'pa'],[/^Rebounds \+ Assists Milestones$/,'ra'],[/^Steals Milestones$/,'stl'],[/^Blocks Milestones$/,'blk']];
function ppOn(){return typeof fetch==='function'&&!(window.BB_CONFIG&&BB_CONFIG.props===false)}
function ppSt(lc,k){var a=PPST[lc]||[];for(var i=0;i<a.length;i++)if(a[i][0]===k)return a[i];return null}
function ppPr(x){var v=x==null?'':String(x).replace(/−/g,'-').replace(/\s+/g,'');if(/^(even|ev)$/i.test(v))return 100;if(!/^[+-]?\d{3,4}$/.test(v))return null;var n=parseInt(v,10);return Math.abs(n)>=100&&Math.abs(n)<=5000?n:null}
function ppEt(ms){try{return new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York'}).format(new Date(ms))}catch(e){return ''}}
function ppDa(d,n){try{return new Date(Date.parse(d+'T12:00:00Z')+n*864e5).toISOString().slice(0,10)}catch(e){return d}}
function ppD8(d){return d.replace(/-/g,'')}
function ppSbU(lc,d){return 'https://site.api.espn.com/apis/site/v2/sports/'+PPLG[lc].p+'/scoreboard'+(d?'?dates='+ppD8(d):'')}
function ppCoreU(lc,id){var a=PPLG[lc].p.split('/');return 'https://sports.core.api.espn.com/v2/sports/'+a[0]+'/leagues/'+a[1]+'/events/'+id+'/competitions/'+id+'/odds/100/propBets?limit=1000'}
function ppJ(u,cb){var ac=typeof AbortController==='function'?new AbortController():null,tm=ac?setTimeout(function(){try{ac.abort()}catch(e){}},12000):0;
 try{fetch(u,{credentials:'omit',referrerPolicy:'no-referrer',signal:ac?ac.signal:undefined}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){clearTimeout(tm);cb(j)}).catch(function(){clearTimeout(tm);cb(null)})}catch(e){clearTimeout(tm);cb(null)}}
function ppJq(u,cb){PPJQ.push([u,cb]);ppJp()}
function ppJp(){while(PPJN<4&&PPJQ.length){var t=PPJQ.shift();PPJN++;(function(t){ppJ(t[0],function(j){PPJN--;try{t[1](j)}catch(e){}ppJp()})})(t)}}
function ppEv(lc,j){var o=[];((j&&j.events)||[]).forEach(function(e){try{var c=e.competitions[0],A=null,H=null;(c.competitors||[]).forEach(function(x){if(x.homeAway==='away')A=x;else if(x.homeAway==='home')H=x});
 if(!A||!H||!A.team||!H.team)return;var t=Date.parse(e.date||c.date);if(!isFinite(t))return;var s=e.status&&e.status.type&&e.status.type.state;
 o.push({id:String(e.id),lc:lc,t:t,d:ppEt(t),st:s==='post'?'post':s==='in'?'in':'pre',aa:String(A.team.abbreviation||'').toUpperCase(),ha:String(H.team.abbreviation||'').toUpperCase(),an:String(A.team.displayName||A.team.name||A.team.abbreviation||''),hn:String(H.team.displayName||H.team.name||H.team.abbreviation||''),ai:String(A.team.id),hi:String(H.team.id)})}catch(x){}});
 return o.sort(function(x,y){return x.t-y.t||(x.id<y.id?-1:1)})}
function ppBackoff(c){return c.ok?3e5:Math.min(12e4*Math.pow(2,Math.max(c.n-1,0)),12e5)}
function ppEnsureSb(lc){var td=etToday(),ds=lc==='N'?[td,ppDa(td,1),ppDa(td,2)]:[''];
 ds.forEach(function(d){var key='sb|'+lc+'|'+d,c=PPC[key];if(PPQ[key])return;if(c&&Date.now()-c.at<ppBackoff(c))return;
  PPQ[key]=1;ppJ(ppSbU(lc,d),function(j){delete PPQ[key];var o=PPC[key];PPC[key]=j?{at:Date.now(),ok:true,n:0,ev:ppEv(lc,j)}:{at:Date.now(),ok:false,n:(o&&o.n||0)+1,ev:(o&&o.ev)||[]};PPV++;ppRender()})})}
function ppEvs(lc,d){if(lc==='N'){var c=PPC['sb|N|'+d];return c?c.ev:[]}var f=PPC['sb|F|'];return f?f.ev.filter(function(e){return e.d===d}):[]}
function ppDays(lc){var td=etToday();if(lc==='N')return [td,ppDa(td,1),ppDa(td,2)].filter(function(d){var c=PPC['sb|N|'+d];return !c||!c.ok||c.ev.length});
 var f=PPC['sb|F|'],o=[];if(f)f.ev.forEach(function(e){if(e.d>=td&&o.indexOf(e.d)<0)o.push(e.d)});return o.sort()}
function ppRoster(lc,tid,cb){var k='ro|'+lc+'|'+tid,c=PPC[k];if(c&&c.ok&&Date.now()-c.at<216e5)return cb(c.m);
 ppJ('https://site.api.espn.com/apis/site/v2/sports/'+PPLG[lc].p+'/teams/'+tid+'/roster',function(j){if(!j)return cb(null);var m={};
  var add=function(a){if(!a||a.id==null)return;var inj='';(a.injuries||[]).forEach(function(i){if(i&&i.status&&!inj)inj=String(i.status)});m[String(a.id)]={n:String(a.displayName||a.fullName||''),sn:String(a.shortName||''),pos:String((a.position&&a.position.abbreviation)||''),inj:inj}};
  (j.athletes||[]).forEach(function(a){if(a&&Array.isArray(a.items))a.items.forEach(add);else add(a)});
  PPC[k]={at:Date.now(),ok:true,m:m};cb(m)})}
function ppDec(a){return a>0?100/(a+100):-a/(-a+100)}
function ppReduce(lc,items,ro){var main={},lad={},pl={},at=0,miss=0,cur=function(x){var n=x&&x.current&&x.current.target?x.current.target.value:null;return typeof n==='number'&&isFinite(n)?n:null},
 am=function(x){return ppPr(x&&x.odds&&x.odds.american?x.odds.american.value:null)};
 items.forEach(function(it){if(!it||!it.athlete||!it.type)return;var m=/athletes\/(\d+)/.exec(String(it.athlete.$ref||''));if(!m)return;var nm=String(it.type.name||''),k=null,isL=false;
  PPMR[lc].forEach(function(r){if(!k&&r[0].test(nm))k=r[1]});
  if(!k&&lc==='N')PPLR.forEach(function(r){if(!k&&r[0].test(nm)){k=r[1];isL=true}});
  if(!k)return;var key=m[1]+'|'+k;
  if(isL){var x=cur(it),o=am(it);if(x==null||o==null||x<1||x%1!==0)return;(lad[key]=lad[key]||[]).push([x,o]);return}
  (main[key]=main[key]||[]).push({l:cur(it),o:am(it),t:Date.parse(String(it.lastUpdated||''))})});
 var get=function(aid){var r=ro[aid];if(!r)return null;return pl[aid]=pl[aid]||{id:aid,n:r.n,sn:r.sn||r.n,pos:r.pos,inj:r.inj,tm:r.tm,m:{},ld:{}}};
 Object.keys(main).forEach(function(key){var a=main[key],p=key.split('|'),aid=p[0],k=p[1],l=a[0].l;
  if(!ro[aid]){miss++;return}if(l==null||!(l>0)||Math.abs(l*2-Math.round(l*2))>1e-9)return;if(a.length>1&&a[1].l!==l)return;
  var ov=a[0].o,un=a.length>1?a[1].o:null,t=a[0].t;
  if(lc==='N'){if(ov==null||un==null)return}else{ov=null;un=null}
  if(ov!=null&&un!=null&&l%1===0.5){var L=(lad[key]||[]).filter(function(q){return q[0]===Math.ceil(l)})[0];
   if(L){var pm=ppDec(L[1]),d0=Math.abs(pm-ppDec(ov)),d1=Math.abs(pm-ppDec(un));if(d1+0.012<d0){var tt=ov;ov=un;un=tt}}}
  var P=get(aid);if(!P)return;P.m[k]={l:l,o:ov,u:un,at:isFinite(t)?t:0};if(isFinite(t)&&t>at)at=t});
 Object.keys(lad).forEach(function(key){var p=key.split('|'),P=get(p[0]);if(!P)return;var seen={},a=[];lad[key].forEach(function(q){if(!seen[q[0]]){seen[q[0]]=1;a.push(q)}});a.sort(function(x,y){return x[0]-y[0]});if(a.length)P.ld[p[1]]=a});
 return {at:at,pl:pl,miss:miss}}
function ppEnsurePr(ev){var key='pr|'+ev.id,c=PPC[key];if(PPQ[key]||ev.st!=='pre'||ev.t<=Date.now())return c||null;
 if(c&&Date.now()-c.at<ppBackoff(c))return c;
 PPQ[key]=1;var items=[],ros={},left=3,bad=false,pg=1;
 var done=function(){if(--left>0)return;delete PPQ[key];var o=PPC[key];
  if(bad){PPC[key]={at:Date.now(),ok:false,n:(o&&o.n||0)+1,d:(o&&o.d)||null};PPV++;ppRender();return}
  var ro={};[['a',ev.aa],['h',ev.ha]].forEach(function(x){var m=ros[x[0]]||{};Object.keys(m).forEach(function(id){var r=m[id];ro[id]={n:r.n,sn:r.sn,pos:r.pos,inj:r.inj,tm:x[1]}})});
  PPC[key]={at:Date.now(),ok:true,n:0,d:ppReduce(ev.lc,items,ro)};PPV++;ppRender()};
 ppJ(ppCoreU(ev.lc,ev.id)+'&page=1',function(j){if(!j){bad=true;return done()}items=items.concat(j.items||[]);var pc=Math.min(+j.pageCount||1,4);
  if(pc>1){left+=pc-1;for(var p=2;p<=pc;p++)(function(p){ppJ(ppCoreU(ev.lc,ev.id)+'&page='+p,function(j2){if(!j2)bad=true;else items=items.concat(j2.items||[]);done()})})(p)}
  done()});
 ppRoster(ev.lc,ev.ai,function(m){if(!m)bad=true;else ros.a=m;done()});
 ppRoster(ev.lc,ev.hi,function(m){if(!m)bad=true;else ros.h=m;done()});
 return c||null}
/* ---- legs, the props slip and the pick text ---- */
function ppLegT(l,full){var s=ppSt(l.lc,l.sk),c=l.c==='g'?l.l+'+':(full===false?(l.c==='o'?'o':'u')+l.l:(l.c==='o'?'Over ':'Under ')+l.l);return (l.sn||l.nm)+' '+c+' '+(s?s[2]:l.sk)}
function ppSur(l,w){var n=pbSur(l.nm||l.sn);return n.length>w?n.slice(0,w-1)+'.':n}
function ppTx(L){var o=[],i,j;
 if(L.length===1){var l=L[0];
  var vs=[ppLegT(l)+' ('+l.k+')',ppLegT(l,false)+' ('+l.k+')',ppLegT(l),ppLegT(l,false)];
  for(i=0;i<vs.length;i++)if(vs[i].length<=110&&ktx(vs[i],110)===vs[i])return vs[i];return null}
 var ws=[12,9,7,5,4];
 for(i=0;i<ws.length;i++)for(j=0;j<2;j++){var x='Parlay: '+L.map(function(l){var s=ppSt(l.lc,l.sk),c=l.c==='g'?l.l+'+':(j===0?(l.c==='o'?'Over ':'Under ')+l.l:(l.c==='o'?'o':'u')+l.l);return ppSur(l,ws[i])+' '+c+' '+(s?s[2]:l.sk)}).join(' + ');
  if(x.length<=110&&ktx(x,110)===x)return x}
 return 'Parlay: '+L.length+' player props'}
function ppMa(L){return L[0].lc+':'+L.map(function(l){return l.aid+'.'+l.sk+'.'+l.c+l.l}).join(',')}
function ppHash(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul?Math.imul(h,16777619):(h*16777619)>>>0}return (h>>>0)}
function ppId(raw){return 'x'+('0000'+(ppHash(raw)%1679616).toString(36)).slice(-4)}
function ppPick(L,o){var x=ppTx(L);if(!x)return null;var ma=ppMa(L),id=ppId(ppMa(L.slice().sort(function(a,b){var u=ppMa([a]),v=ppMa([b]);return u<v?-1:u>v?1:0}))),ts=Math.min.apply(null,L.map(function(l){return l.t}));
 var s='~'+id+'|t'+Math.floor(ts/1000)+'|'+o+'|'+x+'\u00a6'+ma;return kpk(s)?s:null}
function ppTail(ma){if(typeof ma!=='string')return null;var m=/^([NF]):(.+)$/.exec(ma);if(!m||!PPST[m[1]])return null;var legs=[],ok=true;
 m[2].split(',').forEach(function(s){var q=/^(\d{3,9})\.([a-z0-9]{2,4})\.([oug])(\d{1,3}(?:\.5)?)$/.exec(s);if(!q){ok=false;return}var l=parseFloat(q[4]);if(q[3]==='g'&&(l%1!==0||l<1))ok=false;if(!ppSt(m[1],q[2]))ok=false;legs.push({aid:q[1],sk:q[2],c:q[3],l:l})});
 return ok&&legs.length&&legs.length<=4?{lc:m[1],legs:legs}:null}
function ppTot(L){var d=1,ap=false;L.forEach(function(l){d*=pbDec(l.o);if(l.est)ap=true});return {d:d,am:pbAm(d),ap:ap}}
function ppLive(){var n=Date.now();return PPS.filter(function(l){return l.t>n})}
function ppPar(){var L=PPS,n=Date.now(),er='';
 if(L.length<2)return {ok:false,er:''};
 if(L.length>4)er='A parlay pick holds up to 4 legs. Remove some or add them as singles.';
 else if(L.some(function(l){return l.t<=n}))er='A game on the slip has started. Remove that leg.';
 else if(L.some(function(l){return l.d!==L[0].d}))er='Parlay legs need to be on the same day.';
 else if(L.some(function(l){return l.lc!==L[0].lc}))er='Keep NBA and NFL legs in separate parlays.';
 if(er)return {ok:false,er:er};
 var t=ppTot(L),o=PPU.ppt&&ppPr(PPU.pp)!=null?ppPr(PPU.pp):t.am,pr=pbO(o);
 if(pr===null)return {ok:false,er:'That parlay pays more than +5000, which a pick can’t hold. Remove a leg.',t:t};
 if(!ppTx(L))return {ok:false,er:'The names are too long for one pick. Remove a leg or add them as singles.',t:t};
 return {ok:true,o:pr,t:t,er:''}}
function ppTog(ev,aid,sk,c,rung){var C=PPC['pr|'+ev.id],P=C&&C.d&&C.d.pl[aid];if(!P)return;
 var key=ev.id+'|'+aid+'|'+sk,i=-1,m=P.m[sk],ln=null,o=null;PPS.forEach(function(l,j){if(l.key===key)i=j});
 if(c==='o'||c==='u'){if(!m)return;ln=m.l;o=c==='o'?m.o:m.u}
 else{var r=(P.ld[sk]||[]).filter(function(q){return q[0]===rung})[0];if(!r)return;ln=rung;o=r[1]}
 var est=o==null;if(est)o=-110;
 var cu=i>=0?PPS[i]:null;if(cu&&cu.c===c&&cu.l===ln){PPS.splice(i,1);PPU.pp='';PPU.ppt=false;return}
 if(i<0&&PPS.length>=6){PPU.msg='The props slip holds up to 6 legs.';ppMsg();return}
 var nl={key:key,ev:ev.id,lc:ev.lc,d:ev.d,t:ev.t,k:ev.aa+'@'+ev.ha,aid:aid,nm:P.n,sn:P.sn||P.n,tm:P.tm,sk:sk,c:c,l:ln,o:o,est:est};
 if(i>=0)PPS[i]=nl;else PPS.push(nl);PPU.pp='';PPU.ppt=false}
function ppPut(list){var d=KD(),a=(PE.n[d]||[]).slice(),n=0,er='';
 list.forEach(function(s){if(er)return;var c=kpk(s);if(!c){er='bad';return}if(pbHas(c.id))return;if(klk(d,c)){er='locked';return}if(a.length>=PCAP){er='full';return}a.push(s);n++});
 if(n){PE.n[d]=a;sv(PEK,PE);peRender();peSync(d)}return {n:n,er:er}}
function ppMsg(){clearTimeout(PPMT);var m=el('ppm');if(m)m.textContent=PPU.msg||'';if(PPU.msg)PPMT=setTimeout(function(){PPU.msg='';var m2=el('ppm');if(m2)m2.textContent=''},7000)}
function ppAddGo(kind){
 if(!(PE.nick&&PE.nick.length>=2)){view('league');return}
 var L=PPS.slice(),r,s,say;
 if(kind==='parlay'){var P=ppPar();if(!P.ok){PPU.msg=P.er||'Add at least 2 legs.';ppMsg();return}s=ppPick(L,P.o);if(!s){PPU.msg='Couldn’t build that pick.';ppMsg();return}r=ppPut([s]);say=r.n?'Added the parlay to My slip.':''}
 else{var ps=[];L.forEach(function(l){if(l.t<=Date.now())return;var q=ppPick([l],l.o);if(q)ps.push(q)});if(!ps.length){PPU.msg='Nothing to add. Games on the slip may have started.';ppMsg();return}r=ppPut(ps);say=r.n?'Added '+r.n+(r.n===1?' pick':' picks')+' to My slip.':''}
 if(r.er==='full')PPU.msg='You’re at the '+PCAP+'-pick limit tonight. Remove one first.';
 else if(r.er==='locked')PPU.msg='That game already started.';
 else if(r.er)PPU.msg='Couldn’t add that pick.';
 else if(!r.n)PPU.msg='That’s already on your slip.';
 else PPU.msg=say;
 if(r.n&&!r.er){PPS=[];PPU.pp='';PPU.ppt=false}
 ppMsg();ppRender(true)}
/* ---- grading from final box scores ---- */
function ppBoxN(j){var p={};((j&&j.boxscore&&j.boxscore.players)||[]).forEach(function(t){(t.statistics||[]).forEach(function(s){var K=s.keys||[];
 (s.athletes||[]).forEach(function(a){if(!a||!a.athlete)return;var id=String(a.athlete.id),st=a.stats||[];
  if(a.didNotPlay||!st.length){p[id]={v:1};return}
  var g=function(k){var i=K.indexOf(k);return i<0?NaN:parseFloat(st[i])},ti=K.indexOf('threePointFieldGoalsMade-threePointFieldGoalsAttempted'),
  t3=ti<0?NaN:parseInt(String(st[ti]).split('-')[0],10),pt=g('points'),rb=g('rebounds'),as=g('assists');
  p[id]={pts:pt,reb:rb,ast:as,thr:t3,stl:g('steals'),blk:g('blocks'),pra:pt+rb+as,pr:pt+rb,pa:pt+as,ra:rb+as}})})});return p}
function ppBoxF(j){var p={},num=function(x){var n=parseFloat(x);return isFinite(n)?n:NaN};((j&&j.boxscore&&j.boxscore.players)||[]).forEach(function(t){(t.statistics||[]).forEach(function(s){var L=s.labels||[],nm=s.name,li=function(l){return L.indexOf(l)};
 (s.athletes||[]).forEach(function(a){if(!a||!a.athlete)return;var id=String(a.athlete.id),st=a.stats||[],o=p[id]=p[id]||{};
  if(nm==='passing'){var ca=li('C/ATT');if(ca>=0){var m=/^(\d+)\/(\d+)$/.exec(String(st[ca]||''));if(m){o.pcm=+m[1];o.pat=+m[2]}}else{o.pcm=num(st[li('C')]);o.pat=num(st[li('ATT')])}
   o.pyd=num(st[li('YDS')]);o.ptd=num(st[li('TD')]);o.pin=num(st[li('INT')])}
  else if(nm==='rushing'){o.car=num(st[li('CAR')]);o.ryd=num(st[li('YDS')])}
  else if(nm==='receiving'){o.rec=num(st[li('REC')]);o.vyd=num(st[li('YDS')])}})})});
 Object.keys(p).forEach(function(id){var o=p[id];['pyd','ptd','pat','pcm','pin','ryd','car','vyd','rec'].forEach(function(k){if(o[k]==null)o[k]=0});o.rrv=o.ryd+o.vyd;o.prv=o.pyd+o.ryd});return p}
function ppLegR(b,lg){if(b.v)return 'V';var v=b[lg.sk];if(typeof v!=='number'||!isFinite(v))return null;
 if(lg.c==='g')return v>=lg.l?'W':'L';if(v===lg.l)return 'V';return (v>lg.l)===(lg.c==='o')?'W':'L'}
function ppRes(c){if(!c||!c.ma||!ppOn())return '';var T=ppTail(c.ma);if(!T)return '';var now=Date.now();
 if(now<c.t+54e5||now-c.t>21*864e5)return '';
 var d=ppEt(c.t),k=T.lc+'|'+d,g=PPG[k];if(!PPN[k]){PPN[k]=1;ppKick()}
 if(!g||!g.ids)return '';
 var res=T.legs.map(function(lg){var f=null;g.ids.forEach(function(id){var b=PPB[id];if(b&&b.p&&b.p[lg.aid])f=b.p[lg.aid]});return f?ppLegR(f,lg):null});
 if(res.indexOf('L')>=0)return 'L';
 if(res.some(function(r){return r===null}))return '';
 return res.every(function(r){return r==='W'})?'W':'P'}
function ppKick(){clearTimeout(PPT);PPT=setTimeout(ppPump,40)}
function ppPump(){if(!ppOn())return;Object.keys(PPN).forEach(function(k){var g=PPG[k];if(g&&(g.busy||g.all))return;
 if(g&&g.at&&Date.now()-g.at<(g.n?Math.min(12e4*Math.pow(2,g.n-1),12e5):3e5))return;ppGrade(k)})}
function ppAfter(){try{peRender()}catch(e){}try{if(!el('viewSlip').hidden)msRender()}catch(e){}}
function ppGrade(k){var a=k.split('|'),lc=a[0],d=a[1],o=PPG[k]||{};PPG[k]={busy:1,at:o.at||0,n:o.n||0,ids:o.ids||[],all:false};
 ppJq(ppSbU(lc,d),function(j){
  if(!j){PPG[k]={at:Date.now(),n:(o.n||0)+1,ids:o.ids||[],all:false};return}
  var ev=ppEv(lc,j).filter(function(e){return e.d===d}),post=ev.filter(function(e){return e.st==='post'}),ids=[],bad=false,need=[];
  post.forEach(function(e){if(PPB[e.id]&&PPB[e.id].p)ids.push(e.id);else need.push(e)});
  var fin=function(){PPG[k]={at:Date.now(),n:bad?(o.n||0)+1:0,ids:ids,all:!bad&&ev.length>0&&post.length===ev.length};PPV++;ppAfter()};
  if(!need.length)return fin();
  var left=need.length;
  need.forEach(function(e){ppJq('https://site.api.espn.com/apis/site/v2/sports/'+PPLG[lc].p+'/summary?event='+e.id,function(s){
   var p=s?(lc==='N'?ppBoxN(s):ppBoxF(s)):null;if(p&&Object.keys(p).length){PPB[e.id]={p:p};ids.push(e.id)}else bad=true;
   if(--left===0)fin()})})})}
/* ---- the tab ---- */
function ppBtn(ev,P,sk,c,ln,o,dis){var s=ppSt(ev.lc,sk),est=o==null,pv=est?-110:o,key=ev.id+'|'+P.id+'|'+sk,on=PPS.some(function(l){return l.key===key&&l.c===c&&l.l===ln}),
 lab=c==='g'?ln+'+':(c==='o'?'Over ':'Under ')+ln,aria=lab+' '+(est?'≈ ':'')+fo(pv)+', '+P.n+' '+(s?s[1].toLowerCase():sk)+(est?', estimated price':'')+'. '+(on?'Remove from':'Add to')+' props slip';
 return '<button type="button" class="ppx'+(c==='g'?' ppl2':'')+(on?' on':'')+'" data-ppl="'+P.id+'|'+sk+'|'+c+(c==='g'?ln:'')+'" data-pf="l:'+P.id+'|'+sk+'|'+c+(c==='g'?ln:'')+'" aria-pressed="'+on+'" aria-label="'+pesc(aria)+'"'+(dis?' disabled':'')+'><span>'+pesc(lab)+'</span><b>'+(est?'≈ ':'')+pesc(fo(pv))+'</b></button>'}
function ppMk(ev,P,sk,out){var m=P.m[sk],ld=P.ld[sk]||[],h='';
 if(m)h+='<div class="ppo" role="group" aria-label="'+pesc(P.n+' '+(ppSt(ev.lc,sk)||[0,sk])[1])+'">'+ppBtn(ev,P,sk,'o',m.l,m.o,out)+ppBtn(ev,P,sk,'u',m.l,m.u,out)+'</div>';
 if(ld.length)h+='<div class="ppo ppld" role="group" aria-label="'+pesc(P.n+' more lines')+'">'+ld.map(function(q){return ppBtn(ev,P,sk,'g',q[0],q[1],out)}).join('')+'</div>';
 return h}
function ppRow(ev,P,sk){var out=P.inj==='Out',op=!!PPU.op[P.id],h='<li class="ppr"><div class="ppn"><b>'+pesc(P.n)+'</b><span class="ppps">'+pesc(P.pos)+'</span>'+(P.inj?'<span class="ppi'+(out?' out':'')+'">'+pesc(P.inj)+'</span>':'')+'</div>'+ppMk(ev,P,sk,out);
 var more=PPST[ev.lc].filter(function(s){return s[0]!==sk&&(P.m[s[0]]||P.ld[s[0]])});
 if(more.length)h+='<button type="button" class="alnk ppmo" data-ppx="'+P.id+'" data-pf="x:'+P.id+'" aria-expanded="'+op+'">'+(op?'Hide other props':'All props ('+more.length+' more)')+'</button>';
 if(op)more.forEach(function(s){h+='<div class="ppst"><span class="ppsl">'+pesc(s[1])+'</span>'+ppMk(ev,P,s[0],out)+'</div>'});
 return h+'</li>'}
function ppLoaded(lc){var td=etToday(),ks=lc==='N'?[td,ppDa(td,1),ppDa(td,2)].map(function(d){return 'sb|N|'+d}):['sb|F|'],ok=true,bad=false;ks.forEach(function(k){var c=PPC[k];if(!c)ok=false;else if(!c.ok)bad=true});return ok?(bad?-1:1):0}
function ppBody(ev,C){if(!ev){var ld=ppLoaded(PPU.lc);return '<p class="agno">'+(ld===0?'Loading games…':ld<0?'Couldn’t load the games list right now. It retries on its own.':'No '+PPLG[PPU.lc].nm+' games on the board right now.')+'</p>'}
 var now=Date.now(),head='<div class="pph"><b>'+pesc(ev.an+' at '+ev.hn)+'</b><span class="lcn">'+pesc(ctm(ev.t))+(C&&C.d&&C.d.at?' · Updated '+pesc(ctm(C.d.at)):'')+'</span></div>';
 if(ev.st!=='pre'||ev.t<=now)return head+'<p class="agno">'+(ev.st==='post'?'This game is over.':'This game has started. Props are closed.')+'</p>';
 if(!C||(!C.d&&C.ok!==false))return head+'<p class="agno" role="status">Loading props…</p>';
 if(!C.d)return head+'<p class="agno">Couldn’t load props right now. <button type="button" class="alnk" data-ppre="1">Try again</button></p>';
 var tm=PPU.tm==='h'?ev.ha:ev.aa,all=Object.keys(C.d.pl).map(function(id){return C.d.pl[id]}).filter(function(p){return p.tm===tm}),
 sts=PPST[ev.lc].map(function(s){return [s,all.filter(function(p){return p.m[s[0]]||p.ld[s[0]]}).length]}).filter(function(x){return x[1]>0}),sk=PPU.sk;
 if(!sts.some(function(x){return x[0][0]===sk}))sk=sts.length?sts[0][0][0]:'';PPU.sk=sk;
 var h=head+'<div class="lsg ppt" role="group" aria-label="Team">'+[['a',ev.aa,ev.an],['h',ev.ha,ev.hn]].map(function(t){return '<button type="button" data-ppt="'+t[0]+'" data-pf="t:'+t[0]+'" class="'+(PPU.tm===t[0]?'on':'')+'" aria-pressed="'+(PPU.tm===t[0])+'" aria-label="'+pesc(t[1]+', '+t[2])+'">'+pesc(t[1])+'</button>'}).join('')+'</div>';
 if(!sts.length)return h+'<p class="agno">'+(Object.keys(C.d.pl).length?'No props listed for '+pesc(tm)+' yet.':'No player props are posted for this game yet. Sportsbooks usually post them close to game day.')+'</p>';
 h+='<div class="ppstat" role="group" aria-label="Stat">'+sts.map(function(x){var on=x[0][0]===sk;return '<button type="button" class="chip'+(on?' on':'')+'" data-ppk="'+x[0][0]+'" data-pf="k:'+x[0][0]+'" aria-pressed="'+on+'">'+pesc(x[0][1])+' '+x[1]+'</button>'}).join('')+'</div>';
 if(ev.lc==='F')h+='<p class="hint" style="margin:0 0 6px">NFL props come without prices. Each starts at ≈ -110. Change the price on the slip to match your book.</p>';
 var rows=all.filter(function(p){return p.m[sk]||p.ld[sk]}).sort(function(x,y){var a=x.m[sk]?x.m[sk].l:-1,b=y.m[sk]?y.m[sk].l:-1;return b-a||(x.n<y.n?-1:1)});
 return h+'<ul class="ppl">'+rows.map(function(p){return ppRow(ev,p,sk)}).join('')+'</ul>'}
function ppSlipH(){var L=PPS,n=L.length;if(!n)return '';var now=Date.now(),P=ppPar(),t=ppTot(L),sy=L[0].lc;
 var h='<summary data-pf="so"><span>Props slip · '+n+(n===1?' leg':' legs')+'</span><span class="ppsm">'+(n>1?(t.ap?'≈ ':'')+pesc(fo(t.am))+' parlay':(L[0].est?'≈ ':'')+pesc(fo(L[0].o)))+'</span></summary><div class="ppsb"><ul class="ppsl">';
 L.forEach(function(l,i){var st=l.t<=now;h+='<li><div class="ppsn"><b>'+pesc(ppLegT(l))+'</b><span class="pps2">'+pesc(l.k.replace('@',' at ')+' · '+ctm(l.t))+(st?' · Started':'')+'</span></div>'
  +'<label class="ppsp"><span class="vh">Price for '+pesc(ppLegT(l))+'</span><input class="ppip" data-ppi="'+i+'" type="text" inputmode="numeric" autocomplete="off" autocapitalize="off" spellcheck="false" value="'+pesc(fo(l.o))+'"></label>'
  +'<button type="button" class="chip" data-ppr="'+i+'" data-pf="r:'+i+'" aria-label="Remove '+pesc(ppLegT(l))+'">Remove</button>'+(l.est?'<span class="ppes">Estimated price. Use your book’s.</span>':'')+'</li>'});
 h+='</ul>';
 if(n>1){var bo=P.ok?P.o:(PPU.ppt&&ppPr(PPU.pp)!=null?ppPr(PPU.pp):t.am);
  h+='<div class="ppcb"><label class="ppsp"><span>Parlay price</span><input class="ppip ppipp" data-ppi="p" type="text" inputmode="numeric" autocomplete="off" autocapitalize="off" spellcheck="false" value="'+pesc(PPU.ppt?PPU.pp:fo(t.am))+'" aria-label="Parlay price"></label>'
   +'<span class="ppbe" id="ppbe">Break-even '+(100*ppDec(bo)).toFixed(1)+'%</span></div>'
   +'<p class="hint" style="margin:6px 0 0">Multiplied from the leg prices. Books price legs from the same game differently, so check theirs.</p>'}
 h+='<p class="msg" id="ppse" role="status"'+(P.er?'':' hidden')+'>'+pesc(P.er||'')+'</p>';
 h+='<div class="tools">'+(n>1?'<button type="button" class="chip on" data-ppadd="parlay" data-pf="a:p">'+(PE.nick&&PE.nick.length>=2?'Add parlay to my slip':'Join to add to my slip')+'</button>':'')
  +'<button type="button" class="chip'+(n>1?'':' on')+'" data-ppadd="singles" data-pf="a:s">'+(n>1?'Add '+n+' singles':(PE.nick&&PE.nick.length>=2?'Add to my slip':'Join to add to my slip'))+'</button>'
  +'<button type="button" class="chip" data-ppclr="1" data-pf="c">Clear</button></div></div>';
 return h}
function ppRender(force){var vw=el('viewPP');if(!vw||vw.hidden||!ppOn())return;
 var L=PPU.lc,now=Date.now();ppEnsureSb(L);
 var days=ppDays(L),d=days.indexOf(PPU.d)>=0?PPU.d:(days[0]||'');PPU.d=d;
 var evs=ppEvs(L,d),ev=null;evs.forEach(function(e){if(e.id===PPU.ev)ev=e});
 if(!ev){ev=evs.filter(function(e){return e.st==='pre'&&e.t>now})[0]||evs[0]||null;PPU.ev=ev?ev.id:''}
 var C=ev?ppEnsurePr(ev):null;
 var ae=document.activeElement,typing=!!(ae&&ae.classList&&ae.classList.contains('ppip')&&vw.contains(ae));
 [].forEach.call(el('ppsp').children,function(b){var on=b.dataset.pps===L;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false')});
 var tdy=etToday(),dh=days.length>1?days.map(function(x){var on=x===d,tt=x===tdy;return '<button type="button" class="agdb'+(on?' on':'')+'" data-ppd="'+x+'" data-pf="d:'+x+'" aria-pressed="'+on+'" aria-label="'+(tt?'Today, '+agMd(x):agLb(x))+'"><span class="agdw">'+(tt?'Today':agWk(x))+'</span> <span class="agdn">'+agMd(x)+'</span></button>'}).join(''):'';
 var gh=evs.map(function(e){var on=ev&&e.id===ev.id,st=e.st!=='pre'||e.t<=now;return '<button type="button" class="ppgb'+(on?' on':'')+'" data-ppe="'+e.id+'" data-pf="e:'+e.id+'" aria-pressed="'+!!on+'"><b>'+pesc(e.aa+' at '+e.ha)+'</b><span>'+pesc(e.st==='post'?'Final':st?'Started':ctm(e.t))+'</span></button>'}).join('');
 var bh=ppBody(ev,C),box=el('ppb');
 if(force||bh!==PPBH||dh!==PPDH||gh!==PPGH){var keep=document.activeElement&&vw.contains(document.activeElement)?(document.activeElement.dataset||{}).pf:'';
  el('ppd').innerHTML=dh;el('ppg').innerHTML=gh;box.innerHTML=bh;PPBH=bh;PPDH=dh;PPGH=gh;
  el('ppn').textContent=evs.length?evs.length+(evs.length===1?' game':' games'):'';
  var sbn=el('ppd').querySelector('.on');if(sbn&&el('ppd').scrollWidth>el('ppd').clientWidth+1){try{el('ppd').scrollLeft=sbn.offsetLeft-(el('ppd').clientWidth-sbn.offsetWidth)/2}catch(e){}}
  if(keep&&!typing){var f=vw.querySelector('[data-pf="'+keep.replace(/"/g,'')+'"]');if(f)try{f.focus()}catch(e){}}}
 var sl=el('pps');if(sl&&!typing){var h=ppSlipH(),hs=h+PPU.so+PE.nick;if(sl.dataset.h!==hs||force){sl.dataset.h=hs;var k2=document.activeElement&&sl.contains(document.activeElement)?(document.activeElement.dataset||{}).pf:'';sl.innerHTML=h;sl.hidden=!h;sl.open=!!PPU.so&&!!h;if(k2){var f2=sl.querySelector('[data-pf="'+k2+'"]');if(f2)try{f2.focus()}catch(e){}}}}
 var m=el('ppm');if(m&&m.textContent!==(PPU.msg||''))m.textContent=PPU.msg||''}
function ppClick(e){var t=e.target&&e.target.closest?e.target.closest('button,summary'):null;if(!t)return;var D=t.dataset||{},vw=el('viewPP');if(!vw.contains(t))return;
 if(t.tagName==='SUMMARY'){e.preventDefault();PPU.so=!PPU.so;ppRender(true);return}
 if(D.pps){if(D.pps!==PPU.lc){PPU.lc=D.pps;PPU.d='';PPU.ev='';PPU.sk='';PPU.tm='a';PPS=PPS.filter(function(l){return l.lc===D.pps});PPU.pp='';PPU.ppt=false}}
 else if(D.ppd){PPU.d=D.ppd;PPU.ev=''}
 else if(D.ppe){PPU.ev=D.ppe;PPU.tm='a'}
 else if(D.ppt){PPU.tm=D.ppt}
 else if(D.ppk){PPU.sk=D.ppk}
 else if(D.ppx){PPU.op[D.ppx]=!PPU.op[D.ppx]}
 else if(D.ppre){PPC['pr|'+PPU.ev]=null}
 else if(D.ppl){var a=D.ppl.split('|'),ev=null;ppEvs(PPU.lc,PPU.d).forEach(function(x){if(x.id===PPU.ev)ev=x});if(!ev||ev.t<=Date.now())return;var c=a[2].charAt(0);ppTog(ev,a[0],a[1],c,c==='g'?parseInt(a[2].slice(1),10):null)}
 else if(D.ppr!==undefined){PPS.splice(+D.ppr,1);PPU.pp='';PPU.ppt=false}
 else if(D.ppclr){PPS=[];PPU.pp='';PPU.ppt=false;PPU.so=false}
 else if(D.ppadd){ppAddGo(D.ppadd);return}
 else if(D.ppgo){view('slip');return}
 else return;
 ppRender(true)}
function ppInput(e){var t=e.target;if(!t||!t.classList||!t.classList.contains('ppip'))return;var v=String(t.value||'').replace(/−/g,'-').replace(/\s+/g,''),o=ppPr(v);
 if(t.dataset.ppi==='p'){PPU.pp=t.value;PPU.ppt=true}
 else{var l=PPS[+t.dataset.ppi];if(!l)return;if(o!=null){l.o=o;l.est=false}if(!PPU.ppt){/* parlay price follows the legs until typed */}}
 var P=ppPar(),be=el('ppbe'),t2=ppTot(PPS),bo=P.ok?P.o:(PPU.ppt&&ppPr(PPU.pp)!=null?ppPr(PPU.pp):t2.am),se=el('ppse');
 if(be)be.textContent='Break-even '+(100*ppDec(bo)).toFixed(1)+'%';
 if(se){se.textContent=P.er||'';se.hidden=!P.er}
 var sm=document.querySelector('#pps .ppsm');if(sm)sm.textContent=PPS.length>1?(t2.ap?'≈ ':'')+fo(t2.am)+' parlay':(PPS[0].est?'≈ ':'')+fo(PPS[0].o);
 var cp=document.querySelector('#pps .ppipp');if(cp&&!PPU.ppt&&t.dataset.ppi!=='p')cp.value=fo(t2.am)}
function ppInit(){var b=el('tabPP');if(b&&!ppOn())b.hidden=true;if(b)b.addEventListener('click',function(){view('pp')});var vw=el('viewPP');if(!vw)return;
 vw.addEventListener('click',ppClick);vw.addEventListener('input',ppInput);
 setInterval(function(){try{ppRender()}catch(e){}},30000);setInterval(function(){try{ppPump()}catch(e){}},60000)}
