import sys
# In-place patch: betting lines from ESPN (DraftKings) on every open game in All games,
# and the pick builder fills the line and price when a side is tapped.
# Run AFTER patch_site.py and patch_share.py:  python3 patch_lines.py <index.html>
p=sys.argv[1]
s=open(p,encoding='utf-8').read()
def rep(old,new,cnt=1):
    global s
    n=s.count(old)
    assert n==cnt,(n,old[:110])
    s=s.replace(old,new)

# ---------- CSS ----------
rep(".agno{margin:8px 0 0;color:var(--mute);font-size:.88rem}",
    ".agno{margin:8px 0 0;color:var(--mute);font-size:.88rem}\n"
    ".agln{display:flex;flex-wrap:wrap;gap:2px 16px;margin:6px 0 0;font-size:.85rem;color:var(--ink)}\n"
    ".agln .agll{color:var(--mute);margin-right:5px}\n"
    ".gm .agln{margin-top:4px}")

# ---------- JS module ----------
MOD=r"""/* ===== Lines from ESPN (DraftKings) ===== */
var LXV=0,LXC={},LXQ={},LXM={},
LXMAP={NBA:[['basketball/nba','']],NHL:[['hockey/nhl','']],NFL:[['football/nfl','']],
 CBB:[['basketball/mens-college-basketball','&groups=50&limit=400']],
 CFB:[['football/college-football','&groups=80&limit=300'],['football/college-football','&groups=81&limit=300']],
 WCB:[['basketball/womens-college-basketball','&groups=50&limit=400']]};
function lxOn(){return typeof fetch==='function'&&!(window.BB_CONFIG&&BB_CONFIG.lines===false)}
function lxP(x){var v=x==null?'':String(x).replace(/−/g,'-').replace(/\s+/g,'');if(/^(even|ev)$/i.test(v))return 100;if(!/^[+-]?\d{3,4}$/.test(v))return null;var n=parseInt(v,10);return Math.abs(n)>=100?n:null}
function lxL(x){var v=x==null?'':String(x).replace(/−/g,'-').replace(/\s+/g,'').replace(/^[ou](?=[\d.])/i,'');if(/^(pk|pick|even|ev)$/i.test(v))return 0;if(!/^[+-]?\d{1,3}(\.\d+)?$/.test(v))return null;var n=parseFloat(v);return Math.abs(n*2-Math.round(n*2))<1e-9?n:null}
function lxC(o){return o&&(o.close||o.current||o.open)||null}
function lxS(o){var c=lxC(o);return c?{l:lxL(c.line),o:lxP(c.odds)}:{l:null,o:null}}
function lxParse(j){var out=[];((j&&j.events)||[]).forEach(function(e){try{
 var c=e&&e.competitions&&e.competitions[0],od=c&&c.odds&&c.odds[0];if(!c||!od)return;
 var A=null,H=null;(c.competitors||[]).forEach(function(x){if(x.homeAway==='away')A=x;else if(x.homeAway==='home')H=x});
 if(!A||!H||!A.team||!H.team)return;
 var m=od.moneyline||{},ps=od.pointSpread||{},tt=od.total||{},ca=lxC(m.away),ch=lxC(m.home),
 ml={a:ca?lxP(ca.odds):null,h:ch?lxP(ch.odds):null},sa=lxS(ps.away),sh=lxS(ps.home);
 if(sa.l==null&&sh.l!=null)sa.l=-sh.l;if(sh.l==null&&sa.l!=null)sh.l=-sa.l;
 if(sa.l==null){var dm=String(od.details||'').match(/^(\S+)\s+([+-]?\d+(?:\.\d+)?)$/),pk=/^(even|pk)$/i.test(String(od.details||'').trim());
  if(pk){sa.l=0;sh.l=0}
  else if(dm){var n=parseFloat(dm[2]),ab=dm[1].toUpperCase();
   if(Math.abs(n)<100&&Math.abs(n*2-Math.round(n*2))<1e-9){var fa=ab===String(A.team.abbreviation||'').toUpperCase(),fh=ab===String(H.team.abbreviation||'').toUpperCase();
    if(fa){sa.l=n;sh.l=-n}else if(fh){sh.l=n;sa.l=-n}}}}
 if(sa.l!=null&&sh.l!=null&&sa.l!==-sh.l&&!(sa.l===0&&sh.l===0)){sa={l:null,o:null};sh={l:null,o:null}}
 var to=lxS(tt.over),tu=lxS(tt.under),tl=to.l!=null?to.l:(tu.l!=null?tu.l:lxL(od.overUnder));
 var nm=function(x){return agN(x.team.displayName||x.team.name||x.team.shortDisplayName||'')},ab2=function(x){return String(x.team.abbreviation||'').toUpperCase()};
 out.push({an:nm(A),hn:nm(H),aa:ab2(A),ha:ab2(H),t:Date.parse(e.date||c.date),ml:ml,sp:{a:sa,h:sh},tt:{l:tl!=null&&tl>0?tl:null,o:to.o,u:tu.o}})}catch(x){}});
 return out}
function lxFlip(L){return {ml:{a:L.ml.h,h:L.ml.a},sp:{a:L.sp.h,h:L.sp.a},tt:L.tt}}
function lxFor(g){if(!g||!g.l||!LXMAP[g.l])return null;
 var mk=g.k+'|'+g.l,hit=LXM[mk];if(hit!==undefined)return hit;
 var an=agN(g.an),hn=agN(g.hn),aa=String(g.a||'').toUpperCase(),ha=String(g.h||'').toUpperCase(),t=typeof g.t==='number'?g.t:Date.parse(g.t),best=null,bs=0,
 has=function(x,y){if(!x||!y)return false;if(x===y)return true;var a=x.split(' '),b=y.split(' '),n=0;a.forEach(function(w){if(b.indexOf(w)>=0)n++});return n/(a.length+b.length-n)>=0.5};
 Object.keys(LXC).forEach(function(k){if(k.indexOf(g.l+'|')!==0)return;var c=LXC[k];if(!c.ok)return;
  c.ev.forEach(function(e){var kn=isFinite(t)&&isFinite(e.t),dt=kn?Math.abs(t-e.t):0;if(dt>432e5)return;
   var sc=0,fl=false;
   if(e.an===an&&e.hn===hn)sc=4;
   else if(aa&&ha&&e.aa===aa&&e.ha===ha)sc=3;
   else if(e.an===hn&&e.hn===an){sc=4;fl=true}
   else if(aa&&ha&&e.aa===ha&&e.ha===aa){sc=3;fl=true}
   else if(kn&&dt<=108e5){if(has(e.an,an)&&has(e.hn,hn))sc=2;else if(has(e.an,hn)&&has(e.hn,an)){sc=2;fl=true}}
   if(sc>bs){bs=sc;best=fl?lxFlip(e):e}})});
 var r=best?{ml:best.ml,sp:best.sp,tt:best.tt}:null;LXM[mk]=r;return r}
function lxRow(g,open){if(!open)return '';var L=lxFor(g);if(!L)return '';
 var A=g.a||g.an||'Away',Hm=g.h||g.hn||'Home',c=[],f=function(n){return (n>0?'+':'')+n},s=L.sp;
 if(s.a.l!=null&&s.h.l!=null)c.push(['Spread',s.a.l===0?'PK':(s.a.l<0?A+' '+f(s.a.l):Hm+' '+f(s.h.l))]);
 if(L.tt.l>0)c.push(['Total','O/U '+L.tt.l]);
 if(L.ml.a!=null&&L.ml.h!=null)c.push(['Money',A+' '+fo(L.ml.a)+' · '+Hm+' '+fo(L.ml.h)]);
 return c.length?'<div class="agln" role="group" aria-label="Lines from DraftKings via ESPN">'+c.map(function(x){return '<span><span class="agll">'+x[0]+'</span>'+pesc(x[1])+'</span>'}).join('')+'</div>':''}
function lxAuto(g,b){var L=lxFor(g);if(!L)return false;if(!b||!b.sd)return true;
 var aw=b.sd===g.a,hm=b.sd===g.h,f=null;
 if(b.m==='M'){var p=aw?L.ml.a:(hm?L.ml.h:null);if(p!=null)f={o:p,mx:5000}}
 else if(b.m==='S'){var q=aw?L.sp.a:(hm?L.sp.h:null);if(q&&q.l!=null&&Math.abs(q.l)<=99.5)f={l:q.l,o:q.o,mx:500}}
 else if(b.m==='T'&&L.tt.l>0&&L.tt.l<=399.5)f={l:L.tt.l,o:b.sd==='O'?L.tt.o:L.tt.u,mx:500};
 if(!f)return true;
 if(f.l!=null&&!b.lt)b.ln=(f.l>0&&b.m==='S'?'+':'')+f.l;
 if(f.o!=null&&!b.ot&&Math.abs(f.o)<=f.mx)b.o=fo(f.o);
 return true}
function lxRefresh(){try{agRender()}catch(e){}try{lmRender()}catch(e){}}
function lxGo(key,l,d,q){LXQ[key]=1;
 var u='https://site.api.espn.com/apis/site/v2/sports/'+q[0]+'/scoreboard?dates='+d.replace(/-/g,'')+q[1],
 ac=typeof AbortController==='function'?new AbortController():null,tm=ac?setTimeout(function(){try{ac.abort()}catch(e){}},9000):0,
 done=function(ok,ev){clearTimeout(tm);delete LXQ[key];var o=LXC[key];LXC[key]={at:Date.now(),ok:ok,ev:ev||[],n:ok?0:(o&&o.n||0)+1};if(ok){LXM={};LXV++;lxRefresh()}};
 try{fetch(u,{credentials:'omit',referrerPolicy:'no-referrer',signal:ac?ac.signal:undefined}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){done(true,lxParse(j))}).catch(function(){done(false)})}catch(e){done(false)}}
function lxEnsure(d,box){if(!lxOn()||!d||d<etToday())return;if(box&&box.closest&&box.closest('[hidden]'))return;
 var ls={};(GM[d]||[]).forEach(function(g){if(g&&LXMAP[g.l])ls[g.l]=1});
 Object.keys(ls).forEach(function(l){LXMAP[l].forEach(function(q,i){var key=l+'|'+d+'|'+i,c=LXC[key];if(LXQ[key])return;
  if(c&&Date.now()-c.at<(c.ok?3e5:Math.min(12e4*Math.pow(2,Math.max(c.n-1,0)),12e5)))return;
  lxGo(key,l,d,q)})})}
"""
rep("/* ===== All games tab ===== */", MOD+"/* ===== All games tab ===== */")

