import { execFileSync, spawn } from "node:child_process";
import { once } from "node:events";
import { existsSync, readFileSync, rmSync } from "node:fs";
import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import {
  ACESSORIOS,
  CENARIOS,
  drawBackground,
  drawGround,
  drawProgressBar,
  drawStickman,
  drawSubtitle,
  EXPRESSOES,
  getSafeCenterX,
  POSES,
  TEMAS,
} from "./lib.mjs";

if (existsSync("fonts/Poppins-Bold.ttf")) {
  GlobalFonts.registerFromPath("fonts/Poppins-Bold.ttf", "Poppins");
}

const WIDTH = 720;
const HEIGHT = 1280;
const FPS = 30;
const TRANSITION_FRAMES = 5;
const SAFE_CENTER_X = getSafeCenterX(WIDTH);
const STICKMAN_BASE_Y = 805;
const ROTEIRO = "../roteiro.json";
const AUDIO_DIR = "../audio";
const OUTPUT = "video.mp4";

function validarRoteiro(cenas) {
  const erros = [];
  if (!Array.isArray(cenas) || cenas.length === 0) {
    erros.push("roteiro.json deve ser um array não vazio de cenas.");
  } else {
    cenas.forEach((c, i) => {
      if (typeof c.texto !== "string" || !c.texto.trim()) {
        erros.push(`cena ${i}: campo "texto" obrigatório.`);
      }
      if (c.pose && !POSES[c.pose]) erros.push(`cena ${i}: pose desconhecida "${c.pose}".`);
      if (c.expressao && !EXPRESSOES[c.expressao]) {
        erros.push(`cena ${i}: expressao desconhecida "${c.expressao}".`);
      }
      if (c.acessorio && !ACESSORIOS[c.acessorio]) {
        erros.push(`cena ${i}: acessorio desconhecido "${c.acessorio}".`);
      }
      if (c.cenario && !CENARIOS[c.cenario]) {
        erros.push(`cena ${i}: cenario desconhecido "${c.cenario}".`);
      }
      if (c.tema && !TEMAS[c.tema]) {
        erros.push(`cena ${i}: tema desconhecido "${c.tema}".`);
      }
    });
  }
  if (erros.length) {
    console.error("Erros em roteiro.json:\n" + erros.map((e) => `  - ${e}`).join("\n"));
    process.exit(1);
  }
}

function duracaoCena(cena, i) {
  const wav = `${AUDIO_DIR}/cena_${String(i).padStart(2, "0")}.wav`;
  if (!existsSync(wav)) return cena.segundos ?? 2.5;
  const out = execFileSync(
    "ffprobe",
    ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", wav],
    { encoding: "utf8" },
  );
  return parseFloat(out.trim());
}

const cenas = JSON.parse(readFileSync(ROTEIRO, "utf8"));
validarRoteiro(cenas);
const envelopesPath = `${AUDIO_DIR}/envelopes.json`;
const envelopes = existsSync(envelopesPath) ? JSON.parse(readFileSync(envelopesPath, "utf8")) : [];

// Remove diretório legado de PNGs se existir
rmSync("frames", { recursive: true, force: true });

// Calcula total de frames por cena para a barra de progresso global
let elapsed = 0;
let totalFrames = 0;
const frameCounts = cenas.map((cena, idx) => {
  elapsed += duracaoCena(cena, idx);
  const count = Math.max(1, Math.round(elapsed * FPS) - totalFrames);
  totalFrames += count;
  return count;
});

const canvas = createCanvas(WIDTH, HEIGHT);
const ctx = canvas.getContext("2d");
const prevCanvas = createCanvas(WIDTH, HEIGHT);
const prevCtx = prevCanvas.getContext("2d");

const ff = spawn(
  "ffmpeg",
  [
    "-y",
    "-f",
    "rawvideo",
    "-pix_fmt",
    "rgba",
    "-s",
    `${WIDTH}x${HEIGHT}`,
    "-r",
    String(FPS),
    "-i",
    "pipe:0",
    "-c:v",
    "libx264",
    "-pix_fmt",
    "yuv420p",
    "-preset",
    "fast",
    OUTPUT,
  ],
  { stdio: ["pipe", "inherit", "inherit"] },
);

let frameIndex = 0;
for (let idx = 0; idx < cenas.length; idx++) {
  const cena = cenas[idx];
  const total = frameCounts[idx];
  const drawCenario = CENARIOS[cena.cenario];
  const tema = TEMAS[cena.tema] ?? TEMAS.neutro;
  const fundo = cena.fundo ?? tema.fundo;
  const acento = cena.acento ?? tema.acento;
  const hasShake =
    cena.shake ?? (cena.pose === "desespero" || cena.cenario === "erro_sistema" || cena.cenario === "bolsa_queda");

  for (let i = 0; i < total; i++) {
    const t = i / FPS;
    const p = i / Math.max(1, total - 1);

    // Câmera viva: zoom lento + shake curto nas cenas de impacto
    const zoom = 1 + 0.05 * p;
    const shakeAmp = hasShake && t < 0.35 ? (1 - t / 0.35) * 9 : 0;
    const shakeX = shakeAmp ? Math.sin(t * 75) * shakeAmp : 0;
    const shakeY = shakeAmp ? Math.cos(t * 62) * shakeAmp * 0.6 : 0;

    ctx.save();
    ctx.translate(SAFE_CENTER_X + shakeX, HEIGHT * 0.48 + shakeY);
    ctx.scale(zoom, zoom);
    ctx.translate(-SAFE_CENTER_X, -HEIGHT * 0.48);

    // Camada 0: fundo global (full-bleed)
    drawBackground(ctx, WIDTH, HEIGHT, { fundo, acento });

    // Camada 1: cenário de fundo atrás do stickman, enquadrado na safe area
    if (drawCenario) {
      ctx.save();
      ctx.globalAlpha = 0.9;
      ctx.translate(SAFE_CENTER_X, 355);
      ctx.scale(0.88, 0.88);
      ctx.translate(-WIDTH / 2, -330);
      drawCenario(ctx, t, p, WIDTH, HEIGHT);
      ctx.restore();
    }

    // Camada 2: chão alinhado aos pés do personagem dentro da safe area
    drawGround(ctx, WIDTH, STICKMAN_BASE_Y + 4);

    // Camada 3: personagem em primeiro plano
    drawStickman(ctx, {
      pose: cena.pose,
      expressao: cena.expressao,
      acessorio: cena.acessorio,
      t,
      p,
      x: cena.x ?? SAFE_CENTER_X,
      baseY: STICKMAN_BASE_Y,
      scale: 0.92,
      mouth: envelopes[idx]?.[i] ?? 0,
    });
    ctx.restore();

    drawSubtitle(ctx, cena.texto, WIDTH, HEIGHT, { p, acento });
    drawProgressBar(ctx, WIDTH, (frameIndex + 1) / totalFrames, acento);

    // Cross-fade curto entre cenas
    if (idx > 0 && i < TRANSITION_FRAMES) {
      const alpha = 1 - i / TRANSITION_FRAMES;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.drawImage(prevCanvas, 0, 0);
      ctx.restore();
    }

    const buf = canvas.data();
    if (!ff.stdin.write(buf)) {
      await once(ff.stdin, "drain");
    }
    frameIndex++;
  }

  prevCtx.clearRect(0, 0, WIDTH, HEIGHT);
  prevCtx.drawImage(canvas, 0, 0);
}

ff.stdin.end();
const [code] = await once(ff, "close");
if (code !== 0) {
  process.exit(code ?? 1);
}
