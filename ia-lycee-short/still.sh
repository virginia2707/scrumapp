#!/bin/bash
export TMPDIR=/tmp/claude-0/s/638831794249/scratchpad/rtmp
cd /home/user/scrumapp/ia-lycee-short
for f in "$@"; do
  npx remotion still src/index.ts IaLycee out/s_$f.png --frame=$f --scale=0.4 --browser-executable=/opt/pw-browsers/chromium --chromium-options="--no-sandbox" --gl=swiftshader --timeout=180000 >/dev/null 2>&1
done
echo finished > out/stills.done
