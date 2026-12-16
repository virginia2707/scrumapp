#!/bin/bash
# usage: render_part.sh <n> <range>
export TMPDIR=/tmp/claude-0/s/638831794249/scratchpad/rtmp$1
mkdir -p $TMPDIR
cd /home/user/scrumapp/ia-lycee-short
npx remotion render src/index.ts IaLycee out/part$1.mp4 --frames=$2 --every-nth-frame=2 --muted --browser-executable=/opt/pw-browsers/chromium --chromium-options="--no-sandbox" --gl=swiftshader --concurrency=1 --crf=18 --timeout=600000 > out/part$1.log 2>&1
echo done >> out/part$1.log
