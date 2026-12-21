// Biblioteca reutilizável de movimentos (poses), expressões faciais e cenários.

const FONT_FAMILY = "Poppins, sans-serif";

const BRAND = {
  bg: "#0b1020",
  surface: "#121a30",
  surfaceAlt: "#1a2540",
  border: "#334155",
  ink: "#0f172a",
  light: "#f8fafc",
  muted: "#94a3b8",
  accent: "#facc15",
  cyan: "#38bdf8",
  up: "#22c55e",
  down: "#ef4444",
  warn: "#f59e0b",
  purple: "#a78bfa",
  stroke: 3,
  radius: 16,
  shadowOffset: 5,
};

function hexToRgba(hex, alpha) {
  if (typeof hex !== "string" || !hex.startsWith("#")) return `rgba(56, 189, 248, ${alpha})`;
  const raw = hex.slice(1);
  const full = raw.length === 3 ? raw.split("").map((c) => c + c).join("") : raw;
  if (full.length !== 6) return `rgba(56, 189, 248, ${alpha})`;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function drawPanel(ctx, x, y, w, h, { acento, fill = BRAND.surface, border = BRAND.border, radius = BRAND.radius, lineWidth = 2.5 } = {}) {
  ctx.save();
  ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
  ctx.beginPath();
  ctx.roundRect(x + BRAND.shadowOffset, y + BRAND.shadowOffset, w, h, radius);
  ctx.fill();

  ctx.fillStyle = fill;
  ctx.strokeStyle = border;
  ctx.lineWidth = lineWidth;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill();
  ctx.stroke();

  if (acento) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.clip();
    ctx.fillStyle = acento;
    ctx.fillRect(x, y, w, 5);
  }
  ctx.restore();
}

function line(ctx, x1, y1, x2, y2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

const OUTLINE_W = BRAND.stroke;
const LIMB_OUTER = 11.5;
const LIMB_INNER = 6.5;

function drawTubeLimb(ctx, pts, strokeColor, fillColor) {
  if (pts.length < 2) return;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i][0], pts[i][1]);
  }
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = LIMB_OUTER;
  ctx.stroke();
  ctx.strokeStyle = fillColor;
  ctx.lineWidth = LIMB_INNER;
  ctx.stroke();
}

