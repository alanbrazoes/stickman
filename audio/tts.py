import sys

import soundfile as sf
from kokoro_onnx import Kokoro

k = Kokoro("/root/kokoro/kokoro-v1.0.onnx", "/root/kokoro/voices-v1.0.bin")
samples, sr = k.create(sys.argv[1], voice="pm_alex", speed=1.0, lang="pt-br")
sf.write(sys.argv[2], samples, sr)
