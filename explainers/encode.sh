#!/bin/sh
set -e
out=../src/assets/aitp
mkdir -p "$out"
for name in wide phone; do
  ffmpeg -loglevel error -y -framerate 30 -i "output/$name/%06d.png" -c:v libx264 -pix_fmt yuv420p -crf 26 -preset slow -movflags +faststart "$out/aitp-$name.mp4"
  ffmpeg -loglevel error -y -i "output/$name/$(ls "output/$name" | tail -1)" -q:v 3 "$out/aitp-$name.jpg"
done
