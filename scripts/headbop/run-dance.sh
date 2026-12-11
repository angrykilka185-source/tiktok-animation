#!/usr/bin/env bash
# Dance edit from one photo: the bodies bounce and sway to our own phonk beat, heads bop, the camera hits.
# Needs python3 with numpy, scipy, opencv-python-headless and onnxruntime, plus ffmpeg and curl.
# The first run downloads the isnet-general-use segmentation model (~180 MB, rembg releases on GitHub).
#   scripts/headbop/run-dance.sh PHOTO RIG.json OUT_PREFIX
# Makes OUT_PREFIX.mp4 (with the beat, -14 LUFS) and OUT_PREFIX-bez-zvuka.mp4 (silent).
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
PHOTO="$1"; RIG="$2"; OUT="$3"
PY="${PYTHON:-python3}"
CACHE="${HEADBOP_CACHE:-$HOME/.cache/headbop}"
MODEL="$CACHE/isnet-general-use.onnx"
mkdir -p "$CACHE"
SHA256=60920e99c45464f2ba57bee2ad08c919a52bbf852739e96947fbb4358c0d964a
sha() { if command -v sha256sum >/dev/null; then sha256sum "$1"; else shasum -a 256 "$1"; fi | cut -d' ' -f1; }
if [ ! -s "$MODEL" ]; then
  curl -sSL --fail -o "$MODEL.part" https://github.com/danielgatis/rembg/releases/download/v0.0.0/isnet-general-use.onnx
  mv "$MODEL.part" "$MODEL"
fi
if [ "$(sha "$MODEL")" != "$SHA256" ]; then
  echo "checksum mismatch for $MODEL (delete it and run again)" >&2; exit 1
fi
TMP="$(mktemp -d)"
trap 'rm -rf -- "${TMP:?}"' EXIT
"$PY" -I "$HERE/matte.py" "$MODEL" "$PHOTO" "$RIG" "$TMP/matte"
"$PY" -I "$HERE/phonk.py" "$TMP/beat.wav" --rig "$RIG"
ffmpeg -v error -y -i "$TMP/beat.wav" -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 44100 "$TMP/beat-14.wav"
"$PY" -I "$HERE/dance.py" "$RIG" "$TMP/matte" "$OUT-bez-zvuka.mp4"
ffmpeg -v error -y -i "$OUT-bez-zvuka.mp4" -i "$TMP/beat-14.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k \
  -shortest -movflags +faststart "$OUT.mp4"
echo "$OUT.mp4 and $OUT-bez-zvuka.mp4 ready"
