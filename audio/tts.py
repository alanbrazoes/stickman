import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

PAUSA_S = 0.15
ROOT = Path(__file__).resolve().parent.parent
AUDIO_DIR = Path(__file__).resolve().parent


def trim_silence(samples, sr, thresh=0.01, pad_s=0.02):
    idx = np.flatnonzero(np.abs(samples) > thresh)
    if len(idx) == 0:
        return samples
    pad = int(sr * pad_s)
    start = max(0, idx[0] - pad)
    end = min(len(samples), idx[-1] + pad)
    return samples[start:end]

k = Kokoro("/root/kokoro/kokoro-v1.0.onnx", "/root/kokoro/voices-v1.0.bin")

if len(sys.argv) == 3:
    samples, sr = k.create(sys.argv[1], voice="pm_alex", speed=1.0, lang="pt-br")
    sf.write(sys.argv[2], samples, sr)
    sys.exit(0)

cenas = json.loads((ROOT / "roteiro.json").read_text(encoding="utf-8"))
partes = []
sr = None

for i, cena in enumerate(cenas):
    samples, sr = k.create(cena["texto"], voice="pm_alex", speed=1.0, lang="pt-br")
    samples = trim_silence(samples, sr)
    if PAUSA_S > 0:
        samples = np.concatenate([samples, np.zeros(int(sr * PAUSA_S), dtype=samples.dtype)])
    sf.write(AUDIO_DIR / f"cena_{i:02d}.wav", samples, sr)
    partes.append(samples)

sf.write(AUDIO_DIR / "narracao.wav", np.concatenate(partes), sr)
