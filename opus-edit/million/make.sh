#!/bin/bash
# make.sh <work-dir> <sound.wav> <out.mp4>: builds the points, renders 2793 frames on every core, adds the sound
set -e; cd "$(dirname "$0")"; M=$1; export M; mkdir -p "$M"
gcc -O3 -march=native -ffast-math -o "$M/splat" splat.c -lm
node art.js "$M"; python3 shapes.py "$M" "$2"; python3 direct.py "$M" "$2"
part() { set -o pipefail; "$M/splat" "$M" 1920 1080 $(($1 * 60)) 60 1 | ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s 1920x1080 -r 60 -i - -c:v libx264 -preset veryfast -crf 12 -threads 2 -pix_fmt yuv444p "$M/part$(printf %02d $1).mkv"; }
export -f part; seq 0 46 | xargs -P "$(nproc)" -I{} bash -c 'part {}'
for i in $(seq -w 0 46); do echo "file part$i.mkv"; done > "$M/parts.txt"
ffmpeg -v error -y -f concat -i "$M/parts.txt" -ss 32.5 -t 46.55 -i "$2" -map 0:v -map 1:a -af "afade=t=in:d=0.02,afade=t=out:st=45.25:d=1.3" -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:v libx264 -preset fast -crf 19 -maxrate 24M -bufsize 40M -c:a aac -b:a 256k -t 46.55 -movflags +faststart "$3"
