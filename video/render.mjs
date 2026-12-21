import { execFileSync, spawn } from "node:child_process";
import { once } from "node:events";
import { existsSync, readFileSync, rmSync } from "node:fs";
import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import {
  ACESSORIOS,
  CENARIOS,
  drawBackground,
  drawBadge,
  drawGround,
  drawHookCard,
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
const LOOP_FRAMES = 6;
const SAFE_CENTER_X = getSafeCenterX(WIDTH);
const STICKMAN_BASE_Y = 805;
const ROTEIRO = "../roteiro.json";
const AUDIO_DIR = "../audio";
const OUTPUT = "video.mp4";

const PLANOS = {
  aberto: { scale: 1.0, focusY: HEIGHT * 0.48 },
  medio: { scale: 1.09, focusY: 540 },
  close: { scale: 1.14, focusY: 460 },
};

const TRANSICOES = {
  fade: 5,
  corte: 0,
  slide: 6,
  zoom: 6,
};

function escolherPlano(cena, idx, prevPlano) {
  if (cena.plano) return cena.plano;
  let escolhida = "aberto";
  if (idx > 0) {
    if (cena.pose === "desespero" || cena.cenario === "erro_sistema" || cena.expressao === "surpreso") {
      escolhida = "close";
    } else if (cena.pose === "pensando" || cena.pose === "segurando") {
      escolhida = "medio";
    }
  }
  if (prevPlano && escolhida === prevPlano) {
    return prevPlano === "aberto" ? "medio" : "aberto";
  }
  return escolhida;
}

function escolherTransicao(cena, hasShake) {
  if (cena.transicao) return cena.transicao;
  if (hasShake || cena.tema === "queda") return "corte";
  if (cena.pose === "andando" || cena.tema === "alta" || cena.cenario === "montanha_russa") {
    return "slide";
  }
  return "fade";
}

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
      if (c.plano && !PLANOS[c.plano]) {
        erros.push(`cena ${i}: plano desconhecido "${c.plano}".`);
      }
      if (c.transicao && !(c.transicao in TRANSICOES)) {
        erros.push(`cena ${i}: transicao desconhecida "${c.transicao}".`);
      }
      if (c.personagens !== undefined) {
        if (!Array.isArray(c.personagens) || c.personagens.length === 0) {
          erros.push(`cena ${i}: "personagens" deve ser um array não vazio.`);
        } else {
          c.personagens.forEach((p, j) => {
            if (p.pose && !POSES[p.pose]) erros.push(`cena ${i}.personagens[${j}]: pose desconhecida "${p.pose}".`);
            if (p.expressao && !EXPRESSOES[p.expressao]) erros.push(`cena ${i}.personagens[${j}]: expressao desconhecida "${p.expressao}".`);
            if (p.acessorio && !ACESSORIOS[p.acessorio]) erros.push(`cena ${i}.personagens[${j}]: acessorio desconhecido "${p.acessorio}".`);
          });
        }
      }
    });
  }
  if (erros.length) {
    console.error("Erros em roteiro.json:\n" + erros.map((e) => `  - ${e}`).join("\n"));
    process.exit(1);
  }

  // Avisos não-bloqueantes de qualidade para todos os vídeos
  let poseRun = 1;
  let cenRun = 1;
  cenas.forEach((c, i) => {
    if (i > 0 && c.pose && c.pose === cenas[i - 1].pose) poseRun++;
    else poseRun = 1;
    if (poseRun === 3) {
      console.warn(`[aviso] cena ${i}: 3+ cenas seguidas com pose "${c.pose}".`);
    }

    if (i > 0 && c.cenario && c.cenario === cenas[i - 1].cenario) cenRun++;
    else cenRun = 1;
    if (cenRun === 3) {
      console.warn(`[aviso] cena ${i}: 3+ cenas seguidas com cenario "${c.cenario}".`);
    }

    const hookTexto = c.hook === false ? null : (c.hook ?? (i === 0 ? c.texto : null));
    if (hookTexto && c.badge) {
      console.warn(`[aviso] cena ${i}: "badge" será adiado até o fim do hook para evitar sobreposição.`);
    }
    if (i === 0 && typeof c.hook === "string" && c.hook.trim().toLowerCase() === c.texto.trim().toLowerCase()) {
      console.warn(`[aviso] cena 0: "hook" idêntico ao texto da legenda.`);
    }
  });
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
const firstCanvas = createCanvas(WIDTH, HEIGHT);
const firstCtx = firstCanvas.getContext("2d");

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