function drawMittenHand(ctx, x, y, angle, fillColor, strokeColor) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = fillColor;
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 2.2;
  // Palma estilo luva
  ctx.beginPath();
  ctx.ellipse(2, 0, 7.5, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Polegar simples
  ctx.beginPath();
  ctx.ellipse(0, -5, 3.2, 4.2, -0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawFoot(ctx, x, y, dir, fillColor, strokeColor) {
  ctx.fillStyle = fillColor;
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(x + dir * 5.5, y + 1, 13.5, 5.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function drawLimbPair(ctx, { leftArm, rightArm, leftLeg, rightLeg }, strokeColor, fillColor, extColor = fillColor) {
  drawTubeLimb(ctx, leftLeg, strokeColor, fillColor);
  drawTubeLimb(ctx, rightLeg, strokeColor, fillColor);
  const lf = leftLeg[leftLeg.length - 1];
  const rf = rightLeg[rightLeg.length - 1];
  drawFoot(ctx, lf[0], lf[1], -1, extColor, strokeColor);
  drawFoot(ctx, rf[0], rf[1], 1, extColor, strokeColor);

  drawTubeLimb(ctx, leftArm, strokeColor, fillColor);
  drawTubeLimb(ctx, rightArm, strokeColor, fillColor);
  const l1 = leftArm[leftArm.length - 2];
  const l2 = leftArm[leftArm.length - 1];
  const r1 = rightArm[rightArm.length - 2];
  const r2 = rightArm[rightArm.length - 1];
  drawMittenHand(ctx, l2[0], l2[1], Math.atan2(l2[1] - l1[1], l2[0] - l1[0]), extColor, strokeColor);
  drawMittenHand(ctx, r2[0], r2[1], Math.atan2(r2[1] - r1[1], r2[0] - r1[0]), extColor, strokeColor);
}

function getPoseJoints(pose, cx, sY, hipY, t, baseY) {
  const footY = baseY - 6;
  const lsX = cx - 26;
  const rsX = cx + 26;
  const llX = cx - 12;
  const rlX = cx + 12;
  const straightLegs = {
    leftLeg: [
      [llX, hipY],
      [llX - 2, footY],
    ],
    rightLeg: [
      [rlX, hipY],
      [rlX + 2, footY],
    ],
  };

  if (pose === "acenando") {
    const wave = Math.sin(t * 9) * 18;
    return {
      leftArm: [
        [lsX, sY],
        [lsX - 10, sY + 56],
        [lsX - 12, sY + 112],
      ],
      rightArm: [
        [rsX, sY],
        [rsX + 34, sY - 24],
        [rsX + 52 + wave, sY - 82],
      ],
      ...straightLegs,
    };
  }

  if (pose === "andando") {
    const s = Math.sin(t * 6);
    const leftLift = Math.max(0, s) * 10;
    const rightLift = Math.max(0, -s) * 10;
    return {
      leftArm: [
        [lsX, sY],
        [lsX - 8 - s * 22, sY + 52],
        [lsX - 6 - s * 34, sY + 98],
      ],
      rightArm: [
        [rsX, sY],
        [rsX + 8 + s * 22, sY + 52],
        [rsX + 6 + s * 34, sY + 98],
      ],
      leftLeg: [
        [llX, hipY],
        [llX - s * 18 + 6, hipY + (footY - hipY) * 0.5 - leftLift * 0.5],
        [llX - s * 34, footY - leftLift],
      ],
      rightLeg: [
        [rlX, hipY],
        [rlX + s * 18 + 6, hipY + (footY - hipY) * 0.5 - rightLift * 0.5],
        [rlX + s * 34, footY - rightLift],
      ],
    };
  }

  if (pose === "apontando") {
    const pulse = Math.sin(t * 4) * 5;
    return {
      leftArm: [
        [lsX, sY],
        [lsX - 10, sY + 56],
        [lsX - 12, sY + 112],
      ],
      rightArm: [
        [rsX, sY],
        [rsX + 52, sY - 6],
        [rsX + 104 + pulse, sY - 12],
      ],
      ...straightLegs,
    };
  }

  if (pose === "comemorando") {
    const sway = Math.sin(t * 10) * 10;
    return {
      leftArm: [
        [lsX, sY],
        [lsX - 30, sY - 34],
        [lsX - 46 + sway, sY - 96],
      ],
      rightArm: [
        [rsX, sY],
        [rsX + 30, sY - 34],
        [rsX + 46 - sway, sY - 96],
      ],
      leftLeg: [
        [llX, hipY],
        [llX - 12, footY],
      ],
      rightLeg: [
        [rlX, hipY],
        [rlX + 12, footY],
      ],
    };
  }

  if (pose === "desespero") {
    const shake = Math.sin(t * 22) * 2.5;
    return {
      leftArm: [
        [lsX, sY],
        [lsX - 36, sY - 24],
        [cx - 32 + shake, sY - 82],
      ],
      rightArm: [
        [rsX, sY],
        [rsX + 36, sY - 24],
        [cx + 32 + shake, sY - 82],
      ],
      leftLeg: [
        [llX, hipY],
        [llX - 8, footY],
      ],
      rightLeg: [
        [rlX, hipY],
        [rlX + 8, footY],
      ],
    };
  }

  if (pose === "pensando") {
    return {
      leftArm: [
        [lsX, sY],
        [lsX - 28, sY + 46],
        [cx - 22, hipY - 34],
      ],
      rightArm: [
        [rsX, sY],
        [rsX + 28, sY + 26],
        [cx + 12, sY - 30],
      ],
      ...straightLegs,
    };
  }

  if (pose === "segurando") {
    return {
      leftArm: [
        [lsX, sY],
        [lsX - 10, sY + 56],
        [lsX - 12, sY + 112],
      ],
      rightArm: [
        [rsX, sY],
        [rsX + 28, sY + 18],
        [cx + 80, sY - 12],
      ],
      ...straightLegs,
    };
  }

  // parado (vista frontal, pose neutra em pé)
  return {
    leftArm: [
      [lsX, sY],
      [lsX - 10, sY + 56],
      [lsX - 12, sY + 114],
    ],
    rightArm: [
      [rsX, sY],
      [rsX + 10, sY + 56],
      [rsX + 12, sY + 114],
    ],
    ...straightLegs,
  };
}

export const POSES = Object.fromEntries(
  ["parado", "acenando", "andando", "apontando", "comemorando", "desespero", "pensando", "segurando"].map(
    (name) => [
      name,
      (ctx, cx, sY, hipY, t = 0, _p = 0, opts = {}) => {
        const strokeColor = opts.strokeColor ?? BRAND.ink;
        const fillColor = opts.bgColor ?? BRAND.light;
        const extColor = opts.extColor ?? fillColor;
        const baseY = opts.baseY ?? hipY + 195;
        drawLimbPair(ctx, getPoseJoints(name, cx, sY, hipY, t, baseY), strokeColor, fillColor, extColor);
      },
    ],
  ),
);

function drawEyes(ctx, cx, headY, rx = 11, ry = -2, radius = 3.2, t = 0) {
  const blinking = (t + 0.7) % 2.9 < 0.11;
  if (blinking) {
    ctx.lineWidth = 2.6;
    line(ctx, cx - rx - radius - 1, headY + ry, cx - rx + radius + 1, headY + ry);
    line(ctx, cx + rx - radius - 1, headY + ry, cx + rx + radius + 1, headY + ry);
    return;
  }
  ctx.fillStyle = ctx.strokeStyle;
  ctx.beginPath();
  ctx.arc(cx - rx, headY + ry, radius, 0, Math.PI * 2);
  ctx.arc(cx + rx, headY + ry, radius, 0, Math.PI * 2);
  ctx.fill();
}

function drawTalkMouth(ctx, cx, headY, mouth, yOffset = 14, maxRx = 8, maxRy = 6.5) {
  const rx = 4 + (maxRx - 4) * mouth;
  const ry = 1.6 + (maxRy - 1.6) * mouth;
  ctx.fillStyle = ctx.strokeStyle;
  ctx.beginPath();
  ctx.ellipse(cx, headY + yOffset, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export const EXPRESSOES = {
  neutro(ctx, cx, headY, t, mouth = 0) {
    drawEyes(ctx, cx, headY, 11, -2, 3.2, t);
    ctx.lineWidth = 2.6;
    // Sobrancelhas leves e expressivas
    ctx.beginPath();
    ctx.moveTo(cx - 17, headY - 12);
    ctx.quadraticCurveTo(cx - 11, headY - 15, cx - 5, headY - 12);
    ctx.moveTo(cx + 5, headY - 12);
    ctx.quadraticCurveTo(cx + 11, headY - 15, cx + 17, headY - 12);
    ctx.stroke();
    if (mouth > 0.14) return drawTalkMouth(ctx, cx, headY, mouth, 14, 8, 6);
    line(ctx, cx - 7, headY + 14, cx + 7, headY + 14);
  },

  feliz(ctx, cx, headY, t, mouth = 0) {
    drawEyes(ctx, cx, headY, 11, -2, 3.2, t);
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(cx - 17, headY - 13);
    ctx.quadraticCurveTo(cx - 11, headY - 17, cx - 5, headY - 13);
    ctx.moveTo(cx + 5, headY - 13);
    ctx.quadraticCurveTo(cx + 11, headY - 17, cx + 17, headY - 13);
    ctx.stroke();
    if (mouth > 0.14) return drawTalkMouth(ctx, cx, headY, mouth, 14, 9.5, 7);
    ctx.beginPath();
    ctx.arc(cx, headY + 9, 9.5, 0.18 * Math.PI, 0.82 * Math.PI);
    ctx.stroke();
  },

  euforico(ctx, cx, headY, t, mouth = 0) {
    ctx.lineWidth = 2.8;
    // Olhos em arco feliz
    ctx.beginPath();
    ctx.arc(cx - 11, headY + 1, 5.5, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + 11, headY + 1, 5.5, Math.PI, 0);
    ctx.stroke();
    // Sobrancelhas erguidas
    ctx.beginPath();
    ctx.moveTo(cx - 17, headY - 15);
    ctx.quadraticCurveTo(cx - 11, headY - 20, cx - 5, headY - 15);
    ctx.moveTo(cx + 5, headY - 15);
    ctx.quadraticCurveTo(cx + 11, headY - 20, cx + 17, headY - 15);
    ctx.stroke();
    if (mouth > 0.14) return drawTalkMouth(ctx, cx, headY, Math.max(0.5, mouth), 13, 11, 8.5);
    // Sorriso aberto
    ctx.fillStyle = ctx.strokeStyle;
    ctx.beginPath();
    ctx.arc(cx, headY + 9, 11, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
  },

  confiante(ctx, cx, headY, t, mouth = 0) {
    drawEyes(ctx, cx, headY, 11, -2, 3, t);
    ctx.lineWidth = 2.6;
    line(ctx, cx - 17, headY - 13, cx - 5, headY - 11);
    line(ctx, cx + 5, headY - 11, cx + 17, headY - 15);
    if (mouth > 0.14) return drawTalkMouth(ctx, cx + 1, headY, mouth, 14, 8, 6);
    ctx.beginPath();
    ctx.arc(cx + 1.5, headY + 8, 9, 0.15 * Math.PI, 0.72 * Math.PI);
    ctx.stroke();
  },

  triste(ctx, cx, headY, t, mouth = 0) {
    drawEyes(ctx, cx, headY, 11, -2, 3.2, t);
    ctx.lineWidth = 2.6;
    line(ctx, cx - 17, headY - 10, cx - 5, headY - 14);
    line(ctx, cx + 5, headY - 14, cx + 17, headY - 10);
    if (mouth > 0.14) return drawTalkMouth(ctx, cx, headY, mouth, 16, 7.5, 5.5);
    ctx.beginPath();
    ctx.arc(cx, headY + 21, 9, 1.2 * Math.PI, 1.8 * Math.PI);
    ctx.stroke();
  },

  preocupado(ctx, cx, headY, t, mouth = 0) {
    drawEyes(ctx, cx, headY, 11, -2, 3.2, t);
    ctx.lineWidth = 2.6;
    line(ctx, cx - 18, headY - 10, cx - 5, headY - 16);
    line(ctx, cx + 5, headY - 16, cx + 18, headY - 10);
    if (mouth > 0.14) return drawTalkMouth(ctx, cx, headY, mouth, 15, 7.5, 5.5);
    ctx.beginPath();
    ctx.moveTo(cx - 10, headY + 15);
    ctx.quadraticCurveTo(cx - 3.5, headY + 10.5, cx, headY + 15);
    ctx.quadraticCurveTo(cx + 3.5, headY + 19.5, cx + 10, headY + 15);
    ctx.stroke();
  },

  surpreso(ctx, cx, headY, t, mouth = 0) {
    drawEyes(ctx, cx, headY, 11, -3, 3.8, t);
    ctx.lineWidth = 2.6;
    line(ctx, cx - 17, headY - 16, cx - 5, headY - 19);
    line(ctx, cx + 5, headY - 19, cx + 17, headY - 16);
    if (mouth > 0.14) return drawTalkMouth(ctx, cx, headY, mouth, 14, 7, 8.5);
    ctx.beginPath();
    ctx.ellipse(cx, headY + 14, 6, 8, 0, 0, Math.PI * 2);
    ctx.stroke();
  },
};

export const ACESSORIOS = {
  cafe(ctx, { cx, sY, t }) {
    const x = cx + 82;
    const y = sY - 14;
    // Xícara
    ctx.fillStyle = BRAND.light;
    ctx.strokeStyle = BRAND.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(x - 16, y - 34, 32, 34, 6);
    ctx.fill();
    ctx.stroke();
    // Alça
    ctx.strokeStyle = BRAND.light;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(x + 16, y - 17, 9, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
    // Faixa de marca na xícara
    ctx.fillStyle = BRAND.accent;
    ctx.fillRect(x - 14, y - 22, 28, 8);
    // Vapor animado
    ctx.strokeStyle = BRAND.cyan;
    ctx.lineWidth = 2.8;
    ctx.lineCap = "round";
    const sway = Math.sin(t * 5) * 4;
    for (const dx of [-6, 6]) {
      ctx.beginPath();
      ctx.moveTo(x + dx, y - 40);
      ctx.quadraticCurveTo(x + dx + sway, y - 54, x + dx - sway, y - 66);
      ctx.stroke();
    }
  },

  oculos_escuros(ctx, { cx, headY }) {
    ctx.fillStyle = BRAND.ink;
    ctx.strokeStyle = BRAND.cyan;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(cx - 24, headY - 9, 20, 13, 4);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(cx + 4, headY - 9, 20, 13, 4);
    ctx.fill();
    ctx.stroke();
    // Reflexo sutil
    ctx.strokeStyle = "rgba(248, 250, 252, 0.7)";
    ctx.lineWidth = 1.8;
    line(ctx, cx - 20, headY - 5, cx - 14, headY - 1);
    line(ctx, cx + 8, headY - 5, cx + 14, headY - 1);
    ctx.strokeStyle = BRAND.ink;
    ctx.lineWidth = 2.8;
    line(ctx, cx - 4, headY - 3, cx + 4, headY - 3);
    line(ctx, cx - 32, headY - 4, cx - 24, headY - 4);
    line(ctx, cx + 24, headY - 4, cx + 32, headY - 4);
  },

  coroa(ctx, { cx, headY }) {
    const y = headY - 38;
    ctx.fillStyle = BRAND.accent;
    ctx.strokeStyle = BRAND.ink;
    ctx.lineWidth = 3;
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(cx - 24, y);
    ctx.lineTo(cx - 27, y - 28);
    ctx.lineTo(cx - 10, y - 12);
    ctx.lineTo(cx, y - 32);
    ctx.lineTo(cx + 10, y - 12);
    ctx.lineTo(cx + 27, y - 28);
    ctx.lineTo(cx + 24, y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  },

  sacola(ctx, { cx, sY }) {
    const x = cx + 82;
    const y = sY - 14;
    // Alça
    ctx.strokeStyle = BRAND.accent;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(x, y + 6, 12, Math.PI, 0);
    ctx.stroke();
    // Corpo da sacola
    ctx.fillStyle = "#f97316";
    ctx.strokeStyle = BRAND.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(x - 24, y + 6, 48, 52, 8);
    ctx.fill();
    ctx.stroke();
  },

  dinheiro(ctx, { cx, sY }) {
    const x = cx + 82;
    const y = sY - 14;
    ctx.fillStyle = BRAND.up;
    ctx.strokeStyle = BRAND.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(x - 26, y - 24, 52, 28, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#052e16";
    ctx.font = `bold 20px ${FONT_FAMILY}`;
    ctx.textAlign = "center";
    ctx.fillText("$", x, y - 3);
  },

  suor(ctx, { cx, headY, t }) {
    const dy = (t * 28) % 16;
    const x = cx + 36;
    const y = headY - 14 + dy;
    ctx.fillStyle = BRAND.cyan;
    ctx.strokeStyle = BRAND.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y - 12);
    ctx.quadraticCurveTo(x + 9, y + 2, x, y + 7);
    ctx.quadraticCurveTo(x - 9, y + 2, x, y - 12);
    ctx.fill();
    ctx.stroke();
  },

  interrogacao(ctx, { cx, headY, t }) {
    const floatY = Math.sin(t * 5) * 6;
    ctx.font = `bold 52px ${FONT_FAMILY}`;
    ctx.textAlign = "center";
    ctx.lineWidth = 6;
    ctx.lineJoin = "round";
    ctx.strokeStyle = BRAND.ink;
    ctx.strokeText("?", cx + 44, headY - 38 + floatY);
    ctx.fillStyle = BRAND.accent;
    ctx.fillText("?", cx + 44, headY - 38 + floatY);
  },

  celular(ctx, { cx, sY, t }) {
    const x = cx + 82;
    const y = sY - 14;
    ctx.fillStyle = BRAND.surfaceAlt;
    ctx.strokeStyle = BRAND.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(x - 16, y - 40, 32, 54, 6);
    ctx.fill();
    ctx.stroke();
    // Tela ativa + badge de notificação pulsando
    ctx.fillStyle = BRAND.cyan;
    ctx.beginPath();
    ctx.roundRect(x - 11, y - 34, 22, 36, 3);
    ctx.fill();
    ctx.fillStyle = BRAND.up;
    ctx.beginPath();
    ctx.arc(x + 14, y - 38, 6 + Math.sin(t * 8) * 1.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = BRAND.ink;
    ctx.lineWidth = 2;
    ctx.stroke();
  },

  notebook(ctx, { cx, sY }) {
    const x = cx + 86;
    const y = sY - 6;
    // Tela
    ctx.fillStyle = BRAND.surface;
    ctx.strokeStyle = BRAND.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(x - 30, y - 38, 60, 36, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = BRAND.cyan;
    ctx.fillRect(x - 23, y - 31, 46, 22);
    // Base/teclado
    ctx.fillStyle = BRAND.muted;
    ctx.beginPath();
    ctx.roundRect(x - 38, y - 2, 76, 10, 4);
    ctx.fill();
    ctx.stroke();
  },

  caixa_entrega(ctx, { cx, sY }) {
    const x = cx + 84;
    const y = sY - 8;
    ctx.fillStyle = "#d97706";
    ctx.strokeStyle = BRAND.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(x - 26, y - 24, 52, 46, 6);
    ctx.fill();
    ctx.stroke();
    // Fita adesiva
    ctx.fillStyle = BRAND.accent;
    ctx.fillRect(x - 6, y - 24, 12, 46);
    ctx.fillStyle = "rgba(15, 23, 42, 0.35)";
    ctx.fillRect(x - 24, y - 6, 48, 4);
  },
};

export const TEMAS = {
  neutro: { fundo: BRAND.bg, acento: BRAND.cyan, dark: true },
  alta: { fundo: BRAND.bg, acento: BRAND.up, dark: true },
  queda: { fundo: BRAND.bg, acento: BRAND.down, dark: true },
  alerta: { fundo: BRAND.bg, acento: BRAND.warn, dark: true },
  luxo: { fundo: BRAND.bg, acento: BRAND.purple, dark: true },
  dark: { fundo: BRAND.bg, acento: BRAND.accent, dark: true },
};

function isDarkColor(hex) {
  if (typeof hex !== "string" || !hex.startsWith("#")) return false;
  const raw = hex.slice(1);
  const full = raw.length === 3 ? raw.split("").map((c) => c + c).join("") : raw;
  if (full.length !== 6) return false;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return 0.299 * r + 0.587 * g + 0.114 * b < 110;
}

export function drawBackground(
  ctx,
  width,
  height,
  { fundo = BRAND.bg, acento = BRAND.cyan, dark = isDarkColor(fundo) } = {},
) {
  ctx.fillStyle = fundo;
  ctx.fillRect(0, 0, width, height);

  // Brilho radial sutil na cor de acento mantendo a mesma paleta-mãe Blueprint
  const glow = ctx.createRadialGradient(
    getSafeCenterX(width),
    height * 0.34,
    24,
    getSafeCenterX(width),
    height * 0.36,
    height * 0.56,
  );
  glow.addColorStop(0, hexToRgba(acento, dark ? 0.14 : 0.08));
  glow.addColorStop(1, hexToRgba(acento, 0));
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Grade técnica Blueprint (secundária + principal a cada 4 passos)
  const step = 48;
  ctx.lineWidth = 1;
  ctx.strokeStyle = dark ? "rgba(56, 189, 248, 0.09)" : "rgba(148, 136, 118, 0.12)";
  ctx.beginPath();
  for (let x = step; x < width; x += step) {
    if (x % (step * 4) === 0) continue;
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
  }
  for (let y = step; y < height; y += step) {
    if (y % (step * 4) === 0) continue;
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
  }
  ctx.stroke();

  if (dark) {
    ctx.strokeStyle = "rgba(56, 189, 248, 0.18)";
    ctx.beginPath();
    for (let x = step * 4; x < width; x += step * 4) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
    }
    for (let y = step * 4; y < height; y += step * 4) {
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }
    ctx.stroke();
  }

  // Cantoneiras mínimas estilo Blueprint enquadrando a SAFE_AREA
  const m = 18;
  const lx = SAFE_AREA.left;
  const rx = width - SAFE_AREA.right;
  const ty = SAFE_AREA.top - 10;
  const by = height - SAFE_AREA.bottom + 12;
  ctx.strokeStyle = dark ? "rgba(56, 189, 248, 0.3)" : "rgba(15, 23, 42, 0.2)";
  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(lx, ty + m); ctx.lineTo(lx, ty); ctx.lineTo(lx + m, ty);
  ctx.moveTo(rx - m, ty); ctx.lineTo(rx, ty); ctx.lineTo(rx, ty + m);
  ctx.moveTo(lx, by - m); ctx.lineTo(lx, by); ctx.lineTo(lx + m, by);
  ctx.moveTo(rx - m, by); ctx.lineTo(rx, by); ctx.lineTo(rx, by - m);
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
  grad.addColorStop(0, dark ? "rgba(11, 16, 32, 0)" : "rgba(250, 248, 245, 0)");
  grad.addColorStop(1, dark ? "rgba(2, 6, 23, 0.55)" : "rgba(15, 23, 42, 0.14)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);
}

export function drawProgressBar(ctx, width, progress, acento = BRAND.accent) {
  const h = 8;
  ctx.fillStyle = "rgba(148, 163, 184, 0.22)";
  ctx.fillRect(0, 0, width, h);
  const w = Math.max(0, Math.min(1, progress)) * width;
  ctx.fillStyle = acento;
  ctx.fillRect(0, 0, w, h);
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

function drawEmotionLines(ctx, cx, headY, { expressao, pose, t, acento, strokeColor }) {
  const isHappy = expressao === "euforico" || pose === "comemorando";
  const isStress = pose === "desespero" || expressao === "preocupado" || expressao === "triste";
  const isShock = expressao === "surpreso";
  if (!isHappy && !isStress && !isShock) return;

  ctx.save();
  ctx.lineCap = "round";

  if (isHappy) {
    // Partículas/raios de celebração ao redor da cabeça
    ctx.strokeStyle = acento;
    ctx.fillStyle = "#facc15";
    ctx.lineWidth = 4;
    for (let i = 0; i < 6; i++) {
      const ang = -Math.PI * 0.85 + (i / 5) * Math.PI * 0.7;
      const r1 = 62 + Math.sin(t * 10 + i) * 5;
      const r2 = r1 + 16;
      line(ctx, cx + Math.cos(ang) * r1, headY + Math.sin(ang) * r1, cx + Math.cos(ang) * r2, headY + Math.sin(ang) * r2);
    }
    for (let i = 0; i < 4; i++) {
      const ang = -Math.PI * 0.8 + i * 0.55 + Math.sin(t * 3) * 0.08;
      const dist = 84 + ((t * 45 + i * 19) % 28);
      ctx.beginPath();
      ctx.arc(cx + Math.cos(ang) * dist, headY + Math.sin(ang) * dist, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (isStress) {
    // Linhas de estresse/tremor em cima da cabeça
    const jitter = Math.sin(t * 28) * 3;
    ctx.strokeStyle = "#ef4444";
    ctx.lineWidth = 4;
    for (const dx of [-34, 0, 34]) {
      const topY = headY - 76 - Math.abs(dx) * 0.15;
      ctx.beginPath();
      ctx.moveTo(cx + dx + jitter, topY);
      ctx.lineTo(cx + dx - jitter, topY + 12);
      ctx.lineTo(cx + dx + jitter, topY + 22);
      ctx.stroke();
    }
  } else if (isShock) {
    // Raios curtos de surpresa (visíveis também no fundo escuro)
    ctx.strokeStyle = strokeColor === BRAND.ink ? BRAND.light : strokeColor;
    ctx.lineWidth = 4;
    for (const ang of [-Math.PI * 0.78, -Math.PI * 0.5, -Math.PI * 0.22]) {
      const r1 = 60 + Math.sin(t * 16) * 3;
      line(ctx, cx + Math.cos(ang) * r1, headY + Math.sin(ang) * r1, cx + Math.cos(ang) * (r1 + 15), headY + Math.sin(ang) * (r1 + 15));
    }
  }

  ctx.restore();
}

function drawTorsoAndShorts(ctx, cx, neckY, waistY, hipY, strokeColor, shortsFill = "#cbd5e1", shirtFill = BRAND.accent) {
  ctx.lineWidth = OUTLINE_W;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.strokeStyle = strokeColor;

  // Short simples em tom gelo Blueprint com cinto fino
  const shortsTop = waistY;
  const shortsBot = hipY + 14;
  ctx.fillStyle = shortsFill;
  ctx.beginPath();
  ctx.moveTo(cx - 21, shortsTop);
  ctx.lineTo(cx + 21, shortsTop);
  ctx.lineTo(cx + 24, shortsBot);
  ctx.lineTo(cx + 5, shortsBot);
  ctx.lineTo(cx, hipY - 12);
  ctx.lineTo(cx - 5, shortsBot);
  ctx.lineTo(cx - 24, shortsBot);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Linha fina de cinto na cintura
  ctx.lineWidth = 2.4;
  line(ctx, cx - 21.5, shortsTop + 6, cx + 21.5, shortsTop + 6);

  // Camiseta de manga curta na cor de marca (#facc15) com gola redonda
  const shY = neckY + 12;
  ctx.fillStyle = shirtFill;
  ctx.lineWidth = OUTLINE_W;
  ctx.beginPath();
  ctx.moveTo(cx - 12, shY - 2);
  ctx.lineTo(cx - 28, shY + 2);
  ctx.lineTo(cx - 35, shY + 24);
  ctx.lineTo(cx - 22, shY + 28);
  ctx.lineTo(cx - 20, waistY);
  ctx.lineTo(cx + 20, waistY);
  ctx.lineTo(cx + 22, shY + 28);
  ctx.lineTo(cx + 35, shY + 24);
  ctx.lineTo(cx + 28, shY + 2);
  ctx.lineTo(cx + 12, shY - 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Gola pequena redonda
  ctx.beginPath();
  ctx.arc(cx, shY - 2, 11, 0.08 * Math.PI, 0.92 * Math.PI);
  ctx.stroke();
}

function drawHeadWithHair(ctx, cx, headY, strokeColor, bgColor) {
  ctx.lineWidth = OUTLINE_W;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = strokeColor;
  ctx.fillStyle = bgColor;

  // Orelhas pequenas e redondas
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(cx + dir * 32, headY + 2, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Cabeça simples (oval leve, limpa)
  ctx.beginPath();
  ctx.ellipse(cx, headY, 32, 35, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Franja curta e bagunçada com poucas linhas curvas e limpas
  ctx.beginPath();
  ctx.moveTo(cx - 28, headY - 19);
  ctx.quadraticCurveTo(cx - 30, headY - 42, cx - 8, headY - 42);
  ctx.quadraticCurveTo(cx + 2, headY - 49, cx + 10, headY - 41);
  ctx.quadraticCurveTo(cx + 30, headY - 40, cx + 28, headY - 19);
  ctx.quadraticCurveTo(cx + 18, headY - 26, cx + 11, headY - 19);
  ctx.quadraticCurveTo(cx + 3, headY - 28, cx - 4, headY - 19);
  ctx.quadraticCurveTo(cx - 12, headY - 28, cx - 19, headY - 20);
  ctx.quadraticCurveTo(cx - 24, headY - 25, cx - 28, headY - 19);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Dois traços limpos no topo para leve movimento na franja
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(cx - 12, headY - 37);
  ctx.quadraticCurveTo(cx - 8, headY - 29, cx - 4, headY - 24);
  ctx.moveTo(cx + 6, headY - 36);
  ctx.quadraticCurveTo(cx + 10, headY - 29, cx + 13, headY - 24);
  ctx.stroke();
}

export function drawStickman(ctx, { pose = "parado", expressao = "neutro", acessorio, t = 0, p = 0, x = 360, baseY = 805, scale = 0.92, mouth = 0, acento = BRAND.cyan, dark = true }) {
  const walkX = pose === "andando" ? x - 110 + p * 220 : x;
  const shakeX = pose === "desespero" ? Math.sin(t * 28) * 3 : 0;
  const bob =
    pose === "andando"
      ? -Math.abs(Math.sin(t * 6)) * 10
      : pose === "comemorando"
        ? -Math.abs(Math.sin(t * 8)) * 18
        : 0;
  const breath = Math.sin(t * 2.8) * 2;

  // Ease-out suave (leve overshoot) + squash & stretch na entrada e comemoração
  const enterT = Math.min(1, t / 0.18);
  const c1 = 1.7;
  const c3 = c1 + 1;
  const easeOut = 1 + c3 * Math.pow(enterT - 1, 3) + c1 * Math.pow(enterT - 1, 2);
  const enterScale = (0.92 + 0.08 * easeOut) * scale;
  const squashY =
    1 -
    Math.sin(enterT * Math.PI) * 0.07 +
    (pose === "comemorando" ? Math.sin(t * 16) * 0.04 : 0);
  const scaleX = enterScale * (2 - squashY);
  const scaleY = enterScale * squashY;

  const cx = walkX + shakeX;
  const hipY = baseY - 175 + bob;
  const waistY = hipY - 34;
  const neckY = waistY - 94 + breath;
  const headY = neckY - 35;
  const sY = neckY + 26;
  // Sempre sólido/legível (sem efeito "raio-X"): branco com contorno escuro no Blueprint
  const strokeColor = BRAND.ink;
  const fillColor = BRAND.light;
  const extColor = dark ? BRAND.light : BRAND.ink;
  const emotionStroke = dark ? BRAND.cyan : BRAND.ink;

  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(scaleX, scaleY);
  ctx.translate(-cx, -baseY);

  // Membros sólidos (brancos com contorno escuro no dark para máximo contraste)
  const drawPose = POSES[pose] ?? POSES.parado;
  drawPose(ctx, cx, sY, hipY, t, p, { strokeColor, bgColor: fillColor, extColor, baseY });

  // Pescoço fino
  drawTubeLimb(ctx, [[cx, neckY + 12], [cx, headY + 28]], strokeColor, fillColor);

  // Camiseta assinatura da marca (#facc15) e short gelo (#cbd5e1)
  drawTorsoAndShorts(ctx, cx, neckY, waistY, hipY, strokeColor, "#cbd5e1", BRAND.accent);

  // Cabeça sólida clara com orelhas pequenas e franja curta bagunçada
  drawHeadWithHair(ctx, cx, headY, strokeColor, fillColor);

  // Expressão facial (sempre traço escuro dentro da cabeça branca)
  ctx.strokeStyle = BRAND.ink;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const drawFace = EXPRESSOES[expressao] ?? EXPRESSOES.neutro;
  drawFace(ctx, cx, headY, t, mouth);

  // Linhas/partículas de emoção
  drawEmotionLines(ctx, cx, headY, { expressao, pose, t, acento, strokeColor: emotionStroke });

  // Acessório opcional (cabeça, rosto ou mão)
  const drawAcc = acessorio && ACESSORIOS[acessorio];
  if (drawAcc) drawAcc(ctx, { cx, headY, sY, hipY, t, p });

  ctx.restore();
}

// --- Helpers de cenários ---

function drawChartBox(ctx, x, y, w, h, title, { acento = BRAND.cyan, border = BRAND.border } = {}) {
  drawPanel(ctx, x, y, w, h, { acento, border, fill: BRAND.surface });

  // Grade interna Blueprint
  ctx.strokeStyle = "rgba(56, 189, 248, 0.12)";
  ctx.lineWidth = 1.5;
  for (let i = 1; i < 4; i++) {
    const gy = y + (h / 4) * i;
    line(ctx, x + 8, gy, x + w - 8, gy);
  }
  for (let i = 1; i < 5; i++) {
    const gx = x + (w / 5) * i;
    line(ctx, gx, y + 8, gx, y + h - 8);
  }

  if (title) {
    ctx.fillStyle = acento;
    ctx.beginPath();
    ctx.arc(x + 26, y + 32, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = BRAND.light;
    ctx.font = `bold 24px ${FONT_FAMILY}`;
    ctx.textAlign = "left";
    ctx.fillText(title, x + 42, y + 40);
  }
}

function drawPolylineProgress(ctx, points, progress, color, lineWidth = 8, fillBaseY = null) {
  const totalSegs = points.length - 1;
  const target = Math.max(0, Math.min(1, progress)) * totalSegs;
  const fullSegs = Math.floor(target);
  const frac = target - fullSegs;

  const drawn = [points[0]];
  for (let i = 1; i <= fullSegs; i++) drawn.push(points[i]);
  let tip = points[Math.min(fullSegs, totalSegs)];
  if (fullSegs < totalSegs) {
    const a = points[fullSegs];
    const b = points[fullSegs + 1];
    tip = [a[0] + (b[0] - a[0]) * frac, a[1] + (b[1] - a[1]) * frac];
    drawn.push(tip);
  }

  if (fillBaseY !== null && drawn.length > 1) {
    ctx.save();
    ctx.fillStyle = hexToRgba(color, 0.14);
    ctx.beginPath();
    ctx.moveTo(drawn[0][0], fillBaseY);
    for (const [px, py] of drawn) ctx.lineTo(px, py);
    ctx.lineTo(tip[0], fillBaseY);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(drawn[0][0], drawn[0][1]);
  for (let i = 1; i < drawn.length; i++) ctx.lineTo(drawn[i][0], drawn[i][1]);
  ctx.stroke();

  // Halo + ponto ativo na ponta
  ctx.fillStyle = hexToRgba(color, 0.28);
  ctx.beginPath();
  ctx.arc(tip[0], tip[1], 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(tip[0], tip[1], 9, 0, Math.PI * 2);
  ctx.fill();
}

export function drawGround(ctx, width, y = 809, { dark = true, acento = BRAND.cyan } = {}) {
  ctx.strokeStyle = dark ? hexToRgba(acento, 0.45) : "rgba(148, 163, 184, 0.65)";
  ctx.lineWidth = 3.5;
  ctx.lineCap = "round";
  line(ctx, -200, y, width + 200, y);
}

function easeOutCubic(x) {
  const t = Math.max(0, Math.min(1, x));
  return 1 - Math.pow(1 - t, 3);
}

export const CENARIOS = {
  intro(ctx, t, p, width, _height, opts = {}) {
    const acento = opts.acento ?? BRAND.cyan;
    const floatY = Math.sin(t * 3) * 10;
    const cx = width / 2;
    const cy = 320 + floatY;

    // Anéis blueprint concêntricos atrás da moeda
    ctx.save();
    ctx.strokeStyle = hexToRgba(acento, 0.3);
    ctx.lineWidth = 2.5;
    ctx.setLineDash([10, 10]);
    ctx.beginPath();
    ctx.arc(cx, cy, 134, t * 0.4, t * 0.4 + Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = hexToRgba(acento, 0.1);
    ctx.beginPath();
    ctx.arc(cx, cy, 114, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Moeda marca-texto
    ctx.fillStyle = BRAND.accent;
    ctx.strokeStyle = BRAND.ink;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, 86, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = BRAND.ink;
    ctx.font = `bold 80px ${FONT_FAMILY}`;
    ctx.textAlign = "center";
    ctx.fillText("$", cx, cy + 28);

    if (opts.label) {
      ctx.fillStyle = BRAND.light;
      ctx.font = `bold 34px ${FONT_FAMILY}`;
      ctx.fillText(opts.label, cx, cy + 148);
    }
  },

  bolsa_alta(ctx, _t, p, _width, _height, opts = {}) {
    drawChartBox(ctx, 50, 120, 620, 380, opts.label ?? "ALTA", { acento: BRAND.up });
    const pts = [
      [90, 450],
      [200, 400],
      [300, 415],
      [410, 310],
      [510, 270],
      [620, 185],
    ];
    const prog = 0.15 + 0.85 * easeOutCubic(Math.min(1, p * 1.4));
    drawPolylineProgress(ctx, pts, prog, BRAND.up, 8, 476);
  },

  bolsa_queda(ctx, _t, p, _width, _height, opts = {}) {
    drawChartBox(ctx, 50, 120, 620, 380, opts.label ?? "QUEDA", { acento: BRAND.down });
    const pts = [
      [90, 195],
      [190, 185],
      [290, 250],
      [390, 235],
      [500, 390],
      [620, 460],
    ];
    const prog = 0.15 + 0.85 * easeOutCubic(Math.min(1, p * 1.4));
    drawPolylineProgress(ctx, pts, prog, BRAND.down, 8, 476);
  },

  mesa_trade(ctx, t, _p, _width, _height, opts = {}) {
    const acento = opts.acento ?? BRAND.cyan;
    // Mesa dark Blueprint
    ctx.fillStyle = BRAND.surfaceAlt;
    ctx.strokeStyle = BRAND.border;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(120, 430, 480, 24, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = BRAND.border;
    ctx.fillRect(154, 454, 22, 92);
    ctx.fillRect(544, 454, 22, 92);

    // Suporte e monitor
    ctx.fillStyle = BRAND.border;
    ctx.fillRect(344, 400, 32, 30);
    drawChartBox(ctx, 180, 165, 360, 235, opts.label ?? "AO VIVO", { acento });

    // Velas (candlesticks)
    const candles = [
      { x: 240, o: 335, c: 290, h: 270, l: 350 },
      { x: 298, o: 290, c: 325, h: 275, l: 340 },
      { x: 356, o: 325, c: 368, h: 310, l: 382 },
      { x: 414, o: 368, c: 332, h: 320, l: 376 },
      { x: 472, o: 332, c: 295 + Math.sin(t * 7) * 18, h: 278, l: 355 },
    ];
    for (const k of candles) {
      const up = k.c < k.o;
      const color = up ? BRAND.up : BRAND.down;
      ctx.strokeStyle = color;
      ctx.lineWidth = 4;
      line(ctx, k.x, k.h, k.x, k.l);
      ctx.fillStyle = color;
      const top = Math.min(k.o, k.c);
      ctx.beginPath();
      ctx.roundRect(k.x - 12, top, 24, Math.max(8, Math.abs(k.c - k.o)), 4);
      ctx.fill();
    }
  },

  montanha_russa(ctx, _t, p, _width, _height, opts = {}) {
    const acento = opts.acento ?? BRAND.cyan;
    drawChartBox(ctx, 50, 120, 620, 380, opts.label ?? "EVOLUÇÃO", { acento });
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
    const prog = 0.2 + 0.8 * easeOutCubic(Math.min(1, p * 1.4));
    drawPolylineProgress(ctx, pts, prog, BRAND.cyan, 7, 476);

    // Linha tracejada de tendência
    ctx.save();
    ctx.setLineDash([12, 10]);
    ctx.strokeStyle = BRAND.up;
    ctx.lineWidth = 4;
    line(ctx, 90, 430, 625, 180);
    ctx.restore();
  },

  cofre_moedas(ctx, _t, p, _width, _height, opts = {}) {
    const acento = opts.acento ?? BRAND.accent;
    drawPanel(ctx, 60, 115, 600, 415, { acento });
    const base = 500;
    const bars = [
      { x: 118, h: 95 },
      { x: 242, h: 155 },
      { x: 366, h: 225 },
      { x: 490, h: 300 },
    ];
    const grow = 0.2 + 0.8 * easeOutCubic(Math.min(1, p * 2.2));
    for (const b of bars) {
      const bh = b.h * grow;
      ctx.fillStyle = hexToRgba(BRAND.up, 0.9);
      ctx.strokeStyle = BRAND.ink;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(b.x, base - bh, 82, bh, 8);
      ctx.fill();
      ctx.stroke();

      // Moeda no topo da coluna
      ctx.fillStyle = BRAND.accent;
      ctx.strokeStyle = BRAND.ink;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(b.x + 41, base - bh - 34, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  },

  cafeteria(ctx, t, _p, width, _height, opts = {}) {
    const acento = opts.acento ?? BRAND.warn;
    drawPanel(ctx, 70, 110, 580, 420, { acento });
    // Placa
    ctx.fillStyle = BRAND.surfaceAlt;
    ctx.strokeStyle = acento;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(195, 134, 330, 68, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = BRAND.accent;
    ctx.font = `bold 38px ${FONT_FAMILY}`;
    ctx.textAlign = "center";
    ctx.fillText("CAFÉ", width / 2, 182);

    // Balcão
    ctx.fillStyle = "#92400e";
    ctx.strokeStyle = BRAND.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(120, 405, 480, 32, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#78350f";
    ctx.beginPath();
    ctx.roundRect(148, 437, 424, 72, 8);
    ctx.fill();
    ctx.stroke();

    // Xícara grande
    ctx.fillStyle = BRAND.light;
    ctx.strokeStyle = BRAND.ink;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(305, 305, 110, 100, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = BRAND.accent;
    ctx.fillRect(309, 342, 102, 22);
    ctx.strokeStyle = BRAND.light;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(415, 355, 25, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();

    // Vapor animado
    ctx.strokeStyle = BRAND.cyan;
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    const sway = Math.sin(t * 5) * 10;
    for (const x of [335, 360, 385]) {
      ctx.beginPath();
      ctx.moveTo(x, 289);
      ctx.quadraticCurveTo(x + sway, 256, x - sway, 224);
      ctx.stroke();
    }

    // Etiqueta x2
    ctx.fillStyle = BRAND.up;
    ctx.font = `bold 44px ${FONT_FAMILY}`;
    ctx.fillText("x2", 525, 338);
  },

  loja_tenis(ctx, t, _p, _width, _height, opts = {}) {
    const acento = opts.acento ?? BRAND.cyan;
    drawPanel(ctx, 80, 125, 560, 385, { acento });
    // Prateleira
    ctx.fillStyle = BRAND.border;
    ctx.beginPath();
    ctx.roundRect(130, 392, 460, 18, 6);
    ctx.fill();

    // Tênis estilizado
    const bounce = Math.sin(t * 4) * 5;
    ctx.fillStyle = BRAND.cyan;
    ctx.strokeStyle = BRAND.ink;
    ctx.lineWidth = 4;
    ctx.lineJoin = "round";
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

    // Sola clara + detalhe marca
    ctx.fillStyle = BRAND.light;
    ctx.beginPath();
    ctx.roundRect(222, 368 + bounce, 266, 17, 4);
    ctx.fill();
    ctx.fillStyle = BRAND.accent;
    ctx.fillRect(305, 326 + bounce, 64, 14);

    // Etiqueta de saldo
    ctx.fillStyle = BRAND.up;
    ctx.font = `bold 42px ${FONT_FAMILY}`;
    ctx.textAlign = "center";
    ctx.fillText("+$", 535, 232);
  },

  garagem_luxo(ctx, t, _p, _width, _height, opts = {}) {
    const acento = opts.acento ?? BRAND.purple;
    drawPanel(ctx, 60, 120, 600, 375, { acento });

    // Casa Blueprint estilizada (esquerda)
    ctx.fillStyle = BRAND.surfaceAlt;
    ctx.strokeStyle = BRAND.muted;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(96, 240, 215, 184, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = acento;
    ctx.strokeStyle = BRAND.ink;
    ctx.beginPath();
    ctx.moveTo(78, 244);
    ctx.lineTo(203, 152);
    ctx.lineTo(328, 244);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Janela acesa + porta
    ctx.fillStyle = BRAND.accent;
    ctx.beginPath();
    ctx.roundRect(124, 278, 48, 42, 6);
    ctx.fill();
    ctx.fillStyle = BRAND.border;
    ctx.beginPath();
    ctx.roundRect(198, 338, 56, 86, 6);
    ctx.fill();

    // Carro esportivo (direita)
    const drive = Math.sin(t * 4) * 6;
    ctx.fillStyle = BRAND.cyan;
    ctx.strokeStyle = BRAND.ink;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(355 + drive, 330, 250, 64, 12);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(395 + drive, 332);
    ctx.lineTo(440 + drive, 278);
    ctx.lineTo(540 + drive, 278);
    ctx.lineTo(580 + drive, 332);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Farol
    ctx.fillStyle = BRAND.accent;
    ctx.fillRect(584 + drive, 348, 16, 12);
    // Rodas
    for (const wx of [412 + drive, 554 + drive]) {
      ctx.fillStyle = BRAND.ink;
      ctx.beginPath();
      ctx.arc(wx, 396, 27, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = BRAND.muted;
      ctx.beginPath();
      ctx.arc(wx, 396, 12, 0, Math.PI * 2);
      ctx.fill();
    }

    // Piso Blueprint
    ctx.strokeStyle = hexToRgba(acento, 0.55);
    ctx.lineWidth = 3;
    line(ctx, 84, 428, 636, 428);
  },

  espaco_foguete(ctx, t, p, width) {
    drawPanel(ctx, 50, 115, 620, 405, { acento: BRAND.cyan, fill: "#070c1a" });

    // Órbitas tracejadas Blueprint
    ctx.save();
    ctx.strokeStyle = "rgba(56, 189, 248, 0.2)";
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 10]);
    ctx.beginPath();
    ctx.ellipse(width / 2, 340, 230, 120, -0.18, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Estrelas
    const stars = [
      [110, 170, 4, BRAND.light],
      [210, 260, 3.5, BRAND.cyan],
      [160, 390, 4, BRAND.light],
      [540, 190, 4, BRAND.light],
      [600, 320, 3.5, BRAND.accent],
      [490, 430, 4, BRAND.cyan],
      [320, 150, 3.5, BRAND.light],
    ];
    for (const [sx, sy, sr, col] of stars) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Foguete subindo
    const ry = 395 - p * 165;
    const rx = width / 2;
    // Chama
    ctx.fillStyle = t % 0.14 < 0.07 ? "#f97316" : BRAND.accent;
    ctx.beginPath();
    ctx.moveTo(rx - 22, ry + 55);
    ctx.lineTo(rx, ry + 112 + Math.sin(t * 24) * 10);
    ctx.lineTo(rx + 22, ry + 55);
    ctx.closePath();
    ctx.fill();
    // Corpo
    ctx.fillStyle = BRAND.light;
    ctx.strokeStyle = BRAND.ink;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(rx - 30, ry - 45, 60, 100, 8);
    ctx.fill();
    ctx.stroke();
    // Ponta
    ctx.fillStyle = BRAND.down;
    ctx.beginPath();
    ctx.moveTo(rx - 30, ry - 45);
    ctx.lineTo(rx, ry - 102);
    ctx.lineTo(rx + 30, ry - 45);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Janela
    ctx.fillStyle = BRAND.cyan;
    ctx.strokeStyle = BRAND.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(rx, ry - 5, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  },

  banco_alerta(ctx, t, _p, width, _height, opts = {}) {
    const acento = opts.acento ?? BRAND.accent;
    // Frontão dark Blueprint
    ctx.fillStyle = BRAND.surfaceAlt;
    ctx.strokeStyle = BRAND.muted;
    ctx.lineWidth = 3.5;
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(100, 232);
    ctx.lineTo(width / 2, 128);
    ctx.lineTo(620, 232);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Base do banco
    drawPanel(ctx, 120, 232, 480, 260, { acento, fill: BRAND.surface, border: BRAND.muted });

    // Colunas
    for (const cx of [174, 286, 398, 510]) {
      ctx.fillStyle = "#243252";
      ctx.strokeStyle = BRAND.muted;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(cx, 262, 36, 200, 6);
      ctx.fill();
      ctx.stroke();
    }

    // Triângulo de alerta piscando (alto contraste no dark)
    if (Math.floor(t * 5) % 2 === 0) {
      ctx.fillStyle = BRAND.accent;
      ctx.strokeStyle = BRAND.ink;
      ctx.lineWidth = 5;
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(width / 2, 260);
      ctx.lineTo(width / 2 - 76, 396);
      ctx.lineTo(width / 2 + 76, 396);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = BRAND.ink;
      ctx.font = `bold 74px ${FONT_FAMILY}`;
      ctx.textAlign = "center";
      ctx.fillText("!", width / 2, 382);
    }
  },

  erro_sistema(ctx, t, _p, width, _height, opts = {}) {
    const shake = Math.sin(t * 36) * 5;
    drawPanel(ctx, 90 + shake, 145, 540, 335, {
      acento: BRAND.down,
      fill: "#1e111a",
      border: BRAND.down,
      lineWidth: 4,
    });
    // Círculo com X
    ctx.fillStyle = BRAND.down;
    ctx.strokeStyle = BRAND.ink;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(width / 2 + shake, 272, 58, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = BRAND.light;
    ctx.lineWidth = 12;
    ctx.lineCap = "round";
    line(ctx, width / 2 - 24 + shake, 248, width / 2 + 24 + shake, 296);
    line(ctx, width / 2 + 24 + shake, 248, width / 2 - 24 + shake, 296);
    ctx.fillStyle = "#fca5a5";
    ctx.font = `bold 44px ${FONT_FAMILY}`;
    ctx.textAlign = "center";
    ctx.fillText(opts.label ?? "ERRO", width / 2 + shake, 392);
  },

  bolsa_fechada(ctx, t, _p, width, _height, opts = {}) {
    const acento = opts.acento ?? BRAND.cyan;
    // Fachada dark Blueprint da bolsa
    ctx.fillStyle = BRAND.surfaceAlt;
    ctx.strokeStyle = BRAND.muted;
    ctx.lineWidth = 3.5;
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(100, 210);
    ctx.lineTo(width / 2, 118);
    ctx.lineTo(620, 210);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    drawPanel(ctx, 120, 210, 480, 232, { acento, fill: BRAND.surface, border: BRAND.muted });

    // Letreiro apagado
    ctx.fillStyle = BRAND.bg;
    ctx.strokeStyle = BRAND.border;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(160, 230, 400, 56, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = BRAND.muted;
    ctx.font = `bold 32px ${FONT_FAMILY}`;
    ctx.textAlign = "center";
    ctx.fillText("BOLSA  $  ---", width / 2, 270);

    // Colunas
    for (const cx of [145, 225, 461, 541]) {
      ctx.fillStyle = "#243252";
      ctx.strokeStyle = BRAND.muted;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(cx, 300, 34, 134, 6);
      ctx.fill();
      ctx.stroke();
    }

    // Porta de aço fechada
    ctx.fillStyle = BRAND.ink;
    ctx.strokeStyle = BRAND.border;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(280, 302, 160, 134, 6);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = BRAND.border;
    ctx.lineWidth = 2.5;
    for (let ry = 322; ry < 430; ry += 18) {
      line(ctx, 282, ry, 438, ry);
    }

    // Faixa diagonal "FECHADA"
    const tilt = -0.09 + Math.sin(t * 2.5) * 0.015;
    ctx.save();
    ctx.translate(width / 2, 355);
    ctx.rotate(tilt);
    ctx.fillStyle = BRAND.down;
    ctx.strokeStyle = BRAND.ink;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(-130, -26, 260, 52, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = BRAND.light;
    ctx.font = `bold 34px ${FONT_FAMILY}`;
    ctx.textAlign = "center";
    ctx.fillText("FECHADA", 0, 12);
    ctx.restore();
  },

  freelance_notebook(ctx, t, p, width, _height, opts = {}) {
    const acento = opts.acento ?? BRAND.cyan;
    // Tela do notebook
    drawPanel(ctx, 110, 130, 500, 290, { acento, fill: BRAND.surface, border: BRAND.muted });
    ctx.fillStyle = BRAND.surfaceAlt;
    ctx.strokeStyle = BRAND.ink;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(70, 420, 580, 26, 8);
    ctx.fill();
    ctx.stroke();

    // Título e valor
    ctx.fillStyle = BRAND.light;
    ctx.font = `bold 26px ${FONT_FAMILY}`;
    ctx.textAlign = "left";
    ctx.fillText(opts.label ?? "FREELA", 145, 185);
    ctx.fillStyle = BRAND.up;
    ctx.font = `bold 42px ${FONT_FAMILY}`;
    ctx.textAlign = "right";
    ctx.fillText("+R$", 575, 192);

    // Linhas de tarefa + barra de progresso animada
    for (let i = 0; i < 3; i++) {
      const y = 228 + i * 42;
      ctx.fillStyle = "rgba(148, 163, 184, 0.25)";
      ctx.beginPath();
      ctx.roundRect(145, y, 290 - i * 45, 18, 6);
      ctx.fill();
      ctx.fillStyle = BRAND.up;
      ctx.beginPath();
      ctx.arc(556, y + 9, 10, 0, Math.PI * 2);
      ctx.fill();
    }
    const barW = 430;
    const fillW = barW * Math.max(0.18, Math.min(1, easeOutCubic(p * 1.4)));
    ctx.fillStyle = BRAND.bg;
    ctx.beginPath();
    ctx.roundRect(145, 366, barW, 20, 10);
    ctx.fill();
    ctx.fillStyle = acento;
    ctx.beginPath();
    ctx.roundRect(145, 366, fillW, 20, 10);
    ctx.fill();
  },

  delivery_app(ctx, t, p, width, _height, opts = {}) {
    const acento = opts.acento ?? BRAND.warn;
    drawPanel(ctx, 210, 105, 300, 425, { acento, radius: 28, fill: BRAND.surface });
    // Mapa / rota
    ctx.strokeStyle = "rgba(56, 189, 248, 0.16)";
    ctx.lineWidth = 2;
    for (let x = 250; x < 500; x += 44) line(ctx, x, 145, x, 410);
    for (let y = 175; y < 410; y += 44) line(ctx, 232, y, 488, y);

    const pts = [
      [260, 380],
      [310, 315],
      [395, 295],
      [455, 200],
    ];
    drawPolylineProgress(ctx, pts, 0.25 + 0.75 * easeOutCubic(p * 1.3), acento, 7);

    // Card inferior no app
    ctx.fillStyle = BRAND.surfaceAlt;
    ctx.strokeStyle = BRAND.border;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(236, 424, 248, 76, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = BRAND.light;
    ctx.font = `bold 24px ${FONT_FAMILY}`;
    ctx.textAlign = "left";
    ctx.fillText(opts.label ?? "CORRIDA", 254, 470);
    ctx.fillStyle = BRAND.up;
    ctx.font = `bold 28px ${FONT_FAMILY}`;
    ctx.textAlign = "right";
    ctx.fillText("+$", 468, 472);
  },

  vitrine_online(ctx, t, _p, width, _height, opts = {}) {
    const acento = opts.acento ?? BRAND.cyan;
    drawPanel(ctx, 80, 120, 560, 395, { acento });
    // Barra de navegador
    ctx.fillStyle = BRAND.surfaceAlt;
    ctx.beginPath();
    ctx.roundRect(104, 146, 512, 42, 10);
    ctx.fill();
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = [BRAND.down, BRAND.warn, BRAND.up][i];
      ctx.beginPath();
      ctx.arc(128 + i * 24, 167, 6.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = BRAND.muted;
    ctx.font = `bold 22px ${FONT_FAMILY}`;
    ctx.textAlign = "center";
    ctx.fillText(opts.label ?? "LOJA ONLINE", width / 2 + 24, 174);

    // Grade de produtos / pacotes
    const cards = [
      { x: 118, y: 222, c: "#d97706" },
      { x: 294, y: 222, c: BRAND.cyan },
      { x: 470, y: 222, c: BRAND.purple },
    ];
    cards.forEach((card, i) => {
      const lift = Math.sin(t * 4 + i * 1.4) * 5;
      drawPanel(ctx, card.x, card.y + lift, 134, 185, { fill: BRAND.surfaceAlt, border: BRAND.border });
      ctx.fillStyle = card.c;
      ctx.strokeStyle = BRAND.ink;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(card.x + 26, card.y + 30 + lift, 82, 74, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = BRAND.up;
      ctx.font = `bold 26px ${FONT_FAMILY}`;
      ctx.textAlign = "center";
      ctx.fillText("+R$", card.x + 67, card.y + 152 + lift);
    });

    // Badge de pedido
    ctx.fillStyle = BRAND.up;
    ctx.strokeStyle = BRAND.ink;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(245, 434, 230, 50, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#052e16";
    ctx.font = `bold 26px ${FONT_FAMILY}`;
    ctx.textAlign = "center";
    ctx.fillText("VENDA FEITA", width / 2, 468);
  },

  balanca_tempo_dinheiro(ctx, t, _p, width, _height, opts = {}) {
    const acento = opts.acento ?? BRAND.accent;
    drawPanel(ctx, 70, 120, 580, 395, { acento });
    const cx = width / 2;
    const tilt = Math.sin(t * 2.8) * 0.14;

    // Base e haste
    ctx.fillStyle = BRAND.border;
    ctx.beginPath();
    ctx.roundRect(cx - 84, 456, 168, 22, 8);
    ctx.fill();
    ctx.fillRect(cx - 10, 225, 20, 234);

    // Barra inclinável
    ctx.save();
    ctx.translate(cx, 232);
    ctx.rotate(tilt);
    ctx.strokeStyle = BRAND.light;
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    line(ctx, -185, 0, 185, 0);

    // Prato esquerdo: TEMPO (relógio)
    ctx.translate(-165, 92);
    ctx.rotate(-tilt);
    ctx.strokeStyle = BRAND.muted;
    ctx.lineWidth = 3;
    line(ctx, 0, -92, 0, -32);
    ctx.fillStyle = BRAND.surfaceAlt;
    ctx.strokeStyle = BRAND.cyan;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 12, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = BRAND.light;
    ctx.lineWidth = 4;
    line(ctx, 0, 12, 0, -14);
    line(ctx, 0, 12, 18, 18);
    ctx.restore();

    // Prato direito: DINHEIRO ($)
    ctx.save();
    ctx.translate(cx, 232);
    ctx.rotate(tilt);
    ctx.translate(165, 92);
    ctx.rotate(-tilt);
    ctx.strokeStyle = BRAND.muted;
    ctx.lineWidth = 3;
    line(ctx, 0, -92, 0, -32);
    ctx.fillStyle = BRAND.up;
    ctx.strokeStyle = BRAND.ink;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 12, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#052e16";
    ctx.font = `bold 44px ${FONT_FAMILY}`;
    ctx.textAlign = "center";
    ctx.fillText("$", 0, 27);
    ctx.restore();

    ctx.fillStyle = BRAND.light;
    ctx.font = `bold 28px ${FONT_FAMILY}`;
    ctx.textAlign = "center";
    ctx.fillText(opts.label ?? "TEMPO × RENDA", cx, 172);
  },

  notificacoes_pix(ctx, _t, p, width, _height, opts = {}) {
    const acento = opts.acento ?? BRAND.up;
    drawPanel(ctx, 90, 115, 540, 400, { acento });
    ctx.fillStyle = BRAND.light;
    ctx.font = `bold 26px ${FONT_FAMILY}`;
    ctx.textAlign = "center";
    ctx.fillText(opts.label ?? "ENTRADAS", width / 2, 166);

    const itens = [
      { titulo: "Pix recebido", valor: "+R$ 45" },
      { titulo: "Venda aprovada", valor: "+R$ 120" },
      { titulo: "Comissão caiu", valor: "+R$ 80" },
    ];
    itens.forEach((item, i) => {
      const reveal = easeOutBack(Math.max(0, Math.min(1, (p - i * 0.18) / 0.35)));
      if (reveal <= 0.02) return;
      const y = 200 + i * 96;
      ctx.save();
      ctx.translate(width / 2, y + 36);
      ctx.scale(0.8 + 0.2 * reveal, 0.8 + 0.2 * reveal);
      ctx.globalAlpha = Math.min(1, reveal);
      drawPanel(ctx, -226, -36, 452, 72, {
        fill: BRAND.surfaceAlt,
        border: acento,
        radius: 14,
      });
      ctx.fillStyle = acento;
      ctx.beginPath();
      ctx.arc(-186, 0, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = BRAND.ink;
      ctx.font = `bold 22px ${FONT_FAMILY}`;
      ctx.textAlign = "center";
      ctx.fillText("$", -186, 8);
      ctx.fillStyle = BRAND.light;
      ctx.font = `bold 24px ${FONT_FAMILY}`;
      ctx.textAlign = "left";
      ctx.fillText(item.titulo, -154, 8);
      ctx.fillStyle = acento;
      ctx.font = `bold 26px ${FONT_FAMILY}`;
      ctx.textAlign = "right";
      ctx.fillText(item.valor, 204, 9);
      ctx.restore();
    });
  },

  armadilha_renda(ctx, t, _p, width, _height, opts = {}) {
    const acento = opts.acento ?? BRAND.down;
    drawPanel(ctx, 80, 125, 560, 385, { acento, fill: "#1b1220", border: acento });
    ctx.fillStyle = BRAND.light;
    ctx.font = `bold 28px ${FONT_FAMILY}`;
    ctx.textAlign = "center";
    ctx.fillText(opts.label ?? "CONTA ESCONDIDA", width / 2, 178);

    // Barra grande (bruto) vs barra pequena (sobra líquida)
    const pulse = Math.sin(t * 6) * 4;
    ctx.fillStyle = BRAND.muted;
    ctx.font = `bold 22px ${FONT_FAMILY}`;
    ctx.textAlign = "left";
    ctx.fillText("BRUTO", 130, 248);
    ctx.fillStyle = BRAND.up;
    ctx.beginPath();
    ctx.roundRect(130, 260, 440, 46, 10);
    ctx.fill();

    ctx.fillStyle = BRAND.muted;
    ctx.fillText("CUSTOS / TEMPO", 130, 344);
    ctx.fillStyle = acento;
    ctx.beginPath();
    ctx.roundRect(130, 356, 330 + pulse, 46, 10);
    ctx.fill();

    ctx.fillStyle = BRAND.accent;
    ctx.font = `bold 34px ${FONT_FAMILY}`;
    ctx.textAlign = "center";
    ctx.fillText("SOBRA POUCO!", width / 2, 462);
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
  const padX = 26;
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
  const spaceW = Math.max(ctx.measureText(" ").width * 1.25, 14);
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

  // Evita palavra órfã no último chunk rebalanceando com o anterior
  if (chunks.length >= 2) {
    const last = chunks[chunks.length - 1];
    const prev = chunks[chunks.length - 2];
    if (last.length === 1 && prev.length >= 3) {
      last.unshift(prev.pop());
    }
  }

  const activeChunk =
    chunks.find((ch) => ch.some((item) => item.idx === activeIdx)) ?? chunks[chunks.length - 1];

  const lines = wrapWordsToLines(ctx, activeChunk, maxWidth, spaceW);
  const totalH = lines.length * lineHeight;
  const startY = height - SAFE_AREA.bottom - totalH + lineHeight / 2;

  lines.forEach((lineObj, li) => {
    const activeExtra = 6;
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
  const padX = 20;
  const padY = 12;
  const maxWidth = safeW - padX * 2 - 12;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.textBaseline = "middle";

  // Mantém o card compacto (prioriza 1 linha) para não cobrir o cenário principal
  let fontSize = 30;
  let lineHeight = 36;
  ctx.font = `bold ${fontSize}px ${FONT_FAMILY}`;
  if (ctx.measureText(label).width > maxWidth) {
    fontSize = 28;
    lineHeight = 34;
    ctx.font = `bold ${fontSize}px ${FONT_FAMILY}`;
    if (ctx.measureText(label).width > maxWidth) {
      fontSize = 26;
      lineHeight = 32;
      ctx.font = `bold ${fontSize}px ${FONT_FAMILY}`;
    }
  }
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
  const centerY = SAFE_AREA.top + cardH / 2;

  ctx.translate(safeCenterX, centerY);
  ctx.rotate(-0.012);
  ctx.scale(scale, scale);

  // Sombra neo-brutalista deslocada
  ctx.fillStyle = acento;
  ctx.beginPath();
  ctx.roundRect(-cardW / 2 + 6, -cardH / 2 + 6, cardW, cardH, 14);
  ctx.fill();

  // Corpo Blueprint de alto contraste
  ctx.fillStyle = BRAND.surface;
  ctx.strokeStyle = BRAND.accent;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(-cardW / 2, -cardH / 2, cardW, cardH, 14);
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
  ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
  ctx.beginPath();
  ctx.roundRect(-badgeW / 2 + 4, -badgeH / 2 + 5, badgeW, badgeH, 12);
  ctx.fill();

  // Corpo do carimbo com contraste automático no texto
  ctx.fillStyle = acento;
  ctx.strokeStyle = BRAND.ink;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(-badgeW / 2, -badgeH / 2, badgeW, badgeH, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = isDarkColor(acento) ? BRAND.light : BRAND.ink;
  ctx.fillText(label, 0, 1);

  ctx.restore();
}
