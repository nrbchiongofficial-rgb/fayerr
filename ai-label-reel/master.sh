#!/bin/bash
# Two-pass loudness master to -14 LUFS / under -1 dBTP; picture is copied untouched.
set -e; i=$1; o=$2
m=$(ffmpeg -hide_banner -i "$i" -af loudnorm=I=-14:TP=-1.5:LRA=9:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g(){ echo "$m" | grep "\"$1\"" | cut -d'"' -f4; }
ffmpeg -v error -y -i "$i" -c:v copy -af "loudnorm=I=-14:TP=-1.5:LRA=9:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset),aresample=48000" -c:a aac -b:a 256k -movflags +faststart "$o"
ffmpeg -hide_banner -i "$o" -af ebur128=peak=true -f null - 2>&1 | tail -14 | egrep "I:|Peak:"
