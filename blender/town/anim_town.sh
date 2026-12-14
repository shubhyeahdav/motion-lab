#!/usr/bin/env bash
# Render every moving shot of In This Town (resumable). bash blender/town/anim_town.sh   (set BLENDER if it is installed elsewhere)
cd "$(dirname "$0")/../.."; B=${BLENDER:-"/c/Program Files/Blender Foundation/Blender 5.3/blender.exe"}; mkdir -p public/town-v2/clips
for s in wide row hero closecold closewarm end; do
  "$B" -b -P blender/town/anim_town.py -- $s 2>&1 | grep -E "Error|Traceback|DONE"
  ffmpeg -v error -y -framerate 30 -i out/town-frames-v3/$s/%04d.jpg -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -crf 12 -preset slow -g 15 -colorspace bt709 -color_primaries bt709 -color_trc bt709 public/town-v2/clips/$s.mp4
done; ls -la public/town-v2/clips
