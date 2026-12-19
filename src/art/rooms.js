/**
 * Dibujo procedural de las 9 salas de cámaras de seguridad.
 * Cada sala tiene su propia función exportada para que puedas reemplazarla
 * por un fondo o ilustración propia (`ctx.drawImage`) cuando quieras.
 */

import { drawCharacter } from './characters.js';
import { drawFilmGrain, drawRadialGlow, drawVignette, roundRect, safeFlicker } from './utils.js';

function drawCheckeredFloor(ctx, w, h, horizonY, dark = '#121514', light = '#272d2b') {
  const rows = 6;
  const cols = 10;
  for (let r = 0; r < rows; r++) {
    const t0 = Math.pow(r / rows, 1.45);
    const t1 = Math.pow((r + 1) / rows, 1.45);
    const y0 = horizonY + (h - horizonY) * t0;
    const y1 = horizonY + (h - horizonY) * t1;
    const spread0 = 0.55 + t0 * 1.1;
    const spread1 = 0.55 + t1 * 1.1;
    for (let c = 0; c < cols; c++) {
      const f0 = c / cols - 0.5;
      const f1 = (c + 1) / cols - 0.5;
      ctx.fillStyle = (r + c) % 2 === 0 ? dark : light;
      ctx.beginPath();
      ctx.moveTo(w * 0.5 + f0 * w * spread0, y0);
      ctx.lineTo(w * 0.5 + f1 * w * spread0, y0);
      ctx.lineTo(w * 0.5 + f1 * w * spread1, y1);
      ctx.lineTo(w * 0.5 + f0 * w * spread1, y1);
      ctx.closePath();
      ctx.fill();
    }
  }
}

function drawRoomAnimatronics(ctx, w, h, t, present, slots) {
  const isPortrait = h > w * 1.15;
  present.forEach((a, idx) => {
    const slot = slots[Math.min(idx, slots.length - 1)];
    const unit = isPortrait ? Math.max(w / 440, h / 960) : Math.min(w / 640, h / 380);
    const py = isPortrait ? Math.min(slot.y, 0.67) : slot.y;
    const px = isPortrait ? 0.5 + (slot.x - 0.5) * 0.72 : slot.x;
    drawCharacter(ctx, a.id, {
      x: w * px,
      y: h * py,
      scale: unit * slot.s,
      t,
      staring: true,
      jawOpen: a.jawOpen || 0,
      hiding: a.hiding || 0,
      frozen: a.frozen || false,
      tilt: slot.tilt || 0,
      glowEyes: true,
    });
  });
}

/** CAM 01 — Escenario Principal */
export function drawCam1Escenario(ctx, w, h, t, present, reduceFlicker) {
  ctx.fillStyle = '#0c0d0e';
  ctx.fillRect(0, 0, w, h);

  // Cortinas pesadas de fondo
  const stripes = 14;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#1e1014' : '#2d151b';
    ctx.fillRect((i * w) / stripes, 0, w / stripes + 1, h * 0.72);
  }

  // Cartel de neón roto "DON POCHOCLÓN"
  const neon = safeFlicker(t, 2, reduceFlicker, 0.25);
  ctx.save();
  ctx.fillStyle = `rgba(245, 158, 11, ${(0.25 + 0.55 * neon).toFixed(2)})`;
  ctx.font = `800 ${Math.max(18, Math.round(w * 0.042))}px monospace`;
  ctx.textAlign = 'center';
  ctx.fillText('DON POCHOCLÓN', w * 0.5, h * 0.17);
  ctx.restore();

  // Tarima de madera
  ctx.fillStyle = '#241c17';
  ctx.fillRect(0, h * 0.68, w, h * 0.16);
  ctx.fillStyle = '#15100d';
  ctx.fillRect(0, h * 0.84, w, h * 0.16);
  ctx.strokeStyle = '#3c2e24';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.68);
  ctx.lineTo(w, h * 0.68);
  ctx.moveTo(0, h * 0.84);
  ctx.lineTo(w, h * 0.84);
  ctx.stroke();

  // Focos superiores
  const flick = safeFlicker(t, 1, reduceFlicker, 0.6);
  drawRadialGlow(ctx, w * 0.34, h * 0.42, 10, w * 0.32, `rgba(220,235,215,${(0.18 * flick).toFixed(3)})`);
  drawRadialGlow(ctx, w * 0.68, h * 0.42, 10, w * 0.32, `rgba(220,235,215,${(0.18 * flick).toFixed(3)})`);

  // Cortinas laterales abiertas
  ctx.fillStyle = '#14090c';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(w * 0.16, 0);
  ctx.quadraticCurveTo(w * 0.08, h * 0.4, w * 0.18, h * 0.72);
  ctx.lineTo(0, h * 0.72);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(w, 0);
  ctx.lineTo(w * 0.84, 0);
  ctx.quadraticCurveTo(w * 0.92, h * 0.4, w * 0.82, h * 0.72);
  ctx.lineTo(w, h * 0.72);
  ctx.closePath();
  ctx.fill();

  drawRoomAnimatronics(ctx, w, h, t, present, [
    { x: 0.36, y: 0.78, s: 0.92, tilt: -0.02 },
    { x: 0.66, y: 0.79, s: 0.88, tilt: 0.04 },
    { x: 0.51, y: 0.8, s: 0.82, tilt: 0 },
  ]);
}

