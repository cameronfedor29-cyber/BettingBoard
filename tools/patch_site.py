import sys,re,hashlib
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read()
def rep(old,new,cnt=1):
    global s
    n=s.count(old)
    assert n==cnt,(n,old[:110])
    s=s.replace(old,new)

# ---------- A. standalone document ----------
i=s.index('<!doctype html>\n<html lang="en">')
s=s[i:]                                   # drop Claude's wrapper in front
assert s.rstrip().endswith('</html>')
j=s.index('</html>')+len('</html>')
s=s[:j]+'\n'                              # drop the stray second </body></html>
s=re.sub(r'<!--bbmoved-->.*?<!--/bbmoved-->\n?','',s,flags=re.S)   # the old artifact page carries a "we moved" note; the site must not
m=re.search(r'<meta name="claude:search" content="([^"]*)">',s)
assert m
s=s.replace(m.group(0),'<meta name="description" content="'+m.group(1)+'">')
rep('\n<script>\n','\n<script src="bb-config.js"></script>\n<script src="bb-firebase.js"></script>\n<script src="bb-shim.js"></script>\n<script>\n')

# ---------- B. helpers + site address ----------
rep("var INV='https://claude.ai/artifact/Ny8NKv7noCWD9sWfo2Q3eG',",
    "function pauth(m){try{if(window.bbAuth&&bbAuth.open)bbAuth.open(m)}catch(e){}}\n"
    "function pout(){return PST==='off'&&!UID}\n"
    "var INV=(window.BB_CONFIG&&BB_CONFIG.siteUrl)||(location.origin+location.pathname.replace(/index\\.html$/,'')),")

# ---------- C. league status line ----------
rep("else if(PST==='nolink')s='The shared board only works when this page is opened from its Claude link. Your picks save on this device.';",
    "else if(PST==='nolink')s='The shared board isn’t available right now. Your picks still save on this device.';")
rep("else if(PST==='off')s='Not signed in? You can still play. Pick games, then tap Send my picks so the host adds you to the board. Sign in to Claude to see the shared board.';",
    "else if(PST==='off')s='Sign in to see the shared board and save your picks to it. Until then your picks stay on this device.';")
rep("else if(CANW===false||!UID)s='You can see the board, but only the host adds picks to it. Your picks stay on this phone. After you pick, tap Send my picks and text it to the host.';",
    "else if(CANW===false||!UID)s='Your account can’t save to the board right now. Your picks stay on this phone. Tap Send my picks and text it to the host.';")

# ---------- D. welcome banner ----------
rep("function pwel(){var e=el('pewel'),nk=PE.nick&&PE.nick.length>=2,vis=CV==='card'||CV==='games',wl=!!PWW&&nk&&vis,\n show=wl||(vis&&!nk&&!Object.keys(cn(PE.n)).length&&PE.wz!=='1');e.hidden=!show;",
    "function pwel(){var e=el('pewel'),nk=PE.nick&&PE.nick.length>=2,vis=CV==='card'||CV==='games',wl=!!PWW&&nk&&vis,\n show=wl||(vis&&!nk&&!Object.keys(cn(PE.n)).length&&PE.wz!=='1');if(PST==='wait'&&!pcan())show=false;e.hidden=!show;")
rep("can=pcan(),wt=PST==='wait'&&!can,sg=JSON.stringify([wl,wl?PE.nick:'',wl?S:'',wl?a:'',can,wt,jlab(),PMSG,PWN>0]);",
    "can=pcan(),wt=false,po=pout(),sg=JSON.stringify([wl,wl?PE.nick:'',wl?S:'',wl?a:'',can,po,jlab(),PMSG,PWN>0]);")
# signed-out banner: replaces the nickname box
rep(" else h='<span><b>New here?</b> '+(wt?'Pick a nickname to get started.':can?",
    " else if(po)h='<span><b>New here?</b> Create a free account to join the league and save your picks. Friends see only your nickname.</span><button class=\"chip\" data-w=\"up\">Create account</button><button class=\"chip q\" data-w=\"x\">Not now</button>'+er;\n else h='<span><b>New here?</b> '+(wt?'Pick a nickname to get started.':can?")
