#!/bin/bash
# Renders the unboxing film: three scenes, desktop and phone cameras. Safe to stop and rerun: it resumes from the first missing frame.
# Usage, from the repo root:  BLENDER=/path/to/blender GPU=METAL bash tools/render-gathering/render_film.sh <scenes dir> <frames dir>
#   <scenes dir> holds package-film, package-dealer and package-knolling as .glb and .json:
#   node tools/render-gathering/export.js <scenes dir> package-film,package-dealer,package-knolling
# GPU is optional (METAL on a Mac). Frames land in <frames dir>/{A,B,C}-{desktop,phone}/NNN.png, then:
#   python3 tools/render-gathering/encode_unbox.py <frames dir> 78
set -e
cd "$(dirname "$0")"
SCENES=$(cd "$1" && pwd); OUT=$(mkdir -p "$2" && cd "$2" && pwd); B=${BLENDER:-blender}
for cam in desktop phone; do
 sc=1; [ $cam = phone ] && sc=1.08   # phone frames at 1080 x 1350, the 4:5 social feed size
 for s in A:package-film:192 B:package-dealer:72 C:package-knolling:48; do
  n=${s%%:*}; r=${s#*:}; g=${r%%:*}; N=${r#*:}; d=$OUT/$n-$cam; mkdir -p "$d"
  first=0; while [ -f "$d/$(printf %03d $first).png" ]; do first=$((first+1)); done
  [ $first -ge $N ] && continue
  echo "$n $cam from frame $first ($(date +%T))"
  # A fresh Blender every 12 frames: in one long session (Blender 5.2, Metal) pieces that had moved rendered black after about 60 frames.
  for ((a=first; a<N; a+=12)); do b=$((a+11)); [ $b -ge $N ] && b=$((N-1))
   "$B" -b -P render_still.py -- "$SCENES/$g.glb" "$SCENES/$g.json" "$d/{f:03d}.png" $sc 48 .2 film.json $n $cam $a $b >> "$OUT/$n-$cam.log" 2>&1
  done
 done
done
echo FINALDONE
