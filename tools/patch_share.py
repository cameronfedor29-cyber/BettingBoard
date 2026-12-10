import sys,re
p=sys.argv[1]
s=open(p,encoding='utf8').read()
def rep(old,new,cnt=1):
    global s
    assert s.count(old)==cnt,(s.count(old),old[:90])
    s=s.replace(old,new)

# ---------- CSS
rep(".evrow{padding:0 16px 14px}.evrow[hidden]{display:none}",
 ".evrow{padding:0 16px 14px}.evrow[hidden]{display:none}.evrow.ev2{padding:0}\n"
 ".lsr .shw{grid-column:1/-1;display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;margin-top:6px;font-size:.88rem;color:var(--mute)}\n"
 ".lsr .shw .chip{grid-column:auto;grid-row:auto;min-height:34px}.lsr .shd{font-weight:700;color:var(--solid);white-space:nowrap}\n"
 ".cml{list-style:none;margin:0;padding:0}.cmr .fsb,.cmr .tlb{grid-column:2;grid-row:1/3;align-self:center}\n"
 ".cmr .cmw{grid-column:1/-1;display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;margin-top:6px;font-size:.88rem;color:var(--mute)}\n"
 ".cmr .avs{display:inline-flex;align-items:center}.cmr .avs .av{margin-left:-6px}.cmr .avs .av:first-child{margin-left:0}")

# ---------- HTML
rep('<p class="hint" id="lsls"></p></section>',
 '<p class="hint" id="lsls"></p><div class="evrow ev2" id="evrow2" hidden></div></section>\n'
 '<section class="panel" id="cmbp" aria-labelledby="cmbh" hidden><div class="lsh"><h3 id="cmbh">Community picks</h3><span class="lcn" id="cmbc"></span></div>\n'
 '<p class="hint" id="cmbs" style="margin:0 0 6px"></p><p class="msg" id="cmbm" role="status"></p><div id="cmbb"></div></section>')

# ---------- tail message shows in both panels
rep("function ftm(m){FTM=m;var e=el('fstm');if(e)e.textContent=m;clearTimeout(FTT);if(m)FTT=setTimeout(function(){FTM='';var f=el('fstm');if(f)f.textContent=''},7000)}",
 "function ftm(m){FTM=m;var e=el('fstm'),e2=el('cmbm');if(e)e.textContent=m;if(e2)e2.textContent=m;clearTimeout(FTT);if(m)FTT=setTimeout(function(){FTM='';var f=el('fstm'),f2=el('cmbm');if(f)f.textContent='';if(f2)f2.textContent=''},7000)}")
rep("tlSet(d0,s,nk);ftm('Added '+t+' to your slip, tailing '+(nk||'your friend')+'.');try{msRender()}catch(e){}}",
 "tlSet(d0,s,nk);ftm('Added '+t+' to your slip, tailing '+(nk||'your friend')+'.');try{msRender()}catch(e){}try{cmbRender()}catch(e){}}")

# ---------- share-all switch: rendered in My slip and under Your picks tonight
old_ev=s[s.index("function evRender(){var e=el('evrow');"):s.index("function peEv(v)")]
new_ev=("function evRender(){['evrow','evrow2'].forEach(function(id){var e=el(id);if(!e)return;\n"
" var can=!!(DB0&&UID&&CANW!==false&&JOINED&&lgIn());\n"
" if(!can){e.hidden=true;e.dataset.h='';e.innerHTML='';return}\n"
" var on=!!PE.ev,h='<div class=\"apr\"><div><b>Share all my picks early</b><span class=\"jss\">'+(on?'Friends in your league can see all your picks now and tail them with one tap.':'Your picks stay hidden until each game starts. Turn this on to share every pick now, or tap Share with friends on a single pick.')+'</span></div><button type=\"button\" class=\"sw\"'+(id==='evrow'?' id=\"evsw\"':'')+' data-evsw=\"1\" role=\"switch\" aria-checked=\"'+(on?'true':'false')+'\" aria-label=\"Share all my picks early\"><i></i></button></div>';\n"
" e.hidden=false;if(e.dataset.h!==h){e.dataset.h=h;e.innerHTML=h}})}\n")
s=s.replace(old_ev,new_ev)

