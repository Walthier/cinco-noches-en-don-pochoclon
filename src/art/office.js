/**
 * Renderizador de la oficina de seguridad en primera persona con parallax de varias capas
 * y botones físicos dibujados en las paredes (puerta y luz izquierda / derecha).
 *
 * Devuelve `hitBoxes` en coordenadas CSS de pantalla para detectar clics y toques exactos.
 */

import { drawCharacter } from './characters.js';
import { clamp, drawFilmGrain, drawRadialGlow, drawVignette, roundRect, safeFlicker } from './utils.js';

function drawWallPanel(ctx, x, y, w, h, isLeft, doorClosed, lightOn, disabled, keyDoor, keyLight, doorCooldown = 0) {
  // Caja metálica industrial montada en la pared
  ctx.fillStyle = disabled ? '#141418' : '#2a2d34';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = '#0d0e12';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Tornillos
  ctx.fillStyle = '#525866';
  [
    [x + 7, y + 7],
    [x + w - 7, y + 7],
    [x + 7, y + h - 7],
    [x + w - 7, y + h - 7],
  ].forEach(([bx, by]) => {
    ctx.beginPath();
    ctx.arc(bx, by, 2.5, 0, Math.PI * 2);
    ctx.fill();
  });

  const pad = 10;
  const bw = w - pad * 2;
  const bh = (h - pad * 3) / 2;

  // Botón PUERTA (arriba)
  const dy = y + pad;
  const onCooldown = !disabled && doorCooldown > 0.01;
  if (disabled) {
    ctx.fillStyle = '#22181a';
  } else if (onCooldown) {
    ctx.fillStyle = doorClosed ? '#14532d' : '#5f1919';
  } else if (doorClosed) {
    ctx.fillStyle = '#16a34a';
    drawRadialGlow(ctx, x + w * 0.5, dy + bh * 0.5, 6, bw * 0.95, 'rgba(34,197,94,0.45)');
  } else {
    ctx.fillStyle = '#991b1b';
    drawRadialGlow(ctx, x + w * 0.5, dy + bh * 0.5, 6, bw * 0.78, 'rgba(239,68,68,0.28)');
  }
  roundRect(ctx, x + pad, dy, bw, bh, 6);
  ctx.fill();
  ctx.strokeStyle = '#0a0b0e';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Barra sutil de cooldown de 1 segundo
  if (onCooldown) {
    ctx.save();
    roundRect(ctx, x + pad, dy, bw, bh, 6);
    ctx.clip();
    ctx.fillStyle = 'rgba(245, 158, 11, 0.35)';
    ctx.fillRect(x + pad, dy + bh - 5, bw * clamp(doorCooldown, 0, 1), 5);
    ctx.restore();
  }

  ctx.fillStyle = disabled ? '#52525b' : onCooldown ? '#cbd5e1' : '#f8fafc';
  ctx.font = '800 11px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(onCooldown ? 'ESPERÁ' : doorClosed ? 'CERRADA' : 'PUERTA', x + w * 0.5, dy + bh * 0.5 - 2);
  ctx.font = '700 10px monospace';
  ctx.fillStyle = disabled ? '#3f3f46' : 'rgba(255,255,255,0.78)';
  ctx.fillText(`[${keyDoor}]`, x + w * 0.5, dy + bh * 0.5 + 12);

  // Botón LUZ (abajo)
  const ly = dy + bh + pad;
  if (disabled) {
    ctx.fillStyle = '#1e1d22';
  } else if (lightOn) {
    ctx.fillStyle = '#f59e0b';
    drawRadialGlow(ctx, x + w * 0.5, ly + bh * 0.5, 6, bw * 1.0, 'rgba(251,191,36,0.52)');
  } else {
    ctx.fillStyle = '#475569';
    drawRadialGlow(ctx, x + w * 0.5, ly + bh * 0.5, 4, bw * 0.65, 'rgba(148,163,184,0.18)');
  }
  roundRect(ctx, x + pad, ly, bw, bh, 6);
  ctx.fill();
  ctx.strokeStyle = '#0a0b0e';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = disabled ? '#52525b' : lightOn ? '#09090b' : '#f1f5f9';
  ctx.font = '800 11px monospace';
  ctx.fillText('LUZ', x + w * 0.5, ly + bh * 0.5 - 2);
  ctx.font = '700 10px monospace';
  ctx.fillStyle = disabled ? '#3f3f46' : lightOn ? 'rgba(0,0,0,0.72)' : 'rgba(255,255,255,0.75)';
  ctx.fillText(`[${keyLight}]`, x + w * 0.5, ly + bh * 0.5 + 12);

  return {
    door: { x: x + pad - 6, y: dy - 6, w: bw + 12, h: bh + 12 },
    light: { x: x + pad - 6, y: ly - 6, w: bw + 12, h: bh + 12 },
  };
}

