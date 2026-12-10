/* ===== Add to parlay on All games: stage game bets as parlay legs, then add the parlay to My slip as one pick ===== */
var GQS=[],GQU={so:false,pp:'',ppt:false,msg:''},GQV=0;
function gqHas(k){return GQS.some(function(l){return l.k===k})}
function gqC(l){return cpk(cstr(l.k,l.m,l.sd,l.ln,-110))}
function gqTot(L){var d=1;L.forEach(function(l){d*=pbDec(l.o)});return {d:d,am:pbAm(d)}}
function gqNick(n,ab){var a=String(n||'').trim().split(/\s+/);return a.length>1?a[a.length-1]:(a[0]||ab)}
function gqLegT(l,f){var tm=function(ab){return f===0?gqNick(ab===l.a?l.an:l.hn,ab):ab};
 if(l.m==='M')return l.sd==='D'?'Draw '+l.a+'-'+l.h:tm(l.sd)+(l.soc?' win':' ML');
 if(l.m==='S')return tm(l.sd)+' '+(l.ln>0?'+':'')+l.ln;
 return (f===0?(l.sd==='O'?'Over ':'Under '):(l.sd==='O'?'o':'u'))+l.ln+' '+l.a+'@'+l.h}
function gqTx(L){var i,x;
 for(i=0;i<3;i++){x='Parlay: '+L.map(function(l){return gqLegT(l,i)}).join(i===2?'+':' + ');if(x.length<=110&&ktx(x,110)===x)return x}
 return 'Parlay: '+L.length+' game bets'}
