/**
 * Dibujo procedural detallado y temático de las 9 salas de cámaras de seguridad
 * de "Don Pochoclón" (adaptable a PC y celular vertical/horizontal).
 * Cada sala tiene su propia función exportada para reemplazarla por imagen final
 * (`ctx.drawImage`) cuando quieras.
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

function drawMiniPopcornBucket(ctx, cx, bottomY, size) {
  const tw = size;
  const bw = size * 0.72;
  const bh = size * 1.1;
  const topY = bottomY - bh;
  ctx.fillStyle = '#c8bd9e';
  ctx.beginPath();
  ctx.moveTo(cx - tw * 0.5, topY);
  ctx.lineTo(cx + tw * 0.5, topY);
  ctx.lineTo(cx + bw * 0.5, bottomY);
  ctx.lineTo(cx - bw * 0.5, bottomY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7f1d24';
  ctx.fillRect(cx - tw * 0.16, topY, tw * 0.32, bh);
  ctx.fillStyle = '#c9a64c';
  ctx.beginPath();
  ctx.arc(cx - tw * 0.2, topY - size * 0.08, size * 0.18, 0, Math.PI * 2);
  ctx.arc(cx + tw * 0.12, topY - size * 0.12, size * 0.2, 0, Math.PI * 2);
  ctx.fill();
}

function drawWallBunting(ctx, x0, y0, cx, cy, x1, y1, count = 9, flagSize = 14) {
  ctx.strokeStyle = '#363b39';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(cx, cy, x1, y1);
  ctx.stroke();
  for (let i = 1; i < count; i++) {
    const u = i / count;
    const bx = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * cx + u * u * x1;
    const by = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * cy + u * u * y1;
    ctx.fillStyle = i % 3 === 0 ? '#5c1f25' : i % 3 === 1 ? '#6b4e22' : '#5e5a4d';
    ctx.beginPath();
    ctx.moveTo(bx - flagSize * 0.55, by);
    ctx.lineTo(bx + flagSize * 0.55, by);
    ctx.lineTo(bx, by + flagSize * 1.15);
    ctx.closePath();
    ctx.fill();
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
  const u = Math.min(w, h);
  ctx.fillStyle = '#0c0d0e';
  ctx.fillRect(0, 0, w, h);

  // Telón de fondo aterciopelado con pliegues
  const stripes = 16;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#1b0d12' : '#2d141b';
    ctx.fillRect((i * w) / stripes, 0, w / stripes + 1, h * 0.72);
  }

  // Barra superior de luces de escenario con 4 reflectores metálicos
  ctx.fillStyle = '#181a1d';
  ctx.fillRect(0, h * 0.04, w, Math.max(5, h * 0.015));
  [0.24, 0.42, 0.58, 0.76].forEach((rx) => {
    ctx.fillStyle = '#25292e';
    ctx.beginPath();
    ctx.moveTo(w * rx - 10, h * 0.05);
    ctx.lineTo(w * rx + 10, h * 0.05);
    ctx.lineTo(w * rx + 15, h * 0.095);
    ctx.lineTo(w * rx - 15, h * 0.095);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(245, 222, 168, 0.35)';
    ctx.beginPath();
    ctx.ellipse(w * rx, h * 0.095, 11, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  // Estrellas y nubes colgantes de decoración infantil vieja
  ctx.strokeStyle = 'rgba(180, 185, 190, 0.2)';
  ctx.lineWidth = 1.2;
  [
    [0.22, 0.24],
    [0.78, 0.22],
    [0.32, 0.31],
    [0.68, 0.3],
  ].forEach(([sx, sy]) => {
    ctx.beginPath();
    ctx.moveTo(w * sx, h * 0.05);
    ctx.lineTo(w * sx, h * sy);
    ctx.stroke();
    ctx.fillStyle = '#6e5628';
    ctx.beginPath();
    ctx.arc(w * sx, h * sy, Math.max(5, u * 0.016), 0, Math.PI * 2);
    ctx.fill();
  });

  // Cartel luminoso viejo "DON POCHOCLÓN · SHOW EN VIVO"
  const neon = safeFlicker(t, 2, reduceFlicker, 0.25);
  ctx.fillStyle = '#160d10';
  roundRect(ctx, w * 0.22, h * 0.11, w * 0.56, h * 0.13, 6);
  ctx.fill();
  ctx.strokeStyle = '#5c2620';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.save();
  ctx.fillStyle = `rgba(245, 158, 11, ${(0.3 + 0.55 * neon).toFixed(2)})`;
  ctx.font = `800 ${Math.max(15, Math.round(u * 0.056))}px monospace`;
  ctx.textAlign = 'center';
  ctx.fillText('DON POCHOCLÓN', w * 0.5, h * 0.18);
  ctx.fillStyle = 'rgba(210, 200, 185, 0.45)';
  ctx.font = `700 ${Math.max(9, Math.round(u * 0.022))}px monospace`;
  ctx.fillText('POLLERÍA · SHOW DE MASCOTAS', w * 0.5, h * 0.22);
  ctx.restore();

  // Tarima de madera con tablones, borde dorado gastado y escalón frontal
  ctx.fillStyle = '#291f18';
  ctx.fillRect(0, h * 0.67, w, h * 0.15);
  ctx.strokeStyle = 'rgba(12, 8, 6, 0.45)';
  ctx.lineWidth = 1.5;
  for (let px = 0; px < w; px += Math.max(36, w * 0.07)) {
    ctx.beginPath();
    ctx.moveTo(px, h * 0.67);
    ctx.lineTo(px - 18, h * 0.82);
    ctx.stroke();
  }
  ctx.fillStyle = '#4a321d';
  ctx.fillRect(0, h * 0.81, w, h * 0.028);
  ctx.fillStyle = '#15100d';
  ctx.fillRect(0, h * 0.838, w, h * 0.162);

  // Parlantes de escenario a los costados
  [0.06, 0.83].forEach((sx) => {
    ctx.fillStyle = '#17191c';
    ctx.fillRect(w * sx, h * 0.49, w * 0.11, h * 0.24);
    ctx.strokeStyle = '#30353b';
    ctx.lineWidth = 2;
    ctx.strokeRect(w * sx, h * 0.49, w * 0.11, h * 0.24);
    ctx.fillStyle = '#0c0d0f';
    ctx.beginPath();
    ctx.arc(w * (sx + 0.055), h * 0.56, Math.max(9, u * 0.03), 0, Math.PI * 2);
    ctx.arc(w * (sx + 0.055), h * 0.66, Math.max(12, u * 0.04), 0, Math.PI * 2);
    ctx.fill();
  });

  // Micrófono de pie torcido sobre el escenario
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(w * 0.5, h * 0.74);
  ctx.lineTo(w * 0.515, h * 0.54);
  ctx.stroke();
  ctx.fillStyle = '#1f2328';
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.74, 14, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#64748b';
  ctx.beginPath();
  ctx.arc(w * 0.516, h * 0.535, 5, 0, Math.PI * 2);
  ctx.fill();

  // Balde de pochoclos olvidado en el borde de la tarima
  drawMiniPopcornBucket(ctx, w * 0.23, h * 0.81, Math.max(14, u * 0.042));

  // Focos superiores
  const flick = safeFlicker(t, 1, reduceFlicker, 0.6);
  drawRadialGlow(ctx, w * 0.34, h * 0.42, 10, w * 0.32, `rgba(220,235,215,${(0.18 * flick).toFixed(3)})`);
  drawRadialGlow(ctx, w * 0.68, h * 0.42, 10, w * 0.32, `rgba(220,235,215,${(0.18 * flick).toFixed(3)})`);

  // Cortinas laterales abiertas + cenefa superior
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
  const u = Math.min(w, h);
  ctx.fillStyle = '#131616';
  ctx.fillRect(0, 0, w, h * 0.52);

  // Franja roja y damero estilo diner recorriendo toda la pared
  ctx.fillStyle = '#361519';
  ctx.fillRect(0, h * 0.35, w, h * 0.06);
  for (let x = 0; x < w; x += 22) {
    ctx.fillStyle = (Math.floor(x / 22) % 2 === 0) ? 'rgba(220,210,195,0.22)' : 'rgba(10,10,12,0.45)';
    ctx.fillRect(x, h * 0.35, 11, h * 0.03);
    ctx.fillRect(x + 11, h * 0.38, 11, h * 0.03);
  }

  // Banderines colgantes de cumpleaños viejo
  drawWallBunting(ctx, 0, h * 0.1, w * 0.5, h * 0.24, w, h * 0.09, 11, Math.max(10, u * 0.034));

  // Cartel de pared "DON POCHOCLÓN · COMEDOR" + póster despegado a la izquierda + reloj a la derecha
  ctx.fillStyle = '#1e191a';
  roundRect(ctx, w * 0.34, h * 0.11, w * 0.32, h * 0.14, 5);
  ctx.fill();
  ctx.strokeStyle = '#523438';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = 'rgba(235, 185, 90, 0.58)';
  ctx.font = `800 ${Math.max(11, Math.round(u * 0.032))}px monospace`;
  ctx.textAlign = 'center';
  ctx.fillText('DON POCHOCLÓN', w * 0.5, h * 0.175);
  ctx.fillStyle = 'rgba(195, 205, 200, 0.42)';
  ctx.font = `700 ${Math.max(8, Math.round(u * 0.019))}px monospace`;
  ctx.fillText('POLLO · POCHOCLO · CHEDDAR', w * 0.5, h * 0.22);

  // Póster viejo inclinado a la izquierda
  ctx.save();
  ctx.translate(w * 0.16, h * 0.22);
  ctx.rotate(-0.07);
  ctx.fillStyle = '#202422';
  roundRect(ctx, -w * 0.06, -h * 0.08, w * 0.12, h * 0.16, 3);
  ctx.fill();
  ctx.strokeStyle = '#474f4c';
  ctx.stroke();
  ctx.fillStyle = '#7f2b2b';
  ctx.beginPath();
  ctx.arc(0, -h * 0.015, Math.max(7, u * 0.024), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Reloj de pared redondo a la derecha (detenido a las 12:00)
  const clkR = Math.max(11, u * 0.038);
  ctx.fillStyle = '#1d2221';
  ctx.beginPath();
  ctx.arc(w * 0.83, h * 0.2, clkR, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#4f5856';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = '#cbd5e1';
  ctx.beginPath();
  ctx.moveTo(w * 0.83, h * 0.2);
  ctx.lineTo(w * 0.83, h * 0.2 - clkR * 0.65);
  ctx.moveTo(w * 0.83, h * 0.2);
  ctx.lineTo(w * 0.83 + clkR * 0.35, h * 0.2 - clkR * 0.25);
  ctx.stroke();

  drawCheckeredFloor(ctx, w, h, h * 0.52);

  // Mesas largas de pollería con manteles a cuadros, patas, bancos y baldes/vasos olvidados
  [
    { x: 0.11, y: 0.58, tw: 0.26, th: 0.09, bucket: true },
    { x: 0.63, y: 0.58, tw: 0.26, th: 0.09, bucket: false },
    { x: 0.04, y: 0.77, tw: 0.3, th: 0.11, bucket: true },
    { x: 0.66, y: 0.77, tw: 0.3, th: 0.11, bucket: true },
  ].forEach((m) => {
    const mx = w * m.x;
    const my = h * m.y;
    const mw = w * m.tw;
    const mh = h * m.th;
    // Patas
    ctx.fillStyle = '#121516';
    ctx.fillRect(mx + mw * 0.1, my + mh, 6, mh * 0.7);
    ctx.fillRect(mx + mw * 0.85, my + mh, 6, mh * 0.7);
    // Cuerpo de mesa + mantel a cuadros rojos
    ctx.fillStyle = '#25292a';
    ctx.fillRect(mx, my, mw, mh);
    ctx.fillStyle = '#471b20';
    ctx.fillRect(mx, my, mw, mh * 0.42);
    for (let sx = 0; sx < mw; sx += 14) {
      ctx.fillStyle = 'rgba(232, 220, 196, 0.2)';
      ctx.fillRect(mx + sx, my, 7, mh * 0.42);
    }
    ctx.strokeStyle = '#0e1011';
    ctx.lineWidth = 2;
    ctx.strokeRect(mx, my, mw, mh);
    // Balde de pochoclos y vaso sobre la mesa
    if (m.bucket) {
      drawMiniPopcornBucket(ctx, mx + mw * 0.35, my + 2, Math.max(12, u * 0.036));
    }
    ctx.fillStyle = '#7f1d24';
    ctx.fillRect(mx + mw * 0.68, my - 12, 9, 13);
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
  const u = Math.min(w, h);
  ctx.fillStyle = '#131819';
  ctx.fillRect(0, 0, w, h);

  // Azulejos de cocina con manchas de grasa
  ctx.strokeStyle = 'rgba(130, 155, 150, 0.13)';
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 26) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h * 0.65);
    ctx.stroke();
  }
  for (let y = 0; y < h * 0.65; y += 22) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Campana extractora metálica con conducto y rejillas de grasa
  ctx.fillStyle = '#1f2729';
  ctx.fillRect(w * 0.42, 0, w * 0.16, h * 0.08);
  ctx.fillStyle = '#252f32';
  ctx.beginPath();
  ctx.moveTo(w * 0.16, h * 0.04);
  ctx.lineTo(w * 0.84, h * 0.04);
  ctx.lineTo(w * 0.91, h * 0.25);
  ctx.lineTo(w * 0.09, h * 0.25);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#404e52';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Estante de acero con ollas, bolsa de sal y dispensador de salsa cheddar goteando
  ctx.fillStyle = '#2d373a';
  ctx.fillRect(w * 0.1, h * 0.39, w * 0.8, 6);
  // Olla con salsa cheddar derramándose por la pared/mesada
  ctx.fillStyle = '#334155';
  roundRect(ctx, w * 0.68, h * 0.29, w * 0.12, h * 0.1, 4);
  ctx.fill();
  ctx.fillStyle = 'rgba(217, 119, 6, 0.55)';
  ctx.beginPath();
  ctx.moveTo(w * 0.69, h * 0.31);
  ctx.lineTo(w * 0.79, h * 0.31);
  ctx.lineTo(w * 0.77, h * 0.48);
  ctx.lineTo(w * 0.73, h * 0.43);
  ctx.lineTo(w * 0.71, h * 0.52);
  ctx.closePath();
  ctx.fill();

  // Mesadas de acero inoxidable + dos freidoras industriales con canastos metálicos
  ctx.fillStyle = '#20282a';
  ctx.fillRect(w * 0.06, h * 0.52, w * 0.88, h * 0.22);
  ctx.strokeStyle = '#38464a';
  ctx.strokeRect(w * 0.06, h * 0.52, w * 0.88, h * 0.22);
  // Dos módulos de freidora
  [0.14, 0.34].forEach((fx) => {
    ctx.fillStyle = '#151b1d';
    ctx.fillRect(w * fx, h * 0.55, w * 0.16, h * 0.17);
    ctx.strokeStyle = '#475569';
    ctx.strokeRect(w * fx, h * 0.55, w * 0.16, h * 0.17);
    // Mango de canasto y piloto ámbar
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(w * (fx + 0.08), h * 0.55);
    ctx.lineTo(w * (fx + 0.08), h * 0.49);
    ctx.stroke();
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(w * (fx + 0.13), h * 0.62, 3, 0, Math.PI * 2);
    ctx.fill();
  });

  // Piso de cocina con charco de aceite/salsa
  ctx.fillStyle = '#0e1314';
  ctx.fillRect(0, h * 0.7, w, h * 0.3);
  ctx.fillStyle = 'rgba(180, 95, 18, 0.24)';
  ctx.beginPath();
  ctx.ellipse(w * 0.66, h * 0.82, w * 0.11, h * 0.035, 0, 0, Math.PI * 2);
  ctx.fill();

  // Utensilios / sartenes colgantes bajo la campana
  ctx.strokeStyle = '#475559';
  ctx.lineWidth = 2;
  [0.2, 0.36, 0.54].forEach((fx) => {
    ctx.beginPath();
    ctx.moveTo(w * fx, h * 0.25);
    ctx.lineTo(w * fx, h * 0.33);
    ctx.stroke();
    ctx.fillStyle = '#2c3639';
    ctx.beginPath();
    ctx.arc(w * fx, h * 0.36, Math.max(9, u * 0.026), 0, Math.PI * 2);
    ctx.fill();
  });

  // Tubo fluorescente
  const flick = safeFlicker(t, 11, reduceFlicker, 0.3);
  ctx.fillStyle = `rgba(210, 240, 225, ${(0.75 * flick).toFixed(2)})`;
  ctx.fillRect(w * 0.3, h * 0.255, w * 0.4, 5);
  drawRadialGlow(ctx, w * 0.5, h * 0.48, 10, w * 0.44, `rgba(200,235,215,${(0.2 * flick).toFixed(3)})`);

  drawRoomAnimatronics(ctx, w, h, t, present, [
    { x: 0.52, y: 0.9, s: 0.92, tilt: 0 },
    { x: 0.28, y: 0.84, s: 0.78, tilt: 0.04 },
  ]);
}

/** CAM 04 — Depósito de Maíz (guarida de El Cascarón) */
export function drawCam4Deposito(ctx, w, h, t, present, reduceFlicker) {
  const u = Math.min(w, h);
  ctx.fillStyle = '#0e0f10';
  ctx.fillRect(0, 0, w, h);

  // Estanterías metálicas pesadas con bolsas de maíz, cajas "DP" y repuestos viejos
  [0.03, 0.76].forEach((sx, sideIdx) => {
    ctx.fillStyle = '#1b1d1f';
    ctx.fillRect(w * sx, h * 0.13, w * 0.21, h * 0.72);
    ctx.strokeStyle = '#2d3236';
    ctx.lineWidth = 2;
    ctx.strokeRect(w * sx, h * 0.13, w * 0.21, h * 0.72);
    for (let r = 0; r < 4; r++) {
      const sy = h * (0.24 + r * 0.155);
      ctx.fillStyle = '#383d42';
      ctx.fillRect(w * sx, sy, w * 0.21, 5);
      // Bolsas de maíz / cajas rotuladas
      ctx.fillStyle = r % 2 === 0 ? '#45392a' : '#352b22';
      roundRect(ctx, w * sx + 7, sy - 26, w * 0.09, 24, 5);
      ctx.fill();
      ctx.fillStyle = r === 1 && sideIdx === 1 ? '#572429' : '#3d3326';
      roundRect(ctx, w * sx + w * 0.105, sy - 22, w * 0.085, 20, 4);
      ctx.fill();
    }
  });

  // Cartel en la pared trasera "INVENTARIO · MAÍZ Y REPUESTOS"
  ctx.fillStyle = '#1d1a16';
  roundRect(ctx, w * 0.28, h * 0.12, w * 0.26, h * 0.09, 3);
  ctx.fill();
  ctx.strokeStyle = '#473e32';
  ctx.stroke();
  ctx.fillStyle = 'rgba(220, 200, 165, 0.55)';
  ctx.font = `700 ${Math.max(8, Math.round(u * 0.021))}px monospace`;
  ctx.textAlign = 'center';
  ctx.fillText('DEPÓSITO · MAÍZ', w * 0.41, h * 0.175);

  // Piso de cemento agrietado con granos de maíz dispersos
  ctx.fillStyle = '#151718';
  ctx.fillRect(0, h * 0.68, w, h * 0.32);
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(w * 0.28, h * 0.74);
  ctx.lineTo(w * 0.39, h * 0.81);
  ctx.lineTo(w * 0.44, h * 0.88);
  ctx.stroke();
  ctx.fillStyle = 'rgba(217, 178, 72, 0.35)';
  [
    [0.32, 0.78], [0.35, 0.8], [0.58, 0.76], [0.61, 0.79], [0.47, 0.84],
  ].forEach(([gx, gy]) => {
    ctx.beginPath();
    ctx.arc(w * gx, h * gy, 2.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // Rejilla de ventilación con tornillos
  ctx.fillStyle = '#08090a';
  roundRect(ctx, w * 0.58, h * 0.25, w * 0.14, h * 0.15, 4);
  ctx.fill();
  ctx.strokeStyle = '#394044';
  ctx.stroke();
  for (let i = 1; i <= 4; i++) {
    const vy = h * (0.25 + i * 0.03);
    ctx.beginPath();
    ctx.moveTo(w * 0.58, vy);
    ctx.lineTo(w * 0.72, vy);
    ctx.stroke();
  }

  // Foco desnudo fijo
  const bx = w * 0.45;
  const by = h * 0.23;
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

  // Cajón / embalaje agrietado "MASCOTA ORIGINAL" al fondo
  ctx.fillStyle = '#1f1b17';
  roundRect(ctx, w * 0.31, h * 0.54, w * 0.24, h * 0.2, 4);
  ctx.fill();
  ctx.strokeStyle = '#473e34';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = '#0a0909';
  ctx.beginPath();
  ctx.moveTo(w * 0.31, h * 0.6);
  ctx.lineTo(w * 0.55, h * 0.6);
  ctx.moveTo(w * 0.31, h * 0.67);
  ctx.lineTo(w * 0.55, h * 0.67);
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

  // Pared trasera con puerta/marco tenue hacia el salón
  ctx.fillStyle = '#0d0f10';
  ctx.fillRect(w * 0.32, h * 0.22, w * 0.36, h * 0.5);
  ctx.strokeStyle = '#23282a';
  ctx.lineWidth = 2;
  ctx.strokeRect(w * 0.41, h * 0.32, w * 0.18, h * 0.4);

  // Piso ajedrezado
  drawCheckeredFloor(ctx, w, h, h * 0.72, '#0e1011', '#222728');

  // Franja roja de pollería en ambas paredes convergentes
  ctx.fillStyle = '#3d191e';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.52);
  ctx.lineTo(w * 0.32, h * 0.48);
  ctx.lineTo(w * 0.32, h * 0.53);
  ctx.lineTo(0, h * 0.59);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(w, h * 0.52);
  ctx.lineTo(w * 0.68, h * 0.48);
  ctx.lineTo(w * 0.68, h * 0.53);
  ctx.lineTo(w, h * 0.59);
  ctx.closePath();
  ctx.fill();

  // Cables colgando del techo del pasillo
  ctx.strokeStyle = '#08090a';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(w * 0.22, 0);
  ctx.quadraticCurveTo(w * 0.34, h * 0.14, w * 0.48, 0);
  ctx.moveTo(w * 0.58, 0);
  ctx.quadraticCurveTo(w * 0.72, h * 0.12, w * 0.84, 0);
  ctx.stroke();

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

  // Afiches viejos de Don Pochoclón en perspectiva sobre la pared izquierda
  ctx.fillStyle = '#241c1b';
  ctx.beginPath();
  ctx.moveTo(w * 0.05, h * 0.24);
  ctx.lineTo(w * 0.2, h * 0.29);
  ctx.lineTo(w * 0.2, h * 0.5);
  ctx.lineTo(w * 0.05, h * 0.54);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#573632';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = 'rgba(235, 175, 70, 0.45)';
  ctx.beginPath();
  ctx.arc(w * 0.125, h * 0.39, Math.min(w, h) * 0.032, 0, Math.PI * 2);
  ctx.fill();

  // Caños expuestos + válvula roja en la pared derecha
  ctx.strokeStyle = '#2d3336';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(w * 0.87, 0);
  ctx.lineTo(w * 0.87, h);
  ctx.moveTo(w * 0.93, 0);
  ctx.lineTo(w * 0.93, h);
  ctx.stroke();
  ctx.strokeStyle = '#7f1d1d';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(w * 0.87, h * 0.46, 10, 0, Math.PI * 2);
  ctx.stroke();

  // Balde tirado en el borde del pasillo
  drawMiniPopcornBucket(ctx, w * 0.16, h * 0.88, Math.max(13, Math.min(w, h) * 0.04));

  drawRoomAnimatronics(ctx, w, h, t, present, [
    { x: 0.46, y: 0.95, s: 1.08, tilt: 0.05 },
    { x: 0.62, y: 0.82, s: 0.76, tilt: -0.05 },
  ]);
}

/** CAM 06 — Pasillo Derecho */
export function drawCam6PasilloDer(ctx, w, h, t, present, reduceFlicker) {
  const u = Math.min(w, h);
  drawCorridorBase(ctx, w, h, t, 'right', reduceFlicker);

  // Máquina expendedora vieja de "POCHOCLOS & GASEOSAS DP" a la izquierda
  ctx.fillStyle = '#1b2026';
  ctx.fillRect(w * 0.04, h * 0.25, w * 0.17, h * 0.59);
  ctx.strokeStyle = '#364150';
  ctx.lineWidth = 2;
  ctx.strokeRect(w * 0.04, h * 0.25, w * 0.17, h * 0.59);
  // Cabecera roja de la expendedora
  ctx.fillStyle = '#52181e';
  ctx.fillRect(w * 0.048, h * 0.26, w * 0.154, h * 0.065);
  ctx.fillStyle = 'rgba(245, 200, 110, 0.58)';
  ctx.font = `800 ${Math.max(8, Math.round(u * 0.02))}px monospace`;
  ctx.textAlign = 'center';
  ctx.fillText('SNACKS DP', w * 0.125, h * 0.305);
  // Vitrina con estantes de snacks
  ctx.fillStyle = '#090d11';
  ctx.fillRect(w * 0.06, h * 0.34, w * 0.13, h * 0.3);
  for (let r = 0; r < 3; r++) {
    const sy = h * (0.42 + r * 0.08);
    ctx.fillStyle = '#2c3540';
    ctx.fillRect(w * 0.065, sy, w * 0.12, 3);
    ctx.fillStyle = r === 1 ? '#6e4c1d' : '#572026';
    ctx.fillRect(w * 0.075, sy - 11, w * 0.032, 10);
    ctx.fillRect(w * 0.12, sy - 11, w * 0.032, 10);
  }
  // Bandeja de retiro inferior
  ctx.fillStyle = '#07090c';
  ctx.fillRect(w * 0.065, h * 0.69, w * 0.12, h * 0.09);

  // Matafuegos rojo colgado en la pared derecha
  ctx.fillStyle = '#7f1d1d';
  roundRect(ctx, w * 0.85, h * 0.45, Math.max(14, w * 0.04), h * 0.16, 6);
  ctx.fill();
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(w * 0.86, h * 0.42, Math.max(8, w * 0.02), h * 0.035);

  drawRoomAnimatronics(ctx, w, h, t, present, [
    { x: 0.54, y: 0.95, s: 1.08, tilt: -0.05 },
    { x: 0.38, y: 0.82, s: 0.76, tilt: 0.05 },
  ]);
}

/**
 * CAM 07 — Mostrador y pochoclera (sede de Salerito).
 * TODO: reemplazar por arte final en public/img/rooms/cam7-mostrador.png
 */
export function drawCam7Mostrador(ctx, w, h, t, present, reduceFlicker, extraState = null) {
  const u = Math.min(w, h);
  ctx.fillStyle = '#0f1213';
  ctx.fillRect(0, 0, w, h);

  // Pared superior con cartelera retro de precios de Don Pochoclón
  ctx.fillStyle = '#171a1c';
  ctx.fillRect(0, 0, w, h * 0.54);
  drawWallBunting(ctx, 0, h * 0.06, w * 0.5, h * 0.14, w, h * 0.06, 9, Math.max(9, u * 0.028));

  ctx.fillStyle = '#20181b';
  roundRect(ctx, w * 0.18, h * 0.08, w * 0.64, h * 0.17, 5);
  ctx.fill();
  ctx.strokeStyle = '#5c2c31';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = 'rgba(245, 195, 105, 0.7)';
  ctx.font = `800 ${Math.max(10, Math.round(u * 0.028))}px monospace`;
  ctx.textAlign = 'center';
  ctx.fillText('DON POCHOCLÓN · MOSTRADOR', w * 0.5, h * 0.155);
  ctx.fillStyle = 'rgba(205, 200, 185, 0.45)';
  ctx.font = `700 ${Math.max(8, Math.round(u * 0.018))}px monospace`;
  ctx.fillText('BALDE POCHOCLO  ·  POLLO  ·  SALSA CHEDDAR', w * 0.5, h * 0.21);

  // Piso ajedrezado
  drawCheckeredFloor(ctx, w, h, h * 0.54, '#111414', '#222827');

  // Mostrador frontal rayado estilo cine/pollería
  ctx.fillStyle = '#251c1d';
  ctx.fillRect(w * 0.05, h * 0.54, w * 0.9, h * 0.25);
  for (let sx = w * 0.05; sx < w * 0.93; sx += 26) {
    ctx.fillStyle = 'rgba(130, 28, 36, 0.25)';
    ctx.fillRect(sx, h * 0.59, 13, h * 0.2);
  }
  ctx.fillStyle = '#471d22';
  ctx.fillRect(w * 0.05, h * 0.54, w * 0.9, h * 0.05);
  ctx.strokeStyle = '#0e0c0d';
  ctx.lineWidth = 2;
  ctx.strokeRect(w * 0.05, h * 0.54, w * 0.9, h * 0.25);

  // Vitrina de la pochoclera (centro-izquierda sobre el mostrador)
  const px = w * 0.16;
  const py = h * 0.27;
  const pw = w * 0.28;
  const ph = h * 0.31;
  ctx.fillStyle = '#38151a';
  roundRect(ctx, px, py, pw, ph, 6);
  ctx.fill();
  ctx.strokeStyle = '#7a2b34';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Vidrio interior de la pochoclera + reflejo diagonal + olla metálica superior
  ctx.fillStyle = 'rgba(22, 34, 32, 0.82)';
  ctx.fillRect(px + pw * 0.09, py + ph * 0.16, pw * 0.82, ph * 0.68);
  ctx.fillStyle = 'rgba(220, 240, 235, 0.06)';
  ctx.beginPath();
  ctx.moveTo(px + pw * 0.14, py + ph * 0.18);
  ctx.lineTo(px + pw * 0.34, py + ph * 0.18);
  ctx.lineTo(px + pw * 0.18, py + ph * 0.72);
  ctx.lineTo(px + pw * 0.1, py + ph * 0.72);
  ctx.closePath();
  ctx.fill();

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
  ctx.fillStyle = '#681922';
  ctx.fillRect(0, 0, pw + 8, ph * 0.16);
  ctx.fillStyle = 'rgba(235, 220, 190, 0.22)';
  for (let rx = 8; rx < pw; rx += 20) {
    ctx.fillRect(rx, 0, 8, ph * 0.16);
  }
  ctx.restore();

  // Montículo tenue de pochoclos adentro (sube según el medidor de Salerito)
  const fillRatio = sal?.active ? Math.max(0.08, sal.meter / 100) : 0.55;
  ctx.fillStyle = 'rgba(217, 178, 102, 0.45)';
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

  // Pila de baldes vacíos + campana metálica de pedidos sobre el mostrador
  drawMiniPopcornBucket(ctx, w * 0.5, h * 0.55, Math.max(14, u * 0.04));
  // Campana de pedidos dorada
  ctx.fillStyle = '#b48a38';
  ctx.beginPath();
  ctx.arc(w * 0.59, h * 0.545, Math.max(9, u * 0.025), Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#473618';
  ctx.fillRect(w * 0.59 - Math.max(11, u * 0.03), h * 0.545, Math.max(22, u * 0.06), 4);

  // Caja registradora vieja con visor digital tenue a la derecha
  ctx.fillStyle = '#262b30';
  roundRect(ctx, w * 0.67, h * 0.43, w * 0.19, h * 0.14, 4);
  ctx.fill();
  ctx.strokeStyle = '#111417';
  ctx.stroke();
  ctx.fillStyle = '#0d1a16';
  ctx.fillRect(w * 0.7, h * 0.45, w * 0.12, h * 0.04);
  ctx.fillStyle = 'rgba(74, 222, 128, 0.55)';
  ctx.font = `700 ${Math.max(8, Math.round(u * 0.018))}px monospace`;
  ctx.fillText('00.00', w * 0.76, h * 0.48);

  const flick = safeFlicker(t, 17, reduceFlicker, 0.8);
  drawRadialGlow(ctx, w * 0.34, h * 0.42, 10, w * 0.38, `rgba(220, 210, 175, ${(0.16 * flick).toFixed(3)})`);

  drawRoomAnimatronics(ctx, w, h, t, present, [
    { x: 0.62, y: 0.88, s: 0.88, tilt: -0.04 },
    { x: 0.35, y: 0.86, s: 0.8, tilt: 0.03 },
  ]);
}

/**
 * CAM 08 — Cámara Frigorífica.
 * TODO: reemplazar por arte final en public/img/rooms/cam8-frigorifica.png
 */
export function drawCam8Frigorifica(ctx, w, h, t, present, reduceFlicker) {
  const u = Math.min(w, h);
  ctx.fillStyle = '#0d1316';
  ctx.fillRect(0, 0, w, h);

  // Paneles metálicos aislantes verticales + escarcha sutil
  ctx.strokeStyle = 'rgba(148, 185, 200, 0.14)';
  ctx.lineWidth = 2;
  for (let x = 0; x < w; x += Math.max(38, w * 0.1)) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h * 0.68);
    ctx.stroke();
  }

  // Unidad evaporadora con dos ventiladores fríos en el techo
  ctx.fillStyle = '#1b262c';
  roundRect(ctx, w * 0.28, h * 0.04, w * 0.44, h * 0.1, 4);
  ctx.fill();
  ctx.strokeStyle = '#384c57';
  ctx.stroke();
  [0.39, 0.61].forEach((fx) => {
    ctx.fillStyle = '#0c1317';
    ctx.beginPath();
    ctx.arc(w * fx, h * 0.09, Math.max(9, u * 0.03), 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#475f6d';
    ctx.stroke();
  });

  // Piso metálico antideslizante con rejilla de desagüe
  ctx.fillStyle = '#131b1f';
  ctx.fillRect(0, h * 0.68, w, h * 0.32);
  ctx.fillStyle = '#090e11';
  ctx.fillRect(w * 0.44, h * 0.78, w * 0.12, h * 0.06);

  // Puerta pesada de cámara fría al fondo con barra antipánico y manija cromada
  ctx.fillStyle = '#1c262b';
  roundRect(ctx, w * 0.34, h * 0.17, w * 0.32, h * 0.51, 4);
  ctx.fill();
  ctx.strokeStyle = '#3b4e57';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Ventanita escarchada en la puerta fría
  ctx.fillStyle = '#0c1519';
  roundRect(ctx, w * 0.43, h * 0.24, w * 0.14, h * 0.12, 3);
  ctx.fill();
  ctx.strokeStyle = '#4b6370';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Manija cromada
  ctx.fillStyle = '#64748b';
  ctx.fillRect(w * 0.6, h * 0.4, w * 0.025, h * 0.11);

  // Estanterías laterales con cajas frías rotuladas "POLLO" y "CHEDDAR"
  [0.04, 0.76].forEach((sx, idx) => {
    ctx.fillStyle = '#182126';
    ctx.fillRect(w * sx, h * 0.18, w * 0.2, h * 0.56);
    for (let r = 0; r < 3; r++) {
      const sy = h * (0.3 + r * 0.16);
      ctx.fillStyle = '#33414a';
      ctx.fillRect(w * sx, sy, w * 0.2, 4);
      ctx.fillStyle = idx === 1 && r === 1 ? '#452b16' : '#25333b';
      roundRect(ctx, w * sx + 8, sy - 24, w * 0.15, 22, 3);
      ctx.fill();
      ctx.fillStyle = 'rgba(200, 225, 235, 0.45)';
      ctx.font = `700 ${Math.max(7, Math.round(u * 0.015))}px monospace`;
      ctx.textAlign = 'center';
      ctx.fillText(idx === 0 ? 'POLLO' : 'SALSA', w * (sx + 0.1), sy - 10);
    }
  });

  // Termómetro digital tenue (-4°C)
  ctx.fillStyle = '#091014';
  roundRect(ctx, w * 0.72, h * 0.07, w * 0.14, h * 0.08, 3);
  ctx.fill();
  ctx.fillStyle = 'rgba(56, 189, 248, 0.72)';
  ctx.font = `700 ${Math.max(10, Math.round(u * 0.024))}px monospace`;
  ctx.textAlign = 'center';
  ctx.fillText('-4°C', w * 0.79, h * 0.125);

  const flick = safeFlicker(t, 23, reduceFlicker, 0.82);
  drawRadialGlow(ctx, w * 0.5, h * 0.28, 12, w * 0.44, `rgba(175, 225, 245, ${(0.17 * flick).toFixed(3)})`);

  drawRoomAnimatronics(ctx, w, h, t, present, [
    { x: 0.48, y: 0.9, s: 0.92, tilt: 0.04 },
    { x: 0.68, y: 0.86, s: 0.8, tilt: -0.05 },
  ]);
}

/**
 * CAM 09 — Pasillo de servicio.
 * TODO: reemplazar por arte final en public/img/rooms/cam9-servicio.png
 */
export function drawCam9Servicio(ctx, w, h, t, present, reduceFlicker) {
  const u = Math.min(w, h);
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

  // Fondo con puerta metálica de servicio + letrero "SALIDA DE SERVICIO"
  ctx.fillStyle = '#0f1213';
  ctx.fillRect(w * 0.28, h * 0.2, w * 0.44, h * 0.5);
  ctx.fillStyle = '#1c2022';
  ctx.fillRect(w * 0.41, h * 0.28, w * 0.18, h * 0.42);
  ctx.strokeStyle = '#333b3e';
  ctx.lineWidth = 2;
  ctx.strokeRect(w * 0.41, h * 0.28, w * 0.18, h * 0.42);
  ctx.fillStyle = '#47181b';
  ctx.fillRect(w * 0.43, h * 0.22, w * 0.14, h * 0.045);
  ctx.fillStyle = 'rgba(248, 215, 215, 0.6)';
  ctx.font = `700 ${Math.max(7, Math.round(u * 0.015))}px monospace`;
  ctx.textAlign = 'center';
  ctx.fillText('PERSONAL', w * 0.5, h * 0.25);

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

  // Lockers oxidados de empleados a la derecha (uno con etiqueta "BETO")
  [0.77, 0.87].forEach((lx, idx) => {
    ctx.fillStyle = '#1d2428';
    ctx.fillRect(w * lx, h * 0.24, w * 0.09, h * 0.56);
    ctx.strokeStyle = '#344148';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(w * lx, h * 0.24, w * 0.09, h * 0.56);
    // Rejillas de ventilación
    ctx.fillStyle = '#0d1113';
    for (let v = 0; v < 3; v++) {
      ctx.fillRect(w * (lx + 0.018), h * (0.29 + v * 0.022), w * 0.054, 2.5);
    }
    if (idx === 0) {
      ctx.fillStyle = '#c8bd9e';
      ctx.fillRect(w * (lx + 0.015), h * 0.39, w * 0.06, h * 0.038);
      ctx.fillStyle = '#141210';
      ctx.font = `800 ${Math.max(7, Math.round(u * 0.015))}px monospace`;
      ctx.textAlign = 'center';
      ctx.fillText('BETO', w * (lx + 0.045), h * 0.415);
    }
  });

  // Cajas apiladas rotuladas "ACEITE / SAL" a la izquierda
  ctx.fillStyle = '#2a221a';
  roundRect(ctx, w * 0.04, h * 0.56, w * 0.16, h * 0.22, 3);
  ctx.fill();
  ctx.strokeStyle = '#473a2c';
  ctx.stroke();
  ctx.fillStyle = '#362c22';
  roundRect(ctx, w * 0.06, h * 0.42, w * 0.12, h * 0.14, 3);
  ctx.fill();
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