# ---------- All games rows and the Tonight list ----------
rep("""</div>'+btn+'</div>'+(g.ev?'<div class="agev">'+pesc(g.ev)+'</div>':'')""",
    """</div>'+btn+'</div>'+(g.ev?'<div class="agev">'+pesc(g.ev)+'</div>':'')+lxRow(g,open)""")
rep("\n if(mp.length)h2+='<div>'+mp.map(", "\n h2+=lxRow(g,open);\n if(mp.length)h2+='<div>'+mp.map(")

# ---------- fetch triggers and redraw signatures ----------
rep("q=AGF.q.trim().toLowerCase();AGDY=d;", "q=AGF.q.trim().toLowerCase();AGDY=d;lxEnsure(d,box);")
rep("var sig=JSON.stringify([AGF,d,stale,tdy,kd,AGMSG,", "var sig=JSON.stringify([LXV,AGF,d,stale,tdy,kd,AGMSG,")
rep("function lmRender(force){var box=el('lmgl');if(!box)return;", "function lmRender(force){var box=el('lmgl');if(!box)return;lxEnsure(NIGHT,box);")
rep("var sig=JSON.stringify([GL,GB&&[GB.k,GB.m,GB.sd,GB.er,GB.ef],mineA,", "var sig=JSON.stringify([LXV,GL,GB&&[GB.k,GB.m,GB.sd,GB.er,GB.ef],mineA,")

