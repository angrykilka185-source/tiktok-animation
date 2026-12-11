#!/usr/bin/env bash
# Headbop: the heads on a still photo bob to the beat (like TikTok "headbop animation" edits).
# Needs python3 with numpy, scipy and opencv-python-headless (pip install numpy scipy opencv-python-headless).
#   scripts/headbop/run.sh PHOTO CONFIG.json OUT_PREFIX [BPM] [SECONDS]
# Makes OUT_PREFIX.mp4 (with a synthesized beat, -14 LUFS) and OUT_PREFIX-bez-zvuka.mp4 (silent).
# SECONDS should be a multiple of 4 beats (2 s at 120 BPM), then the video loops without a seam.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
PHOTO="$1"; CFG="$2"; OUT="$3"; BPM="${4:-120}"; SEC="${5:-16}"
PY="${PYTHON:-python3}"
TMP="$(mktemp -d)"
"$PY" -I "$HERE/headbop.py" "$CFG" "$PHOTO" "$OUT-bez-zvuka.mp4" --bpm "$BPM" --seconds "$SEC"
"$PY" -I "$HERE/beat.py" "$TMP/beat.wav" --bpm "$BPM" --seconds "$SEC"
ffmpeg -v error -y -i "$TMP/beat.wav" -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 44100 "$TMP/beat-14.wav"
ffmpeg -v error -y -i "$OUT-bez-zvuka.mp4" -i "$TMP/beat-14.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k \
  -shortest -movflags +faststart "$OUT.mp4"
rm -rf -- "${TMP:?}"
echo "$OUT.mp4 and $OUT-bez-zvuka.mp4 ready"