/** CAM 02 — Salón Comedor */
export function drawCam2Comedor(ctx, w, h, t, present, reduceFlicker) {
  ctx.fillStyle = '#121515';
  ctx.fillRect(0, 0, w, h * 0.52);

  // Franja decorativa en la pared
  ctx.fillStyle = '#26171a';
  ctx.fillRect(0, h * 0.34, w, h * 0.05);

  // Banderines colgantes
  ctx.strokeStyle = '#363b39';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.12);
  ctx.quadraticCurveTo(w * 0.5, h * 0.25, w, h * 0.1);
  ctx.stroke();
  for (let i = 1; i < 10; i++) {
    const f = i / 10;
    const bx = w * f;
    const by = h * (0.11 + Math.sin(f * Math.PI) * 0.075);
    ctx.fillStyle = i % 2 === 0 ? '#4d2226' : '#574525';
    ctx.beginPath();
    ctx.moveTo(bx - 10, by);
    ctx.lineTo(bx + 10, by);
    ctx.lineTo(bx, by + 20);
    ctx.closePath();
    ctx.fill();
  }

  // Póster gastado
  ctx.fillStyle = '#1c201f';
  roundRect(ctx, w * 0.43, h * 0.14, w * 0.14, h * 0.22, 4);
  ctx.fill();
  ctx.strokeStyle = '#3f4744';
  ctx.stroke();

  drawCheckeredFloor(ctx, w, h, h * 0.52);

  // Mesas largas de pollería
  [
    [0.14, 0.58, 0.24, 0.08],
    [0.62, 0.58, 0.24, 0.08],
    [0.06, 0.78, 0.28, 0.1],
    [0.66, 0.78, 0.28, 0.1],
  ].forEach(([mx, my, mw, mh]) => {
    ctx.fillStyle = '#25292a';
    ctx.fillRect(w * mx, h * my, w * mw, h * mh);
    ctx.fillStyle = '#381e22';
    ctx.fillRect(w * mx, h * my, w * mw, h * mh * 0.35);
    ctx.strokeStyle = '#0e1011';
    ctx.strokeRect(w * mx, h * my, w * mw, h * mh);
  });

  const flick = safeFlicker(t, 5, reduceFlicker, 0.65);
  drawRadialGlow(ctx, w * 0.5, h * 0.46, 15, w * 0.45, `rgba(195,215,205,${(0.18 * flick).toFixed(3)})`);

  drawRoomAnimatronics(ctx, w, h, t, present, [
    { x: 0.48, y: 0.86, s: 0.9, tilt: 0.04 },
    { x: 0.26, y: 0.74, s: 0.72, tilt: -0.06 },
    { x: 0.74, y: 0.74, s: 0.72, tilt: 0.05 },
    { x: 0.56, y: 0.69, s: 0.62, tilt: -0.08 },
  ]);
}

