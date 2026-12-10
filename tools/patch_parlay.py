import sys
# In-place patch (run after patch_site, patch_share, patch_lines):
#  1. "Add to my slip" on the player prop lock and the props parlay of the day.
#  2. A new "Parlay of the day" made of tonight's best card picks (game bets, no player props), also addable.
#  3. Both are saved as custom picks (~ picks) and graded from the posted results.
p=sys.argv[1]
s=open(p,encoding='utf-8').read()
def rep(old,new,cnt=1):
    global s
    n=s.count(old)
    assert n==cnt,(n,old[:110])
    s=s.replace(old,new)

# ---------- CSS ----------
rep(".pbl .pbm{grid-column:1/-1;color:var(--mute);font-size:.8rem}",
    ".pbl .pbm{grid-column:1/-1;color:var(--mute);font-size:.8rem}\n"
    ".gpx{border-left-color:var(--solid)}.gpx .mdt{color:var(--solid)}\n"
    "#pbmsg:empty,#gpmsg:empty{display:none}#pbmsg,#gpmsg{margin-top:6px}")

# ---------- HTML ----------
rep('<section class="mdl pbx" id="propsbox" aria-label="Player props" hidden><div id="pbbody"></div></section>',
    '<section class="mdl pbx" id="propsbox" aria-label="Player props" hidden><div id="pbbody"></div><p class="mdr" id="pbmsg" role="status"></p></section>')
rep('<section class="mdl" id="midbox" aria-label="Mid-day lock of the day" hidden><div id="mdbody"></div><p class="mdr" id="mdmsg" role="status"></p></section>',
    '<section class="mdl" id="midbox" aria-label="Mid-day lock of the day" hidden><div id="mdbody"></div><p class="mdr" id="mdmsg" role="status"></p></section>\n'
    '<section class="mdl pbx gpx" id="gpbox" aria-label="Parlay of the day" hidden><div id="gpbody"></div><p class="mdr" id="gpmsg" role="status"></p></section>')

# ---------- grading: props results and the card parlay ----------
rep("function krs(pid,id){var q0=mdx()[id];if(q0)", "function krs(pid,id,c){var q0=mdx()[id]||(c?gpRes(c):'');if(q0)")
rep("MDX[mdId(e.d,e.n)]=e.x})}catch(e){}}return MDX}",
    "MDX[mdId(e.d,e.n)]=e.x})}catch(e){}try{Object.keys(PROPS||{}).forEach(function(d){var q=pbE(d);if(!q)return;if(q.lock&&q.lock.x)MDX[pbId(d,'p')]=q.lock.x;if(q.par&&q.par.x)MDX[pbId(d,'q')]=q.par.x})}catch(e){}}return MDX}")
# every place that looks up a custom pick's result now hands over the pick itself
s,n=__import__('re').subn(r"krs\((pid|p\.id|UID\|\|''),c\.id\)",r"krs(\1,c.id,c)",s)
assert n==7,n
rep("var m=krs(UID||'',id);if(m&&(m.by==='host'||m.by==='result'))return;","var m=krs(UID||'',id,f.c);if(m&&(m.by==='host'||m.by==='result'))return;")
rep("return 'Custom pick · starts '+ctm(c.t)}", "return (/^(Prop lock|Props parlay|Card parlay): /.test(c.x)?'Pick of the day':'Custom pick')+' · starts '+ctm(c.t)}")

# ---------- props box: Add to my slip ----------
rep("(now>=k.ts?'<span class=\"mdr\">Started. Result pending.</span>':'<span class=\"mdr\">Starts in '+mdCd(k.ts-now)+'</span>'))+'</div></div>'}",
    "(now>=k.ts?'<span class=\"mdr\">Started. Result pending.</span>':'<span class=\"mdr\">Starts in '+mdCd(k.ts-now)+'</span>'))+pbAct('lock',pbId(e.d,'p'),k.ts,!!k.x,now)+'</div></div>'}")
rep("(now>=first?'<span class=\"mdr\">Games under way. Result pending.</span>':'<span class=\"mdr\">First leg starts in '+mdCd(first-now)+'</span>'))+'</div></div>'}",
    "(now>=first?'<span class=\"mdr\">Games under way. Result pending.</span>':'<span class=\"mdr\">First leg starts in '+mdCd(first-now)+'</span>'))+pbAct('par',pbId(e.d,'q'),first,!!q.x,now)+'</div></div>'}")
rep("<div class=\"mdc\">Parlay of the day · '+q.legs.length+' legs</div>", "<div class=\"mdc\">Player props parlay of the day · '+q.legs.length+' legs</div>")

