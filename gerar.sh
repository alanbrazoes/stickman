#!/usr/bin/env bash
set -euo pipefail

# 2. Áudio (um .wav por cena + audio/narracao.wav)
~/venv-kokoro/bin/python audio/tts.py

# 3. Vídeo (sincronizado com a duração real de cada áudio)
(cd video && node render.mjs)

# 4. União áudio + vídeo -> video.mp4 na raiz
ffmpeg -y -i video/video.mp4 -i audio/narracao.wav \
  -af "highpass=f=80,loudnorm=I=-14:TP=-1.5:LRA=11" \
  -c:v copy -c:a aac -shortest video.mp4