/** CAM 03 — Cocina y Freidoras (cámara con fallas intermitentes de video) */
export function drawCam3Cocina(ctx, w, h, t, present, reduceFlicker) {
  ctx.fillStyle = '#131819';
  ctx.fillRect(0, 0, w, h);

  // Azulejos de cocina
  ctx.strokeStyle = 'rgba(130, 155, 150, 0.12)';
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 28) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h * 0.62);
    ctx.stroke();
  }
  for (let y = 0; y < h * 0.62; y += 22) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Campana extractora metálica
  ctx.fillStyle = '#252e30';
  ctx.beginPath();
  ctx.moveTo(w * 0.18, 0);
  ctx.lineTo(w * 0.82, 0);
  ctx.lineTo(w * 0.9, h * 0.24);
  ctx.lineTo(w * 0.1, h * 0.24);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#3d4a4d';
  ctx.stroke();

  // Mesadas y freidoras
  ctx.fillStyle = '#1e2526';
  ctx.fillRect(w * 0.08, h * 0.52, w * 0.84, h * 0.2);
  ctx.fillStyle = '#0e1314';
  ctx.fillRect(0, h * 0.68, w, h * 0.32);

  // Canastos / ollas colgantes
  ctx.strokeStyle = '#475559';
  ctx.lineWidth = 2;
  [0.24, 0.42, 0.62, 0.78].forEach((fx) => {
    ctx.beginPath();
    ctx.moveTo(w * fx, h * 0.24);
    ctx.lineTo(w * fx, h * 0.34);
    ctx.stroke();
    ctx.fillStyle = '#2d3739';
    ctx.beginPath();
    ctx.arc(w * fx, h * 0.38, 12, 0, Math.PI * 2);
    ctx.fill();
  });

  // Tubo fluorescente parpadeante
  const flick = safeFlicker(t, 11, reduceFlicker, 0.3);
  ctx.fillStyle = `rgba(210, 240, 225, ${(0.75 * flick).toFixed(2)})`;
  ctx.fillRect(w * 0.32, h * 0.25, w * 0.36, 5);
  drawRadialGlow(ctx, w * 0.5, h * 0.48, 10, w * 0.44, `rgba(200,235,215,${(0.2 * flick).toFixed(3)})`);

  drawRoomAnimatronics(ctx, w, h, t, present, [
    { x: 0.52, y: 0.9, s: 0.92, tilt: 0 },
    { x: 0.28, y: 0.84, s: 0.78, tilt: 0.04 },
  ]);
}