MOD=r"""/* ===== Add the player prop and the parlays to the slip; a Parlay of the day from tonight's card ===== */
function pbId(d,k){return k+('0000'+Math.floor(Date.parse(d+'T00:00:00Z')/864e5).toString(36)).slice(-4)}
function pbPick(id,ts,o,tx){return '~'+id+'|t'+Math.floor(ts/1000)+'|'+o+'|'+ktx(tx)}
function pbSur(n){n=String(n||'').replace(/\s+(Jr\.?|Sr\.?|II|III|IV)$/i,'').trim();var a=n.split(' ');return a[a.length-1]||n}
function pbHas(id){var f=false;[KD(),etToday()].forEach(function(d){(PE.n[d]||[]).forEach(function(x){var c=kpk(x);if(c&&c.id===id)f=true})});return f}
function pbAct(kind,id,ts,done,now){
 if(pbHas(id))return '<span class="mdr" id="pbin-'+kind+'" tabindex="-1">✓ On your slip</span>';
 if(done||now>=ts)return '';
 return '<button type="button" class="chip on" data-pb="'+kind+'">'+(PE.nick&&PE.nick.length>=2?'Add to my slip':'Join to add to my slip')+'</button>'}
var PBT=null;
function pbSay(id,t){var m=el(id);if(!m)return;m.textContent=t;clearTimeout(PBT);PBT=setTimeout(function(){m.textContent=''},6000)}
function gpPx(x){var v=String(x==null?'':x).replace(/−/g,'-'),m=v.match(/([+-]?\d{3,4})\s*$/);if(!m)return null;return pbO(parseInt(m[1],10))}
function gpTx(l){return 'Card parlay: '+l.map(function(x){return x.b}).join(', ')}
function gpAm(l){var d=1;l.forEach(function(x){d*=pbDec(x.o)});return pbAm(d)}
function gpLegs(){var out=[],seen={};
 for(var i=0;i<P.length&&out.length<3;i++){var p=P[i];if(!p||p.t==='Longshot')continue;var o=gpPx(p.px);if(o===null||o<-300||o>250)continue;
  var g=String(p.g||'');if(!g||seen[g])continue;var ms=stMs(i);if(isNaN(ms))continue;
  seen[g]=1;out.push({b:String(p.b),g:g,tm:String(p.tm||''),sp:String(p.sp||''),t:String(p.t||''),ts:ms,o:o,ap:/≈/.test(String(p.px))})}
 while(out.length>2&&gpTx(out).length>60)out.pop();
 if(out.length<2||ktx(gpTx(out))!==gpTx(out))return [];
 return out}
function gpRes(c){var m=/^Card parlay: (.+)$/.exec(c.x||'');if(!m||c.id.charAt(0)!=='g')return '';
 var n=parseInt(c.id.slice(1),36);if(!isFinite(n))return '';var d;try{d=new Date(n*864e5).toISOString().slice(0,10)}catch(e){return ''}
 var r=null;REC.forEach(function(x){if(x.d===d)r=x});if(!r)return '';
 var hasL=false,all=true,anyW=false;
 m[1].split(', ').forEach(function(b){var y=null;r.p.forEach(function(z){if(z.b===b)y=z});if(!y||!(y.r==='W'||y.r==='L'||y.r==='P')){all=false;return}if(y.r==='L')hasL=true;if(y.r==='W')anyW=true});
 return hasL?'L':(all?(anyW?'W':'P'):'')}
function gpRender(){var box=el('gpbox'),body=el('gpbody');if(!box||!body)return;
 var L=gpLegs(),off=function(){box.hidden=true;body.innerHTML='';body.dataset.h=''};
 if(L.length<2)return off();
 var r=nrec()||lvRow(),now=Date.now(),stl=stale();
 L.forEach(function(l){l.x='';if(r)r.p.forEach(function(y){if(y.b===l.b&&(y.r==='W'||y.r==='L'||y.r==='P'))l.x=y.r})});
 if(stl&&!L.every(function(l){return l.x}))return off();
 var hasL=false,all=true,anyW=false,dc=1,first=Infinity,ap=false;
 L.forEach(function(l){if(l.x==='L')hasL=true;if(!l.x)all=false;if(l.x==='W')anyW=true;dc*=pbDec(l.o);if(l.ts<first)first=l.ts;if(l.ap)ap=true});
 var x=hasL?'L':(all?(anyW?'W':'P'):''),id=pbId(NIGHT,'g'),
 h='<div class="mdh"><span class="mdt"><span aria-hidden="true">🔗 </span>Parlay of the day</span><span class="mdc">'+pesc(sd(NIGHT))+'</span></div>'
 +'<div class="pbs"><div class="mdc">'+L.length+' legs from tonight’s card, different games</div><div class="mdb">'+pesc((ap?'≈ ':'')+fo(pbAm(dc)))+'<small>combined price</small></div>'
 +'<ul class="pbl">'+L.map(function(l){return '<li><span><b>'+pesc(l.b)+'</b> · '+pesc(l.g)+'</span><span>'+pesc((l.ap?'≈ ':'')+fo(l.o))+(l.x?' <span class="kbd '+l.x+'">'+KRN[l.x]+'</span>':'')+'</span><span class="pbm">'+pesc((l.tm?l.tm+' · ':'')+l.sp+' · '+l.t)+'</span></li>'}).join('')+'</ul>'
 +'<div class="mdk"><span>Break-even <b>'+(100/dc).toFixed(1)+'%</b></span></div>'
 +'<details class="why"><summary>Explanation</summary><div class="whb"><p>The highest-confidence picks on tonight’s card, one per game. Longshots and prices longer than -300 or +250 are left out. Each leg keeps its own reasoning and sources on its card.</p><p><b>Risk:</b> Every leg has to win, so one miss loses the parlay. The combined price multiplies the card prices, so check the real parlay price at your book.</p></div></details>'
 +'<div class="mda">'+(x?pbRes(x,''):(now>=first?'<span class="mdr">Games under way. Result pending.</span>':'<span class="mdr">First leg starts in '+mdCd(first-now)+'</span>'))+(stl?'':pbAct('gp',id,first,!!x,now))+'</div></div>'
 +'<p class="hint">A parlay needs every leg to win, so it loses more often than a single bet. Prices move, so check the line before you bet. Information only, not advice. 21+. 1-800-GAMBLER.</p>';
 box.hidden=false;if(body.dataset.h===h)return;body.dataset.h=h;
 var ae=document.activeElement,keep=ae&&body.contains(ae)&&ae.dataset&&ae.dataset.pb;body.innerHTML=h;
 if(keep){var nb=body.querySelector('[data-pb="'+keep+'"]');if(nb)nb.focus()}}
function pbAdd(kind){
 if(!(PE.nick&&PE.nick.length>=2)){view('league');return}
 var td=etToday(),e=pbE(td),id='',sx=null,say='pbmsg';
 if(kind==='lock'&&e&&e.lock){var k=e.lock;id=pbId(td,'p');sx=pbPick(id,k.ts,k.o,'Prop lock: '+k.p+' '+k.b)}
 else if(kind==='par'&&e&&e.par){var q=e.par;id=pbId(td,'q');sx=pbPick(id,Math.min.apply(null,q.legs.map(function(l){return l.ts})),q.o,'Props parlay: '+q.legs.map(function(l){return pbSur(l.p)}).join(', '))}
 else if(kind==='gp'){var L=gpLegs();if(L.length<2||stale())return;id=pbId(NIGHT,'g');say='gpmsg';sx=pbPick(id,Math.min.apply(null,L.map(function(l){return l.ts})),gpAm(L),gpTx(L))}
 if(!sx||pbHas(id))return;
 var r=kadd(sx);
 pbSay(say,r==='full'?'You’re at the '+PCAP+'-pick limit tonight. Remove one first.':r==='locked'?'That game already started.':r?'Couldn’t add that pick.':'Added to My slip.');
 try{propsRender()}catch(e2){}try{gpRender()}catch(e2){}
 var f=el('pbin-'+kind);if(f)f.focus()}
function gpInit(){document.addEventListener('click',function(ev){var b=ev.target&&ev.target.closest?ev.target.closest('[data-pb]'):null;if(b&&(el('propsbox').contains(b)||el('gpbox').contains(b)))pbAdd(b.dataset.pb)});gpRender();setInterval(gpRender,30000)}
"""
rep("/* ===== My history: your own graded picks", MOD+"/* ===== My history: your own graded picks")
rep("h+='<p class=\"hint\">Player props are not part of the Friends pick-em. A parlay needs", "h+='<p class=\"hint\">Add a prop or the parlay to My slip and it counts as a custom pick. A parlay needs")
rep("function propsInit(){propsRender();setInterval(propsRender,30000)}", "function propsInit(){propsRender();setInterval(propsRender,30000);try{gpInit()}catch(e){}}")
rep("function peRender(){lgApply();pest();try{midRender()}catch(e){}", "function peRender(){lgApply();pest();try{midRender()}catch(e){}try{propsRender()}catch(e){}try{gpRender()}catch(e){}")
open(p,'w',encoding='utf-8').write(s)
print('patched',p,len(s))
