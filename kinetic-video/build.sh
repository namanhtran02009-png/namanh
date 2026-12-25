#!/bin/bash
# ./build.sh <folder> <name>  → <folder>/<name>.mp4
set -e; cd "$(dirname "$0")"
node render.js "$1" "$1/silent.mp4"; python3 audio.py "$1"
ffmpeg -v error -y -i "$1/silent.mp4" -i "$1/audio.wav" -map 0:v -map 1:a -c:v copy -af "loudnorm=I=-14:TP=-1.2:LRA=7,aresample=48000" -c:a aac -b:a 192k -movflags +faststart -shortest "$1/$2.mp4"
rm "$1/silent.mp4" "$1/audio.wav"
