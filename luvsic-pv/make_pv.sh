#!/usr/bin/env bash
# Render the whole PV (4 parallel workers) and optionally lay the record under it.
#   ./make_pv.sh                    -> out/luvsic_pt2_pv.mp4 (silent, designed timing 4:33)
#   ./make_pv.sh song.mp3           -> also out/luvsic_pt2_pv_with_audio.mp4
#   MARKS=0,24,70,... ./make_pv.sh song.mp3   -> re-time the 8 sections to your copy of the record
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p out/seg
TOTAL=$(node -e "const m=(process.env.MARKS||'0,22,67,87,132,152,197,217,273').split(',').map(Number);console.log(Math.round(m[m.length-1]*30))")
N=4; STEP=$(( (TOTAL/N/60+1)*60 ))
: > out/seg/list.txt
for i in $(seq 0 $((N-1))); do
  S=$((i*STEP)); E=$(( (i+1)*STEP )); [ $E -gt $TOTAL ] && E=$TOTAL
  node render.js $S $E out/seg/s$i.mp4 &
  echo "file 's$i.mp4'" >> out/seg/list.txt
done
wait
ffmpeg -y -loglevel error -f concat -safe 0 -i out/seg/list.txt -c copy -movflags +faststart out/luvsic_pt2_pv.mp4
if [ $# -ge 1 ]; then
  ffmpeg -y -loglevel error -i out/luvsic_pt2_pv.mp4 -i "$1" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest \
    -movflags +faststart out/luvsic_pt2_pv_with_audio.mp4
fi
echo done