/** CAM 04 — Depósito de Maíz (guarida de El Cascarón) */
export function drawCam4Deposito(ctx, w, h, t, present, reduceFlicker) {
  ctx.fillStyle = '#0e0f10';
  ctx.fillRect(0, 0, w, h);

  // Estanterías laterales
  [0.03, 0.77].forEach((sx) => {
    ctx.fillStyle = '#1b1d1f';
    ctx.fillRect(w * sx, h * 0.14, w * 0.2, h * 0.72);
    for (let r = 0; r < 4; r++) {
      const sy = h * (0.24 + r * 0.16);
      ctx.fillStyle = '#33373a';
      ctx.fillRect(w * sx, sy, w * 0.2, 5);
      // Bolsas de maíz / cajas
      ctx.fillStyle = '#3d3428';
      roundRect(ctx, w * sx + 8, sy - 24, w * 0.08, 22, 6);
      ctx.fill();
      roundRect(ctx, w * sx + w * 0.1, sy - 20, w * 0.075, 18, 5);
      ctx.fill();
    }
  });

  // Piso de cemento
  ctx.fillStyle = '#151718';
  ctx.fillRect(0, h * 0.68, w, h * 0.32);

  // Rejilla de conducto de ventilación en la pared trasera
  ctx.fillStyle = '#08090a';
  roundRect(ctx, w * 0.58, h * 0.26, w * 0.14, h * 0.15, 4);
  ctx.fill();
  ctx.strokeStyle = '#394044';
  for (let i = 1; i <= 4; i++) {
    const vy = h * (0.26 + i * 0.03);
    ctx.beginPath();
    ctx.moveTo(w * 0.58, vy);
    ctx.lineTo(w * 0.72, vy);
    ctx.stroke();
  }

  // Foco desnudo fijo (cámara fija sin balanceo)
  const bx = w * 0.45;
  const by = h * 0.19;
  ctx.strokeStyle = '#2d3133';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(w * 0.45, 0);
  ctx.lineTo(bx, by);
  ctx.stroke();
  const flick = safeFlicker(t, 7, reduceFlicker, 0.75);
  ctx.fillStyle = `rgba(255, 228, 175, ${(0.8 * flick).toFixed(2)})`;
  ctx.beginPath();
  ctx.arc(bx, by + 4, 4, 0, Math.PI * 2);
  ctx.fill();
  drawRadialGlow(ctx, bx, by + 60, 10, w * 0.36, `rgba(255,215,155,${(0.2 * flick).toFixed(3)})`);

  // Caja / cápsula vacía o agrietada al fondo
  ctx.fillStyle = '#1b1917';
  roundRect(ctx, w * 0.33, h * 0.56, w * 0.22, h * 0.18, 4);
  ctx.fill();
  ctx.strokeStyle = '#403932';
  ctx.stroke();

  drawRoomAnimatronics(ctx, w, h, t, present, [
    { x: 0.44, y: 0.9, s: 0.96, tilt: 0.06 },
    { x: 0.65, y: 0.86, s: 0.84, tilt: -0.04 },
  ]);
}

function drawCorridorBase(ctx, w, h, t, side, reduceFlicker) {
  ctx.fillStyle = '#090a0b';
  ctx.fillRect(0, 0, w, h);

  // Paredes convergentes hacia el fondo del pasillo
  ctx.fillStyle = '#171a1b';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(w * 0.32, h * 0.22);
  ctx.lineTo(w * 0.32, h * 0.72);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#141718';
  ctx.beginPath();
  ctx.moveTo(w, 0);
  ctx.lineTo(w * 0.68, h * 0.22);
  ctx.lineTo(w * 0.68, h * 0.72);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  // Pared trasera (hacia el comedor)
  ctx.fillStyle = '#0d0f10';
  ctx.fillRect(w * 0.32, h * 0.22, w * 0.36, h * 0.5);

  // Piso
  drawCheckeredFloor(ctx, w, h, h * 0.72, '#0e1011', '#222728');

  // Franja de advertencia
  ctx.fillStyle = '#38191d';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.52);
  ctx.lineTo(w * 0.32, h * 0.48);
  ctx.lineTo(w * 0.32, h * 0.53);
  ctx.lineTo(0, h * 0.59);
  ctx.closePath();
  ctx.fill();

  // Luz roja de emergencia arriba
  const flick = safeFlicker(t, side === 'left' ? 13 : 19, reduceFlicker, 0.45);
  const lx = side === 'left' ? w * 0.24 : w * 0.76;
  ctx.fillStyle = `rgba(220, 38, 38, ${(0.85 * flick).toFixed(2)})`;
  roundRect(ctx, lx - 14, h * 0.14, 28, 12, 3);
  ctx.fill();
  drawRadialGlow(ctx, lx, h * 0.24, 6, w * 0.36, `rgba(220, 38, 38, ${(0.22 * flick).toFixed(3)})`);
}

/** CAM 05 — Pasillo Izquierdo */
export function drawCam5PasilloIzq(ctx, w, h, t, present, reduceFlicker) {
  drawCorridorBase(ctx, w, h, t, 'left', reduceFlicker);
  // Caños expuestos en la pared derecha del pasillo
  ctx.strokeStyle = '#2d3336';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(w * 0.88, 0);
  ctx.lineTo(w * 0.88, h);
  ctx.moveTo(w * 0.94, 0);
  ctx.lineTo(w * 0.94, h);
  ctx.stroke();

  drawRoomAnimatronics(ctx, w, h, t, present, [
    { x: 0.46, y: 0.95, s: 1.08, tilt: 0.05 },
    { x: 0.62, y: 0.82, s: 0.76, tilt: -0.05 },
  ]);
}

