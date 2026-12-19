import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import { CENARIOS, drawBackground, drawStickman, drawSubtitle } from "./lib.mjs";

if (existsSync("fonts/Poppins-Bold.ttf")) {
  GlobalFonts.registerFromPath("fonts/Poppins-Bold.ttf", "Poppins");
}

const WIDTH = 720;
const HEIGHT = 1280;
const FPS = 30;
const ROTEIRO = "../roteiro.json";
const AUDIO_DIR = "../audio";
const FRAMES_DIR = "frames";
const OUTPUT = "video.mp4";

function duracaoCena(cena, i) {
  const wav = `${AUDIO_DIR}/cena_${String(i).padStart(2, "0")}.wav`;
  if (!existsSync(wav)) return cena.segundos;
  const out = execFileSync(
    "ffprobe",
    ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", wav],
    { encoding: "utf8" },
  );
  return parseFloat(out.trim());
}

const cenas = JSON.parse(readFileSync(ROTEIRO, "utf8"));

rmSync(FRAMES_DIR, { recursive: true, force: true });
mkdirSync(FRAMES_DIR, { recursive: true });

const canvas = createCanvas(WIDTH, HEIGHT);
const ctx = canvas.getContext("2d");

let frameIndex = 0;
let elapsed = 0;
for (let idx = 0; idx < cenas.length; idx++) {
  const cena = cenas[idx];
  elapsed += duracaoCena(cena, idx);
  const total = Math.max(1, Math.round(elapsed * FPS) - frameIndex);
  const drawCenario = CENARIOS[cena.cenario];

  for (let i = 0; i < total; i++) {
    const t = i / FPS;
    const p = i / Math.max(1, total - 1);

    drawBackground(ctx, WIDTH, HEIGHT);

    if (drawCenario) drawCenario(ctx, t, p, WIDTH, HEIGHT);

    drawStickman(ctx, {
      pose: cena.pose,
      expressao: cena.expressao,
      acessorio: cena.acessorio,
      t,
      p,
      x: cena.x ?? WIDTH / 2,
      baseY: 1030,
    });

    drawSubtitle(ctx, cena.texto, WIDTH, HEIGHT);

    const name = `${FRAMES_DIR}/frame_${String(frameIndex++).padStart(5, "0")}.png`;
    writeFileSync(name, canvas.toBuffer("image/png"));
  }
}

execFileSync(
  "ffmpeg",
  [
    "-y",
    "-framerate",
    String(FPS),
    "-i",
    `${FRAMES_DIR}/frame_%05d.png`,
    "-c:v",
    "libx264",
    "-pix_fmt",
    "yuv420p",
    OUTPUT,
  ],
  { stdio: "inherit" },
);
