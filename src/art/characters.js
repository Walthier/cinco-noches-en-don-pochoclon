/**
 * Dibujo procedural de las 4 mascotas originales de "Don Pochoclón".
 * Cada personaje está en su propia función exportada para que puedas
 * reemplazarlo fácilmente por un sprite o imagen propia (`ctx.drawImage`).
 *
 * Sistema de coordenadas de cada función:
 *   - Origen (0, 0) = centro inferior (pies / base del personaje).
 *   - Altura de referencia = ~260 px (cabeza alrededor de y = -205).
 *   - Escala controlada por `opts.scale` y posición por `opts.x, opts.y`.
 */

import { drawRadialGlow, roundRect, safeFlicker } from './utils.js';

function drawEndoEye(ctx, x, y, r, pupilColor = 'rgb(255,42,60)', lookX = 0, lookY = 0, glow = true) {
  ctx.fillStyle = '#050406';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();

  // Anillo metálico hundido
  ctx.strokeStyle = '#3a323b';
  ctx.lineWidth = Math.max(1.2, r * 0.2);
  ctx.stroke();

  // Globo ocular sucio (muy tenue)
  ctx.fillStyle = '#251f24';
  ctx.beginPath();
  ctx.arc(x + lookX * r * 0.2, y + lookY * r * 0.2, r * 0.66, 0, Math.PI * 2);
  ctx.fill();

  // Pupila brillante diminuta
  const px = x + lookX * r * 0.34;
  const py = y + lookY * r * 0.34;
  if (glow) {
    drawRadialGlow(ctx, px, py, 0.5, r * 1.9, pupilColor.replace(')', ',0.45)').replace('rgb', 'rgba'), 'rgba(0,0,0,0)');
  }
  ctx.fillStyle = pupilColor;
  ctx.beginPath();
  ctx.arc(px, py, Math.max(1.6, r * 0.28), 0, Math.PI * 2);
  ctx.fill();
}

/**
 * 1. DON POLLO — Pollo mecánico gigante con cresta caída, delantal "DP" y pico articulado.
 */