/** CAM 06 — Pasillo Derecho */
export function drawCam6PasilloDer(ctx, w, h, t, present, reduceFlicker) {
  drawCorridorBase(ctx, w, h, t, 'right', reduceFlicker);
  // Máquina expendedora apagada en el lateral izquierdo
  ctx.fillStyle = '#1b2026';
  ctx.fillRect(w * 0.05, h * 0.28, w * 0.16, h * 0.56);
  ctx.strokeStyle = '#334155';
  ctx.strokeRect(w * 0.05, h * 0.28, w * 0.16, h * 0.56);
  ctx.fillStyle = '#090c10';
  ctx.fillRect(w * 0.075, h * 0.34, w * 0.11, h * 0.28);

  drawRoomAnimatronics(ctx, w, h, t, present, [
    { x: 0.54, y: 0.95, s: 1.08, tilt: -0.05 },
    { x: 0.38, y: 0.82, s: 0.76, tilt: 0.05 },
  ]);
}

/**
 * CAM 07 — Mostrador y pochoclera (placeholder fijo; sede de Salerito en Parte 4).
 * TODO: reemplazar por arte final en public/img/rooms/cam7-mostrador.png
 */
export function drawCam7Mostrador(ctx, w, h, t, present, reduceFlicker, extraState = null) {
  ctx.fillStyle = '#0f1213';
  ctx.fillRect(0, 0, w, h);

  // Pared superior con cartel de menú apagado
  ctx.fillStyle = '#171a1c';
  ctx.fillRect(0, 0, w, h * 0.54);
  ctx.fillStyle = '#20181b';
  roundRect(ctx, w * 0.24, h * 0.09, w * 0.52, h * 0.16, 5);
  ctx.fill();
  ctx.strokeStyle = '#47363a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = 'rgba(215, 195, 160, 0.55)';
  ctx.font = `700 ${Math.max(11, Math.round(w * 0.02))}px monospace`;
  ctx.textAlign = 'center';
  ctx.fillText('MOSTRADOR · POCHOCLERA', w * 0.5, h * 0.19);

  // Piso ajedrezado
  drawCheckeredFloor(ctx, w, h, h * 0.54, '#111414', '#222827');

  // Mostrador frontal
  ctx.fillStyle = '#251c1d';
  ctx.fillRect(w * 0.06, h * 0.54, w * 0.88, h * 0.24);
  ctx.fillStyle = '#3b1c20';
  ctx.fillRect(w * 0.06, h * 0.54, w * 0.88, h * 0.05);
  ctx.strokeStyle = '#0e0c0d';
  ctx.lineWidth = 2;
  ctx.strokeRect(w * 0.06, h * 0.54, w * 0.88, h * 0.24);

  // Vitrina de la pochoclera (centro-izquierda sobre el mostrador)
  const px = w * 0.18;
  const py = h * 0.27;
  const pw = w * 0.26;
  const ph = h * 0.31;
  ctx.fillStyle = '#331519';
  roundRect(ctx, px, py, pw, ph, 6);
  ctx.fill();
  ctx.strokeStyle = '#6b2730';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  // Vidrio interior de la pochoclera
  ctx.fillStyle = 'rgba(24, 34, 32, 0.78)';
  ctx.fillRect(px + pw * 0.09, py + ph * 0.16, pw * 0.82, ph * 0.66);
  // Tapa roja a rayas de la máquina (en Noche 1 o durante la llamada queda quieta como ambientación)
  const sal = extraState?.salerito;
  const salLiveThreat = Boolean(sal?.active && !sal?.pausedByCall);
  const lidTilt = salLiveThreat
    ? sal.state === 'walking'
      ? -0.45
      : sal.state === 'peeking'
      ? -0.14
      : 0
    : 0;

  ctx.save();
  ctx.translate(px - 4, py - 6);
  ctx.rotate(lidTilt);
  ctx.fillStyle = '#5c1820';
  ctx.fillRect(0, 0, pw + 8, ph * 0.16);
  ctx.restore();

  // Montículo tenue de pochoclos adentro (sube según el medidor de Salerito)
  const fillRatio = sal?.active ? Math.max(0.08, sal.meter / 100) : 0.55;
  ctx.fillStyle = 'rgba(217, 178, 102, 0.42)';
  ctx.beginPath();
  ctx.ellipse(
    px + pw * 0.5,
    py + ph * (0.8 - fillRatio * 0.12),
    pw * 0.34,
    ph * (0.08 + fillRatio * 0.14),
    0,
    Math.PI,
    0
  );
  ctx.fill();

  // Silueta placeholder de Salerito dentro / asomándose (inactiva en Noche 1 y pausada durante la llamada)
  if (salLiveThreat && sal.state !== 'walking') {
    ctx.save();
    ctx.globalAlpha = sal.state === 'peeking' ? 0.92 : 0.36;
    const peekOffset = sal.state === 'peeking' ? ph * 0.26 : ph * 0.68;
    drawCharacter(ctx, 'salerito', {
      x: px + pw * 0.5,
      y: py + ph * 0.8 + peekOffset * 0.35,
      scale: Math.min(pw / 150, ph / 190) * (sal.state === 'peeking' ? 0.95 : 0.72),
      t: 0,
      silhouette: true,
      glowEyes: sal.state === 'peeking',
    });
    ctx.restore();
  }

  // Caja registradora vieja a la derecha
  ctx.fillStyle = '#262b30';
  roundRect(ctx, w * 0.65, h * 0.44, w * 0.18, h * 0.13, 4);
  ctx.fill();
  ctx.strokeStyle = '#111417';
  ctx.stroke();

  const flick = safeFlicker(t, 17, reduceFlicker, 0.8);
  drawRadialGlow(ctx, w * 0.34, h * 0.42, 10, w * 0.38, `rgba(220, 210, 175, ${(0.16 * flick).toFixed(3)})`);

  drawRoomAnimatronics(ctx, w, h, t, present, [
    { x: 0.62, y: 0.88, s: 0.88, tilt: -0.04 },
    { x: 0.35, y: 0.86, s: 0.8, tilt: 0.03 },
  ]);
}

