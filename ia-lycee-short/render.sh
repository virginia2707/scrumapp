#!/bin/bash
# usage: render.sh <out.mp4> <extra remotion args...>
export TMPDIR=/tmp/claude-0/s/638831794249/scratchpad/rtmp
cd /home/user/scrumapp/ia-lycee-short
OUT=$1; shift
npx remotion render src/index.ts IaLycee $OUT --browser-executable=/opt/pw-browsers/chromium --chromium-options="--no-sandbox" --gl=swiftshader --concurrency=${CONC:-1} --crf=18 --timeout=600000 "$@" > out/render.log 2>&1
echo done >> out/render.log