# ---------- per-pick sharing and the Community picks panel
BLOCK=r"""/* share one pick early (sh) or all of them (ev). sh keys match notes and reactions: night~hash of the pick text */
var ESD=0,ESF='',CMH='';
function eshKey(d0,s){return d0+'~'+rxHash(s)}
function eshClean(m){var o={},n=0;if(!m||typeof m!=='object'||Array.isArray(m))return o;
 Object.keys(m).forEach(function(k){var v=m[k];if(n<240&&/^\d{4}-\d{2}-\d{2}~[a-z0-9]{6}$/.test(k)&&(v===1||v===0)){o[k]=v;n++}});
 return xPrune(o,function(k){return k.split('~')[0]},120)}
function pSh(){if(!PE.sh||typeof PE.sh!=='object'||Array.isArray(PE.sh))PE.sh={};return PE.sh}
function eshOf(p,d0,s){return !!(p.ev||(p.sh&&p.sh[eshKey(d0,s)]===1))}
function eshCan(){return !!(DB0&&UID&&CANW!==false&&JOINED&&lgIn())}
function eshRow(s,lk,t){if(lk||!eshCan())return '';
 if(PE.ev)return '<div class="shw"><span class="shd">Shared</span><span>All your picks are shared. Turn off Share all to choose pick by pick.</span></div>';
 var on=eshOf({sh:PE.sh},KD(),s);
 return '<div class="shw"><button type="button" class="chip shb'+(on?' on':'')+'" data-shr="'+pesc(s)+'" aria-pressed="'+(on?'true':'false')+'" aria-label="'+(on?'Shared':'Share with friends')+': '+pesc(t)+'">'+(on?'Shared <span aria-hidden="true">✓</span>':'Share with friends')+'</button><span>'+(on?'Friends can see it and tail it.':'Hidden until the game starts.')+'</span></div>'}
function eshPrune(d){var m=PE.sh;if(!m||typeof m!=='object'||Array.isArray(m))return false;var keep={},ch=false;
 (PE.n[d]||[]).forEach(function(s){keep[eshKey(d,s)]=1});
 Object.keys(m).forEach(function(k){if(k.slice(0,10)===d&&m[k]===1&&!keep[k]){m[k]=0;ch=true}});if(ch)sv(PEK,PE);return ch}
function eshTap(s){var d0=KD();if(!eshCan()||PE.ev||fsLk(s,d0)||(PE.n[d0]||[]).indexOf(s)<0)return;
 var k=eshKey(d0,s),m=Object.assign({},eshClean(pSh()));m[k]=m[k]===1?0:1;PE.sh=eshClean(m);sv(PEK,PE);ESF=s;eshSync();eshAll()}
function eshSync(){if(!eshCan())return;ESD=1;PWN++;
 PWQ=PWQ.then(function(){return DB0.doc('players/'+UID).update({sh:eshClean(PE.sh)})}).then(function(){PWN--;ESD=0;PMSG=''},function(e){PWN--;ESD=0;peFail(e)}).then(peRender)}
function eshFocus(){if(!ESF)return;var s=ESF;ESF='';[].some.call(document.querySelectorAll('[data-shr]'),function(b){if(b.dataset.shr===s&&!b.closest('[hidden]')){b.focus();return true}})}
function eshAll(){try{lsRender()}catch(e){}try{msRender()}catch(e){}try{cmbRender()}catch(e){}try{fsRender()}catch(e){}eshFocus()}
function pkMeta(d0,s){var c=cpk(s);if(c)return cmeta(d0,c);var k=kpk(s);if(k)return kmeta(d0,k);var ix=-1;P.forEach(function(q,i){if(q.b===s)ix=i});return ix>=0?P[ix].g+' · '+P[ix].tm:''}
function cmbRender(){var sec=el('cmbp');if(!sec)return;
 if(!(DB0&&UID&&PST==='ready'&&JOINED&&lgIn())){sec.hidden=true;return}
 sec.hidden=false;
 var d0=KD(),g={},list=[],me0={id:UID,nick:PE.nick};
 PLY.forEach(function(p){var me=p.id===UID,q=me?{id:UID,nick:PE.nick,ev:PE.ev,sh:PE.sh,n:PE.n}:p;
  fsRows(q,d0).vis.forEach(function(x){if(!x.tl)return;var e=g[x.s];
   if(!e){e=g[x.s]={s:x.s,t:x.t,px:x.px,st:x.st,mt:pkMeta(d0,x.s),who:[],me:false,p:null,x:x};list.push(e)}
   if(me)e.me=true;else{e.who.push(p);if(!e.p)e.p=p}})});
 list.sort(function(a,b){return (a.st-b.st)||((b.who.length+(b.me?1:0))-(a.who.length+(a.me?1:0)))});
 var h=list.length?'<ul class="cml">'+list.map(function(e){
   var who=e.who.slice().sort(function(a,b){var x=pdn(a).toLowerCase(),y=pdn(b).toLowerCase();return x<y?-1:x>y?1:0}),
    all=(e.me?[me0]:[]).concat(who),names=(e.me?['You']:[]).concat(who.map(pdn));
   return '<li class="lsr cmr"><div><b>'+pesc(e.t)+'</b>'+(e.px?'<span class="slp">'+pesc(e.px)+'</span>':'')+'</div><div class="slm">'+pesc(e.mt)+'</div>'+(e.p?fsb(e.x,e.p,d0):'')
    +'<div class="cmw"><span class="avs">'+all.slice(0,4).map(function(p){return av(p.nick,p.id,'sm')}).join('')+'</span><span>Shared by '+names.map(pesc).join(', ')+'</span></div></li>'}).join('')+'</ul>'
  :'<p class="hint" style="margin:6px 0 0">Nobody has shared a pick for tonight yet. Tap Share with friends on one of your picks to start the board.</p>';
 el('cmbc').textContent=list.length?list.length+(list.length===1?' pick':' picks'):'';
 el('cmbs').textContent='Picks friends chose to share before the game starts. Tail one to add it to your slip. Each pick locks when its game starts.';
 var b=el('cmbb');if(CMH!==h||!b.hasChildNodes()){b.innerHTML=h;CMH=h}}
"""
rep("/* badges, from graded picks only */", BLOCK+"/* badges, from graded picks only */")

