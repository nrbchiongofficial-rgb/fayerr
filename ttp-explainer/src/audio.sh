#!/bin/bash
# usage: src/audio.sh <voice file> <film length s>   -> assets/audio/{vo,bed-duck}.m4a, levels printed
set -e; mkdir -p .media assets/audio
lvl(){ ffmpeg -hide_banner -nostats -i "$1" -af ebur128=peak=true -f null - 2>&1 | grep -E "^ +(I|Peak):" | tr -s ' ' | tr '\n' ' '; }
ffmpeg -v error -y -i "$1" -af "loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000" -ar 48000 -ac 2 .media/vo.wav
ffmpeg -v error -y -stream_loop 2 -i assets/music/bed.mp3 -i .media/vo.wav -filter_complex "[0:a]aresample=48000,volume=-12dB,afade=t=out:st=$(python3 -c "print($2-1.8)"):d=1.8[b];[1:a]apad[k];[b][k]sidechaincompress=threshold=0.02:ratio=5:attack=25:release=400[o]" -map "[o]" -t $2 -ar 48000 .media/bed.wav
for f in vo bed; do o=$([ $f = bed ] && echo bed-duck || echo vo); ffmpeg -v error -y -i .media/$f.wav -c:a aac -b:a 224k assets/audio/$o.m4a; done
echo "voice $(lvl .media/vo.wav)"; echo "bed $(lvl .media/bed.wav)"
