import sys,os
# In-place patch: an "Add to parlay" button in the All games pick builder, a parlay slip, and adding the parlay to My slip as one pick.
# Run AFTER patch_site.py, patch_share.py, patch_lines.py, patch_parlay.py and patch_props.py:  python3 patch_gparlay.py <index.html>
p=sys.argv[1]
here=os.path.dirname(os.path.abspath(__file__))
s=open(p,encoding='utf-8').read()
MOD=open(os.path.join(here,'gparlay_module.js'),encoding='utf-8').read()
BS=chr(92)
def rep(old,new,cnt=1):
    global s
    n=s.count(old)
    assert n==cnt,(n,old[:110])
    s=s.replace(old,new)

# ---------- CSS: on a phone keep each leg to one row (price and Remove beside the name) ----------
rep(".ppsb .tools{margin-top:12px}",
".ppsb .tools{margin-top:12px}\n@media (max-width:420px){#gqs .ppsb li{grid-template-columns:minmax(0,1fr) 78px auto}#gqs .ppsb li .chip{grid-column:auto;justify-self:end;padding:6px 10px}}")

# ---------- the parlay slip (sticky, below the list) ----------
rep("1-800-GAMBLER.</p>\n</section>\n</div>\n<div id=\"viewPP\"",
    "1-800-GAMBLER.</p>\n</section>\n<details class=\"pps\" id=\"gqs\" hidden></details>\n</div>\n<div id=\"viewPP\"")

# ---------- pick format: a parlay of game bets carries its legs in the hidden tail (G:YYMMDD:legs) ----------
rep("if(!ppTail(ma))return null","if(!(ppTail(ma)||gqTail(ma)))return null")
rep("function ktx(s){return String(s==null?'':s)","function ktx(s,n){return String(s==null?'':s)")
rep(".replace(/\\s+/g,' ').trim().slice(0,60)}\nfunction kpk(s){",".replace(/\\s+/g,' ').trim().slice(0,n||60)}\nfunction kpk(s){")
rep("if(x.length<3||x!==ktx(x))return null;\n return {s:s,id:p[0]","if(x.length<3||x!==ktx(x,ma?110:60))return null;\n return {s:s,id:p[0]")
rep("s.indexOf('"+BS+"u00a6')>0?190:110","s.indexOf('"+BS+"u00a6')>0?270:110")
rep("b=b.slice(0,ty==='~'?190:60)","b=b.slice(0,ty==='~'?270:60)")
rep("(c?gpRes(c)||ppRes(c):'')","(c?gpRes(c)||ppRes(c)||gqRes(c):'')")
rep("return (c.ma?'Player props':/^(Prop lock","return (c.ma?(c.ma.charAt(0)==='G'?'Game bets parlay':'Player props'):/^(Prop lock")

# ---------- the builder: a second button, only on All games (the League tab builder has no b0) ----------
rep("""+' on this. Adding replaces it.</p>':'')""",
    """+' on this. Adding replaces it.</p>':'')+(b0&&gqHas(g.k)?'<p class="hint" style="margin:4px 0 0">This game is already in your parlay. Adding replaces that leg.</p>':'')""")
rep("""data-gadd="1">Add to my slip</button><button type="button" class="chip" data-gcx="1">Cancel</button>""",
    """data-gadd="1">Add to my slip</button>'+(b0?'<button type="button" class="chip" data-gq="add">Add to parlay</button>':'')+'<button type="button" class="chip" data-gcx="1">Cancel</button>""")

# ---------- the game rows, the click handler, re-rendering ----------
rep("+(on?lmBuilder(g,AB):'')+agWin(g)","+gqChips(g,d,open)+(on?lmBuilder(g,AB):'')+agWin(g)")
rep("  if(ds.lsr){abRem(ds.lsr);return}\n  if(!AB)return;","  if(ds.lsr){abRem(ds.lsr);return}\n  if(ds.gqr){gqRem(ds.gqr,true);return}\n  if(ds.gq==='add'){gqStage();return}\n  if(!AB)return;")
rep("[LXV,AGF,d,stale,tdy,kd,AGMSG,","[LXV,GQV,AGF,d,stale,tdy,kd,AGMSG,")
rep("(fv==null?'':String(fv).replace(/\"/g,''))+'\"]');if(nb)nb.focus()}\n hlv()}","(fv==null?'':String(fv).replace(/\"/g,''))+'\"]');if(nb)nb.focus()}\n try{gqRender()}catch(e){}\n hlv()}")

# ---------- the module and its start-up ----------
rep("/* ===== All games tab ===== */", MOD+"/* ===== All games tab ===== */")
rep("try{ppInit()}catch(e){}}","try{ppInit()}catch(e){}try{gqInit()}catch(e){}}")
open(p,'w',encoding='utf-8').write(s)
print('patched',p,len(s))