/**
 * CAM 08 — Cámara Frigorífica (placeholder fijo; evita repetir el nombre "Depósito" de CAM 04).
 * TODO: reemplazar por arte final en public/img/rooms/cam8-frigorifica.png
 */
export function drawCam8Frigorifica(ctx, w, h, t, present, reduceFlicker) {
  ctx.fillStyle = '#0d1316';
  ctx.fillRect(0, 0, w, h);

  // Paneles metálicos aislantes verticales
  ctx.strokeStyle = 'rgba(148, 185, 200, 0.12)';
  ctx.lineWidth = 2;
  for (let x = 0; x < w; x += Math.max(40, w * 0.1)) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h * 0.68);
    ctx.stroke();
  }

  // Piso metálico antideslizante
  ctx.fillStyle = '#131b1f';
  ctx.fillRect(0, h * 0.68, w, h * 0.32);

  // Puerta pesada de cámara fría al fondo
  ctx.fillStyle = '#1c262b';
  roundRect(ctx, w * 0.34, h * 0.16, w * 0.32, h * 0.52, 4);
  ctx.fill();
  ctx.strokeStyle = '#3b4e57';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Manija cromada
  ctx.fillStyle = '#64748b';
  ctx.fillRect(w * 0.6, h * 0.39, w * 0.025, h * 0.11);

  // Estanterías laterales con cajas frías
  [0.04, 0.76].forEach((sx) => {
    ctx.fillStyle = '#182126';
    ctx.fillRect(w * sx, h * 0.18, w * 0.2, h * 0.56);
    for (let r = 0; r < 3; r++) {
      const sy = h * (0.3 + r * 0.16);
      ctx.fillStyle = '#33414a';
      ctx.fillRect(w * sx, sy, w * 0.2, 4);
      ctx.fillStyle = '#25333b';
      roundRect(ctx, w * sx + 8, sy - 22, w * 0.14, 20, 3);
      ctx.fill();
    }
  });

  // Termómetro digital tenue (-4°C)
  ctx.fillStyle = '#091014';
  roundRect(ctx, w * 0.71, h * 0.08, w * 0.14, h * 0.08, 3);
  ctx.fill();
  ctx.fillStyle = 'rgba(56, 189, 248, 0.65)';
  ctx.font = `700 ${Math.max(10, Math.round(w * 0.017))}px monospace`;
  ctx.textAlign = 'center';
  ctx.fillText('-4°C', w * 0.78, h * 0.135);

  const flick = safeFlicker(t, 23, reduceFlicker, 0.82);
  drawRadialGlow(ctx, w * 0.5, h * 0.28, 12, w * 0.44, `rgba(175, 225, 245, ${(0.17 * flick).toFixed(3)})`);

  drawRoomAnimatronics(ctx, w, h, t, present, [
    { x: 0.48, y: 0.9, s: 0.92, tilt: 0.04 },
    { x: 0.68, y: 0.86, s: 0.8, tilt: -0.05 },
  ]);
}