function gqMa(L,d){return 'G:'+d.slice(2).replace(/-/g,'')+':'+L.map(function(l){return l.k+'/'+l.m+'/'+l.sd+(l.m==='M'?'':'/'+l.ln)}).join(',')}
function gqTail(ma){if(typeof ma!=='string')return null;var m=/^G:(\d{2})(\d{2})(\d{2}):(.+)$/.exec(ma);if(!m)return null;var mo=+m[2],dy=+m[3];if(mo<1||mo>12||dy<1||dy>31)return null;
 var legs=[],ok=true,seen={};
 m[4].split(',').forEach(function(s){var q=/^([A-Z0-9]{2,4}:[A-Z0-9.&-]{1,8}@[A-Z0-9.&-]{1,8}(?:#[2-9])?)\/([MST])\/([A-Z0-9.&-]{1,8})(?:\/(-?\d{1,3}(?:\.5)?))?$/.exec(s);
  if(!q||(q[2]==='M')!==(q[4]==null)||seen[q[1]]){ok=false;return}
  var c=cpk(cstr(q[1],q[2],q[3],q[4]==null?'':q[4],-110));if(!c){ok=false;return}seen[q[1]]=1;legs.push({k:q[1],c:c})});
 return ok&&legs.length>=2&&legs.length<=4?{d:'20'+m[1]+'-'+m[2]+'-'+m[3],legs:legs}:null}
function gqPick(L,d,o){var x=gqTx(L),ma=gqMa(L,d),id=ppId(gqMa(L.slice().sort(function(a,b){return a.k<b.k?-1:a.k>b.k?1:0}),d)),ts=Math.min.apply(null,L.map(function(l){return l.t}));
 var s='~'+id+'|t'+Math.floor(ts/1000)+'|'+o+'|'+x+'\u00a6'+ma;return kpk(s)?s:null}
function gqRes(c){if(!c||!c.ma||c.ma.charAt(0)!=='G')return '';var T=gqTail(c.ma);if(!T)return '';var f=FIN&&FIN[T.d];if(!f)return '';var lost=false,pend=false,push=false;
 T.legs.forEach(function(q){var r=cgr(q.c,f[q.k]);if(r==='L')lost=true;else if(!r)pend=true;else if(r==='P')push=true});
 return lost?'L':pend?'':push?'P':'W'}
function gqPar(){var L=GQS,n=Date.now();
 if(L.length<2)return {ok:false,er:''};
 if(L.some(function(l){return l.t<=n}))return {ok:false,er:'A game in the parlay has started. Remove that leg.'};
 if(L.some(function(l){return l.bad}))return {ok:false,er:'Enter each leg price like -110 or +150.'};
 if(GQU.ppt&&String(GQU.pp).trim()!==''&&ppPr(GQU.pp)==null)return {ok:false,er:'Enter the parlay price like +264 or -110.'};
 var t=gqTot(L),o=GQU.ppt&&ppPr(GQU.pp)!=null?ppPr(GQU.pp):t.am,pr=pbO(o);
 if(pr===null)return {ok:false,er:'That parlay pays more than +5000, which a pick can’t hold. Remove a leg.',t:t};
 return {ok:true,o:pr,t:t,er:''}}
function gqReset(){GQU.pp='';GQU.ppt=false;GQU.msg=''}
function gqStage(){if(!AB)return;var r=gbBuild(AB);
 if(r.err&&!r.f){AB=null;AGMSG=r.err;agRender(true);try{el('agm').focus()}catch(e){}return}
 if(r.err){AB.er=r.err;AB.ef=r.f;agRender(true);var f=document.querySelector('#agb .gbd .'+r.f)||document.querySelector('#agb .gbd button[data-gs]');if(f)f.focus();return}
 var k=AB.k,d=AB.d,c=r.c,g=cgm(d,c.g),t=g?Date.parse(g.t):NaN,er='';
 if(!isFinite(t)||t<=Date.now())er='That game already started.';
 else{if(GQS.length&&GQS[0].d!==d)GQS=[];
  var l={k:c.g,d:d,m:c.m,sd:c.sd,ln:c.ln,o:c.o,t:t,a:c.a,h:c.h,an:g.an||c.a,hn:g.hn||c.h,soc:c.soc,lg:c.lg},i=-1;
  GQS.forEach(function(x,j){if(x.k===l.k)i=j});
  if(i>=0)GQS[i]=l;else if(GQS.length>=4)er='A parlay holds up to 4 legs. Remove one first.';else GQS.push(l)}
 if(er){AB.er=er;AB.ef='';agRender(true);return}
 gqReset();GQV++;AB=null;AGMSG='';agRender(true,'ap',k)}
function gqRem(k,row){GQS=GQS.filter(function(l){return l.k!==k});gqReset();if(!GQS.length)GQU.so=false;GQV++;AGMSG='';if(row)agRender(true,'ap',k);else agRender(true)}
function gqAddGo(){var P=gqPar(),say='';
 if(!P.ok){GQU.msg=P.er||'Add at least 2 legs.';gqRender(true);return}
 var d=GQS[0].d,s=gqPick(GQS,d,P.o);if(!s){GQU.msg='Couldn’t build that pick.';gqRender(true);return}
 var r=ppPut([s]);
 if(r.er==='full')say='You’re at the '+PCAP+'-pick limit. Remove one first.';
 else if(r.er==='locked')say='That game already started.';
 else if(r.er)say='Couldn’t add that pick.';
 else if(!r.n)say='That parlay is already on your slip.';
 if(say){GQU.msg=say;gqRender(true);return}
 GQS=[];gqReset();GQU.so=false;GQV++;AB=null;AGMSG=('Added the parlay at '+fo(P.o)+'. '+agNote()).replace(/\s+$/,'');agRender(true);try{el('agm').focus()}catch(e){}}
function gqChips(g,d,open){if(d!==KD())return '';var l=null;GQS.forEach(function(x){if(x.k===g.k)l=x});if(!l)return '';var c=gqC(l);if(!c)return '';var tl=ctl(d,c);
 return '<div class="agpk" role="group" aria-label="Parlay leg on this game"><span class="gpl">'+pesc('Parlay: '+tl+' '+fo(l.o))+(open?'<button type="button" data-gqr="'+pesc(l.k)+'" aria-label="Remove parlay leg '+pesc(tl)+'">×</button>':'<span class="agsp"></span>')+'</span></div>'}
function gqSlipH(){var L=GQS,n=L.length;if(!n)return '';var now=Date.now(),P=gqPar(),t=gqTot(L),d=L[0].d;
 var h='<summary data-gf="so"><span>Parlay · '+n+(n===1?' leg':' legs')+'</span><span class="ppsm">'+(n>1?pesc(fo(t.am)):'')+'</span></summary><div class="ppsb"><ul class="ppsl">';
 L.forEach(function(l,i){var c=gqC(l),tl=c?ctl(d,c):l.k,st=l.t<=now;
  h+='<li><div class="ppsn"><b>'+pesc(tl)+'</b><span class="pps2">'+pesc(l.an+' at '+l.hn+' · '+ctm(l.t))+(st?' · Started':'')+'</span></div>'
   +'<label class="ppsp"><span class="vh">Price for '+pesc(tl)+'</span><input class="ppip gqip" data-gqi="'+i+'" type="text" inputmode="numeric" autocomplete="off" autocapitalize="off" spellcheck="false" value="'+pesc(l.bad?l.pt:fo(l.o))+'"></label>'
   +'<button type="button" class="chip" data-gqr="'+pesc(l.k)+'" data-gf="r:'+i+'" aria-label="Remove '+pesc(tl)+'">Remove</button></li>'});
 h+='</ul>';
 if(n>1){var bo=P.ok?P.o:(GQU.ppt&&ppPr(GQU.pp)!=null?ppPr(GQU.pp):t.am);
  h+='<div class="ppcb"><label class="ppsp"><span>Parlay price</span><input class="ppip gqip gqpp" data-gqi="p" type="text" inputmode="numeric" autocomplete="off" autocapitalize="off" spellcheck="false" value="'+pesc(GQU.ppt?GQU.pp:fo(t.am))+'" aria-label="Parlay price"></label>'
   +'<span class="ppbe" id="gqbe">Break-even '+(100*ppDec(bo)).toFixed(1)+'%</span></div>'
   +'<p class="hint" style="margin:6px 0 0">Multiplied from the leg prices. If a leg pushes, the whole parlay counts as a push here.</p>'}
 else h+='<p class="hint" style="margin:8px 0 0">Add a bet on another game to make a parlay.</p>';
 var em=P.er||GQU.msg||'';
 h+='<p class="msg" id="gqse" role="status"'+(em?'':' hidden')+'>'+pesc(em)+'</p>';
 h+='<div class="tools">'+(n>1?'<button type="button" class="chip on" data-gqa="1" data-gf="a">Add parlay to my slip</button>':'')+'<button type="button" class="chip" data-gqc="1" data-gf="c">Clear</button></div></div>';
 return h}
function gqRender(force){var sl=el('gqs');if(!sl)return;var kd=KD();
 if(GQS.some(function(l){return l.d!==kd})){GQS=[];gqReset();GQV++}
 var ae=document.activeElement,typing=!!(ae&&ae.classList&&ae.classList.contains('gqip')&&sl.contains(ae));if(typing&&!force)return;
 var h=gqSlipH(),hs=h+GQU.so;if(sl.dataset.h===hs&&!force)return;
 var k2=ae&&sl.contains(ae)?(ae.dataset||{}).gf:'';sl.dataset.h=hs;sl.innerHTML=h;sl.hidden=!h;sl.open=!!GQU.so&&!!h;
 if(k2){var f2=sl.querySelector('[data-gf="'+String(k2).replace(/"/g,'')+'"]')||sl.querySelector('summary');if(f2)try{f2.focus()}catch(e){}}}
function gqClick(e){var t=e.target&&e.target.closest?e.target.closest('button,summary'):null;if(!t)return;var D=t.dataset||{},sl=el('gqs');if(!sl||!sl.contains(t))return;
 if(t.tagName==='SUMMARY'){e.preventDefault();GQU.so=!GQU.so;gqRender(true);return}
 if(D.gqr){gqRem(D.gqr,false);return}
 if(D.gqc){GQS=[];gqReset();GQU.so=false;GQV++;agRender(true);return}
 if(D.gqa)gqAddGo()}
function gqSync(){var P=gqPar(),t=gqTot(GQS),bo=P.ok?P.o:(GQU.ppt&&ppPr(GQU.pp)!=null?ppPr(GQU.pp):t.am),be=el('gqbe'),se=el('gqse'),sm=document.querySelector('#gqs .ppsm'),cp=document.querySelector('#gqs .gqpp');
 if(be)be.textContent='Break-even '+(100*ppDec(bo)).toFixed(1)+'%';
 if(se){var m=P.er||GQU.msg||'';se.textContent=m;se.hidden=!m}
 if(sm)sm.textContent=GQS.length>1?fo(t.am):'';
 if(cp&&!GQU.ppt)cp.value=fo(t.am)}
function gqInput(e){var t=e.target;if(!t||!t.classList||!t.classList.contains('gqip'))return;GQU.msg='';
 if(t.dataset.gqi==='p'){GQU.pp=t.value;GQU.ppt=true}
 else{var l=GQS[+t.dataset.gqi];if(!l)return;var o=ppPr(t.value);if(o!=null){l.o=o;l.bad=false;l.pt=''}else{l.bad=true;l.pt=t.value}gqChipSync()}
 gqSync()}
function gqChipSync(){[].forEach.call(document.querySelectorAll('#agb [data-gqr]'),function(b){var l=null;GQS.forEach(function(x){if(x.k===b.dataset.gqr)l=x});var c=l&&gqC(l),sp=b.parentNode;
 if(c&&sp&&sp.firstChild&&sp.firstChild.nodeType===3){var tx='Parlay: '+ctl(l.d,c)+' '+fo(l.o);if(sp.firstChild.nodeValue!==tx)sp.firstChild.nodeValue=tx}})}
function gqInit(){var sl=el('gqs');if(!sl)return;sl.addEventListener('click',gqClick);sl.addEventListener('input',gqInput);
 setInterval(function(){try{gqRender()}catch(e){}},30000)}