export function drawDonPollo(ctx, opts = {}) {
  const {
    x = 0,
    y = 0,
    scale = 1,
    t = 0,
    jawOpen = 0,
    staring = true,
    silhouette = false,
    tilt = 0,
    glowEyes = true,
    flipX = 1,
  } = opts;

  const breath = Math.sin(t * 2.1) * 2.2;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * flipX, scale);
  ctx.rotate(tilt);

  const bodyCol = silhouette ? '#120f14' : '#cfc09b';
  const shadeCol = silhouette ? '#09070b' : '#8f7d58';
  const beakCol = silhouette ? '#1b1410' : '#d97706';
  const beakDark = silhouette ? '#0d0907' : '#8a4204';
  const combCol = silhouette ? '#1c0a0d' : '#9f1239';
  const apronCol = silhouette ? '#141218' : '#b8b1a3';

  // Sombra en el piso
  ctx.fillStyle = 'rgba(0,0,0,0.48)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 62, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  // Patas mecánicas
  ctx.strokeStyle = '#3b353c';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-24, -55);
  ctx.lineTo(-26, -6);
  ctx.moveTo(24, -55);
  ctx.lineTo(26, -6);
  ctx.stroke();

  // Pies naranja gastados
  ctx.fillStyle = beakDark;
  [-26, 26].forEach((fx) => {
    ctx.beginPath();
    ctx.ellipse(fx, -4, 18, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  // Alas / brazos articulados
  [-1, 1].forEach((side) => {
    ctx.save();
    ctx.translate(side * 56, -138 + breath);
    ctx.rotate(side * (0.22 + Math.sin(t * 1.4 + side) * 0.04));
    ctx.fillStyle = shadeCol;
    ctx.beginPath();
    ctx.ellipse(side * 10, 32, 19, 44, side * -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#241e22';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    // Articulación metálica del hombro
    ctx.fillStyle = '#2e2930';
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // Torso robusto
  ctx.fillStyle = bodyCol;
  ctx.beginPath();
  ctx.ellipse(0, -110 + breath, 58, 66, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#241e22';
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Sombreado lateral del torso
  if (!silhouette) {
    ctx.fillStyle = 'rgba(20, 12, 10, 0.28)';
    ctx.beginPath();
    ctx.ellipse(-26, -110 + breath, 28, 60, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Delantal manchado de pollería "DP"
  ctx.fillStyle = apronCol;
  roundRect(ctx, -38, -148 + breath, 76, 86, 12);
  ctx.fill();
  ctx.strokeStyle = '#332b29';
  ctx.lineWidth = 2;
  ctx.stroke();

  if (!silhouette) {
    // Manchas de grasa/óxido
    ctx.fillStyle = 'rgba(92, 52, 18, 0.32)';
    ctx.beginPath();
    ctx.arc(-15, -90 + breath, 12, 0, Math.PI * 2);
    ctx.arc(18, -108 + breath, 8, 0, Math.PI * 2);
    ctx.fill();

    // Letras "DP" (siempre al derecho aunque el personaje esté espejado)
    ctx.save();
    ctx.scale(flipX, 1);
    ctx.fillStyle = '#7f1d1d';
    ctx.font = '800 24px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('DP', 0, -105 + breath);
    ctx.restore();
  }

  // Moño rojo torcido
  ctx.fillStyle = combCol;
  ctx.save();
  ctx.translate(0, -162 + breath);
  ctx.rotate(0.08);
  ctx.beginPath();
  ctx.moveTo(-22, -9);
  ctx.lineTo(0, 0);
  ctx.lineTo(-22, 9);
  ctx.closePath();
  ctx.moveTo(22, -9);
  ctx.lineTo(0, 0);
  ctx.lineTo(22, 9);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Cuello de endoesqueleto
  ctx.fillStyle = '#242026';
  ctx.fillRect(-14, -182 + breath, 28, 22);

  // Cabeza
  ctx.save();
  ctx.translate(0, -210 + breath * 1.15);

  // Cresta roja caída (3 lóbulos)
  ctx.fillStyle = combCol;
  ctx.beginPath();
  ctx.ellipse(-18, -42, 11, 18, -0.35, 0, Math.PI * 2);
  ctx.ellipse(0, -49, 12, 22, 0.05, 0, Math.PI * 2);
  ctx.ellipse(19, -40, 11, 17, 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2a0910';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Cráneo principal
  ctx.fillStyle = bodyCol;
  ctx.beginPath();
  ctx.ellipse(0, 0, 44, 42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1e191f';
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Costura mecánica y grieta
  ctx.strokeStyle = 'rgba(20,16,20,0.45)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-40, 6);
  ctx.quadraticCurveTo(0, 18, 40, 6);
  ctx.moveTo(14, -36);
  ctx.lineTo(18, -20);
  ctx.lineTo(25, -14);
  ctx.stroke();

  // Barbilla roja bajo el pico
  ctx.fillStyle = combCol;
  ctx.beginPath();
  ctx.ellipse(-10, 34 + jawOpen * 12, 7, 11, 0.2, 0, Math.PI * 2);
  ctx.ellipse(10, 34 + jawOpen * 12, 7, 11, -0.2, 0, Math.PI * 2);
  ctx.fill();

  // Ojos hundidos con pupilas rojas
  const lx = staring ? 0 : Math.sin(t * 0.9) * 0.7;
  drawEndoEye(ctx, -17, -10, 11, 'rgb(255,46,59)', lx, 0, glowEyes);
  drawEndoEye(ctx, 17, -10, 11, 'rgb(255,46,59)', lx, 0, glowEyes);

  // Cejas pesadas caídas
  ctx.strokeStyle = '#3a2410';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(-30, -21);
  ctx.lineTo(-6, -24);
  ctx.moveTo(6, -24);
  ctx.lineTo(30, -20);
  ctx.stroke();

  // Interior oscuro del pico + dientes metálicos cuando abre
  if (jawOpen > 0.05) {
    ctx.fillStyle = '#070507';
    ctx.beginPath();
    ctx.ellipse(0, 18 + jawOpen * 10, 21, 8 + jawOpen * 15, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#cbd5e1';
    for (let i = -3; i <= 3; i++) {
      ctx.fillRect(i * 5.2 - 1.8, 12 + jawOpen * 2, 3.6, 5 + jawOpen * 3);
      ctx.fillRect(i * 5.2 - 1.8, 22 + jawOpen * 18, 3.6, 5);
    }
  }

  // Pico superior
  ctx.fillStyle = beakCol;
  ctx.beginPath();
  ctx.moveTo(0, 18);
  ctx.lineTo(-24, 6);
  ctx.quadraticCurveTo(0, -3, 24, 6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2b1603';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Pico inferior articulado
  ctx.fillStyle = beakDark;
  ctx.beginPath();
  ctx.moveTo(0, 32 + jawOpen * 22);
  ctx.lineTo(-19, 14 + jawOpen * 12);
  ctx.lineTo(19, 14 + jawOpen * 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
  ctx.restore();
}

/**
 * 2. CONO — Cono gigante de pochoclos a rayas rojas y crema con ojos asomando entre los granos.
 */
export function drawCono(ctx, opts = {}) {
  const {
    x = 0,
    y = 0,
    scale = 1,
    t = 0,
    jawOpen = 0,
    staring = true,
    silhouette = false,
    tilt = 0,
    glowEyes = true,
  } = opts;

  const rattle = Math.sin(t * 4.5) * 1.1;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(tilt);

  ctx.fillStyle = 'rgba(0,0,0,0.48)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 56, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  // Piernas tubulares metálicas
  ctx.strokeStyle = '#332e36';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(-20, -48);
  ctx.lineTo(-22, -4);
  ctx.moveTo(20, -48);
  ctx.lineTo(22, -4);
  ctx.stroke();

  // Brazos de cable flexible
  [-1, 1].forEach((side) => {
    ctx.strokeStyle = '#3c363e';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(side * 48, -142);
    ctx.quadraticCurveTo(side * 84, -120, side * 66, -74 + Math.sin(t * 2.4 + side) * 4);
    ctx.stroke();
    // Guante / pinza
    ctx.fillStyle = silhouette ? '#171419' : '#c9bfa6';
    ctx.beginPath();
    ctx.arc(side * 66, -72 + Math.sin(t * 2.4 + side) * 4, 11, 0, Math.PI * 2);
    ctx.fill();
  });

  // Cuerpo de cono / balde a rayas
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-58, -172);
  ctx.lineTo(58, -172);
  ctx.lineTo(38, -44);
  ctx.lineTo(-38, -44);
  ctx.closePath();
  ctx.fillStyle = silhouette ? '#130e13' : '#dfd2b5';
  ctx.fill();

  if (!silhouette) {
    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#9e1c26';
    for (let i = -3; i <= 3; i += 2) {
      ctx.beginPath();
      ctx.moveTo(i * 19 - 9, -176);
      ctx.lineTo(i * 19 + 9, -176);
      ctx.lineTo(i * 12.5 + 6, -40);
      ctx.lineTo(i * 12.5 - 6, -40);
      ctx.closePath();
      ctx.fill();
    }
    // Suciedad inferior
    const grime = ctx.createLinearGradient(0, -172, 0, -44);
    grime.addColorStop(0, 'rgba(0,0,0,0.2)');
    grime.addColorStop(1, 'rgba(10,6,6,0.58)');
    ctx.fillStyle = grime;
    ctx.fillRect(-62, -175, 124, 136);
    ctx.restore();
  }

  ctx.beginPath();
  ctx.moveTo(-58, -172);
  ctx.lineTo(58, -172);
  ctx.lineTo(38, -44);
  ctx.lineTo(-38, -44);
  ctx.closePath();
  ctx.strokeStyle = '#1f161a';
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Ranura / sonrisa metálica dentada en el frente del cono
  const mouthH = 12 + jawOpen * 26;
  ctx.fillStyle = '#070507';
  roundRect(ctx, -28, -126 - jawOpen * 4, 56, mouthH, 6);
  ctx.fill();
  ctx.fillStyle = '#d4c9ad';
  for (let i = -2; i <= 2; i++) {
    ctx.fillRect(i * 10 - 3, -126 - jawOpen * 4, 6, 6);
    if (jawOpen > 0.15) ctx.fillRect(i * 10 - 3, -126 + mouthH - 6 - jawOpen * 4, 6, 6);
  }
  ctx.restore();

  // Borde metálico superior del balde
  ctx.fillStyle = silhouette ? '#1d181e' : '#b89a5b';
  roundRect(ctx, -64, -184, 128, 16, 8);
  ctx.fill();
  ctx.strokeStyle = '#1d1514';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Corona desbordante de pochoclos
  const puffs = [
    [-44, -196, 22], [-22, -214, 24], [0, -222, 26], [24, -212, 24], [44, -195, 22],
    [-30, -188, 19], [30, -188, 19], [0, -200, 22], [-12, -230, 17], [14, -228, 18],
  ];
  puffs.forEach(([px, py, pr], i) => {
    ctx.fillStyle = silhouette ? '#161317' : i % 3 === 0 ? '#d7b25c' : '#e7d5a1';
    ctx.beginPath();
    ctx.arc(px + (i % 2 === 0 ? rattle : -rattle) * 0.3, py, pr, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#332515';
    ctx.lineWidth = 2;
    ctx.stroke();
  });

  // Hueco oscuro dentro de los pochoclos con ojos mirando fijo
  ctx.fillStyle = '#060406';
  ctx.beginPath();
  ctx.ellipse(0, -198, 34, 15, 0, 0, Math.PI * 2);
  ctx.fill();

  const lx = staring ? 0 : Math.cos(t * 1.1) * 0.6;
  drawEndoEye(ctx, -16, -198, 9.5, 'rgb(255,196,46)', lx, 0, glowEyes);
  drawEndoEye(ctx, 16, -198, 9.5, 'rgb(255,196,46)', lx, 0, glowEyes);

  ctx.restore();
}

/**
 * 3. CHEDDAR — Salsa cheddar hirviendo con ojos grandes y chorreantes.
 *    TODO: reemplazar silueta/placeholder procedural por arte final (ej. public/img/characters/cheddar.png)
 */
export function drawCheddar(ctx, opts = {}) {
  const {
    x = 0,
    y = 0,
    scale = 1,
    t = 0,
    jawOpen = 0,
    hiding = 0,
    silhouette = false,
    glowEyes = true,
  } = opts;

  const squashY = 1 - hiding * 0.62;
  const stretchX = 1 + hiding * 0.35;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * stretchX, scale * squashY);

  const cheese = silhouette ? '#1c1208' : '#f59e0b';
  const cheeseDark = silhouette ? '#100a04' : '#b45309';

  // Charco viscoso en la base
  ctx.fillStyle = cheeseDark;
  ctx.beginPath();
  ctx.ellipse(0, -2, 74 + Math.sin(t * 2.6) * 4, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  // Base metálica oxidada de dispensador
  ctx.fillStyle = '#2b2d34';
  roundRect(ctx, -46, -112, 92, 108, 12);
  ctx.fill();
  ctx.strokeStyle = '#141519';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Masa espesa de queso cheddar desbordando
  ctx.fillStyle = cheese;
  ctx.beginPath();
  ctx.moveTo(-56, -108);
  ctx.bezierCurveTo(-64, -182, -26, -214, 0, -212 + Math.sin(t * 3.1) * 3);
  ctx.bezierCurveTo(28, -214, 64, -180, 56, -108);
  // Gotas animadas
  ctx.lineTo(44, -68 + Math.sin(t * 2.2) * 8);
  ctx.quadraticCurveTo(36, -54, 28, -74);
  ctx.lineTo(14, -52 + Math.cos(t * 2.8) * 10);
  ctx.quadraticCurveTo(4, -38, -6, -64);
  ctx.lineTo(-22, -46 + Math.sin(t * 3.4) * 9);
  ctx.quadraticCurveTo(-34, -34, -40, -68);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#451a03';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Brillos húmedos
  if (!silhouette) {
    ctx.fillStyle = 'rgba(255, 241, 180, 0.38)';
    ctx.beginPath();
    ctx.ellipse(-24, -168, 9, 20, -0.35, 0, Math.PI * 2);
    ctx.ellipse(26, -148, 5, 13, 0.25, 0, Math.PI * 2);
    ctx.fill();
  }

  // Boquilla / válvula superior torcida
  ctx.fillStyle = '#475569';
  ctx.save();
  ctx.translate(0, -214);
  ctx.rotate(-0.18);
  roundRect(ctx, -10, -22, 20, 24, 5);
  ctx.fill();
  ctx.fillRect(-16, -24, 32, 7);
  ctx.restore();

  // Dos ojos enormes y asimétricos (muy inquietantes)
  const twitch = Math.sin(t * 14) > 0.85 ? 2 : 0;
  drawEndoEye(ctx, -19, -152 + twitch, 14.5, 'rgb(255,244,214)', 0, 0.1, glowEyes);
  drawEndoEye(ctx, 20, -158 - twitch, 12.2, 'rgb(255,244,214)', -0.1, 0, glowEyes);

  // Boca goteante
  if (hiding < 0.7) {
    ctx.fillStyle = '#180902';
    ctx.beginPath();
    ctx.ellipse(0, -118 + jawOpen * 8, 22 + jawOpen * 10, 7 + jawOpen * 18, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * 4. EL CASCARÓN — Cuarta mascota misteriosa (aparece desde Noche 3).
 *    Prototipo alto, delgado y agrietado: solo se mueve cuando no lo mirás.
 */
export function drawElCascaron(ctx, opts = {}) {
  const {
    x = 0,
    y = 0,
    scale = 1,
    t = 0,
    jawOpen = 0,
    frozen = false,
    silhouette = false,
    tilt = 0.08,
    glowEyes = true,
  } = opts;

  const jitter = frozen ? 0 : Math.sin(t * 22) * 0.6;
  const shell = silhouette ? '#15151a' : '#d6d3cb';
  const shellCrack = '#111015';

  ctx.save();
  ctx.translate(x + jitter, y);
  ctx.scale(scale, scale);
  ctx.rotate(tilt);

  ctx.fillStyle = 'rgba(0,0,0,0.52)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 48, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Endoesqueleto alto y huesudo
  ctx.strokeStyle = '#25262e';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-14, -95);
  ctx.lineTo(-18, -4);
  ctx.moveTo(14, -95);
  ctx.lineTo(18, -4);
  ctx.moveTo(0, -195);
  ctx.lineTo(0, -90);
  ctx.stroke();

  // Brazos alargados con dedos afilados
  [-1, 1].forEach((side) => {
    ctx.strokeStyle = '#25262e';
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(side * 34, -178);
    ctx.lineTo(side * 66, -124);
    ctx.lineTo(side * 58, -56);
    ctx.stroke();
    // Dedos metálicos
    ctx.lineWidth = 2.4;
    for (let f = -1; f <= 1; f++) {
      ctx.beginPath();
      ctx.moveTo(side * 58, -56);
      ctx.lineTo(side * 58 + f * 7, -36);
      ctx.stroke();
    }
  });

  // Torso de cáscara rota
  ctx.fillStyle = shell;
  ctx.beginPath();
  ctx.ellipse(0, -140, 36, 52, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = shellCrack;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Hueco negro irregular en el pecho con cables
  ctx.fillStyle = '#070609';
  ctx.beginPath();
  ctx.moveTo(-18, -162);
  ctx.lineTo(12, -154);
  ctx.lineTo(20, -126);
  ctx.lineTo(-8, -114);
  ctx.lineTo(-22, -138);
  ctx.closePath();
  ctx.fill();

  // Cabeza ovalada de huevo agrietado
  ctx.save();
  ctx.translate(0, -222);
  ctx.fillStyle = shell;
  ctx.beginPath();
  ctx.ellipse(0, 0, 34, 48, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = shellCrack;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Grieta diagonal profunda atravesando toda la máscara
  ctx.strokeStyle = '#0a090d';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-14, -44);
  ctx.lineTo(-4, -22);
  ctx.lineTo(-10, -4);
  ctx.lineTo(4, 16);
  ctx.lineTo(-2, 42);
  ctx.stroke();

  // Ojo izquierdo vacío y ojo derecho con brasa parpadeante
  ctx.fillStyle = '#040306';
  ctx.beginPath();
  ctx.ellipse(-13, -10, 8, 11, -0.1, 0, Math.PI * 2);
  ctx.fill();

  const emberOn = safeFlicker(t, 9, false, 0.35);
  drawEndoEye(ctx, 14, -10, 9.5, `rgb(255,${Math.floor(170 * emberOn)},65)`, 0, 0, glowEyes);

  // Sonrisa torcida tallada (se abre en un abismo en el susto)
  ctx.fillStyle = '#040306';
  ctx.beginPath();
  ctx.moveTo(-20, 14);
  ctx.quadraticCurveTo(0, 26 + jawOpen * 30, 20, 10);
  ctx.quadraticCurveTo(0, 18 - jawOpen * 6, -20, 14);
  ctx.fill();

  ctx.restore();
  ctx.restore();
}

/**
 * 5. SALERITO — Marioneta de hilos con forma de salero que vive en la pochoclera (CAM 07).
 *    Placeholder (silueta simple estilizada).
 *    TODO: reemplazar por arte final en public/img/characters/salerito.png
 */
export function drawSalerito(ctx, opts = {}) {
  const {
    x = 0,
    y = 0,
    scale = 1,
    t = 0,
    jawOpen = 0,
    silhouette = false,
    tilt = 0,
    glowEyes = true,
  } = opts;

  const sway = Math.sin(t * 2.2) * 0.05;
  const bodyFill = silhouette ? '#121216' : '#1b1d24';
  const glassStroke = silhouette ? '#27272e' : '#94a3b8';
  const capFill = silhouette ? '#1f2026' : '#64748b';

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(tilt + sway);

  // Hilos finos de marioneta bajando desde la cruceta superior
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.35)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-42, -285);
  ctx.lineTo(-48, -120);
  ctx.moveTo(42, -285);
  ctx.lineTo(48, -120);
  ctx.moveTo(0, -295);
  ctx.lineTo(0, -238);
  ctx.stroke();

  // Cruceta de madera superior
  ctx.strokeStyle = '#5c3b24';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-46, -285);
  ctx.lineTo(46, -285);
  ctx.stroke();

  // Piernas delgadas colgantes de marioneta
  ctx.strokeStyle = '#14151a';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-16, -72);
  ctx.lineTo(-22, -6);
  ctx.moveTo(16, -72);
  ctx.lineTo(22, -6);
  ctx.stroke();

  // Brazos articulados con hilos
  [-1, 1].forEach((side) => {
    ctx.strokeStyle = '#181920';
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(side * 30, -155);
    ctx.lineTo(side * 54, -126);
    ctx.lineTo(side * 46, -84);
    ctx.stroke();
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.arc(side * 54, -126, 4.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // Cuerpo de salero acanalado (silueta simple)
  ctx.fillStyle = bodyFill;
  ctx.beginPath();
  ctx.moveTo(-30, -172);
  ctx.lineTo(30, -172);
  ctx.lineTo(38, -72);
  ctx.lineTo(-38, -72);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = glassStroke;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Estrías verticales del frasco + "sal" tenue en el fondo
  if (!silhouette) {
    ctx.fillStyle = 'rgba(241, 245, 249, 0.14)';
    ctx.fillRect(-33, -102, 66, 28);
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.2)';
    ctx.lineWidth = 1.4;
    [-16, 0, 16].forEach((lx) => {
      ctx.beginPath();
      ctx.moveTo(lx * 0.85, -168);
      ctx.lineTo(lx * 1.05, -76);
      ctx.stroke();
    });
  }

  // Cabeza: tapa metálica perforada de salero
  ctx.fillStyle = capFill;
  roundRect(ctx, -32, -236, 64, 64, 24);
  ctx.fill();
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Agujeritos superiores de la tapa de salero
  ctx.fillStyle = '#090a0e';
  [-14, 0, 14, -7, 7].forEach((hx, i) => {
    ctx.beginPath();
    ctx.arc(hx, i < 3 ? -224 : -214, 2.4, 0, Math.PI * 2);
    ctx.fill();
  });

  // Ojos de marioneta
  drawEndoEye(ctx, -13, -198, 8.5, 'rgb(250,204,21)', 0, 0, glowEyes);
  drawEndoEye(ctx, 13, -198, 8.5, 'rgb(250,204,21)', 0, 0, glowEyes);

  // Sonrisa cosida de marioneta
  ctx.fillStyle = '#060609';
  ctx.beginPath();
  ctx.ellipse(0, -182 + jawOpen * 5, 16, 4 + jawOpen * 12, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * 6. EL FUNDADOR — Aparición fantasma del pochoclo original del local (pálido y translúcido,
 *    ojos vacíos, caja a rayas desvanecida).
 *    Placeholder (silueta semitransparente).
 *    TODO: reemplazar por arte final en public/img/characters/fundador.png
 */
export function drawElFundador(ctx, opts = {}) {
  const {
    x = 0,
    y = 0,
    scale = 1,
    t = 0,
    jawOpen = 0,
    tilt = 0,
    alpha = 0.65,
    reduceFlicker = false,
  } = opts;

  const floatY = reduceFlicker ? 0 : Math.sin(t * 1.8) * 5;
  const shimmer = reduceFlicker ? 1 : 0.88 + 0.12 * Math.sin(t * 7.3);

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha * shimmer));
  ctx.translate(x, y + floatY);
  ctx.scale(scale, scale);
  ctx.rotate(tilt);

  // Halo espectral frío crema/blanco
  drawRadialGlow(ctx, 0, -140, 12, 130, 'rgba(235, 240, 245, 0.24)', 'rgba(180, 210, 230, 0)');

  // Cuerpo de caja de pochoclos clásica, pálida y desvanecida
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-56, -168);
  ctx.lineTo(56, -168);
  ctx.lineTo(36, -42);
  ctx.lineTo(-36, -42);
  ctx.closePath();
  const bodyGrad = ctx.createLinearGradient(0, -170, 0, -40);
  bodyGrad.addColorStop(0, 'rgba(246, 242, 232, 0.82)');
  bodyGrad.addColorStop(0.7, 'rgba(225, 222, 214, 0.56)');
  bodyGrad.addColorStop(1, 'rgba(200, 210, 220, 0.12)');
  ctx.fillStyle = bodyGrad;
  ctx.fill();

  // Rayas verticales desvanecidas (recuerdo gastado de la caja original)
  ctx.save();
  ctx.clip();
  ctx.fillStyle = 'rgba(195, 165, 165, 0.3)';
  for (let i = -3; i <= 3; i += 2) {
    ctx.beginPath();
    ctx.moveTo(i * 18 - 8, -174);
    ctx.lineTo(i * 18 + 8, -174);
    ctx.lineTo(i * 12 + 5, -38);
    ctx.lineTo(i * 12 - 5, -38);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  ctx.strokeStyle = 'rgba(240, 244, 248, 0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Boca vacía oscura (solo se abre en el susto)
  ctx.fillStyle = 'rgba(5, 6, 10, 0.88)';
  roundRect(ctx, -22, -118 - jawOpen * 5, 44, 8 + jawOpen * 26, 6);
  ctx.fill();
  ctx.restore();

  // Borde desvanecido superior
  ctx.fillStyle = 'rgba(244, 240, 228, 0.7)';
  roundRect(ctx, -62, -180, 124, 14, 7);
  ctx.fill();

  // Corona pálida de pochoclos fantasmales
  const puffs = [
    [-40, -194, 20], [-18, -210, 22], [2, -218, 24], [24, -208, 22], [42, -192, 19],
    [-26, -186, 17], [26, -186, 17], [0, -198, 20],
  ];
  puffs.forEach(([px, py, pr]) => {
    ctx.fillStyle = 'rgba(246, 243, 234, 0.78)';
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(190, 204, 216, 0.35)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  });

  // Ojos completamente vacíos (cuencas negras huecas sin pupilas)
  ctx.fillStyle = 'rgba(4, 5, 8, 0.94)';
  ctx.beginPath();
  ctx.ellipse(-18, -196, 10, 12, -0.08, 0, Math.PI * 2);
  ctx.ellipse(18, -196, 10, 12, 0.08, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawCharacter(ctx, id, opts) {
  switch (id) {
    case 'pollo':
      return drawDonPollo(ctx, opts);
    case 'cono':
      return drawCono(ctx, opts);
    case 'cheddar':
      return drawCheddar(ctx, opts);
    case 'cascaron':
      return drawElCascaron(ctx, opts);
    case 'salerito':
      return drawSalerito(ctx, opts);
    case 'fundador':
      return drawElFundador(ctx, opts);
    default:
      return null;
  }
}

/**
 * Animación del susto final a pantalla completa (respeta reduceFlicker).
 */
export function drawJumpscare(ctx, w, h, whoId, progress, reduceFlicker = false) {
  const ease = 1 - Math.pow(1 - Math.min(1, progress * 2.2), 3);
  const shakeAmt = reduceFlicker ? 6 : 22 * (1 - progress * 0.35);
  const sx = Math.sin(progress * 95) * shakeAmt;
  const sy = Math.cos(progress * 112) * shakeAmt * 0.7;

  // Fondo oscuro con pulso rojo (sin flash blanco agresivo si reduceFlicker está activo)
  ctx.fillStyle = '#070204';
  ctx.fillRect(0, 0, w, h);

  if (!reduceFlicker && Math.sin(progress * 70) > 0.55) {
    ctx.fillStyle = 'rgba(185, 28, 28, 0.28)';
    ctx.fillRect(0, 0, w, h);
  } else {
    drawRadialGlow(ctx, w * 0.5, h * 0.45, 20, Math.max(w, h) * 0.65, 'rgba(140, 18, 24, 0.45)');
  }

  const baseScale = Math.max(w, h) / 260;
  const sc = baseScale * (0.95 + ease * 1.15);
  const headCenterOffset =
    whoId === 'cheddar'
      ? 160
      : whoId === 'cascaron'
      ? 215
      : whoId === 'salerito'
      ? 202
      : whoId === 'fundador'
      ? 198
      : 205;

  drawCharacter(ctx, whoId, {
    x: w * 0.5 + sx,
    y: h * 0.54 + headCenterOffset * sc + sy,
    scale: sc,
    t: progress * 10,
    jawOpen: 0.95,
    staring: true,
    alpha: 0.96,
    reduceFlicker,
    tilt: Math.sin(progress * 52) * (reduceFlicker ? 0.04 : 0.14),
    glowEyes: true,
  });
}

/**
 * Fondo animado del menú principal: primer plano inquietante de Don Pollo en la penumbra.
 */
export function drawMenuBackdrop(ctx, w, h, t, reduceFlicker = false) {
  ctx.fillStyle = '#050407';
  ctx.fillRect(0, 0, w, h);

  const flick = safeFlicker(t, 4, reduceFlicker, 0.42);

  // Luz roja/ámbar lateral tenue
  const focusX = w > 760 ? w * 0.72 : w * 0.52;
  const focusY = h * 0.46;
  drawRadialGlow(
    ctx,
    focusX,
    focusY,
    20,
    Math.max(w, h) * 0.62,
    `rgba(165, 24, 30, ${(0.28 * flick).toFixed(3)})`,
    'rgba(5,4,7,0)'
  );
  drawRadialGlow(
    ctx,
    focusX - 40,
    focusY - 70,
    10,
    Math.max(w, h) * 0.34,
    `rgba(245, 158, 11, ${(0.12 * flick).toFixed(3)})`,
    'rgba(5,4,7,0)'
  );

  // Espasmo ocasional sutil de Don Pollo
  const twitchOn = !reduceFlicker && Math.sin(t * 1.9) * Math.sin(t * 11.3) > 0.88;
  const sc = Math.max(h / 290, w / 520);
  ctx.save();
  ctx.globalAlpha = 0.55 + 0.35 * flick;
  drawDonPollo(ctx, {
    x: focusX + (twitchOn ? 10 : 0),
    y: h * 0.5 + 195 * sc,
    scale: sc,
    t,
    jawOpen: twitchOn ? 0.55 : 0.08,
    staring: !twitchOn,
    tilt: twitchOn ? -0.14 : Math.sin(t * 0.5) * 0.03,
    glowEyes: true,
    flipX: w > 760 ? -1 : 1,
  });
  ctx.restore();

  // Motas de polvo flotando
  ctx.fillStyle = 'rgba(255, 224, 180, 0.16)';
  for (let i = 0; i < 24; i++) {
    const px = ((i * 97 + t * (8 + (i % 5) * 3)) % (w + 40)) - 20;
    const py = ((i * 61 + Math.sin(t * 0.7 + i) * 28) % h + h) % h;
    ctx.fillRect(px, py, 2, 2);
  }
}