/**
 * CAM 09 — Pasillo de servicio (placeholder fijo).
 * TODO: reemplazar por arte final en public/img/rooms/cam9-servicio.png
 */
export function drawCam9Servicio(ctx, w, h, t, present, reduceFlicker) {
  ctx.fillStyle = '#0a0c0d';
  ctx.fillRect(0, 0, w, h);

  // Paredes convergentes estrechas de servicio
  ctx.fillStyle = '#151819';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(w * 0.28, h * 0.2);
  ctx.lineTo(w * 0.28, h * 0.7);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#131617';
  ctx.beginPath();
  ctx.moveTo(w, 0);
  ctx.lineTo(w * 0.72, h * 0.2);
  ctx.lineTo(w * 0.72, h * 0.7);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  // Fondo con puerta de servicio metálica
  ctx.fillStyle = '#0f1213';
  ctx.fillRect(w * 0.28, h * 0.2, w * 0.44, h * 0.5);
  ctx.fillStyle = '#1c2022';
  ctx.fillRect(w * 0.41, h * 0.28, w * 0.18, h * 0.42);
  ctx.strokeStyle = '#333b3e';
  ctx.lineWidth = 2;
  ctx.strokeRect(w * 0.41, h * 0.28, w * 0.18, h * 0.42);

  // Piso de cemento oscuro
  ctx.fillStyle = '#111415';
  ctx.fillRect(0, h * 0.7, w, h * 0.3);

  // Tuberías horizontales en el techo
  ctx.strokeStyle = '#2d3438';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.08);
  ctx.lineTo(w, h * 0.08);
  ctx.moveTo(0, h * 0.13);
  ctx.lineTo(w, h * 0.13);
  ctx.stroke();

  // Cajas apiladas a la izquierda
  ctx.fillStyle = '#241e18';
  roundRect(ctx, w * 0.05, h * 0.58, w * 0.14, h * 0.2, 3);
  ctx.fill();
  ctx.strokeStyle = '#3d3328';
  ctx.stroke();

  // Luz de servicio fría arriba
  const flick = safeFlicker(t, 29, reduceFlicker, 0.78);
  ctx.fillStyle = `rgba(215, 228, 210, ${(0.65 * flick).toFixed(2)})`;
  ctx.fillRect(w * 0.42, h * 0.17, w * 0.16, 4);
  drawRadialGlow(ctx, w * 0.5, h * 0.36, 10, w * 0.4, `rgba(200, 220, 195, ${(0.17 * flick).toFixed(3)})`);

  drawRoomAnimatronics(ctx, w, h, t, present, [
    { x: 0.5, y: 0.92, s: 0.96, tilt: -0.03 },
    { x: 0.34, y: 0.84, s: 0.78, tilt: 0.04 },
    { x: 0.66, y: 0.84, s: 0.78, tilt: -0.04 },
  ]);
}