const HOOK_DURATION = 1.65;
let frameIndex = 0;
let prevPlano = null;
for (let idx = 0; idx < cenas.length; idx++) {
  const cena = cenas[idx];
  const total = frameCounts[idx];
  const drawCenario = CENARIOS[cena.cenario];
  const tema = TEMAS[cena.tema] ?? TEMAS.neutro;
  const fundo = cena.fundo ?? tema.fundo;
  const acento = cena.acento ?? tema.acento;
  const isDark = Boolean(tema.dark);
  const hasShake =
    cena.shake ?? (cena.pose === "desespero" || cena.cenario === "erro_sistema" || cena.cenario === "bolsa_queda");
  const planoKey = escolherPlano(cena, idx, prevPlano);
  prevPlano = planoKey;
  const plano = PLANOS[planoKey] ?? PLANOS.aberto;
  const transicao = escolherTransicao(cena, hasShake);
  const transFrames = idx > 0 ? (TRANSICOES[transicao] ?? TRANSITION_FRAMES) : 0;
  const hookTexto = cena.hook === false ? null : (cena.hook ?? (idx === 0 ? cena.texto : null));

  for (let i = 0; i < total; i++) {
    const t = i / FPS;
    const p = i / Math.max(1, total - 1);
    const mouth = envelopes[idx]?.[i] ?? 0;

    // Câmera viva: zoom de impacto na abertura (cena 0) + enquadramento por plano + shake
    const introPunch = idx === 0 && t < 0.4 ? Math.pow(1 - t / 0.4, 2) * 0.12 : 0;
    const zoom = plano.scale * (1 + 0.05 * p) + introPunch;
    const shakeAmp = hasShake && t < 0.35 ? (1 - t / 0.35) * 9 : 0;
    const shakeX = shakeAmp ? Math.sin(t * 75) * shakeAmp : 0;
    const shakeY = shakeAmp ? Math.cos(t * 62) * shakeAmp * 0.6 : 0;

    // Camada 0: fundo global (full-bleed, fora do zoom para evitar borda vazia no shake)
    drawBackground(ctx, WIDTH, HEIGHT, { fundo, acento, dark: isDark });

    // Camada 1: cenário de fundo com folga vertical e paralaxe suave da câmera
    if (drawCenario) {
      const cenarioScale = hookTexto ? 0.5 : 0.58;
      const cenarioY = hookTexto ? 290 : 245;
      const parallaxZoom = 1 + (zoom - 1) * 0.35;
      ctx.save();
      ctx.globalAlpha = 0.96;
      ctx.translate(SAFE_CENTER_X + shakeX * 0.6, cenarioY + shakeY * 0.6);
      ctx.scale(cenarioScale * parallaxZoom, cenarioScale * parallaxZoom);
      ctx.translate(-WIDTH / 2, -320);
      drawCenario(ctx, t, p, WIDTH, HEIGHT, { dark: isDark, acento, label: cena.label });
      ctx.restore();
    }

    ctx.save();
    ctx.translate(SAFE_CENTER_X + shakeX, plano.focusY + shakeY);
    ctx.scale(zoom, zoom);
    ctx.translate(-SAFE_CENTER_X, -plano.focusY);

    // Camada 2: chão alinhado aos pés do personagem dentro da safe area
    drawGround(ctx, WIDTH, STICKMAN_BASE_Y + 4, { dark: isDark, acento });

    // Camada 3: personagem(ns) em primeiro plano (suporta 2+ via cena.personagens)
    const chars = Array.isArray(cena.personagens) && cena.personagens.length
      ? cena.personagens
      : [cena];
    const autoOffset = chars.length > 1 ? 115 : 0;
    const defaultScale = chars.length > 1 ? 0.8 : 0.92;
    chars.forEach((ch, ci) => {
      const slotX = chars.length === 2
        ? SAFE_CENTER_X + (ci === 0 ? -autoOffset : autoOffset)
        : SAFE_CENTER_X;
      drawStickman(ctx, {
        pose: ch.pose ?? cena.pose,
        expressao: ch.expressao ?? cena.expressao,
        acessorio: ch.acessorio,
        t,
        p,
        x: ch.x ?? slotX,
        baseY: STICKMAN_BASE_Y,
        scale: ch.scale ?? defaultScale,
        mouth: ci === 0 ? mouth : 0,
        acento,
        dark: isDark,
      });
    });
    ctx.restore();

    // Flash curto / vinheta pulsante em cenas de queda ou alerta
    if (cena.tema === "queda" || cena.tema === "alerta") {
      if (hasShake && t < 0.14) {
        ctx.fillStyle = `rgba(255, 255, 255, ${(1 - t / 0.14) * 0.22})`;
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
      }
      const pulse = 0.12 + 0.1 * Math.abs(Math.sin(t * 7));
      const vig = ctx.createRadialGradient(
        WIDTH / 2, HEIGHT / 2, WIDTH * 0.32,
        WIDTH / 2, HEIGHT / 2, HEIGHT * 0.62,
      );
      const rgb = cena.tema === "queda" ? "239, 68, 68" : "245, 158, 11";
      vig.addColorStop(0, `rgba(${rgb}, 0)`);
      vig.addColorStop(1, `rgba(${rgb}, ${pulse})`);
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
    }

    // Camada 4: elementos de retenção (hook de abertura / badge após hook para nunca sobrepor)
    if (hookTexto) {
      drawHookCard(ctx, hookTexto, WIDTH, { t, acento, duration: HOOK_DURATION });
    }
    if (cena.badge && (!hookTexto || t >= HOOK_DURATION)) {
      drawBadge(ctx, cena.badge, WIDTH, { t: hookTexto ? t - HOOK_DURATION : t, acento });
    }

    drawSubtitle(ctx, cena.texto, WIDTH, HEIGHT, { p, acento, mouth });
    drawProgressBar(ctx, WIDTH, (frameIndex + 1) / totalFrames, acento);

    // Transição entre cenas (corte seco, fade, slide whip-pan ou zoom)
    if (idx > 0 && i < transFrames) {
      const tp = i / transFrames;
      const easeOut = 1 - Math.pow(1 - tp, 3);
      ctx.save();
      if (transicao === "slide") {
        const offsetX = -easeOut * WIDTH;
        ctx.drawImage(prevCanvas, offsetX, 0);
      } else if (transicao === "zoom") {
        const zs = 1 + easeOut * 0.25;
        ctx.globalAlpha = 1 - easeOut;
        ctx.translate(SAFE_CENTER_X, HEIGHT / 2);
        ctx.scale(zs, zs);
        ctx.translate(-SAFE_CENTER_X, -HEIGHT / 2);
        ctx.drawImage(prevCanvas, 0, 0);
      } else {
        ctx.globalAlpha = 1 - tp;
        ctx.drawImage(prevCanvas, 0, 0);
      }
      ctx.restore();
    }

    if (idx === 0 && i === 0) {
      firstCtx.drawImage(canvas, 0, 0);
    }

    // Loop visual suave: nos últimos frames da última cena, faz cross-fade para o frame 0
    if (cenas.length > 1 && idx === cenas.length - 1 && i >= total - LOOP_FRAMES) {
      const lp = (i - (total - LOOP_FRAMES) + 1) / LOOP_FRAMES;
      ctx.save();
      ctx.globalAlpha = Math.pow(lp, 1.5);
      ctx.drawImage(firstCanvas, 0, 0);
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