rep("else if(w==='games'){PWW=null;PWS='';view('games')}",
    "else if(w==='up')pauth('up')\n  else if(w==='games'){PWW=null;PWS='';view('games')}")

# ---------- E. "Start here" panel on the League tab ----------
rep("mode=!nk?'join':(!any&&PE.fz!=='1'?'first':'');",
    "mode=pout()?(PE.fz==='1'?'':'out'):(!nk?'join':(!any&&PE.fz!=='1'?'first':''));")
rep(" if(mode==='join')h='<h3 id=\"jnh\">Start here</h3>",
    " if(mode==='out')h='<h3 id=\"jnh\">Start here</h3><p class=\"jnp\">Create a free account to join the league. Your picks save by themselves, and friends see only your nickname.</p>'\n  +'<div class=\"tools\" style=\"margin-top:0\"><button type=\"button\" class=\"chip on\" data-jn=\"up\">Create account</button><button type=\"button\" class=\"chip\" data-jn=\"in\">Sign in</button><button type=\"button\" class=\"chip\" data-jn=\"x\">Not now</button></div>'\n  +'<ul class=\"jsl\"><li>Pick games before they start: tap Pick on any game, or add one of '+topTx()+'.</li><li>Picks lock when a game starts.</li><li>Every pick is graded for you after the games, and your record builds up night after night.</li></ul>';\n else if(mode==='join')h='<h3 id=\"jnh\">Start here</h3>")
rep("  else if(b.dataset.jn==='games')view('games');\n",
    "  else if(b.dataset.jn==='up')pauth('up');\n  else if(b.dataset.jn==='in')pauth('in');\n  else if(b.dataset.jn==='games')view('games');\n")
rep("var sg=JSON.stringify([mode,guest,st,inn,mode==='join'?jlab():PE.nick,PMSG]);",
    "var sg=JSON.stringify([mode,guest,st,inn,mode==='join'?jlab():PE.nick,PMSG]);")

# ---------- F. nudge bar ----------
rep("  if(tn>0&&!nk&&!sp)a=['Choose a nickname so friends can see your '",
    "  if(tn>0&&pout()&&!sp)a=['Your picks are saved on this device. Create an account to put them on the shared board.','up','Create account'];\n  else if(tn>0&&!nk&&!sp)a=['Choose a nickname so friends can see your '")
rep("  if(g==='send'){psend();return}\n",
    "  if(g==='send'){psend();return}\n  if(g==='up'){pauth('up');return}\n")

# ---------- G. My slip panel ----------
rep("function msSend(){\n if(!msPan())return '';",
    "function msSend(){var h=msSend0();if(!h||!pout())return h;\n return '<h3 class=\"mssh\" id=\"msshc\">Save your picks to the board</h3><p>Create a free account and your picks save by themselves and are graded every night. Friends see only your nickname.</p><div class=\"tools\"><button type=\"button\" class=\"chip on\" data-sd=\"up\">Create account</button><button type=\"button\" class=\"chip\" data-sd=\"in\">Sign in</button></div>'\n  +'<details class=\"nt\"><summary>No account? Send your picks to the host</summary>'+h+'</details>'}\nfunction msSend0(){\n if(!msPan())return '';")
rep("(UID?'This login can’t save to the shared board, so the host adds your picks for you.':'The host adds your picks to the shared board for you.')",
    "(UID?'Your account can’t save to the shared board right now, so the host adds your picks for you.':'The host adds your picks to the shared board for you.')")
rep("  if(b.dataset.sd==='send'){psend();return}\n",
    "  if(b.dataset.sd==='send'){psend();return}\n  if(b.dataset.sd==='up'||b.dataset.sd==='in'){pauth(b.dataset.sd);return}\n")

