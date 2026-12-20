// Biblioteca reutilizável de movimentos (poses), expressões faciais e cenários.

const FONT_FAMILY = "Poppins, sans-serif";

function line(ctx, x1, y1, x2, y2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export const POSES = {
  parado(ctx, cx, sY, hipY) {
    line(ctx, cx, sY, cx - 55, sY + 75);
    line(ctx, cx, sY, cx + 55, sY + 75);
    line(ctx, cx, hipY, cx - 38, hipY + 130);
    line(ctx, cx, hipY, cx + 38, hipY + 130);
  },

  acenando(ctx, cx, sY, hipY, t) {
    const wave = Math.sin(t * 9) * 26;
    line(ctx, cx, sY, cx - 60, sY + 70);
    line(ctx, cx, sY, cx + 58, sY - 32);
    line(ctx, cx + 58, sY - 32, cx + 88 + wave, sY - 102);
    line(ctx, cx, hipY, cx - 40, hipY + 130);
    line(ctx, cx, hipY, cx + 40, hipY + 130);
  },

  andando(ctx, cx, sY, hipY, t) {
    const s = Math.sin(t * 6);
    line(ctx, cx, sY, cx - s * 58, sY + 75);
    line(ctx, cx, sY, cx + s * 58, sY + 75);
    line(ctx, cx, hipY, cx - s * 62, hipY + 125);
    line(ctx, cx, hipY, cx + s * 62, hipY + 125);
  },

  apontando(ctx, cx, sY, hipY, t) {
    const pulse = Math.sin(t * 4) * 6;
    line(ctx, cx, sY, cx - 58, sY + 70);
    line(ctx, cx, sY, cx + 135 + pulse, sY - 22);
    line(ctx, cx, hipY, cx - 42, hipY + 130);
    line(ctx, cx, hipY, cx + 42, hipY + 130);
  },

  comemorando(ctx, cx, sY, hipY, t) {
    const sway = Math.sin(t * 10) * 14;
    line(ctx, cx, sY, cx - 58, sY - 40);
    line(ctx, cx - 58, sY - 40, cx - 80 + sway, sY - 115);
    line(ctx, cx, sY, cx + 58, sY - 40);
    line(ctx, cx + 58, sY - 40, cx + 80 - sway, sY - 115);
    line(ctx, cx, hipY, cx - 48, hipY + 128);
    line(ctx, cx, hipY, cx + 48, hipY + 128);
  },

  desespero(ctx, cx, sY, hipY, t) {
    const shake = Math.sin(t * 22) * 3;
    // Mãos na cabeça
    line(ctx, cx, sY, cx - 68, sY - 40);
    line(ctx, cx - 68, sY - 40, cx - 40 + shake, sY - 96);
    line(ctx, cx, sY, cx + 68, sY - 40);
    line(ctx, cx + 68, sY - 40, cx + 40 + shake, sY - 96);
    line(ctx, cx, hipY, cx - 44, hipY + 130);
    line(ctx, cx, hipY, cx + 44, hipY + 130);
  },

  pensando(ctx, cx, sY, hipY) {
    // Braço esquerdo na cintura, direito no queixo
    line(ctx, cx, sY, cx - 58, sY + 45);
    line(ctx, cx - 58, sY + 45, cx - 18, hipY - 15);
    line(ctx, cx, sY, cx + 52, sY + 25);
    line(ctx, cx + 52, sY + 25, cx + 18, sY - 38);
    line(ctx, cx, hipY, cx - 38, hipY + 130);
    line(ctx, cx, hipY, cx + 38, hipY + 130);
  },

  segurando(ctx, cx, sY, hipY) {
    // Braço esquerdo relaxado, direito erguido para segurar acessório
    line(ctx, cx, sY, cx - 52, sY + 72);
    line(ctx, cx, sY, cx + 48, sY + 18);
    line(ctx, cx + 48, sY + 18, cx + 82, sY - 14);
    line(ctx, cx, hipY, cx - 38, hipY + 130);
    line(ctx, cx, hipY, cx + 38, hipY + 130);
  },
};

function drawEyes(ctx, cx, headY, rx = 16, ry = -8, radius = 5, t = 0) {
  const blinking = (t + 0.7) % 2.9 < 0.11;
  if (blinking) {
    ctx.lineWidth = 4;
    line(ctx, cx - rx - radius, headY + ry, cx - rx + radius, headY + ry);
    line(ctx, cx + rx - radius, headY + ry, cx + rx + radius, headY + ry);
    return;
  }
  ctx.fillStyle = "#000";
  ctx.beginPath();
  ctx.arc(cx - rx, headY + ry, radius, 0, Math.PI * 2);
  ctx.arc(cx + rx, headY + ry, radius, 0, Math.PI * 2);
  ctx.fill();
}

function drawTalkMouth(ctx, cx, headY, mouth, yOffset = 18, maxRx = 12, maxRy = 10) {
  const rx = 6 + (maxRx - 6) * mouth;
  const ry = 2 + (maxRy - 2) * mouth;
  ctx.fillStyle = "#000";
  ctx.beginPath();
  ctx.ellipse(cx, headY + yOffset, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export const EXPRESSOES = {
  neutro(ctx, cx, headY, t, mouth = 0) {
    drawEyes(ctx, cx, headY, 16, -8, 5, t);
    if (mouth > 0.14) return drawTalkMouth(ctx, cx, headY, mouth, 18, 12, 9);
    ctx.lineWidth = 4;
    line(ctx, cx - 14, headY + 18, cx + 14, headY + 18);
  },

  feliz(ctx, cx, headY, t, mouth = 0) {
    drawEyes(ctx, cx, headY, 16, -8, 5, t);
    if (mouth > 0.14) return drawTalkMouth(ctx, cx, headY, mouth, 18, 14, 10);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, headY + 10, 17, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.stroke();
  },

  euforico(ctx, cx, headY, t, mouth = 0) {
    // Olhos em arco feliz
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx - 16, headY - 4, 8, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + 16, headY - 4, 8, Math.PI, 0);
    ctx.stroke();
    if (mouth > 0.14) return drawTalkMouth(ctx, cx, headY, Math.max(0.5, mouth), 18, 17, 13);
    // Sorriso aberto
    ctx.fillStyle = "#000";
    ctx.beginPath();
    ctx.arc(cx, headY + 10, 19, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
  },

  confiante(ctx, cx, headY, t, mouth = 0) {
    drawEyes(ctx, cx, headY, 16, -8, 4.5, t);
    ctx.lineWidth = 4;
    // Sobrancelhas leves
    line(ctx, cx - 24, headY - 20, cx - 8, headY - 17);
    line(ctx, cx + 8, headY - 17, cx + 24, headY - 20);
    if (mouth > 0.14) return drawTalkMouth(ctx, cx + 2, headY, mouth, 18, 12, 9);
    // Meio sorriso
    ctx.beginPath();
    ctx.arc(cx + 2, headY + 9, 15, 0.15 * Math.PI, 0.7 * Math.PI);
    ctx.stroke();
  },

  triste(ctx, cx, headY, t, mouth = 0) {
    drawEyes(ctx, cx, headY, 16, -8, 5, t);
    if (mouth > 0.14) return drawTalkMouth(ctx, cx, headY, mouth, 21, 11, 8);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, headY + 30, 15, 1.2 * Math.PI, 1.8 * Math.PI);
    ctx.stroke();
  },

  preocupado(ctx, cx, headY, t, mouth = 0) {
    drawEyes(ctx, cx, headY, 16, -8, 5, t);
    ctx.lineWidth = 4;
    // Sobrancelhas inclinadas
    line(ctx, cx - 25, headY - 16, cx - 8, headY - 23);
    line(ctx, cx + 8, headY - 23, cx + 25, headY - 16);
    if (mouth > 0.14) return drawTalkMouth(ctx, cx, headY, mouth, 20, 11, 8);
    // Boca ondulada
    ctx.beginPath();
    ctx.moveTo(cx - 16, headY + 20);
    ctx.quadraticCurveTo(cx - 6, headY + 13, cx, headY + 20);
    ctx.quadraticCurveTo(cx + 6, headY + 27, cx + 16, headY + 20);
    ctx.stroke();
  },

  surpreso(ctx, cx, headY, t, mouth = 0) {
    drawEyes(ctx, cx, headY, 16, -10, 6, t);
    ctx.lineWidth = 4;
    // Sobrancelhas altas
    line(ctx, cx - 24, headY - 26, cx - 8, headY - 29);
    line(ctx, cx + 8, headY - 29, cx + 24, headY - 26);
    if (mouth > 0.14) return drawTalkMouth(ctx, cx, headY, mouth, 19, 11, 13);
    // Boca em "O"
    ctx.beginPath();
    ctx.ellipse(cx, headY + 19, 10, 13, 0, 0, Math.PI * 2);
    ctx.stroke();
  },
};

export const ACESSORIOS = {
  cafe(ctx, { cx, sY, t }) {
    const x = cx + 82;
    const y = sY - 14;
    // Xícara
    ctx.fillStyle = "#fff";
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 4;
    ctx.fillRect(x - 16, y - 34, 32, 34);
    ctx.strokeRect(x - 16, y - 34, 32, 34);
    // Alça
    ctx.beginPath();
    ctx.arc(x + 16, y - 17, 9, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
    // Vapor animado
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 3;
    const sway = Math.sin(t * 5) * 4;
    for (const dx of [-6, 6]) {
      ctx.beginPath();
      ctx.moveTo(x + dx, y - 40);
      ctx.quadraticCurveTo(x + dx + sway, y - 54, x + dx - sway, y - 66);
      ctx.stroke();
    }
  },

  oculos_escuros(ctx, { cx, headY }) {
    ctx.fillStyle = "#0f172a";
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 4;
    ctx.fillRect(cx - 32, headY - 18, 26, 18);
    ctx.fillRect(cx + 6, headY - 18, 26, 18);
    line(ctx, cx - 6, headY - 10, cx + 6, headY - 10);
    line(ctx, cx - 44, headY - 12, cx - 32, headY - 12);
    line(ctx, cx + 32, headY - 12, cx + 44, headY - 12);
  },

  coroa(ctx, { cx, headY }) {
    const y = headY - 44;
    ctx.fillStyle = "#facc15";
    ctx.strokeStyle = "#b45309";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - 32, y);
    ctx.lineTo(cx - 36, y - 36);
    ctx.lineTo(cx - 14, y - 16);
    ctx.lineTo(cx, y - 42);
    ctx.lineTo(cx + 14, y - 16);
    ctx.lineTo(cx + 36, y - 36);
    ctx.lineTo(cx + 32, y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  },

  sacola(ctx, { cx, sY }) {
    const x = cx + 82;
    const y = sY - 14;
    // Alça
    ctx.strokeStyle = "#b45309";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x, y + 6, 12, Math.PI, 0);
    ctx.stroke();
    // Corpo da sacola
    ctx.fillStyle = "#f97316";
    ctx.strokeStyle = "#9a3412";
    ctx.lineWidth = 4;
    ctx.fillRect(x - 24, y + 6, 48, 52);
    ctx.strokeRect(x - 24, y + 6, 48, 52);
  },

  dinheiro(ctx, { cx, sY }) {
    const x = cx + 82;
    const y = sY - 14;
    ctx.fillStyle = "#22c55e";
    ctx.strokeStyle = "#166534";
    ctx.lineWidth = 4;
    ctx.fillRect(x - 26, y - 24, 52, 28);
    ctx.strokeRect(x - 26, y - 24, 52, 28);
    ctx.fillStyle = "#14532d";
    ctx.font = `bold 20px ${FONT_FAMILY}`;
    ctx.textAlign = "center";
    ctx.fillText("$", x, y - 3);
  },

  suor(ctx, { cx, headY, t }) {
    const dy = (t * 28) % 18;
    const x = cx + 44;
    const y = headY - 22 + dy;
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.moveTo(x, y - 14);
    ctx.quadraticCurveTo(x + 11, y + 2, x, y + 8);
    ctx.quadraticCurveTo(x - 11, y + 2, x, y - 14);
    ctx.fill();
  },

  interrogacao(ctx, { cx, headY, t }) {
    const floatY = Math.sin(t * 5) * 6;
    ctx.fillStyle = "#2563eb";
    ctx.font = `bold 62px ${FONT_FAMILY}`;
    ctx.textAlign = "center";
    ctx.fillText("?", cx + 52, headY - 46 + floatY);
  },
};

export const TEMAS = {
  neutro: { fundo: "#faf8f5", acento: "#2563eb" },
  alta: { fundo: "#f2fbf6", acento: "#16a34a" },
  queda: { fundo: "#fef2f2", acento: "#dc2626" },
  alerta: { fundo: "#fffbeb", acento: "#d97706" },
  luxo: { fundo: "#f6f5fb", acento: "#7c3aed" },
};

export function drawBackground(ctx, width, height, { fundo = "#faf8f5" } = {}) {
  ctx.fillStyle = fundo;
  ctx.fillRect(0, 0, width, height);

  // Grade sutil estilo caderno/editorial
  ctx.strokeStyle = "rgba(148, 136, 118, 0.12)";
  ctx.lineWidth = 1;
  const step = 48;
  ctx.beginPath();
  for (let x = step; x < width; x += step) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
  }
  for (let y = step; y < height; y += step) {
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
  }
  ctx.stroke();

  // Vinheta suave nas bordas
  const grad = ctx.createRadialGradient(
    width / 2,
    height * 0.45,
    width * 0.25,
    width / 2,
    height * 0.5,
    height * 0.65,
  );
  grad.addColorStop(0, "rgba(250, 248, 245, 0)");
  grad.addColorStop(1, "rgba(15, 23, 42, 0.14)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);
}

export function drawProgressBar(ctx, width, progress, acento = "#2563eb") {
  const h = 8;
  ctx.fillStyle = "rgba(15, 23, 42, 0.12)";
  ctx.fillRect(0, 0, width, h);
  ctx.fillStyle = acento;
  ctx.fillRect(0, 0, Math.max(0, Math.min(1, progress)) * width, h);
}

export const SAFE_AREA = {
  top: 120,
  right: 120,
  bottom: 290,
  left: 40,
};

export function getSafeCenterX(width) {
  return (SAFE_AREA.left + (width - SAFE_AREA.right)) / 2;
}

export function drawStickman(ctx, { pose = "parado", expressao = "neutro", acessorio, t = 0, p = 0, x = 360, baseY = 805, scale = 0.92, mouth = 0 }) {
  const walkX = pose === "andando" ? x - 110 + p * 220 : x;
  const shakeX = pose === "desespero" ? Math.sin(t * 28) * 3 : 0;
  const bob =
    pose === "andando"
      ? -Math.abs(Math.sin(t * 6)) * 10
      : pose === "comemorando"
        ? -Math.abs(Math.sin(t * 8)) * 18
        : 0;
  const breath = Math.sin(t * 2.8) * 2.5;

  // Ease-out suave (leve overshoot) na entrada de cada cena
  const enterT = Math.min(1, t / 0.18);
  const c1 = 1.7;
  const c3 = c1 + 1;
  const easeOut = 1 + c3 * Math.pow(enterT - 1, 3) + c1 * Math.pow(enterT - 1, 2);
  const enterScale = (0.92 + 0.08 * easeOut) * scale;

  const cx = walkX + shakeX;
  const hipY = baseY - 130 + bob;
  const neckY = hipY - 135 + breath;
  const headY = neckY - 48;
  const sY = neckY + 25;

  // Sombra suave no chão
  const shadowScale = Math.max(0.75, 1 + bob / 90) * scale;
  ctx.fillStyle = "rgba(15, 23, 42, 0.14)";
  ctx.beginPath();
  ctx.ellipse(cx, baseY + 4, 58 * shadowScale, 11 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(enterScale, enterScale);
  ctx.translate(-cx, -baseY);

  ctx.strokeStyle = "#000";
  ctx.lineWidth = 14;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Corpo e membros
  line(ctx, cx, neckY, cx, hipY);
  const drawPose = POSES[pose] ?? POSES.parado;
  drawPose(ctx, cx, sY, hipY, t, p);

  // Cabeça com preenchimento branco para destacar expressão
  ctx.fillStyle = "#fff";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, headY, 48, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Expressão facial
  const drawFace = EXPRESSOES[expressao] ?? EXPRESSOES.neutro;
  drawFace(ctx, cx, headY, t, mouth);

  // Acessório opcional (cabeça, rosto ou mão)
  const drawAcc = acessorio && ACESSORIOS[acessorio];
  if (drawAcc) drawAcc(ctx, { cx, headY, sY, hipY, t, p });

  ctx.restore();
}

// --- Helpers de cenários ---

function drawChartBox(ctx, x, y, w, h, title) {
  ctx.fillStyle = "#f7f9fc";
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 3;
  ctx.fillRect(x, y, w, h);
  ctx.strokeRect(x, y, w, h);

  // Grade suave
  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 1.5;
  for (let i = 1; i < 4; i++) {
    const gy = y + (h / 4) * i;
    line(ctx, x, gy, x + w, gy);
  }
  for (let i = 1; i < 5; i++) {
    const gx = x + (w / 5) * i;
    line(ctx, gx, y, gx, y + h);
  }

  if (title) {
    ctx.fillStyle = "#1e293b";
    ctx.font = `bold 24px ${FONT_FAMILY}`;
    ctx.textAlign = "left";
    ctx.fillText(title, x + 20, y + 38);
  }
}

function drawPolylineProgress(ctx, points, progress, color, lineWidth = 8) {
  const totalSegs = points.length - 1;
  const target = Math.max(0, Math.min(1, progress)) * totalSegs;
  const fullSegs = Math.floor(target);
  const frac = target - fullSegs;

  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i <= fullSegs; i++) {
    ctx.lineTo(points[i][0], points[i][1]);
  }
  let tip = points[Math.min(fullSegs, totalSegs)];
  if (fullSegs < totalSegs) {
    const a = points[fullSegs];
    const b = points[fullSegs + 1];
    tip = [a[0] + (b[0] - a[0]) * frac, a[1] + (b[1] - a[1]) * frac];
    ctx.lineTo(tip[0], tip[1]);
  }
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(tip[0], tip[1], 10, 0, Math.PI * 2);
  ctx.fill();
}

export function drawGround(ctx, width, y = 809) {
  ctx.strokeStyle = "rgba(148, 163, 184, 0.65)";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  line(ctx, SAFE_AREA.left, y, width - SAFE_AREA.right, y);
}

export const CENARIOS = {
  intro(ctx, t, p, width) {
    // Moeda flutuante simples e setas de mercado
    const floatY = Math.sin(t * 3) * 10;
    const cx = width / 2;
    const cy = 320 + floatY;
    ctx.fillStyle = "#facc15";
    ctx.strokeStyle = "#b45309";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(cx, cy, 88, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#78350f";
    ctx.font = `bold 80px ${FONT_FAMILY}`;
    ctx.textAlign = "center";
    ctx.fillText("$", cx, cy + 28);

    ctx.fillStyle = "#16a34a";
    ctx.font = `bold 38px ${FONT_FAMILY}`;
    ctx.fillText("▲ +12%", cx - 170, 210 - floatY * 0.5);
    ctx.fillStyle = "#dc2626";
    ctx.fillText("▼ -8%", cx + 170, 440 + floatY * 0.5);
  },

  bolsa_alta(ctx, t, p, width) {
    drawChartBox(ctx, 50, 120, 620, 380, "MERCADO EM ALTA");
    const pts = [
      [90, 450],
      [200, 400],
      [300, 415],
      [410, 310],
      [510, 270],
      [620, 185],
    ];
    drawPolylineProgress(ctx, pts, 0.25 + p * 0.75, "#16a34a");
  },

  bolsa_queda(ctx, t, p, width) {
    drawChartBox(ctx, 50, 120, 620, 380, "QUEDA BRUSCA!");
    const pts = [
      [90, 195],
      [190, 185],
      [290, 250],
      [390, 235],
      [500, 390],
      [620, 460],
    ];
    drawPolylineProgress(ctx, pts, 0.2 + p * 0.8, "#dc2626");
  },

  mesa_trade(ctx, t, p, width) {
    // Mesa e monitor na parte superior
    ctx.fillStyle = "#334155";
    ctx.fillRect(120, 430, 480, 24);
    ctx.fillRect(150, 454, 24, 106);
    ctx.fillRect(546, 454, 24, 106);

    // Monitor
    drawChartBox(ctx, 190, 180, 340, 220, "AO VIVO");
    ctx.fillStyle = "#334155";
    ctx.fillRect(345, 400, 30, 30);

    // Velas (candlesticks) simples
    const candles = [
      { x: 240, o: 330, c: 290, h: 275, l: 345 },
      { x: 295, o: 290, c: 320, h: 275, l: 335 },
      { x: 350, o: 320, c: 365, h: 310, l: 380 },
      { x: 405, o: 365, c: 335, h: 325, l: 375 },
      { x: 460, o: 335, c: 300 + Math.sin(t * 7) * 18, h: 285, l: 355 },
    ];
    for (const k of candles) {
      const up = k.c < k.o;
      const color = up ? "#16a34a" : "#dc2626";
      ctx.strokeStyle = color;
      ctx.lineWidth = 4;
      line(ctx, k.x, k.h, k.x, k.l);
      ctx.fillStyle = color;
      const top = Math.min(k.o, k.c);
      ctx.fillRect(k.x - 12, top, 24, Math.max(6, Math.abs(k.c - k.o)));
    }
  },

  montanha_russa(ctx, t, p, width) {
    drawChartBox(ctx, 50, 120, 620, 380, "LONGO PRAZO");
    const pts = [
      [90, 430],
      [170, 350],
      [240, 405],
      [320, 300],
      [390, 355],
      [480, 240],
      [550, 275],
      [625, 180],
    ];
    drawPolylineProgress(ctx, pts, 1, "#2563eb", 7);

    // Linha tracejada de tendência
    ctx.save();
    ctx.setLineDash([12, 10]);
    ctx.strokeStyle = "#16a34a";
    ctx.lineWidth = 4;
    line(ctx, 90, 430, 625, 180);
    ctx.restore();
  },

  cofre_moedas(ctx, t, p, width) {
    const base = 540;
    const bars = [
      { x: 130, h: 110 },
      { x: 250, h: 175 },
      { x: 370, h: 255 },
      { x: 490, h: 350 },
    ];
    const grow = Math.min(1, 0.25 + p * 0.9);
    for (const b of bars) {
      const bh = b.h * grow;
      ctx.fillStyle = "#16a34a";
      ctx.fillRect(b.x, base - bh, 80, bh);
      // Moeda no topo da coluna
      ctx.fillStyle = "#facc15";
      ctx.strokeStyle = "#b45309";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(b.x + 40, base - bh - 34, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  },

  cafeteria(ctx, t, p, width) {
    // Placa
    ctx.fillStyle = "#78350f";
    ctx.fillRect(190, 120, 340, 74);
    ctx.fillStyle = "#fef3c7";
    ctx.font = `bold 40px ${FONT_FAMILY}`;
    ctx.textAlign = "center";
    ctx.fillText("CAFÉ", width / 2, 172);
    // Balcão
    ctx.fillStyle = "#b45309";
    ctx.fillRect(110, 410, 500, 34);
    ctx.fillStyle = "#92400e";
    ctx.fillRect(140, 444, 440, 110);
    // Xícara grande
    ctx.fillStyle = "#fff";
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 6;
    ctx.fillRect(305, 310, 110, 100);
    ctx.strokeRect(305, 310, 110, 100);
    ctx.beginPath();
    ctx.arc(415, 360, 26, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
    // Vapor animado
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 5;
    const sway = Math.sin(t * 5) * 10;
    for (const x of [335, 360, 385]) {
      ctx.beginPath();
      ctx.moveTo(x, 294);
      ctx.quadraticCurveTo(x + sway, 260, x - sway, 224);
      ctx.stroke();
    }
    // Etiqueta +2
    ctx.fillStyle = "#16a34a";
    ctx.font = `bold 44px ${FONT_FAMILY}`;
    ctx.fillText("x2", 520, 340);
  },

  loja_tenis(ctx, t, p, width) {
    // Vitrine
    ctx.fillStyle = "#f1f5f9";
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 5;
    ctx.fillRect(110, 150, 500, 340);
    ctx.strokeRect(110, 150, 500, 340);
    // Prateleira
    ctx.fillStyle = "#475569";
    ctx.fillRect(140, 390, 440, 18);
    // Tênis estilizado
    const bounce = Math.sin(t * 4) * 5;
    ctx.fillStyle = "#2563eb";
    ctx.strokeStyle = "#1e3a8a";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(220, 370 + bounce);
    ctx.lineTo(250, 270 + bounce);
    ctx.lineTo(315, 290 + bounce);
    ctx.lineTo(440, 345 + bounce);
    ctx.lineTo(490, 355 + bounce);
    ctx.lineTo(490, 385 + bounce);
    ctx.lineTo(220, 385 + bounce);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Sola branca
    ctx.fillStyle = "#fff";
    ctx.fillRect(222, 368 + bounce, 266, 16);
    // Etiqueta de saldo
    ctx.fillStyle = "#16a34a";
    ctx.font = `bold 40px ${FONT_FAMILY}`;
    ctx.textAlign = "center";
    ctx.fillText("+$", 520, 235);
  },

  garagem_luxo(ctx, t, p, width) {
    // Casa estilizada (esquerda/fundo)
    ctx.fillStyle = "#fef3c7";
    ctx.strokeStyle = "#b45309";
    ctx.lineWidth = 5;
    ctx.fillRect(90, 230, 230, 190);
    ctx.strokeRect(90, 230, 230, 190);
    ctx.fillStyle = "#dc2626";
    ctx.beginPath();
    ctx.moveTo(70, 230);
    ctx.lineTo(205, 130);
    ctx.lineTo(340, 230);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#92400e";
    ctx.fillRect(175, 330, 60, 90);
    // Carro esportivo (direita)
    const drive = Math.sin(t * 4) * 6;
    ctx.fillStyle = "#2563eb";
    ctx.strokeStyle = "#1e3a8a";
    ctx.lineWidth = 5;
    ctx.fillRect(360 + drive, 330, 250, 65);
    ctx.beginPath();
    ctx.moveTo(400 + drive, 330);
    ctx.lineTo(445 + drive, 275);
    ctx.lineTo(545 + drive, 275);
    ctx.lineTo(585 + drive, 330);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(415 + drive, 398, 28, 0, Math.PI * 2);
    ctx.arc(560 + drive, 398, 28, 0, Math.PI * 2);
    ctx.fill();
    // Piso da garagem
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 4;
    line(ctx, 70, 426, 650, 426);
  },

  espaco_foguete(ctx, t, p, width) {
    // Céu espacial
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(50, 110, 620, 410);
    // Estrelas
    ctx.fillStyle = "#fff";
    const stars = [
      [110, 170], [210, 260], [160, 390], [540, 190], [600, 320], [490, 430], [320, 150],
    ];
    for (const [sx, sy] of stars) {
      ctx.beginPath();
      ctx.arc(sx, sy, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    // Foguete subindo
    const ry = 420 - p * 190;
    const rx = width / 2;
    // Chama
    ctx.fillStyle = t % 0.14 < 0.07 ? "#f97316" : "#facc15";
    ctx.beginPath();
    ctx.moveTo(rx - 22, ry + 55);
    ctx.lineTo(rx, ry + 115 + Math.sin(t * 24) * 10);
    ctx.lineTo(rx + 22, ry + 55);
    ctx.closePath();
    ctx.fill();
    // Corpo
    ctx.fillStyle = "#f8fafc";
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 4;
    ctx.fillRect(rx - 30, ry - 45, 60, 100);
    ctx.strokeRect(rx - 30, ry - 45, 60, 100);
    // Ponta
    ctx.fillStyle = "#dc2626";
    ctx.beginPath();
    ctx.moveTo(rx - 30, ry - 45);
    ctx.lineTo(rx, ry - 105);
    ctx.lineTo(rx + 30, ry - 45);
    ctx.closePath();
    ctx.fill();
    // Janela
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(rx, ry - 5, 14, 0, Math.PI * 2);
    ctx.fill();
  },

  banco_alerta(ctx, t, p, width) {
    // Colunas e telhado de banco
    ctx.fillStyle = "#e2e8f0";
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(110, 230);
    ctx.lineTo(width / 2, 130);
    ctx.lineTo(610, 230);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(130, 230, 460, 260);
    ctx.strokeRect(130, 230, 460, 260);
    for (const cx of [180, 290, 400, 510]) {
      ctx.fillStyle = "#fff";
      ctx.fillRect(cx, 260, 34, 200);
      ctx.strokeRect(cx, 260, 34, 200);
    }
    // Triângulo de alerta piscando
    if (Math.floor(t * 5) % 2 === 0) {
      ctx.fillStyle = "#facc15";
      ctx.strokeStyle = "#b45309";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(width / 2, 260);
      ctx.lineTo(width / 2 - 75, 395);
      ctx.lineTo(width / 2 + 75, 395);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#78350f";
      ctx.font = `bold 74px ${FONT_FAMILY}`;
      ctx.textAlign = "center";
      ctx.fillText("!", width / 2, 382);
    }
  },

  erro_sistema(ctx, t, p, width) {
    const shake = Math.sin(t * 36) * 5;
    ctx.fillStyle = "#fef2f2";
    ctx.strokeStyle = "#dc2626";
    ctx.lineWidth = 8;
    ctx.fillRect(95 + shake, 150, 530, 330);
    ctx.strokeRect(95 + shake, 150, 530, 330);
    // Círculo com X
    ctx.fillStyle = "#dc2626";
    ctx.beginPath();
    ctx.arc(width / 2 + shake, 275, 58, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 12;
    line(ctx, width / 2 - 24 + shake, 251, width / 2 + 24 + shake, 299);
    line(ctx, width / 2 + 24 + shake, 251, width / 2 - 24 + shake, 299);
    ctx.fillStyle = "#991b1b";
    ctx.font = `bold 46px ${FONT_FAMILY}`;
    ctx.textAlign = "center";
    ctx.fillText("ERRO -2x", width / 2 + shake, 415);
  },
};

const KEYWORD_RE = /R\$|\d|%|\b\d+x\b|\bIA\b|[!?]$/i;

function easeOutBack(x) {
  const t = Math.max(0, Math.min(1, x));
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function wrapWordsToLines(ctx, items, maxWidth, spaceW) {
  const lines = [];
  let lineWords = [];
  let lineW = 0;
  for (const item of items) {
    const nextW = lineWords.length ? lineW + spaceW + item.w : item.w;
    if (nextW > maxWidth && lineWords.length) {
      lines.push({ words: lineWords, width: lineW });
      lineWords = [item];
      lineW = item.w;
    } else {
      lineWords.push(item);
      lineW = nextW;
    }
  }
  if (lineWords.length) lines.push({ words: lineWords, width: lineW });
  return lines;
}

export function drawSubtitle(
  ctx,
  texto,
  width,
  height,
  { p = 0, acento = "#facc15", mouth = 0 } = {},
) {
  const safeW = width - SAFE_AREA.left - SAFE_AREA.right;
  const safeCenterX = getSafeCenterX(width);
  const fontSize = 42;
  const lineHeight = 56;
  const padX = 16;
  const maxWidth = safeW - padX * 2;

  ctx.save();
  ctx.font = `bold ${fontSize}px ${FONT_FAMILY}`;
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.miterLimit = 2;

  const words = texto.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) {
    ctx.restore();
    return;
  }

  // Peso leve por tamanho para alinhar melhor com a fala
  const weights = words.map((w) => Math.max(2, w.length));
  const totalWeight = weights.reduce((a, b) => a + b, 0);
  const target = Math.min(0.9999, Math.max(0, p)) * totalWeight;
  let acc = 0;
  let activeIdx = words.length - 1;
  for (let i = 0; i < words.length; i++) {
    acc += weights[i];
    if (target < acc) {
      activeIdx = i;
      break;
    }
  }

  // Agrupa em chunks curtos (2–4 palavras) para ritmo dinâmico (Shorts/Reels)
  const spaceW = Math.max(ctx.measureText(" ").width * 2.1, 24);
  const chunks = [];
  let current = [];
  let currentChars = 0;
  let currentW = 0;

  for (let i = 0; i < words.length; i++) {
    const text = words[i];
    const w = ctx.measureText(text).width;
    const item = { text, w, idx: i };
    const nextW = current.length ? currentW + spaceW + w : w;
    const maxWords = currentChars + text.length <= 18 ? 4 : 3;
    const mustBreak =
      current.length > 0 && (current.length >= maxWords || (current.length >= 2 && nextW > maxWidth));
    if (mustBreak) {
      chunks.push(current);
      current = [item];
      currentChars = text.length;
      currentW = w;
    } else {
      current.push(item);
      currentChars += text.length;
      currentW = nextW;
    }
  }
  if (current.length) chunks.push(current);

  const activeChunk =
    chunks.find((ch) => ch.some((item) => item.idx === activeIdx)) ?? chunks[chunks.length - 1];

  const lines = wrapWordsToLines(ctx, activeChunk, maxWidth, spaceW);
  const totalH = lines.length * lineHeight;
  const startY = height - SAFE_AREA.bottom - totalH + lineHeight / 2;

  lines.forEach((lineObj, li) => {
    // Espaço extra ao redor da palavra ativa para o pill nunca cobrir a vizinha
    const activeExtra = 10;
    const extraW = lineObj.words.some((item) => item.idx === activeIdx) ? activeExtra * 2 : 0;
    let x = safeCenterX - (lineObj.width + extraW) / 2;
    const y = startY + li * lineHeight;

    for (const item of lineObj.words) {
      const isActive = item.idx === activeIdx;
      const isKeyword = KEYWORD_RE.test(item.text);

      if (isActive) x += activeExtra;

      ctx.save();
      ctx.translate(x + item.w / 2, y);

      if (isActive) {
        const pulse = 1.04 + Math.min(1, mouth) * 0.06;
        ctx.scale(pulse, pulse);

        const pillW = item.w + 18;
        const pillH = fontSize + 14;
        // Sombra dura do pill
        ctx.fillStyle = "#0f172a";
        ctx.beginPath();
        ctx.roundRect(-pillW / 2 + 3, -pillH / 2 + 4, pillW, pillH, 12);
        ctx.fill();

        // Pill destaque na palavra ativa
        ctx.fillStyle = "#facc15";
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.roundRect(-pillW / 2, -pillH / 2, pillW, pillH, 12);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#0f172a";
        ctx.textAlign = "center";
        ctx.fillText(item.text, 0, 1);
      } else {
        ctx.textAlign = "center";
        // Sombra curta para destacar tanto em fundo claro quanto escuro
        ctx.fillStyle = "rgba(15, 23, 42, 0.55)";
        ctx.fillText(item.text, 2, 4);

        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 9;
        ctx.strokeText(item.text, 0, 0);

        ctx.fillStyle = isKeyword ? acento : "#ffffff";
        ctx.fillText(item.text, 0, 0);
      }

      ctx.restore();
      x += item.w + spaceW + (isActive ? activeExtra : 0);
    }
  });

  ctx.restore();
}

export function drawHookCard(ctx, texto, width, { t = 0, acento = "#2563eb", duration = 1.65 } = {}) {
  if (!texto || t > duration) return;

  const safeW = width - SAFE_AREA.left - SAFE_AREA.right;
  const safeCenterX = getSafeCenterX(width);
  const enter = easeOutBack(t / 0.28);
  const exit = t > duration - 0.22 ? Math.max(0, (duration - t) / 0.22) : 1;
  const scale = (0.65 + 0.35 * enter) * (0.9 + 0.1 * exit);
  const alpha = Math.min(1, t / 0.12) * exit;

  const label = texto.trim().toUpperCase();
  const fontSize = 34;
  const lineHeight = 40;
  const padX = 24;
  const padY = 16;
  const maxWidth = safeW - padX * 2 - 16;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `bold ${fontSize}px ${FONT_FAMILY}`;
  ctx.textBaseline = "middle";

  const spaceW = ctx.measureText(" ").width;
  const items = label.split(/\s+/).filter(Boolean).map((text) => ({
    text,
    w: ctx.measureText(text).width,
  }));
  const lines = wrapWordsToLines(ctx, items, maxWidth, spaceW);
  if (lines.length === 0) {
    ctx.restore();
    return;
  }

  const cardW = Math.min(safeW - 8, Math.max(...lines.map((l) => l.width)) + padX * 2);
  const cardH = lines.length * lineHeight + padY * 2;
  const centerY = SAFE_AREA.top + 8 + cardH / 2;

  ctx.translate(safeCenterX, centerY);
  ctx.rotate(-0.025);
  ctx.scale(scale, scale);

  // Sombra neo-brutalista deslocada
  ctx.fillStyle = acento;
  ctx.beginPath();
  ctx.roundRect(-cardW / 2 + 7, -cardH / 2 + 7, cardW, cardH, 16);
  ctx.fill();

  // Corpo escuro de alto contraste
  ctx.fillStyle = "#0f172a";
  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(-cardW / 2, -cardH / 2, cardW, cardH, 16);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = "#f8fafc";
  lines.forEach((lineObj, li) => {
    const text = lineObj.words.map((w) => w.text).join(" ");
    const y = -cardH / 2 + padY + li * lineHeight + lineHeight / 2;
    ctx.fillText(text, 0, y);
  });

  ctx.restore();
}

export function drawBadge(ctx, texto, width, { t = 0, acento = "#dc2626" } = {}) {
  if (!texto) return;

  const enter = easeOutBack(t / 0.25);
  const pulse = 1 + Math.sin(t * 7) * 0.03;
  const scale = (0.4 + 0.6 * enter) * pulse;
  const label = texto.trim().toUpperCase();

  ctx.save();
  ctx.font = `bold 26px ${FONT_FAMILY}`;
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";

  const textW = ctx.measureText(label).width;
  const badgeW = textW + 30;
  const badgeH = 48;
  const anchorX = width - SAFE_AREA.right - badgeW / 2 - 4;
  const anchorY = SAFE_AREA.top + 12 + badgeH / 2;

  ctx.translate(anchorX, anchorY);
  ctx.rotate(0.08);
  ctx.scale(scale, scale);

  // Sombra deslocada
  ctx.fillStyle = "#0f172a";
  ctx.beginPath();
  ctx.roundRect(-badgeW / 2 + 4, -badgeH / 2 + 5, badgeW, badgeH, 12);
  ctx.fill();

  // Corpo do carimbo
  ctx.fillStyle = acento;
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(-badgeW / 2, -badgeH / 2, badgeW, badgeH, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#ffffff";
  ctx.fillText(label, 0, 1);

  ctx.restore();
}
