#!/bin/sh
# Mise en ligne : build, tests, version du cache, commit, push. Arrêt immédiat si un test échoue.
set -e
MSG="$1"; [ -z "$MSG" ] && { echo "usage: tests/deploy.sh \"message\""; exit 1; }
cd "$(dirname "$0")/.."
python3 tools/build.py || { echo "Construction impossible : rien n'est mis en ligne."; exit 1; }   # src/ -> app-mj.html, app-ply.html, index.html
( cd res/avatar && find . -name '*.png' | sed 's|^\./||' | sort | python3 -c "import sys,json;print(json.dumps([l.strip() for l in sys.stdin if l.strip()]))" > index.json )   # PNG d'avatar disponibles
node tests/run.js > /tmp/adb-tests.log 2>&1 && R=0 || R=$?
grep -E "✔|✘|test" /tmp/adb-tests.log
[ "$R" = 0 ] || { echo "Tests en échec : rien n'est mis en ligne."; exit 1; }
V=$(grep -o "aldebaran-v[0-9]*" sw.js | grep -o "[0-9]*"); N=$((V+1)); sed -i "s/aldebaran-v$V/aldebaran-v$N/" sw.js
git add -A && git commit -qm "$MSG

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01CGbgeE2dvgXWCzhubxQnjt" && git push -q 2>&1 | grep -v "moved\|Mowiss" || true
echo "v$N en ligne"