const ROOM_DRAWERS = {
  cam1: drawCam1Escenario,
  cam2: drawCam2Comedor,
  cam3: drawCam3Cocina,
  cam4: drawCam4Deposito,
  cam5: drawCam5PasilloIzq,
  cam6: drawCam6PasilloDer,
  cam7: drawCam7Mostrador,
  cam8: drawCam8Frigorifica,
  cam9: drawCam9Servicio,
};

/**
 * Dibuja la pantalla completa de la cámara activa con efecto CCTV, estática y falla de señal.
 */
export function drawCameraFeed(
  ctx,
  w,
  h,
  camId,
  t,
  present,
  camState,
  reduceFlicker,
  frameTick,
  extraState = null
) {
  const isGlitched = camId === 'cam3' && camState.cam3Down;

  if (isGlitched) {
    ctx.fillStyle = '#090b0b';
    ctx.fillRect(0, 0, w, h);
    drawFilmGrain(ctx, w, h, reduceFlicker ? 0.16 : 0.42, frameTick);

    // Barras horizontales de interferencia
    if (!reduceFlicker) {
      ctx.fillStyle = 'rgba(200, 220, 215, 0.12)';
      for (let i = 0; i < 6; i++) {
        const y = ((t * 140 + i * 79) % h);
        ctx.fillRect(0, y, w, 4 + (i % 3) * 5);
      }
    }

    ctx.fillStyle = 'rgba(248, 250, 252, 0.85)';
    ctx.font = `700 ${Math.max(15, Math.round(w * 0.028))}px monospace`;
    ctx.textAlign = 'center';
    ctx.fillText('— SEÑAL DE VIDEO INTERRUMPIDA —', w * 0.5, h * 0.47);
    ctx.fillStyle = 'rgba(245, 158, 11, 0.82)';
    ctx.font = `600 ${Math.max(12, Math.round(w * 0.018))}px monospace`;
    ctx.fillText('CAM 03 · SOLO AUDIO DISPONIBLE', w * 0.5, h * 0.53);
  } else {
    // Cámara fija (imagen estática de CCTV sin paneo, con estática leve)
    ctx.save();
    const drawer = ROOM_DRAWERS[camId] || drawCam1Escenario;
    // Se pasa tiempo fijo (0) para mantener la toma quieta como cámara de seguridad fija
    drawer(ctx, w, h, 0, present, true, extraState);
    ctx.restore();

    // Tinte frío CCTV de visión nocturna
    ctx.fillStyle = 'rgba(30, 58, 48, 0.22)';
    ctx.fillRect(0, 0, w, h);

    // Estática leve continua
    drawFilmGrain(ctx, w, h, reduceFlicker ? 0.028 : 0.06, frameTick);

    // Línea de barrido muy sutil (desactivada con reducir parpadeo)
    if (!reduceFlicker) {
      const scanY = (t * 68) % h;
      ctx.fillStyle = 'rgba(210, 245, 230, 0.035)';
      ctx.fillRect(0, scanY, w, 14);
    }
  }

  // Ráfaga de estática al cambiar de cámara o cuando un animatrónico se mueve en la sala vista
  if (camState.staticBurst > 0.01) {
    const a = Math.min(1, camState.staticBurst) * (reduceFlicker ? 0.45 : 0.88);
    ctx.fillStyle = `rgba(12, 16, 15, ${(a * 0.85).toFixed(2)})`;
    ctx.fillRect(0, 0, w, h);
    drawFilmGrain(ctx, w, h, a * 0.7, frameTick);
  }

  // Marco y viñeta de monitor
  drawVignette(ctx, w, h, 0.72, '0,8,6');
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.32)';
  ctx.lineWidth = 2;
  ctx.strokeRect(12, 12, w - 24, h - 24);
}
