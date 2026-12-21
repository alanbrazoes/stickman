import hashlib
import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

DEFAULT_VOICE = "pm_alex"
DEFAULT_SPEED = 1.0
PAUSA_S = 0.15
FPS = 30
ROOT = Path(__file__).resolve().parent.parent
AUDIO_DIR = Path(__file__).resolve().parent
CACHE_FILE = AUDIO_DIR / "cache.json"
ENVELOPES_FILE = AUDIO_DIR / "envelopes.json"


def load_kokoro():
    return Kokoro("/root/kokoro/kokoro-v1.0.onnx", "/root/kokoro/voices-v1.0.bin")


def trim_silence(samples, sr, thresh=0.01, pad_s=0.02):
    idx = np.flatnonzero(np.abs(samples) > thresh)
    if len(idx) == 0:
        return samples
    pad = int(sr * pad_s)
    start = max(0, idx[0] - pad)
    end = min(len(samples), idx[-1] + pad)
    return samples[start:end]


def extract_envelope(samples, sr, fps=FPS):
    hop = max(1, int(round(sr / fps)))
    n_frames = max(1, int(np.ceil(len(samples) / hop)))
    rms = np.zeros(n_frames, dtype=np.float32)
    for i in range(n_frames):
        chunk = samples[i * hop : (i + 1) * hop]
        if len(chunk):
            rms[i] = np.sqrt(np.mean(chunk * chunk))
    peak = float(np.percentile(rms, 95)) if n_frames > 0 else 0.0
    if peak > 1e-6:
        rms = np.clip(rms / peak, 0.0, 1.0)
    return [round(float(v), 3) for v in rms]


if len(sys.argv) == 3:
    k = load_kokoro()
    samples, sr = k.create(
        sys.argv[1], voice=DEFAULT_VOICE, speed=DEFAULT_SPEED, lang="pt-br"
    )
    sf.write(sys.argv[2], samples, sr)
    sys.exit(0)

cenas = json.loads((ROOT / "roteiro.json").read_text(encoding="utf-8"))
cache = (
    json.loads(CACHE_FILE.read_text(encoding="utf-8")) if CACHE_FILE.exists() else {}
)
new_cache = {}
envelopes = []
partes = []
sr = None
k = None

for i, cena in enumerate(cenas):
    voice = cena.get("voz", DEFAULT_VOICE)
    speed = float(cena.get("velocidade", DEFAULT_SPEED))
    pausa = float(cena.get("pausa", PAUSA_S))
    texto = cena["texto"]
    key = f"cena_{i:02d}"
    wav_path = AUDIO_DIR / f"{key}.wav"
    digest = hashlib.sha1(
        f"{voice}|{speed}|{pausa}|{texto}".encode("utf-8")
    ).hexdigest()

    if wav_path.exists() and cache.get(key) == digest:
        samples, sr = sf.read(wav_path, dtype="float32")
        print(f"[cache] {key}.wav")
    else:
        if k is None:
            k = load_kokoro()
        samples, sr = k.create(texto, voice=voice, speed=speed, lang="pt-br")
        samples = trim_silence(samples, sr)
        if pausa > 0:
            samples = np.concatenate(
                [samples, np.zeros(int(sr * pausa), dtype=samples.dtype)]
            )
        sf.write(wav_path, samples, sr)
        print(f"[tts]   {key}.wav ({voice}, {speed}x)")

    new_cache[key] = digest
    envelopes.append(extract_envelope(samples, sr))
    partes.append(samples)

sf.write(AUDIO_DIR / "narracao.wav", np.concatenate(partes), sr)
CACHE_FILE.write_text(json.dumps(new_cache, indent=2), encoding="utf-8")
ENVELOPES_FILE.write_text(json.dumps(envelopes), encoding="utf-8")

# Remove áudios órfãos de roteiros anteriores mais longos
for old_wav in AUDIO_DIR.glob("cena_*.wav"):
    if old_wav.stem not in new_cache:
        old_wav.unlink()
        print(f"[clean] {old_wav.name}")