# ---------- H. help text and invite ----------
rep("A friend without a Claude account taps Send my picks and texts you","A friend who doesn’t want an account taps Send my picks and texts you")
rep("Friends can make picks and see their own results without signing in. Signing in to Claude also shows this shared board.",
    "Friends can make picks and see their own results without an account. An account puts them on this shared board.")
rep("can be seen by anyone with this link who is signed in to Claude.","can be seen by anyone who is signed in to this site.")
rep("Anyone with this page’s link who is signed in to Claude can see a league’s nicknames and picks. The code only makes it easy to join.",
    "Anyone signed in to this site can see a league’s nicknames and picks. The code only makes it easy to join.")
rep("'The shared board loads when this page is opened from its Claude link and you are signed in.'","'Sign in to see the shared board.'")
rep("'The board loads when this page is opened from its Claude link.'","'Sign in to see the board.'")
rep("Open '+INV+' and sign in to Claude\\n2. Tap the Friends league tab","Open '+INV+' and sign in\\n2. Tap the Friends league tab")
rep("Sign in to Claude to see your friends’ slips. Until then, tap Send my picks so the host can add yours to the board.","Sign in to see your friends’ slips.")
rep("Sign in to Claude to see what your league is on. Until then, tap Send my picks so the host can add yours to the board.","Sign in to see what your league is on.")
rep("Sign in to Claude to see what’s happening in the league.","Sign in to see what’s happening in the league.")
rep("'This link can’t save to the board, so it can’t start a league. You can still follow a league with its code.'","'Sign in to start or join a league.'")
rep("If it says this link can’t save, pick your games, then tap Send my picks and text it to the league owner.",
    "If you’d rather not make an account, pick your games, then tap Send my picks and text it to the league owner.")
# main invite
old_inv=("1. Open '+INV+'\\n2. Type a nickname in the box at the top and tap Save nickname\\n3. Tap Pick on any game under Games, or + Add to my slip on '+topTx()+', before they start\\n4. Tap Send my picks and text it to me. I’ll put you on the board. Send again when you add new picks.\\n\\nEvery pick is graded for you after the games, and your record builds up night after night.'}")
new_inv=("1. Open '+INV+'\\n2. Tap Create account at the top (Google or email, it takes a few seconds)\\n3. Choose a nickname and tap Join\\n4. Tap Pick on any game under Games, or + Add to my slip on '+topTx()+', before they start\\n\\nEvery pick is graded for you after the games, and your record builds up night after night. Don’t want an account? Pick your games, tap Send my picks, and text it to me.'}")
rep(old_inv,new_inv)
# host guide
rep("Friends join with Send my picks: they text you their picks, and you paste the message into Add a friend’s picks on the Standings tab. Anyone who can save directly shows up here the moment they do.",
    "Friends with an account show up here the moment they save. A friend who uses Send my picks reaches you by text, so nothing shows here until you paste their message into Add a friend’s picks on the Standings tab.")
m=re.search(r'<details class="nt" id="lsetup"><summary>How friends join</summary>\n<ol class="ihs">.*?</ol></details>',s,re.S)
assert m
new_g=('<details class="nt" id="lsetup"><summary>How friends join</summary>\n'
 '<ol class="ihs"><li>Send friends the invite message below.</li>'
 '<li>They create a free account with Google or an email, choose a nickname and tap Join. After that their picks save by themselves.</li>'
 '<li>If you turned on Approve new players in League settings, they tap Ask to join and you approve them above the scoreboard.</li>'
 '<li>A friend who doesn’t want an account can tap Send my picks and text you the message. Paste it into Add a friend’s picks on the Standings tab.</li></ol></details>')
s=s[:m.start()]+new_g+s[m.end():]

# nothing may still point at Claude's own hosting or sign-in
for bad in ['claude.ai','Claude link','signed in to Claude','sign in to Claude','Claude account','Contributor']:
    assert bad not in s, bad
open(dst,'w',encoding='utf-8').write(s)
print('ok',len(s),hashlib.sha256(s.encode()).hexdigest()[:16])