function drawDoorway(ctx, x, y, w, h, closedAmt, lightLevel, animId, t, blackout, blackoutEyes, side, reduceFlicker, panOffset) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  // Fondo profundo del pasillo (oscuro por defecto)
  const flick = lightLevel > 0.01 && !blackout
    ? (reduceFlicker ? 0.94 : safeFlicker(t, side === 'left' ? 3 : 8, false, 0.58))
    : 0;
  const beam = clamp(lightLevel * flick, 0, 1);

  ctx.fillStyle = '#030305';
  ctx.fillRect(x, y, w, h);

  if (beam > 0.015 && !blackout) {
    // Haz de luz del pasillo (más tenue y con contraluz dramático si hay una amenaza acechando)
    const g = ctx.createRadialGradient(x + w * 0.5, y + h * 0.36, 12, x + w * 0.5, y + h * 0.52, h * 0.74);
    g.addColorStop(0, `rgba(215, 226, 238, ${(0.38 * beam).toFixed(3)})`);
    g.addColorStop(0.58, `rgba(110, 122, 136, ${(0.16 * beam).toFixed(3)})`);
    g.addColorStop(1, 'rgba(4, 4, 7, 0.96)');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);

    // Líneas simples de perspectiva del pasillo iluminado
    ctx.strokeStyle = `rgba(18, 20, 26, ${(0.55 * beam).toFixed(2)})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y + h * 0.75);
    ctx.lineTo(x + w, y + h * 0.75);
    ctx.stroke();
  }

  // Animatrónico acechando en la puerta: invisible a oscuras; solo se distingue su silueta al encender la luz de ese lado
  if (animId && !blackout && beam > 0.04) {
    // Contraluz sutil detrás de la silueta para recortarla con nitidez sobre el pasillo oscuro
    drawRadialGlow(
      ctx,
      x + w * (side === 'left' ? 0.52 : 0.48),
      y + h * 0.46,
      14,
      w * 0.85,
      `rgba(205, 220, 235, ${(0.28 * beam).toFixed(3)})`,
      'rgba(0,0,0,0)'
    );

    ctx.save();
    ctx.globalAlpha = clamp(beam * 1.05, 0, 0.96);
    drawCharacter(ctx, animId, {
      x: x + w * (side === 'left' ? 0.54 : 0.46) - panOffset * 28,
      y: y + h * 0.98,
      scale: 1.48,
      t: reduceFlicker ? 0 : t,
      jawOpen: 0.2,
      staring: true,
      silhouette: true,
      tilt: side === 'left' ? 0.08 : -0.08,
      glowEyes: true,
    });
    ctx.restore();
  }

  // Ojos brillantes de Don Pollo durante el apagón en la puerta izquierda
  if (blackout && blackoutEyes > 0.05 && side === 'left') {
    ctx.save();
    ctx.globalAlpha = blackoutEyes;
    drawCharacter(ctx, 'pollo', {
      x: x + w * 0.54 - panOffset * 22,
      y: y + h * 0.95,
      scale: 1.45,
      t,
      silhouette: true,
      glowEyes: true,
      jawOpen: 0.35,
    });
    ctx.restore();
  }

  // Puerta metálica blindada (baja desde arriba)
  if (closedAmt > 0.005) {
    const dh = h * clamp(closedAmt, 0, 1);
    const dy = y - h + dh;
    const dg = ctx.createLinearGradient(x, dy, x + w, dy);
    dg.addColorStop(0, '#272a30');
    dg.addColorStop(0.5, '#434852');
    dg.addColorStop(1, '#23262c');
    ctx.fillStyle = dg;
    ctx.fillRect(x, dy, w, h);

    // Paneles horizontales reforzados
    ctx.strokeStyle = '#14161a';
    ctx.lineWidth = 4;
    for (let i = 1; i <= 5; i++) {
      const py = dy + (h * i) / 6;
      ctx.beginPath();
      ctx.moveTo(x, py);
      ctx.lineTo(x + w, py);
      ctx.stroke();
    }
    // Franja amarilla/negra inferior de seguridad
    ctx.fillStyle = '#ca8a04';
    ctx.fillRect(x, dy + h - 22, w, 18);
    ctx.fillStyle = '#111113';
    for (let sx = -20; sx < w + 20; sx += 28) {
      ctx.beginPath();
      ctx.moveTo(x + sx, dy + h - 22);
      ctx.lineTo(x + sx + 14, dy + h - 22);
      ctx.lineTo(x + sx + 4, dy + h - 4);
      ctx.lineTo(x + sx - 10, dy + h - 4);
      ctx.closePath();
      ctx.fill();
    }
  }

  ctx.restore();

  // Marco de acero de la puerta
  ctx.strokeStyle = '#121318';
  ctx.lineWidth = 10;
  ctx.strokeRect(x, y, w, h);
  ctx.strokeStyle = '#333842';
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 4, y - 4, w + 8, h + 8);
}

/**
 * Renderiza toda la oficina y devuelve los rectángulos clicables de los 4 botones físicos.
 */
export function drawOffice(ctx, w, h, t, state, frameTick) {
  const {
    panX = 0, // -1 (izquierda) .. +1 (derecha)
    leftDoor = 0,
    rightDoor = 0,
    leftDoorTarget = false,
    rightDoorTarget = false,
    leftLight = false,
    rightLight = false,
    leftLightLevel = leftLight ? 1 : 0,
    rightLightLevel = rightLight ? 1 : 0,
    leftDoorCooldown = 0,
    rightDoorCooldown = 0,
    doorDarkness = 0,
    leftAnim = null,
    rightAnim = null,
    blackout = false,
    blackoutEyes = 0,
    reduceFlicker = false,
    knockShake = 0,
    power = 100,
    posterHonkAnim = 0,
    fundador = null,
  } = state;

  // Coordenadas lógicas basadas en altura 720
  const scale = h / 720;
  const vw = w / scale;
  const halfWorld = 610; // Ancho total de pared: 1220 unidades lógicas
  // En pantallas estrechas (celular vertical) garantizamos que puerta (-565) y panel (-263) quepan completos
  const fitWallOffset = Math.max(115, halfWorld - vw * 0.5 + 18);
  const keepPanelInside = 263 + vw * 0.5 - 12;
  const maxOffset = vw < 520 ? Math.min(fitWallOffset, keepPanelInside) : fitWallOffset;
  const camX = panX * maxOffset;

  const shakeX = knockShake > 0 ? Math.sin(t * 78) * knockShake * 10 : 0;
  const shakeY = knockShake > 0 ? Math.cos(t * 64) * knockShake * 6 : 0;

  ctx.save();
  ctx.translate(w * 0.5 + shakeX, h * 0.5 + shakeY);
  ctx.scale(scale, scale);

  // ==========================
  // CAPA 1: PAREDES, PISO Y PUERTAS (parallax 1.0x)
  // ==========================
  ctx.save();
  ctx.translate(-camX, 0);

  // Fondo / pared trasera
  ctx.fillStyle = blackout ? '#050507' : '#1b1a1f';
  ctx.fillRect(-halfWorld - 240, -390, (halfWorld + 240) * 2, 780);

  if (!blackout) {
    // Techo
    ctx.fillStyle = '#0e0e12';
    ctx.fillRect(-halfWorld - 200, -390, (halfWorld + 200) * 2, 95);

    // Piso con perspectiva simple
    const fg = ctx.createLinearGradient(0, 195, 0, 380);
    fg.addColorStop(0, '#131217');
    fg.addColorStop(1, '#09080c');
    ctx.fillStyle = fg;
    ctx.fillRect(-halfWorld - 200, 195, (halfWorld + 200) * 2, 195);

    // Franja roja y ajedrezada gastada en el medio de la pared
    ctx.fillStyle = '#3b1116';
    ctx.fillRect(-260, -18, 520, 34);
    for (let i = -260; i < 260; i += 24) {
      ctx.fillStyle = ((i + 260) / 24) % 2 === 0 ? '#111015' : '#9ca3af';
      ctx.globalAlpha = 0.28;
      ctx.fillRect(i, -18, 12, 12);
      ctx.fillRect(i + 12, -6, 12, 12);
    }
    ctx.globalAlpha = 1;

    // Póster central "DON POCHOCLÓN" con cara de mascota (Easter egg: tocar el pico hace "honk")
    // TODO: reemplazar arte placeholder del cartel por imagen final en public/img/office-poster.png
    const honkBounce = !reduceFlicker && posterHonkAnim > 0 ? Math.sin(posterHonkAnim * Math.PI) * 0.06 : 0;
    ctx.save();
    ctx.translate(0, -145);
    ctx.scale(1 + honkBounce, 1 - honkBounce * 0.5);
    ctx.translate(0, 145);

    ctx.fillStyle = '#18141c';
    roundRect(ctx, -110, -238, 220, 186, 6);
    ctx.fill();
    ctx.strokeStyle = '#6b2128';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = '#d97706';
    ctx.font = '800 18px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('DON POCHOCLÓN', 0, -206);
    ctx.fillStyle = '#9ca3af';
    ctx.font = '700 10px monospace';
    ctx.fillText('POLLERÍA Y ENTRETENIMIENTO', 0, -189);

    drawCharacter(ctx, 'pollo', {
      x: 0,
      y: -66,
      scale: 0.42,
      t: 0,
      staring: true,
      glowEyes: false,
    });
    ctx.restore();

    // Cartelito lateral de reglas
    ctx.fillStyle = '#25211c';
    roundRect(ctx, 134, -196, 102, 118, 4);
    ctx.fill();
    ctx.strokeStyle = '#4a4136';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '700 9px monospace';
    ctx.fillText('REGLAS', 185, -176);
    ctx.font = '600 8px monospace';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('1. NO CORRER', 185, -156);
    ctx.fillText('2. NO GRITAR', 185, -138);
    ctx.fillText('3. CUIDÁ LA LUZ', 185, -120);
    ctx.fillText('4. 12AM - 6AM', 185, -102);

    // Tablero eléctrico izquierdo
    ctx.fillStyle = '#22262c';
    roundRect(ctx, -236, -196, 98, 112, 4);
    ctx.fill();
    ctx.strokeStyle = '#0e1014';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = power < 20 ? '#ef4444' : '#22c55e';
    ctx.beginPath();
    ctx.arc(-214, -174, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f59e0b';
    ctx.font = '700 8px monospace';
    ctx.fillText('ALTA TENSIÓN', -187, -138);

    // Luz cálida central de techo (se atenúa casi por completo si hay amenaza en puerta)
    const officeLit = 1 - clamp(doorDarkness, 0, 1) * 0.92;
    const ceilingFlick = safeFlicker(t, 2, reduceFlicker, power < 15 ? 0.25 : 0.72);
    drawRadialGlow(ctx, 0, -140, 20, 440, `rgba(255, 224, 178, ${(0.18 * ceilingFlick * officeLit).toFixed(3)})`);

    // Luz roja de emergencia pulsando suavemente
    const emergencyPulse = (reduceFlicker ? 0.14 : 0.08 + (0.12 + (power < 25 ? 0.16 : 0)) * (0.5 + 0.5 * Math.sin(t * 2.6))) * officeLit;
    drawRadialGlow(ctx, 0, -280, 10, 520, `rgba(220, 38, 38, ${emergencyPulse.toFixed(3)})`);

    // Aparición "El Fundador": silueta pálida y translúcida sobre pared o cartel central
    if (fundador && fundador.ghostAlpha > 0.01) {
      const fx = fundador.location === 'left' ? -205 : fundador.location === 'right' ? 205 : 0;
      const fy = fundador.location === 'center' ? -36 : 46;
      const fScale = fundador.location === 'center' ? 0.78 : 0.88;
      drawCharacter(ctx, 'fundador', {
        x: fx,
        y: fy,
        scale: fScale,
        t,
        alpha: fundador.ghostAlpha,
        reduceFlicker,
        tilt: fundador.location === 'left' ? 0.05 : fundador.location === 'right' ? -0.05 : 0,
      });
    }
  }

  // Puerta IZQUIERDA y panel físico pegado a su marco interior
  const doorW = 216;
  const doorH = 478;
  const doorY = -245;
  const leftDoorX = -565;
  const rightDoorX = 565 - doorW;

  drawDoorway(ctx, leftDoorX, doorY, doorW, doorH, leftDoor, leftLightLevel, leftAnim, t, blackout, blackoutEyes, 'left', reduceFlicker, panX);
  drawDoorway(ctx, rightDoorX, doorY, doorW, doorH, rightDoor, rightLightLevel, rightAnim, t, blackout, blackoutEyes, 'right', reduceFlicker, panX);

  const panelW = 76;
  const panelH = 148;
  const panelY = -36;
  const leftPanelX = leftDoorX + doorW + 10; // -339 .. -263 (cerca de la puerta para celular)
  const rightPanelX = rightDoorX - panelW - 10; // 263 .. 339

  const leftHits = drawWallPanel(ctx, leftPanelX, panelY, panelW, panelH, true, leftDoorTarget, leftLight, blackout, 'Q', 'Z', leftDoorCooldown);
  const rightHits = drawWallPanel(ctx, rightPanelX, panelY, panelW, panelH, false, rightDoorTarget, rightLight, blackout, 'E', 'X', rightDoorCooldown);

  ctx.restore(); // fin capa 1

  // ==========================
  // CAPA 2: CABLES Y LÁMPARA DE EMERGENCIA (parallax 1.09x)
  // ==========================
  ctx.save();
  ctx.translate(-camX * 1.09, 0);
  const sway = reduceFlicker ? 0 : Math.sin(t * 1.5) * 7;
  ctx.strokeStyle = '#09090d';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, -370);
  ctx.lineTo(sway, -278);
  ctx.moveTo(-180, -370);
  ctx.quadraticCurveTo(-140, -290, -240, -265);
  ctx.moveTo(195, -370);
  ctx.quadraticCurveTo(155, -280, 260, -250);
  ctx.stroke();

  // Pantalla de lámpara
  ctx.fillStyle = '#1b1d24';
  ctx.beginPath();
  ctx.moveTo(sway - 28, -270);
  ctx.lineTo(sway + 28, -270);
  ctx.lineTo(sway + 12, -286);
  ctx.lineTo(sway - 12, -286);
  ctx.closePath();
  ctx.fill();
  if (!blackout) {
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(sway, -268, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // ==========================
  // CAPA 3: ESCRITORIO, VENTILADOR Y TELÉFONO (parallax 1.2x)
  // ==========================
  ctx.save();
  ctx.translate(-camX * 1.2, 0);

  // Escritorio metálico central
  ctx.fillStyle = blackout ? '#08080b' : '#25262e';
  roundRect(ctx, -235, 118, 470, 32, 6);
  ctx.fill();
  ctx.strokeStyle = '#0a0a0e';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = blackout ? '#060608' : '#16171d';
  ctx.fillRect(-215, 150, 430, 220);

  // Monitores CRT apilados (izquierda del escritorio)
  if (!blackout) {
    [
      [-200, 36, 98, 82],
      [-186, -24, 72, 60],
    ].forEach(([mx, my, mw, mh], idx) => {
      ctx.fillStyle = '#1c1e24';
      roundRect(ctx, mx, my, mw, mh, 6);
      ctx.fill();
      ctx.strokeStyle = '#0b0c0f';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      const glow = safeFlicker(t, 15 + idx, reduceFlicker, 0.55);
      ctx.fillStyle = `rgba(34, 88, 72, ${(0.45 * glow).toFixed(2)})`;
      roundRect(ctx, mx + 9, my + 9, mw - 18, mh - 18, 3);
      ctx.fill();
    });
  }

  // Ventilador metálico girando (centro)
  ctx.save();
  ctx.translate(10, 56);
  ctx.fillStyle = '#14151a';
  ctx.fillRect(-10, 38, 20, 24);
  roundRect(ctx, -34, 56, 68, 10, 4);
  ctx.fill();
  // Jaula
  ctx.fillStyle = '#1d1f26';
  ctx.beginPath();
  ctx.arc(0, 0, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3f4452';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Aspas
  ctx.save();
  ctx.rotate(blackout ? 0.4 : t * 24);
  ctx.fillStyle = '#0b0c10';
  for (let b = 0; b < 4; b++) {
    ctx.rotate(Math.PI / 2);
    ctx.beginPath();
    ctx.ellipse(0, -18, 9, 17, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = '#4b5563';
  ctx.beginPath();
  ctx.arc(0, 0, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Vaso de pochoclos y teléfono viejo (derecha del escritorio)
  ctx.fillStyle = blackout ? '#0b0a0c' : '#9e1c26';
  ctx.beginPath();
  ctx.moveTo(96, 72);
  ctx.lineTo(132, 72);
  ctx.lineTo(124, 118);
  ctx.lineTo(104, 118);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#151012';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Teléfono de oficina
  ctx.fillStyle = blackout ? '#09090b' : '#2c2f38';
  roundRect(ctx, 152, 86, 68, 32, 6);
  ctx.fill();
  ctx.strokeStyle = '#0c0d11';
  ctx.stroke();
  // Tubo
  ctx.fillStyle = blackout ? '#0c0c10' : '#181a20';
  roundRect(ctx, 146, 74, 80, 14, 7);
  ctx.fill();
  if (state.phoneActive && !blackout) {
    ctx.fillStyle = Math.sin(t * 9) > 0 ? '#ef4444' : '#7f1d1d';
    ctx.beginPath();
    ctx.arc(206, 102, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore(); // fin capa 3
  ctx.restore(); // fin transform cámara

  // ==========================
  // CAPA 3.5: CAPA DE OSCURIDAD POR AMENAZA EN PUERTA
  // Cuando hay un animatrónico en la puerta, la oficina queda casi a oscuras;
  // solo se distingue su silueta si el jugador enciende la luz de ese lado.
  // ==========================
  if (!blackout && doorDarkness > 0.01) {
    const darkAlpha = clamp(doorDarkness * 0.88, 0, 0.9);
    ctx.fillStyle = `rgba(2, 2, 5, ${darkAlpha.toFixed(3)})`;
    ctx.fillRect(0, 0, w, h);

    // Re-proyectamos sobre la sombra únicamente la puerta iluminada (silueta) y los paneles tenues de pared
    ctx.save();
    ctx.translate(w * 0.5 + shakeX, h * 0.5 + shakeY);
    ctx.scale(scale, scale);
    ctx.translate(-camX, 0);

    if (leftLightLevel > 0.02) {
      drawDoorway(ctx, leftDoorX, doorY, doorW, doorH, leftDoor, leftLightLevel, leftAnim, t, false, 0, 'left', reduceFlicker, panX);
      drawRadialGlow(
        ctx,
        leftDoorX + doorW * 0.72,
        doorY + doorH * 0.52,
        16,
        290,
        `rgba(205, 220, 235, ${(0.16 * leftLightLevel).toFixed(3)})`,
        'rgba(0,0,0,0)'
      );
    }
    if (rightLightLevel > 0.02) {
      drawDoorway(ctx, rightDoorX, doorY, doorW, doorH, rightDoor, rightLightLevel, rightAnim, t, false, 0, 'right', reduceFlicker, panX);
      drawRadialGlow(
        ctx,
        rightDoorX + doorW * 0.28,
        doorY + doorH * 0.52,
        16,
        290,
        `rgba(205, 220, 235, ${(0.16 * rightLightLevel).toFixed(3)})`,
        'rgba(0,0,0,0)'
      );
    }

    // Mantenemos los botones físicos de pared tenuemente visibles en la oscuridad para poder operar puertas/luces
    ctx.save();
    ctx.globalAlpha = 0.62;
    drawWallPanel(ctx, leftPanelX, panelY, panelW, panelH, true, leftDoorTarget, leftLight, false, 'Q', 'Z', leftDoorCooldown);
    drawWallPanel(ctx, rightPanelX, panelY, panelW, panelH, false, rightDoorTarget, rightLight, false, 'E', 'X', rightDoorCooldown);
    ctx.restore();

    ctx.restore();
  }

  // ==========================
  // CAPA 3.7: TINTE FRÍO DE "EL FUNDADOR" (sin destellos con Reducir parpadeo)
  // ==========================
  if (!blackout && fundador && fundador.chillAlpha > 0.005) {
    const chill = clamp(fundador.chillAlpha, 0, 0.35);
    ctx.fillStyle = `rgba(140, 195, 228, ${chill.toFixed(3)})`;
    ctx.fillRect(0, 0, w, h);
    drawVignette(ctx, w, h, clamp(chill * 1.9, 0.12, 0.58), '18,42,64');
  }

  // ==========================
  // CAPA 4: ATMÓSFERA, GRANO Y VIÑETA (espacio de pantalla)
  // ==========================
  if (!blackout) {
    drawFilmGrain(ctx, w, h, reduceFlicker ? 0.03 : 0.068, frameTick);
    const vig = Math.max(power < 20 ? 0.88 : 0.78, 0.78 + doorDarkness * 0.16);
    drawVignette(ctx, w, h, vig, '4,2,6');
  } else {
    drawVignette(ctx, w, h, 0.96, '0,0,0');
  }

  // Convertir hitBoxes de capa 1 a coordenadas CSS de pantalla
  const toScreen = (r) => ({
    x: w * 0.5 + (r.x - camX) * scale + shakeX,
    y: h * 0.5 + r.y * scale + shakeY,
    w: r.w * scale,
    h: r.h * scale,
  });

  // Área interactiva del pico de Don Pollo en el cartel de la pared (Easter egg)
  const posterBeakWorld = { x: -24, y: -168, w: 48, h: 40 };

  return {
    leftDoor: toScreen(leftHits.door),
    leftLight: toScreen(leftHits.light),
    rightDoor: toScreen(rightHits.door),
    rightLight: toScreen(rightHits.light),
    posterBeak: toScreen(posterBeakWorld),
  };
}
