#!/usr/bin/env bash
# Final file for a reel whose sound is already mastered: picture from Remotion, light film grain, sound copied untouched, then checks.
#   bash tools/addeity/finish.sh Town      (reads public/audio/town.wav, writes out/town.mp4)
set -e
cd "$(dirname "$0")/../.."; ID=$1; NAME=$(echo "$ID" | tr 'A-Z' 'a-z'); export KIT_BUILD=out/build-$NAME
npx remotion bundle src/index.jsx --out-dir="$KIT_BUILD" --public-dir="$(pwd -W)/public" --log=error
node tools/addeity/qa.mjs "$ID" 0.5
npx remotion render "$KIT_BUILD" "$ID" "out/$NAME-pic.mp4" --muted --crf=12 --color-space=bt709 --log=error
ffmpeg -v error -y -i "out/$NAME-pic.mp4" -i "public/audio/$NAME.wav" -map 0:v -map 1:a -vf "noise=c0s=${GRAIN:-4}:c0f=t+u" -c:v libx264 -preset slow -crf 17 -maxrate 18M -bufsize 30M -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -ar 48000 -movflags +faststart -shortest "out/$NAME.mp4"
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,duration -of csv=p=0 "out/$NAME.mp4"; ls -la "out/$NAME.mp4"
echo "three reads, must match:"; for i in 1 2 3; do ffmpeg -v error -i "out/$NAME.mp4" -map 0:v -f md5 -; done
ffmpeg -hide_banner -i "out/$NAME.mp4" -vf "blackdetect=d=0.1:pix_th=0.05,freezedetect=n=0.0003:d=0.5" -af ebur128=peak=true -f null - 2>&1 | grep -E "black_start|freeze_start|^ +I:|^ +Peak:|Error|rror" | tail -6
