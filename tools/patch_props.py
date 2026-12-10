import sys,os
# In-place patch: a Player props tab (NBA and NFL from ESPN's DraftKings feed), a props slip with a parlay builder,
# adding to My slip, and grading from final box scores.
# Run AFTER patch_site.py, patch_share.py, patch_lines.py and patch_parlay.py:  python3 patch_props.py <index.html>
p=sys.argv[1]
here=os.path.dirname(os.path.abspath(__file__))
s=open(p,encoding='utf-8').read()
MOD=open(os.path.join(here,'props_module.js'),encoding='utf-8').read()
def rep(old,new,cnt=1):
    global s
    n=s.count(old)
    assert n==cnt,(n,old[:110])
    s=s.replace(old,new)

# ---------- CSS ----------
rep("#viewGames[hidden]{display:none}",
"""#viewGames[hidden]{display:none}
#viewPP[hidden]{display:none}
#ppd{position:relative;display:flex;gap:6px;overflow-x:auto;margin:12px 0 8px;padding:2px 2px 6px;scrollbar-width:thin}
#ppd:empty{display:none}
#ppg{display:flex;gap:6px;overflow-x:auto;margin:0 0 12px;padding:2px 2px 6px;scrollbar-width:thin}
#ppg:empty{display:none}
.ppgb{flex:0 0 auto;display:flex;flex-direction:column;align-items:flex-start;padding:7px 12px;border:1px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);font:inherit;line-height:1.25;cursor:pointer;text-align:left}
.ppgb b{font-size:.92rem;white-space:nowrap}
.ppgb span{font-size:.78rem;color:var(--mute)}
.ppgb.on{background:var(--ink);color:var(--bg);border-color:var(--ink)}
.ppgb.on span{color:inherit;opacity:.85}
.ppgb:focus-visible,.ppx:focus-visible,.pps summary:focus-visible,.ppip:focus-visible{outline:2px solid var(--ink);outline-offset:2px}
.pph{display:flex;justify-content:space-between;align-items:baseline;gap:4px 12px;flex-wrap:wrap;margin:0 0 10px}
.ppt{margin:0 0 4px}
.ppstat{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}
.ppl{list-style:none;margin:0;padding:0}
.ppr{padding:12px 0;border-top:1px solid var(--line)}
.ppn{display:flex;gap:4px 10px;align-items:baseline;flex-wrap:wrap}
.ppps{font-size:.78rem;color:var(--mute)}
.ppi{font-size:.72rem;font-weight:700;border:1px solid var(--mute);color:var(--mute);border-radius:99px;padding:0 8px}
.ppi.out{border-color:var(--bad);color:var(--bad)}
.ppo{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:8px 0 0;max-width:440px}
.ppo.ppld{grid-template-columns:repeat(auto-fill,minmax(104px,1fr))}
.ppx{display:flex;justify-content:space-between;align-items:center;gap:8px;min-height:44px;padding:8px 12px;border:1px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);font:inherit;font-size:.9rem;cursor:pointer}
.ppx b{font-variant-numeric:tabular-nums;font-weight:600}
.ppx.on{background:var(--ink);color:var(--bg);border-color:var(--ink)}
.ppx:disabled{opacity:.45;cursor:default}
.ppmo{margin:8px 0 0;display:inline-block}
.ppst{margin:10px 0 0}
.ppsl{display:block;font-size:.8rem;color:var(--mute);margin:0 0 2px}
.pps{position:sticky;bottom:10px;z-index:6;margin:14px 0 0;background:var(--card);border:1px solid var(--ink);border-radius:14px;box-shadow:0 6px 24px rgba(0,0,0,.2)}
.pps[hidden]{display:none}
.pps summary{display:flex;justify-content:space-between;gap:10px;align-items:baseline;padding:13px 16px;cursor:pointer;font-weight:600;list-style:none}
.pps summary::-webkit-details-marker{display:none}
.ppsm{font-variant-numeric:tabular-nums}
.ppsb{padding:0 16px 14px;max-height:56vh;overflow:auto}
.ppsl2,.ppsb ul{list-style:none;margin:0;padding:0}
.ppsb li{display:grid;grid-template-columns:minmax(0,1fr) 92px auto;gap:6px 10px;align-items:center;padding:9px 0;border-top:1px solid var(--line)}
.ppsn{min-width:0}
.ppsn b{display:block;overflow-wrap:anywhere}
.pps2{display:block;font-size:.78rem;color:var(--mute)}
.ppes{grid-column:1/-1;font-size:.78rem;color:var(--mute)}
.ppip{width:100%;box-sizing:border-box;padding:7px 8px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink);font:inherit;font-variant-numeric:tabular-nums;text-align:right}
.ppcb{display:flex;align-items:center;justify-content:space-between;gap:10px 14px;flex-wrap:wrap;margin:12px 0 0}
.ppcb .ppsp{display:flex;align-items:center;gap:8px}
.ppcb .ppip{width:96px}
.ppbe{font-size:.85rem;color:var(--mute)}
.ppsb .tools{margin-top:12px}
@media (max-width:420px){.ppsb li{grid-template-columns:minmax(0,1fr) 84px}.ppsb li .chip{grid-column:1/-1;justify-self:start}}""")

