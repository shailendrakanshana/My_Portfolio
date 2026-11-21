#!/bin/bash
# usage: render.sh <episode-dir>  → cues, mix, final video, share copy into scratchpad
set -e; cd "$1"; E=$(basename "$1"); SP=/tmp/claude-0/-home-user-My-Portfolio/9cac4a99-0fac-5e29-8df1-52594b1165a8/scratchpad
node tools/capture.mjs check >/dev/null; node tools/capture.mjs cues >/dev/null; /root/.claude/skills/synced/417636cb-c460-4a4a-b427-cc4ceee25054_072a7501-ba81-436a-9998-5621b0c3cb25/yt-faceless-shorts/scripts/py tools/mix.py . ; node tools/capture.mjs video renders/$E.mp4
ffmpeg -v error -y -i renders/$E.mp4 -c:v libx264 -crf 24 -preset veryfast -c:a aac -b:a 160k $SP/brain-$E.mp4; echo "DONE $E $(ffprobe -v error -show_entries format=duration -of csv=p=0 $SP/brain-$E.mp4)"
