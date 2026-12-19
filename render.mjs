import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createCanvas } from "@napi-rs/canvas";
import { CENARIOS, drawStickman, drawSubtitle } from "./lib.mjs";

const WIDTH = 1280;
const HEIGHT = 720;
const FPS = 30;
const FRAMES_DIR = "frames";
const OUTPUT = "video.mp4";

const cenas = JSON.parse(readFileSync("roteiro.json", "utf8"));

rmSync(FRAMES_DIR, { recursive: true, force: true });
mkdirSync(FRAMES_DIR, { recursive: true });

const canvas = createCanvas(WIDTH, HEIGHT);
const ctx = canvas.getContext("2d");

let frameIndex = 0;
for (const cena of cenas) {
  const total = Math.max(1, Math.round(cena.segundos * FPS));
  const drawCenario = CENARIOS[cena.cenario];

  for (let i = 0; i < total; i++) {
    const t = i / FPS;
    const p = i / Math.max(1, total - 1);

    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    if (drawCenario) drawCenario(ctx, t, p, WIDTH, HEIGHT);

    drawStickman(ctx, {
      pose: cena.pose,
      expressao: cena.expressao,
      t,
      p,
      x: cena.x ?? (drawCenario ? 340 : WIDTH / 2),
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
