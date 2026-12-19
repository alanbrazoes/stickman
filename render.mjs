import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createCanvas } from "@napi-rs/canvas";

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

function drawStickman(pose, t, p) {
  const cx = pose === "andando" ? WIDTH / 2 - 120 + p * 240 : WIDTH / 2;
  const bob = pose === "andando" ? Math.abs(Math.sin(t * 6)) * -10 : 0;
  const headY = 230 + bob;
  const neckY = headY + 45;
  const hipY = neckY + 135;

  ctx.strokeStyle = "#000";
  ctx.lineWidth = 40;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const line = (x1, y1, x2, y2) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  };

  // Cabeça e tronco
  ctx.beginPath();
  ctx.arc(cx, headY, 45, 0, Math.PI * 2);
  ctx.stroke();
  line(cx, neckY, cx, hipY);

  // Braços e pernas por pose
  const sY = neckY + 25;
  if (pose === "acenando") {
    const wave = Math.sin(t * 8) * 28;
    line(cx, sY, cx - 75, sY + 65);
    line(cx, sY, cx + 65, sY - 35);
    line(cx + 65, sY - 35, cx + 95 + wave, sY - 105);
    line(cx, hipY, cx - 45, hipY + 130);
    line(cx, hipY, cx + 45, hipY + 130);
  } else if (pose === "andando") {
    const s = Math.sin(t * 6);
    line(cx, sY, cx - s * 60, sY + 75);
    line(cx, sY, cx + s * 60, sY + 75);
    line(cx, hipY, cx - s * 65, hipY + 125);
    line(cx, hipY, cx + s * 65, hipY + 125);
  } else if (pose === "apontando") {
    line(cx, sY, cx - 70, sY + 65);
    line(cx, sY, cx + 135, sY - 15);
    line(cx, hipY, cx - 45, hipY + 130);
    line(cx, hipY, cx + 45, hipY + 130);
  } else {
    // parado
    line(cx, sY, cx - 65, sY + 70);
    line(cx, sY, cx + 65, sY + 70);
    line(cx, hipY, cx - 40, hipY + 130);
    line(cx, hipY, cx + 40, hipY + 130);
  }
}

let frameIndex = 0;
for (const cena of cenas) {
  const total = Math.max(1, Math.round(cena.segundos * FPS));
  for (let i = 0; i < total; i++) {
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    drawStickman(cena.pose, i / FPS, i / Math.max(1, total - 1));

    ctx.fillStyle = "#000";
    ctx.font = "bold 36px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(cena.texto, WIDTH / 2, HEIGHT - 70);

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
