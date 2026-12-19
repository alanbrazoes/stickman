# Pipeline Stickman

Objetivo: gerar video.mp4 a partir de roteiro.json.

Fluxo:

1. roteiro.json: lista de cenas {texto, pose, segundos}.
2. render.mjs (Node, @napi-rs/canvas): desenha 1280x720, fundo branco, stickman em traço preto, legenda com o texto. Salva frames PNG em frames/.
3. ffmpeg junta os frames (30 fps) em video.mp4.

Regras:

- Roda em Termux/proot, aarch64: sem Docker, sem GUI.
- Menor código possível, sem dependências além de @napi-rs/canvas.
- Poses: parado, acenando, andando, apontando.
- Comando único: node render.mjs
