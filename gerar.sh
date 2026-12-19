#!/usr/bin/env bash
set -euo pipefail

# 2. Áudio (cache por hash, voz/velocidade por cena + envelopes RMS + narracao.wav)
~/venv-kokoro/bin/python audio/tts.py

# 3. Vídeo (sincronizado com a duração real de cada áudio + lip-sync)
(cd video && node render.mjs)

# 4. União áudio + vídeo (+ BGM com ducking automático, se audio/bgm.mp3 existir)
if [[ -f audio/bgm.mp3 ]]; then
  ffmpeg -y -i video/video.mp4 -i audio/narracao.wav -stream_loop -1 -i audio/bgm.mp3 \
    -filter_complex "[1:a]highpass=f=80,loudnorm=I=-14:TP=-1.5:LRA=11,asplit=2[vox][sc];[2:a]volume=0.22[bgm];[bgm][sc]sidechaincompress=threshold=0.04:ratio=6:attack=20:release=250[ducked];[vox][ducked]amix=inputs=2:duration=first:normalize=0[a]" \
    -map 0:v -map "[a]" -c:v copy -c:a aac -shortest video.mp4
else
  ffmpeg -y -i video/video.mp4 -i audio/narracao.wav \
    -af "highpass=f=80,loudnorm=I=-14:TP=-1.5:LRA=11" \
    -c:v copy -c:a aac -shortest video.mp4
fi
