import sys,os
# In-place patch: All games cards laid out like a sportsbook (Spread, Money and Total boxes for each team).
# Tapping a box opens the pick builder with that bet filled in. Games with no lines keep the plain row.
# Run AFTER patch_gparlay.py:  python3 patch_agrid.py <index.html>
p=sys.argv[1]
here=os.path.dirname(os.path.abspath(__file__))
s=open(p,encoding='utf-8').read()
MOD=open(os.path.join(here,'agrid_module.js'),encoding='utf-8').read()
def rep(old,new,cnt=1):
    global s
    n=s.count(old)
    assert n==cnt,(n,old[:110])
    s=s.replace(old,new)

# ---------- CSS ----------
rep(".agr .gbd{max-width:560px}",
""".agr .gbd{max-width:560px}
.agk{display:grid;grid-template-columns:minmax(0,1fr) repeat(3,minmax(0,74px));gap:6px;align-items:stretch;margin:2px 0 0;max-width:520px}
.agch{font-size:.76rem;color:var(--mute);text-align:center;align-self:end}
.agtm{align-self:center;min-width:0;font-size:.95rem;line-height:1.2;overflow-wrap:anywhere}
.agc{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;min-height:48px;padding:4px 2px;border:1px solid var(--line);border-radius:8px;background:var(--card);color:var(--ink);font:inherit;font-size:.86rem;line-height:1.15;font-variant-numeric:tabular-nums;cursor:pointer}
.agc b{font-weight:700}
.agc span{color:var(--mute);font-size:.8rem}
.agc.ro{cursor:default}
.agc.has{border-color:var(--ink);box-shadow:inset 0 0 0 1px var(--ink)}
.agc.on{background:var(--ink);color:var(--bg);border-color:var(--ink)}
.agc.on span{color:inherit;opacity:.85}
.agc:focus-visible{outline:2px solid var(--ink);outline-offset:2px}
@media (hover:hover){button.agc:not(.on):hover{border-color:var(--ink)}}
.agrg .agh{max-width:520px;margin-top:8px;align-items:center}""")

# ---------- the row: boxes first, then time and the Pick button; the plain lines text is not needed ----------
rep("""
 return '<li class="agr"><div class="agh"><div class="agt"><b class="agnm">'+nm+'</b> <span class="ags">""",
"""
 var gr=agGrid(g,open,can,on,d);
 return '<li class="agr'+(gr?' agrg':'')+'">'+gr+'<div class="agh"><div class="agt">'+(gr?'<b class="agnm vh">'+nm+'</b>':'<b class="agnm">'+nm+'</b> ')+'<span class="ags">""")
rep("""+(g.ev?'<div class="agev">'+pesc(g.ev)+'</div>':'')+lxRow(g,open)""","""+(g.ev?'<div class="agev">'+pesc(g.ev)+'</div>':'')+(gr?'':lxRow(g,open))""")

# ---------- tapping a box ----------
rep("  if(ds.ap){abOpen(ds.ap);return}","  if(ds.ac){abCell(ds.ac);return}\n  if(ds.ap){abOpen(ds.ap);return}")
rep("/* ===== All games tab ===== */", MOD+"/* ===== All games tab ===== */")
open(p,'w',encoding='utf-8').write(s)
print('patched',p,len(s))
