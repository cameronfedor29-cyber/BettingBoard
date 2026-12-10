/* ===== All games: sportsbook-style cards. Spread, Money and Total boxes for each team; tap one to start that bet ===== */
function agNick(n,a){var w=String(n||'').trim().split(/\s+/);return w.length>1?w[w.length-1]:(w[0]||a)}
function agFl(n){return n===0?'PK':(n>0?'+':'')+n}
function agGrid(g,open,can,on,d){
 if(!open||g.x||!g.a||!g.h||!g.an||!g.hn)return '';var L=lxFor(g);if(!L)return '';
 var sp=L.sp,tt=L.tt,ml=L.ml;if(sp.a.l==null&&sp.h.l==null&&!(tt.l>0)&&ml.a==null&&ml.h==null)return '';
 var b=can&&on&&AB&&AB.k===g.k?AB:null,mine=can?agMine(g,d):[];
 var cell=function(m,sd,top,bot,lab){var sel=!!(b&&b.m===m&&b.sd===sd),has=mine.some(function(c){return c.m===m&&c.sd===sd}),vis=(top!=null?top+' ':'')+bot,
  inner=top!=null?'<b>'+pesc(top)+'</b> <span>'+pesc(bot)+'</span>':'<b>'+pesc(bot)+'</b>';
  return can?'<button type="button" class="agc'+(sel?' on':'')+(has?' has':'')+'" data-ac="'+pesc(g.k+'|'+m+'|'+sd)+'" aria-pressed="'+sel+'" aria-label="'+pesc(vis+' '+lab+(has?', on your slip':''))+'">'+inner+'</button>'
   :'<span class="agc ro">'+inner+'</span>'};
 var pr=function(o){return o==null?'—':fo(o)},
  spc=function(q,sd,nm){return q.l!=null?cell('S',sd,agFl(q.l),pr(q.o),'spread, '+nm):cell('S',sd,null,'—','spread, '+nm)},
  mlc=function(o,sd,nm){return cell('M',sd,null,pr(o),'moneyline, '+nm)},
  ttc=function(sd){var o=sd==='O'?tt.o:tt.u;return tt.l>0?cell('T',sd,(sd==='O'?'O ':'U ')+tt.l,pr(o),(sd==='O'?'over':'under')+' total'):cell('T',sd,null,'—',(sd==='O'?'over':'under')+' total')},
  nk=function(ab,n){return '<div class="agtm"><b>'+pesc(ab)+'</b> '+pesc(agNick(n,ab))+'</div>'};
 return '<div class="agk" role="group" aria-label="'+pesc(g.an+' at '+g.hn+', lines from DraftKings via ESPN')+'"><span></span><span class="agch">Spread</span><span class="agch">Money</span><span class="agch">Total</span>'
  +nk(g.a,g.an)+spc(sp.a,g.a,g.an)+mlc(ml.a,g.a,g.an)+ttc('O')
  +nk(g.h,g.hn)+spc(sp.h,g.h,g.hn)+mlc(ml.h,g.h,g.hn)+ttc('U')+'</div>'}
function abCell(v){var a=String(v).split('|'),k=a[0],m=a[1],sd=a[2],d=agDay(),g=AGM[k];
 if(!g||d!==KD()||!(g.t>Date.now())||!agPkOk(g)||(m!=='M'&&m!=='S'&&m!=='T')||!sd)return;
 if(AB&&AB.k===k&&AB.m===m&&AB.sd===sd){AB=null;agRender(true,'ac',v);return}
 AB={k:k,d:d,m:m,sd:sd,ln:'',o:'',ot:false,lt:false,er:'',ef:''};AGMSG='';agRender(true,'ac',v)}
