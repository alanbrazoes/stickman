PYTHON ?= ~/venv-kokoro/bin/python

.PHONY: all audio video check clean status

all:
	./gerar.sh

audio:
	$(PYTHON) audio/tts.py

video:
	cd video && node render.mjs

check:
	node --check video/lib.mjs video/render.mjs
	node -e 'JSON.parse(require("node:fs").readFileSync("roteiro.json","utf8")); console.log("roteiro.json OK")'

status:
	git status --short
	ls -lh video.mp4 video/video.mp4 audio/narracao.wav 2>/dev/null || true

clean:
	rm -f video.mp4 video/video.mp4 audio/cena_*.wav audio/narracao.wav audio/envelopes.json audio/cache.json