# ---------- listeners
rep("el('evrow').addEventListener('click',function(e){var b=e.target.closest?e.target.closest('#evsw'):null;if(b)peEv(!PE.ev)});",
 "['evrow','evrow2'].forEach(function(id){el(id).addEventListener('click',function(e){var b=e.target.closest?e.target.closest('[data-evsw]'):null;if(b)peEv(!PE.ev)})});\n"
 "el('cmbb').addEventListener('click',function(e){var b=e.target.closest?e.target.closest('[data-tail]'):null;if(!b)return;ftail(b.dataset.tail,b.dataset.tn||'')});\n"
 "function eshClick(e){var b=e.target.closest?e.target.closest('[data-shr]'):null;if(b)eshTap(b.dataset.shr)}\n"
 "el('lslb').addEventListener('click',eshClick);el('mslb').addEventListener('click',eshClick);")

# ---------- rows: Share button under each unlocked pick
rep("+skRow(x)+ntRow(x)+'</li>'}", "+eshRow(x.s,x.lk,x.t)+skRow(x)+ntRow(x)+'</li>'}")
rep("+(x.k&&x.lk?krCtl(x.k):'')+'</li>'}).join('')+'</ul>':(STALE0()", "+(x.k&&x.lk?krCtl(x.k):'')+eshRow(x.s,x.lk,x.t)+'</li>'}).join('')+'</ul>':(STALE0()")

# ---------- who can see what: a pick is visible early if the player shared everything or that one pick
rep("if(!clk(d0,c)&&!p.ev){hid++;return}","if(!clk(d0,c)&&!eshOf(p,d0,s)){hid++;return}")
rep("if(!klk(d0,k)&&!p.ev){hid++;return}","if(!klk(d0,k)&&!eshOf(p,d0,s)){hid++;return}")
rep("(!pelk(ix)&&!p.ev)){hid++;return}","(!pelk(ix)&&!eshOf(p,d0,s))){hid++;return}")
rep("o.tl=!!p.ev&&!fsLk(s,d0);","o.tl=eshOf(p,d0,s)&&!fsLk(s,d0);")
rep("(fr.some(function(p){return p.ev})?' Friends who share early","(fr.some(function(p){return fsRows(p,d0).vis.some(function(x){return x.tl})})?' Friends who share early")

# ---------- data in and out
rep("ev:v.ev?1:0,rx:rxClean(v.rx),nt:ntClean(v.nt)}});","ev:v.ev?1:0,sh:eshClean(v.sh),rx:rxClean(v.rx),nt:ntClean(v.nt)}});")
rep("PE.nick=me.nick;PE.ev=me.ev?1:0;if(RXD)rxSync();","PE.nick=me.nick;PE.ev=me.ev?1:0;if(ESD)eshSync();else PE.sh=eshClean(me.sh);if(RXD)rxSync();")
rep("var u={nick:PE.nick,n:{},t:Date.now()};u.n[d]=(PE.n[d]||[]).slice();","var u={nick:PE.nick,n:{},t:Date.now()};u.n[d]=(PE.n[d]||[]).slice();if(eshPrune(d))u.sh=eshClean(PE.sh);")

# ---------- redraw
rep("pjoin();lslate();lsRender();try{msRender();msBadge()}catch(e){}","pjoin();lslate();lsRender();try{cmbRender()}catch(e){}try{msRender();msBadge()}catch(e){}")
rep("setInterval(function(){peBtns();phost();pstale();lvExp();lsRender();lmRender();","setInterval(function(){peBtns();phost();pstale();lvExp();lsRender();try{cmbRender()}catch(e){}lmRender();")
open(p,'w',encoding='utf8').write(s)
print('patched',len(s))