# ---------- builder: fill line and price ----------
rep("function lmBuilder(g,b0){var b=b0||GB,d0=b.d||NIGHT,", "function lmBuilder(g,b0){var b=b0||GB,au=lxAuto(g,b),d0=b.d||NIGHT,")
rep("""<p class="hint">Use the line and price from your sportsbook. It’s the honor system, and picks lock when the game starts.</p></div>'}""",
    """<p class="hint">'+(au?'Line and price filled from DraftKings via ESPN. Change them to match your sportsbook. Picks lock when the game starts.':'Use the line and price from your sportsbook. It’s the honor system, and picks lock when the game starts.')+'</p></div>'}""")
# typed values win; changing the bet type starts fresh
rep("if(t.classList.contains('gln'))AB.ln=t.value;else", "if(t.classList.contains('gln')){AB.ln=t.value;AB.lt=true}else")
rep("if(t.classList.contains('gln'))GB.ln=t.value;else", "if(t.classList.contains('gln')){GB.ln=t.value;GB.lt=true}else")
rep("if(ds.gm){AB.m=ds.gm;AB.sd='';AB.ln='';AB.er='';AB.ef='';if(AB.m==='M'&&!AB.ot)AB.o='';",
    "if(ds.gm){AB.m=ds.gm;AB.sd='';AB.ln='';AB.lt=false;AB.er='';AB.ef='';if(!AB.ot)AB.o='';")
rep("else if(t.dataset.gm){GB.m=t.dataset.gm;GB.sd='';GB.ln='';GB.er='';GB.ef='';if(GB.m==='M'&&!GB.ot)GB.o='';",
    "else if(t.dataset.gm){GB.m=t.dataset.gm;GB.sd='';GB.ln='';GB.lt=false;GB.er='';GB.ef='';if(!GB.ot)GB.o='';")
open(p,'w',encoding='utf-8').write(s)
print('patched',p,len(s))