# ---------- the tab and the view ----------
rep('<button role="tab" id="tabS" aria-selected="false" aria-controls="viewSlip">',
    '<button role="tab" id="tabPP" aria-selected="false" aria-controls="viewPP"><span class="tf">Player props</span><span class="ts">Props</span></button><button role="tab" id="tabS" aria-selected="false" aria-controls="viewSlip">')
rep('<div id="viewSlip" role="tabpanel" aria-labelledby="tabS" hidden>',
'''<div id="viewPP" role="tabpanel" aria-labelledby="tabPP" hidden>
<section class="panel" id="ppp" aria-labelledby="pph1"><div class="lsh"><h3 id="pph1">Player props</h3><span class="lcn" id="ppn"></span></div>
<p class="hint" style="margin:0 0 12px">Lines from DraftKings, shown by ESPN. Tap a price to build a bet or a parlay. Prices move, so check your book before you bet.</p>
<div class="lsg" id="ppsp" role="group" aria-label="Sport"><button type="button" data-pps="N" class="on" aria-pressed="true">NBA</button><button type="button" data-pps="F" aria-pressed="false">NFL</button></div>
<div id="ppd" role="group" aria-label="Choose a day"></div>
<div id="ppg" role="group" aria-label="Choose a game"></div>
<div id="ppb"></div>
<p class="mdr" id="ppm" role="status" tabindex="-1"></p>
<p class="hint" style="margin:14px 0 0">Information only, not advice. Parlay prices here are estimates: real books price legs from the same game differently. 21+. Help: 1-800-GAMBLER.</p>
</section>
<details class="pps" id="pps" hidden></details>
</div>
<div id="viewSlip" role="tabpanel" aria-labelledby="tabS" hidden>''')
rep("games:['viewGames','tabG'],","games:['viewGames','tabG'],pp:['viewPP','tabPP'],")
rep("if(v==='slip'){try{msRender()}catch(e){}}","if(v==='slip'){try{msRender()}catch(e){}}if(v==='pp'){try{ppRender()}catch(e){}}")

# ---------- pick format: an optional hidden tail after a broken bar carries the athlete ids for grading ----------
rep(r"""replace(/[|<>\u0000-\u001f\u007f\u2028\u2029]/g,' ')""", r"""replace(/[|<>\u00a6\u0000-\u001f\u007f\u2028\u2029]/g,' ')""")
rep("b=b.slice(0,ty==='~'?110:60)","b=b.slice(0,ty==='~'?190:60)")
rep(r"""if(typeof s!=='string'||s.charAt(0)!=='~'||s.length>110)return null;""", r"""if(typeof s!=='string'||s.charAt(0)!=='~'||s.length>(s.indexOf('\u00a6')>0?190:110))return null;""")
rep(r""" var x=p[3];if(x.length<3||x!==ktx(x))return null;
 return {s:s,id:p[0],g:gk,t:t,st:st,o:o,x:x}}""",
r""" var x=p[3],ma='',bq=x.indexOf('\u00a6');
 if(bq>=0){ma=x.slice(bq+1);x=x.slice(0,bq);if(!ppTail(ma))return null}
 if(x.length<3||x!==ktx(x))return null;
 return {s:s,id:p[0],g:gk,t:t,st:st,o:o,x:x,ma:ma}}""")
rep("function krs(pid,id,c){var q0=mdx()[id]||(c?gpRes(c):'');","function krs(pid,id,c){var q0=mdx()[id]||(c?gpRes(c)||ppRes(c):'');")
rep("return (/^(Prop lock|Props parlay|Card parlay): /.test(c.x)?'Pick of the day':'Custom pick')+' · starts '+ctm(c.t)}",
    "return (c.ma?'Player props':/^(Prop lock|Props parlay|Card parlay): /.test(c.x)?'Pick of the day':'Custom pick')+' · starts '+(c.ma&&c.t&&ppEt(c.t)&&ppEt(c.t)!==d?agWk(ppEt(c.t))+' ':'')+ctm(c.t)}")

# ---------- the module and its start-up ----------
rep("/* ===== All games tab ===== */", MOD+"/* ===== All games tab ===== */")
rep("setInterval(propsRender,30000);try{gpInit()}catch(e){}}","setInterval(propsRender,30000);try{gpInit()}catch(e){}try{ppInit()}catch(e){}}")
open(p,'w',encoding='utf-8').write(s)
print('patched',p,len(s))
