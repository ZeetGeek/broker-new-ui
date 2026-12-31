#!/usr/bin/env bash
# Contact sheet of a recorded scene: bash capture/dev/rec-sheet.sh hi 03 [count]
set -e
lang=$1; n=$2; count=${3:-9}
FF=node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe
FP=node_modules/@remotion/compositor-win32-x64-msvc/ffprobe.exe
vid=public/recordings/$lang/scene-$n/video.mp4
out=capture/dev/out/rec-$lang-$n
rm -rf "$out"; mkdir -p "$out"
dur=$($FP -v error -show_entries format=duration -of csv=p=0 "$vid")
files=()
for i in $(seq 0 $((count-1))); do
  t=$(awk -v d="$dur" -v i="$i" -v c="$count" 'BEGIN{printf "%.2f", (i+0.5)*d/c}')
  f="$out/t$(printf %05.1f "$t").jpg"
  $FF -v error -ss "$t" -i "$vid" -frames:v 1 -vf scale=640:-1 -q:v 4 "$f" -y
  files+=("$f")
done
node capture/dev/sheet.ts "$out.jpg" "${files[@]}" < /dev/null
echo "$out.jpg"
