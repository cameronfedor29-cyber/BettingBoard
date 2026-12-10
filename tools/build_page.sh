#!/bin/bash
# Rebuilds docs/index.html from the artifact page.
#   usage: tools/build_page.sh <artifact.html>
# The artifact page is the source for the data (games, results, picks of the day).
# Everything the site adds on top lives in these patch scripts, so edit them, not docs/index.html.
set -euo pipefail
cd "$(dirname "$0")"
OUT=../docs/index.html
TMP=$(mktemp)
python3 patch_site.py "$1" "$TMP"
python3 patch_share.py "$TMP"
python3 patch_lines.py "$TMP"
python3 patch_parlay.py "$TMP"
python3 patch_props.py "$TMP"
python3 patch_gparlay.py "$TMP"
python3 patch_agrid.py "$TMP"
node -e "const s=require('fs').readFileSync('$TMP','utf8');const m=s.match(/<script>\n([\s\S]*?)<\/script>/g).map(x=>x.slice(9,-9));require('fs').writeFileSync('$TMP.js',m.sort((a,b)=>b.length-a.length)[0])"
node --check "$TMP.js"
cp "$TMP" "$OUT"
rm -f "$TMP" "$TMP.js"
echo "wrote $OUT"
