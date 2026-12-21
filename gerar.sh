#!/usr/bin/env bash
set -euo pipefail

# 2. Áudio (cache por hash, voz/velocidade por cena + envelopes RMS + narracao.wav)
~/venv-kokoro/bin/python audio/tts.py

# 3. Vídeo (sincronizado com a duração real de cada áudio + lip-sync)
(cd video && node render.mjs)

# 4. União áudio + vídeo (+ BGM com ducking e SFX de audio/sfx/, se existirem)
node -e '
const fs = require("node:fs");
const { execFileSync, spawnSync } = require("node:child_process");

const cenas = JSON.parse(fs.readFileSync("roteiro.json", "utf8"));
const hasBgm = fs.existsSync("audio/bgm.mp3");
const sfxFile = (name) => `audio/sfx/${name}.wav`;

function pickSfx(c, idx) {
  if (idx === 0) return "impact";
  if (c.cenario === "erro_sistema" || c.cenario === "banco_alerta") return "glitch";
  if (c.tema === "queda" || c.shake) return "impact";
  if (c.cenario === "cofre_moedas" || c.acessorio === "dinheiro") return "coin";
  if (c.tema === "alta" || c.tema === "luxo") return "ding";
  if (c.badge) return "pop";
  if (c.transicao === "slide" || c.pose === "andando") return "whoosh";
  return null;
}

const sfxEvents = [];
let t = 0;
let prevSfx = null;
cenas.forEach((c, idx) => {
  const wav = `audio/cena_${String(idx).padStart(2, "0")}.wav`;
  const dur = fs.existsSync(wav)
    ? parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", wav], { encoding: "utf8" }).trim())
    : (c.segundos ?? 2.5);
  const name = pickSfx(c, idx);
  const shouldPlay = name && fs.existsSync(sfxFile(name)) && (idx === 0 || name !== prevSfx);
  if (shouldPlay) {
    sfxEvents.push({ file: sfxFile(name), ms: Math.round(t * 1000) });
    prevSfx = name;
  } else {
    prevSfx = null;
  }
  t += dur;
});
const totalDur = t;

const args = ["-y", "-i", "video/video.mp4", "-i", "audio/narracao.wav"];
let nextIdx = 2;
const bgmIdx = hasBgm ? nextIdx++ : -1;
if (hasBgm) args.push("-stream_loop", "-1", "-i", "audio/bgm.mp3");

const sfxInputs = sfxEvents.map((ev) => {
  args.push("-i", ev.file);
  return { idx: nextIdx++, ms: ev.ms };
});

const filters = [];
const mixLabels = ["[vox]"];

if (hasBgm) {
  const fadeStart = Math.max(0, totalDur - 0.5).toFixed(2);
  filters.push("[1:a]highpass=f=80,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,asplit=2[vox][sc]");
  filters.push(`[${bgmIdx}:a]aresample=48000,volume=0.22,afade=t=out:st=${fadeStart}:d=0.5[bgm]`);
  filters.push("[bgm][sc]sidechaincompress=threshold=0.04:ratio=6:attack=20:release=250[ducked]");
  mixLabels.push("[ducked]");
} else {
  filters.push("[1:a]highpass=f=80,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[vox]");
}

sfxInputs.forEach((s, i) => {
  filters.push(`[${s.idx}:a]aresample=48000,adelay=${s.ms}|${s.ms},volume=0.35[s${i}]`);
  mixLabels.push(`[s${i}]`);
});

if (mixLabels.length > 1) {
  filters.push(`${mixLabels.join("")}amix=inputs=${mixLabels.length}:duration=first:normalize=0[a]`);
  args.push("-filter_complex", filters.join(";"), "-map", "0:v", "-map", "[a]");
} else {
  args.push("-af", "highpass=f=80,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000");
}

args.push("-c:v", "copy", "-c:a", "aac", "-ar", "48000", "-shortest", "video.mp4");
const res = spawnSync("ffmpeg", args, { stdio: "inherit" });
process.exit(res.status ?? 1);
'
