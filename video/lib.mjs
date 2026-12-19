// Biblioteca reutilizável de movimentos (poses), expressões faciais e cenários.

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
};

function drawEyes(ctx, cx, headY, rx = 16, ry = -8, radius = 5) {
  ctx.fillStyle = "#000";
  ctx.beginPath();
  ctx.arc(cx - rx, headY + ry, radius, 0, Math.PI * 2);
  ctx.arc(cx + rx, headY + ry, radius, 0, Math.PI * 2);
  ctx.fill();
}

export const EXPRESSOES = {
  neutro(ctx, cx, headY) {
    drawEyes(ctx, cx, headY);
    ctx.lineWidth = 4;
    line(ctx, cx - 14, headY + 18, cx + 14, headY + 18);
  },

  feliz(ctx, cx, headY) {
    drawEyes(ctx, cx, headY);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, headY + 10, 17, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.stroke();
  },

  euforico(ctx, cx, headY) {
    // Olhos em arco feliz
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx - 16, headY - 4, 8, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + 16, headY - 4, 8, Math.PI, 0);
    ctx.stroke();
    // Sorriso aberto
    ctx.fillStyle = "#000";
    ctx.beginPath();
    ctx.arc(cx, headY + 10, 19, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
  },

  confiante(ctx, cx, headY) {
    drawEyes(ctx, cx, headY, 16, -8, 4.5);
    ctx.lineWidth = 4;
    // Sobrancelhas leves
    line(ctx, cx - 24, headY - 20, cx - 8, headY - 17);
    line(ctx, cx + 8, headY - 17, cx + 24, headY - 20);
    // Meio sorriso
    ctx.beginPath();
    ctx.arc(cx + 2, headY + 9, 15, 0.15 * Math.PI, 0.7 * Math.PI);
    ctx.stroke();
  },

  triste(ctx, cx, headY) {
    drawEyes(ctx, cx, headY);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, headY + 30, 15, 1.2 * Math.PI, 1.8 * Math.PI);
    ctx.stroke();
  },

  preocupado(ctx, cx, headY) {
    drawEyes(ctx, cx, headY);
    ctx.lineWidth = 4;
    // Sobrancelhas inclinadas
    line(ctx, cx - 25, headY - 16, cx - 8, headY - 23);
    line(ctx, cx + 8, headY - 23, cx + 25, headY - 16);
    // Boca ondulada
    ctx.beginPath();
    ctx.moveTo(cx - 16, headY + 20);
    ctx.quadraticCurveTo(cx - 6, headY + 13, cx, headY + 20);
    ctx.quadraticCurveTo(cx + 6, headY + 27, cx + 16, headY + 20);
    ctx.stroke();
  },

  surpreso(ctx, cx, headY) {
    drawEyes(ctx, cx, headY, 16, -10, 6);
    ctx.lineWidth = 4;
    // Sobrancelhas altas
    line(ctx, cx - 24, headY - 26, cx - 8, headY - 29);
    line(ctx, cx + 8, headY - 29, cx + 24, headY - 26);
    // Boca em "O"
    ctx.beginPath();
    ctx.ellipse(cx, headY + 19, 10, 13, 0, 0, Math.PI * 2);
    ctx.stroke();
  },
};

export function drawStickman(ctx, { pose = "parado", expressao = "neutro", t = 0, p = 0, x = 360, baseY = 1030 }) {
  const walkX = pose === "andando" ? x - 120 + p * 240 : x;
  const shakeX = pose === "desespero" ? Math.sin(t * 28) * 3 : 0;
  const bob =
    pose === "andando"
      ? -Math.abs(Math.sin(t * 6)) * 10
      : pose === "comemorando"
        ? -Math.abs(Math.sin(t * 8)) * 18
        : 0;

  const cx = walkX + shakeX;
  const hipY = baseY - 130 + bob;
  const neckY = hipY - 135;
  const headY = neckY - 48;
  const sY = neckY + 25;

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
  drawFace(ctx, cx, headY, t);
}

// --- Helpers de cenários financeiros ---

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
    ctx.font = "bold 24px sans-serif";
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

function drawGround(ctx, width, y = 1036) {
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 4;
  line(ctx, 60, y, width - 60, y);
}

export const CENARIOS = {
  intro(ctx, t, p, width) {
    drawGround(ctx, width);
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
    ctx.font = "bold 80px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("$", cx, cy + 28);

    ctx.fillStyle = "#16a34a";
    ctx.font = "bold 38px sans-serif";
    ctx.fillText("▲ +12%", cx - 170, 210 - floatY * 0.5);
    ctx.fillStyle = "#dc2626";
    ctx.fillText("▼ -8%", cx + 170, 440 + floatY * 0.5);
  },

  bolsa_alta(ctx, t, p, width) {
    drawGround(ctx, width);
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
    drawGround(ctx, width);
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
    drawGround(ctx, width);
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
    drawGround(ctx, width);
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
    drawGround(ctx, width);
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
};

export function drawSubtitle(ctx, texto, width, height) {
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 38px sans-serif";
  ctx.textAlign = "center";

  const maxWidth = width - 80;
  const lineHeight = 48;
  const words = texto.split(/\s+/);
  const lines = [];
  let current = "";
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);

  const startY = height - 70 - (lines.length - 1) * lineHeight;
  lines.forEach((l, i) => ctx.fillText(l, width / 2, startY + i * lineHeight));
}
