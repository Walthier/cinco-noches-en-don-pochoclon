/**
 * Renderizador de la oficina de seguridad de "Don Pochoclón" en primera persona
 * con parallax de varias capas, ambientación y decoración propia de la pollería,
 * y paneles físicos de PUERTA / LUZ ubicados junto a cada puerta lateral.
 *
 * Devuelve `hitBoxes` en coordenadas CSS de pantalla para detectar clics y toques exactos.
 */

import { drawCharacter } from './characters.js';
import { clamp, drawFilmGrain, drawRadialGlow, drawVignette, roundRect, safeFlicker } from './utils.js';

function drawWallPanel(ctx, x, y, w, h, isLeft, doorClosed, lightOn, disabled, doorCooldown = 0) {
  // Conducto metálico que conecta el panel con el marco de su puerta
  const conduitX = isLeft ? x - 14 : x + w;
  ctx.fillStyle = '#1d2026';
  ctx.fillRect(conduitX, y + 26, 16, 10);
  ctx.fillRect(conduitX, y + h - 36, 16, 10);
  ctx.strokeStyle = '#090a0d';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(conduitX, y + 26, 16, 10);
  ctx.strokeRect(conduitX, y + h - 36, 16, 10);

  // Caño vertical superior hacia el techo
  ctx.fillStyle = '#1a1d23';
  ctx.fillRect(x + w * 0.5 - 5, y - 220, 10, 222);
  ctx.strokeStyle = '#0a0b0e';
  ctx.strokeRect(x + w * 0.5 - 5, y - 220, 10, 222);

  // Caja metálica industrial montada en la pared junto a la puerta
  ctx.fillStyle = disabled ? '#141418' : '#2a2d35';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = '#0c0d11';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Borde biselado sutil interior
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 1.2;
  roundRect(ctx, x + 3, y + 3, w - 6, h - 6, 6);
  ctx.stroke();

  // Tornillos en las 4 esquinas
  ctx.fillStyle = '#525866';
  [
    [x + 7, y + 7],
    [x + w - 7, y + 7],
    [x + 7, y + h - 7],
    [x + w - 7, y + h - 7],
  ].forEach(([bx, by]) => {
    ctx.beginPath();
    ctx.arc(bx, by, 2.4, 0, Math.PI * 2);
    ctx.fill();
  });

  const pad = 10;
  const bw = w - pad * 2;
  const bh = (h - pad * 3) / 2;

  // Botón PUERTA (arriba, sin etiquetas de atajos de teclado)
  const dy = y + pad;
  const onCooldown = !disabled && doorCooldown > 0.01;
  if (disabled) {
    ctx.fillStyle = '#22181a';
  } else if (onCooldown) {
    ctx.fillStyle = doorClosed ? '#14532d' : '#5f1919';
  } else if (doorClosed) {
    ctx.fillStyle = '#16a34a';
    drawRadialGlow(ctx, x + w * 0.5, dy + bh * 0.5, 6, bw * 0.98, 'rgba(34,197,94,0.45)');
  } else {
    ctx.fillStyle = '#991b1b';
    drawRadialGlow(ctx, x + w * 0.5, dy + bh * 0.5, 6, bw * 0.8, 'rgba(239,68,68,0.28)');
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
    ctx.fillStyle = 'rgba(245, 158, 11, 0.38)';
    ctx.fillRect(x + pad, dy + bh - 5, bw * clamp(doorCooldown, 0, 1), 5);
    ctx.restore();
  }

  // Luz piloto superior del botón PUERTA
  ctx.fillStyle = disabled ? '#3f3f46' : doorClosed ? '#bbf7d0' : '#fecaca';
  ctx.beginPath();
  ctx.arc(x + w * 0.5, dy + 13, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = disabled ? '#52525b' : onCooldown ? '#cbd5e1' : '#f8fafc';
  ctx.font = '800 12px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(onCooldown ? 'ESPERÁ' : doorClosed ? 'CERRADA' : 'PUERTA', x + w * 0.5, dy + bh * 0.5 + 8);

  // Botón LUZ (abajo, sin etiquetas de atajos de teclado)
  const ly = dy + bh + pad;
  if (disabled) {
    ctx.fillStyle = '#1e1d22';
  } else if (lightOn) {
    ctx.fillStyle = '#f59e0b';
    drawRadialGlow(ctx, x + w * 0.5, ly + bh * 0.5, 6, bw * 1.05, 'rgba(251,191,36,0.52)');
  } else {
    ctx.fillStyle = '#475569';
    drawRadialGlow(ctx, x + w * 0.5, ly + bh * 0.5, 4, bw * 0.65, 'rgba(148,163,184,0.18)');
  }
  roundRect(ctx, x + pad, ly, bw, bh, 6);
  ctx.fill();
  ctx.strokeStyle = '#0a0b0e';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Luz piloto superior del botón LUZ
  ctx.fillStyle = disabled ? '#3f3f46' : lightOn ? '#fef3c7' : '#cbd5e1';
  ctx.beginPath();
  ctx.arc(x + w * 0.5, ly + 13, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = disabled ? '#52525b' : lightOn ? '#09090b' : '#f1f5f9';
  ctx.font = '800 13px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('LUZ', x + w * 0.5, ly + bh * 0.5 + 8);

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
    const g = ctx.createRadialGradient(x + w * 0.5, y + h * 0.36, 12, x + w * 0.5, y + h * 0.52, h * 0.74);
    g.addColorStop(0, `rgba(215, 226, 238, ${(0.38 * beam).toFixed(3)})`);
    g.addColorStop(0.58, `rgba(110, 122, 136, ${(0.16 * beam).toFixed(3)})`);
    g.addColorStop(1, 'rgba(4, 4, 7, 0.96)');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);

    // Perspectiva del pasillo iluminado (piso y franja de pared)
    ctx.fillStyle = `rgba(92, 24, 28, ${(0.32 * beam).toFixed(2)})`;
    ctx.fillRect(x, y + h * 0.54, w, 14);
    ctx.strokeStyle = `rgba(18, 20, 26, ${(0.55 * beam).toFixed(2)})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y + h * 0.75);
    ctx.lineTo(x + w, y + h * 0.75);
    ctx.stroke();
  }

  // Animatrónico acechando en la puerta: invisible a oscuras; solo visible al encender la luz de ese lado
  if (animId && !blackout && beam > 0.04) {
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
      x: x + w * (side === 'left' ? 0.54 : 0.46) - panOffset * 24,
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
      x: x + w * 0.54 - panOffset * 20,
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

    // Paneles horizontales reforzados y remaches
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
  ctx.strokeStyle = '#363c48';
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 4, y - 4, w + 8, h + 8);
}

/**
 * Pequeño balde rayado de pochoclos decorativo (para escritorio y estantería).
 */
function drawPopcornBucketProp(ctx, cx, bottomY, w, h, withPopcorn = true, blackout = false) {
  const topW = w;
  const botW = w * 0.72;
  const topY = bottomY - h;

  if (withPopcorn && !blackout) {
    // Granos dorados sobresaliendo arriba del balde
    const puffs = [
      [-0.32, -0.06, 0.22],
      [-0.14, -0.18, 0.24],
      [0.08, -0.2, 0.25],
      [0.28, -0.08, 0.22],
      [0.0, -0.05, 0.22],
    ];
    puffs.forEach(([ox, oy, or], idx) => {
      ctx.fillStyle = idx % 2 === 0 ? '#eab308' : '#fef08a';
      ctx.beginPath();
      ctx.arc(cx + ox * w, topY + oy * h, or * w, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#422006';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    });
  }

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - topW * 0.5, topY);
  ctx.lineTo(cx + topW * 0.5, topY);
  ctx.lineTo(cx + botW * 0.5, bottomY);
  ctx.lineTo(cx - botW * 0.5, bottomY);
  ctx.closePath();
  ctx.fillStyle = blackout ? '#0b0a0d' : '#dfd2b5';
  ctx.fill();

  if (!blackout) {
    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#a31b24';
    for (let i = -2; i <= 2; i += 2) {
      ctx.beginPath();
      ctx.moveTo(cx + i * (topW * 0.19) - topW * 0.09, topY - 2);
      ctx.lineTo(cx + i * (topW * 0.19) + topW * 0.09, topY - 2);
      ctx.lineTo(cx + i * (botW * 0.19) + botW * 0.09, bottomY + 2);
      ctx.lineTo(cx + i * (botW * 0.19) - botW * 0.09, bottomY + 2);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.strokeStyle = '#181113';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // Etiqueta central "DP"
  if (!blackout && w >= 36) {
    ctx.fillStyle = '#fef3c7';
    roundRect(ctx, cx - 12, topY + h * 0.34, 24, 14, 3);
    ctx.fill();
    ctx.strokeStyle = '#7f1d1d';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = '#7f1d1d';
    ctx.font = '800 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('DP', cx, topY + h * 0.34 + 10.5);
  }
}

/**
 * Renderiza toda la oficina de Don Pochoclón y devuelve los hitBoxes de los 4 botones y el pico del cartel.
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

  // Coordenadas lógicas basadas en altura 720 — oficina amplia para que cada puerta tenga su propio panel a su lado
  const scale = h / 720;
  const vw = w / scale;
  const halfWorld = 860; // Ancho total: 1720 unidades lógicas
  const fitWallOffset = Math.max(125, halfWorld - vw * 0.5 + 16);
  // En celular vertical (vw ~405) garantizamos que la puerta (-810) y su panel (-504) queden ambos visibles y tocables
  const keepPanelInside = 504 + vw * 0.5 - 48;
  const maxOffset = vw < 520 ? Math.min(fitWallOffset, keepPanelInside) : fitWallOffset;
  const camX = panX * maxOffset;

  const shakeX = knockShake > 0 ? Math.sin(t * 78) * knockShake * 10 : 0;
  const shakeY = knockShake > 0 ? Math.cos(t * 64) * knockShake * 6 : 0;

  ctx.save();
  ctx.translate(w * 0.5 + shakeX, h * 0.5 + shakeY);
  ctx.scale(scale, scale);

  // ==========================
  // CAPA 1: PAREDES, DECORACIÓN DON POCHOCLÓN, PISO Y PUERTAS (parallax 1.0x)
  // ==========================
  ctx.save();
  ctx.translate(-camX, 0);

  // Fondo / pared trasera con gradiente sutil de humedad y sombra
  if (blackout) {
    ctx.fillStyle = '#050507';
    ctx.fillRect(-halfWorld - 240, -390, (halfWorld + 240) * 2, 780);
  } else {
    const wallGrad = ctx.createLinearGradient(0, -300, 0, 220);
    wallGrad.addColorStop(0, '#16141a');
    wallGrad.addColorStop(0.52, '#211e24');
    wallGrad.addColorStop(1, '#141217');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(-halfWorld - 240, -390, (halfWorld + 240) * 2, 780);

    // Pilares / juntas de mampostería vieja
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.22)';
    ctx.lineWidth = 2;
    for (let wx = -560; wx <= 560; wx += 140) {
      ctx.beginPath();
      ctx.moveTo(wx, -295);
      ctx.lineTo(wx, 195);
      ctx.stroke();
    }

    // Zócalo oscuro inferior estilo rotisería/pollería
    ctx.fillStyle = '#151319';
    ctx.fillRect(-halfWorld - 200, 128, (halfWorld + 200) * 2, 68);
    ctx.fillStyle = '#2d1c1e';
    ctx.fillRect(-halfWorld - 200, 124, (halfWorld + 200) * 2, 5);

    // Techo oscuro con vigas
    ctx.fillStyle = '#0d0c11';
    ctx.fillRect(-halfWorld - 200, -390, (halfWorld + 200) * 2, 98);
    ctx.fillStyle = '#191720';
    ctx.fillRect(-halfWorld - 200, -296, (halfWorld + 200) * 2, 7);

    // Piso damero en perspectiva (baldosas envejecidas de Don Pochoclón)
    const fg = ctx.createLinearGradient(0, 195, 0, 385);
    fg.addColorStop(0, '#17151b');
    fg.addColorStop(1, '#09080c');
    ctx.fillStyle = fg;
    ctx.fillRect(-halfWorld - 200, 195, (halfWorld + 200) * 2, 195);

    const tileRows = 5;
    for (let r = 0; r < tileRows; r++) {
      const t0 = r / tileRows;
      const t1 = (r + 1) / tileRows;
      const y0 = 195 + t0 * t0 * 185;
      const y1 = 195 + t1 * t1 * 185;
      for (let c = -10; c < 10; c++) {
        if ((r + c) % 2 !== 0) continue;
        const spread0 = 78 + t0 * 44;
        const spread1 = 78 + t1 * 44;
        ctx.fillStyle = 'rgba(215, 200, 180, 0.055)';
        ctx.beginPath();
        ctx.moveTo(c * spread0, y0);
        ctx.lineTo((c + 1) * spread0, y0);
        ctx.lineTo((c + 1) * spread1, y1);
        ctx.lineTo(c * spread1, y1);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Cenefa roja y damero blanco/negro recorriendo toda la pared entre las dos puertas
    ctx.fillStyle = '#471319';
    ctx.fillRect(-594, -18, 1188, 36);
    ctx.fillStyle = '#6b1d25';
    ctx.fillRect(-594, -18, 1188, 3);
    ctx.fillRect(-594, 15, 1188, 3);
    for (let i = -588; i < 588; i += 24) {
      ctx.fillStyle = ((i + 600) / 24) % 2 === 0 ? '#0f0e13' : '#d6cfc2';
      ctx.globalAlpha = 0.28;
      ctx.fillRect(i, -14, 12, 12);
      ctx.fillRect(i + 12, -2, 12, 12);
    }
    ctx.globalAlpha = 1;

    // Banderines descoloridos de "Don Pochoclón" colgados en arco desde el techo
    ctx.strokeStyle = '#332f38';
    ctx.lineWidth = 2;
    [
      [-560, -288, -280, -238, -110, -286],
      [110, -286, 300, -238, 560, -288],
    ].forEach(([x0, y0, cx, cy, x1, y1]) => {
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(cx, cy, x1, y1);
      ctx.stroke();
      const flags = 8;
      for (let i = 1; i < flags; i++) {
        const u = i / flags;
        const fx = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * cx + u * u * x1;
        const fy = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * cy + u * u * y1;
        ctx.fillStyle = i % 3 === 0 ? '#6e1b22' : i % 3 === 1 ? '#8a5a18' : '#7a705d';
        ctx.beginPath();
        ctx.moveTo(fx - 10, fy);
        ctx.lineTo(fx + 10, fy);
        ctx.lineTo(fx, fy + 22);
        ctx.closePath();
        ctx.fill();
      }
    });

    // ------------------------------------------------------------------
    // SECTOR IZQUIERDO DE LA PARED (-490 .. -240):
    // Estantería de insumos de pollería + Tablero ALTA TENSIÓN + Cartel ofertas
    // ------------------------------------------------------------------
    // Estantería metálica superior izquierda con insumos de Don Pochoclón
    ctx.fillStyle = '#252830';
    ctx.fillRect(-478, -172, 152, 8);
    ctx.fillRect(-478, -94, 152, 8);
    ctx.fillStyle = '#15171d';
    ctx.fillRect(-470, -164, 6, 70);
    ctx.fillRect(-340, -164, 6, 70);

    // Estante alto: tarro gigante de SAL + pila de baldes de pochoclos DP + bidón de aceite
    // Frasco de SAL
    ctx.fillStyle = '#334155';
    roundRect(ctx, -464, -212, 26, 40, 4);
    ctx.fill();
    ctx.fillStyle = '#94a3b8';
    roundRect(ctx, -462, -220, 22, 9, 3);
    ctx.fill();
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(-461, -198, 20, 14);
    ctx.fillStyle = '#0f172a';
    ctx.font = '800 7px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SAL', -451, -189);

    // Dos baldes rayados de pochoclos apilados en el estante
    drawPopcornBucketProp(ctx, -408, -172, 34, 42, false, false);
    drawPopcornBucketProp(ctx, -406, -184, 30, 32, false, false);

    // Bidón de aceite de freidora
    ctx.fillStyle = '#854d0e';
    roundRect(ctx, -374, -216, 32, 44, 5);
    ctx.fill();
    ctx.strokeStyle = '#2e1a05';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#d97706';
    ctx.fillRect(-369, -200, 22, 14);
    ctx.fillStyle = '#1c1003';
    ctx.font = '800 6px monospace';
    ctx.fillText('ACEITE', -358, -191);

    // Estante bajo: cajas de servilletas "DP" y lata de salsa cheddar
    ctx.fillStyle = '#5c4b37';
    roundRect(ctx, -466, -134, 54, 40, 3);
    ctx.fill();
    ctx.strokeStyle = '#292017';
    ctx.stroke();
    ctx.fillStyle = '#d6c7ad';
    ctx.font = '700 8px monospace';
    ctx.fillText('SERVILL.', -439, -112);

    ctx.fillStyle = '#b45309';
    roundRect(ctx, -400, -132, 36, 38, 4);
    ctx.fill();
    ctx.strokeStyle = '#451a03';
    ctx.stroke();
    ctx.fillStyle = '#fef3c7';
    ctx.font = '800 7px monospace';
    ctx.fillText('CHEDDAR', -382, -111);

    // Caja de cartón "MAÍZ PISINGALLO" en el piso a la izquierda del escritorio
    ctx.fillStyle = '#473928';
    roundRect(ctx, -462, 118, 96, 86, 4);
    ctx.fill();
    ctx.strokeStyle = '#1f1810';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(-456, 134, 84, 18);
    ctx.fillStyle = '#f5ebd6';
    ctx.font = '800 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('DON POCHOCLÓN', -414, 146);
    ctx.fillStyle = '#c8b89a';
    ctx.font = '700 8px monospace';
    ctx.fillText('MAÍZ x25 KG', -414, 168);

    // Tablero eléctrico izquierdo "ALTA TENSIÓN"
    ctx.fillStyle = '#22262e';
    roundRect(ctx, -296, -206, 108, 122, 5);
    ctx.fill();
    ctx.strokeStyle = '#0d0f14';
    ctx.lineWidth = 3;
    ctx.stroke();
    // Franja amarilla/negra de advertencia
    ctx.fillStyle = '#a16207';
    ctx.fillRect(-288, -198, 92, 12);
    ctx.fillStyle = '#0f1014';
    for (let sx = -288; sx < -200; sx += 16) {
      ctx.fillRect(sx, -198, 7, 12);
    }
    // Palanca de corte y LED de estado de batería
    ctx.fillStyle = power < 20 ? '#ef4444' : '#22c55e';
    ctx.beginPath();
    ctx.arc(-274, -172, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3f4552';
    roundRect(ctx, -222, -178, 16, 34, 3);
    ctx.fill();
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(-220, -162, 12, 12);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f59e0b';
    ctx.font = '800 9px monospace';
    ctx.fillText('ALTA TENSIÓN', -242, -124);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 7px monospace';
    ctx.fillText('GENERADOR LOCAL', -242, -106);

    // ------------------------------------------------------------------
    // SECTOR CENTRAL DE LA PARED (-170 .. +170):
    // Póster principal "DON POCHOCLÓN" (Easter egg del pico intacto) + dibujos infantiles
    // ------------------------------------------------------------------
    // Dibujos viejos pegados con cinta a ambos lados del póster central
    // Izquierda del póster: dibujito infantil de un pochoclo feliz
    ctx.save();
    ctx.translate(-148, -148);
    ctx.rotate(-0.07);
    ctx.fillStyle = '#cfc4aa';
    ctx.fillRect(-24, -30, 48, 60);
    ctx.strokeStyle = '#3d3528';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-24, -30, 48, 60);
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(-10, -4, 20, 22);
    ctx.fillStyle = '#eab308';
    ctx.beginPath();
    ctx.arc(0, -10, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1f1a16';
    ctx.font = '700 6px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('MI POLLO', 0, 26);
    ctx.restore();

    // Derecha del póster: aviso viejo de combo
    ctx.save();
    ctx.translate(148, -166);
    ctx.rotate(0.06);
    ctx.fillStyle = '#d4c39e';
    ctx.fillRect(-24, -26, 48, 52);
    ctx.strokeStyle = '#473927';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-24, -26, 48, 52);
    ctx.fillStyle = '#7f1d1d';
    ctx.font = '800 7px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('COMBO', 0, -10);
    ctx.fillText('POCHOCLO', 0, 2);
    ctx.fillStyle = '#1f1812';
    ctx.font = '700 8px monospace';
    ctx.fillText('$150', 0, 16);
    ctx.restore();

    // Póster central "DON POCHOCLÓN" con cara de Don Pollo (Easter egg: tocar el pico hace "honk")
    // TODO: reemplazar arte placeholder del cartel por imagen final en public/img/office-poster.png
    const honkBounce = !reduceFlicker && posterHonkAnim > 0 ? Math.sin(posterHonkAnim * Math.PI) * 0.06 : 0;
    ctx.save();
    ctx.translate(0, -145);
    ctx.scale(1 + honkBounce, 1 - honkBounce * 0.5);
    ctx.translate(0, 145);

    ctx.fillStyle = '#1a141c';
    roundRect(ctx, -110, -238, 220, 186, 6);
    ctx.fill();
    // Rayas tenues de fondo del cartel
    ctx.save();
    roundRect(ctx, -110, -238, 220, 186, 6);
    ctx.clip();
    ctx.fillStyle = 'rgba(153, 27, 27, 0.14)';
    for (let sx = -108; sx < 110; sx += 28) {
      ctx.fillRect(sx, -238, 14, 186);
    }
    ctx.restore();
    ctx.strokeStyle = '#7a252d';
    ctx.lineWidth = 4;
    roundRect(ctx, -110, -238, 220, 186, 6);
    ctx.stroke();

    ctx.fillStyle = '#f59e0b';
    ctx.font = '800 18px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('DON POCHOCLÓN', 0, -206);
    ctx.fillStyle = '#cbd5e1';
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

    // ------------------------------------------------------------------
    // SECTOR DERECHO DE LA PARED (+190 .. +490):
    // Cartel de REGLAS + Pizarra de corcho de Beto + Calendario Agosto 2021 + Tacho
    // ------------------------------------------------------------------
    // Cartelito de REGLAS
    ctx.fillStyle = '#29241d';
    roundRect(ctx, 192, -206, 106, 124, 4);
    ctx.fill();
    ctx.strokeStyle = '#574c3d';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '800 10px monospace';
    ctx.fillText('REGLAS', 245, -184);
    ctx.font = '600 8px monospace';
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText('1. NO CORRER', 245, -162);
    ctx.fillText('2. NO GRITAR', 245, -143);
    ctx.fillText('3. CUIDÁ LA LUZ', 245, -124);
    ctx.fillText('4. 12AM - 6AM', 245, -105);

    // Pizarra de corcho del encargado (Beto) con notas, precios y llaves colgadas
    ctx.fillStyle = '#3b281c';
    roundRect(ctx, 316, -214, 162, 134, 5);
    ctx.fill();
    ctx.strokeStyle = '#1c120b';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Nota amarilla "NO TOCAR LA FREIDORA"
    ctx.save();
    ctx.translate(352, -172);
    ctx.rotate(-0.06);
    ctx.fillStyle = '#d4b452';
    ctx.fillRect(-26, -24, 52, 48);
    ctx.fillStyle = '#7f1d1d';
    ctx.beginPath();
    ctx.arc(0, -19, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1e1608';
    ctx.font = '800 6.5px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('OJO CON', 0, -5);
    ctx.fillText('LA FREIDORA', 0, 6);
    ctx.fillText('— BETO', 0, 17);
    ctx.restore();

    // Mini recorte de diario clavado en la pizarra
    ctx.save();
    ctx.translate(432, -176);
    ctx.rotate(0.05);
    ctx.fillStyle = '#cfc2a6';
    ctx.fillRect(-30, -24, 60, 48);
    ctx.fillStyle = '#1f1912';
    ctx.font = '800 6px serif';
    ctx.textAlign = 'center';
    ctx.fillText('EL DIARIO', 0, -13);
    ctx.fillStyle = '#4a3d2b';
    ctx.fillRect(-22, -7, 44, 2);
    ctx.fillRect(-22, -1, 38, 2);
    ctx.fillRect(-22, 5, 42, 2);
    ctx.fillRect(-22, 11, 32, 2);
    ctx.restore();

    // Menú viejo de precios clavado abajo en el corcho
    ctx.fillStyle = '#1e1a18';
    ctx.fillRect(330, -134, 86, 44);
    ctx.strokeStyle = '#6b2128';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(330, -134, 86, 44);
    ctx.fillStyle = '#f59e0b';
    ctx.font = '800 7px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('MENÚ DEL DÍA', 373, -122);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 6.5px monospace';
    ctx.fillText('POLLO AL SPIEDO', 373, -110);
    ctx.fillText('BALDE + CHEDDAR', 373, -99);

    // Calendario viejo detenido en "AGO 2021" (fecha del cierre del local)
    ctx.fillStyle = '#ddd3be';
    roundRect(ctx, 426, -134, 42, 46, 2);
    ctx.fill();
    ctx.fillStyle = '#8f1d24';
    ctx.fillRect(426, -134, 42, 12);
    ctx.fillStyle = '#fef2f2';
    ctx.font = '800 7px monospace';
    ctx.fillText('AGO 21', 447, -125);
    ctx.fillStyle = '#1f1912';
    ctx.font = '800 13px monospace';
    ctx.fillText('20', 447, -104);

    // Tacho de basura metálico con vasos arrugados a la derecha del escritorio
    ctx.fillStyle = '#252930';
    ctx.beginPath();
    ctx.moveTo(354, 134);
    ctx.lineTo(416, 134);
    ctx.lineTo(406, 214);
    ctx.lineTo(364, 214);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#0d0f14';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    // Borde superior y papel/vaso asomando
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(366, 122, 18, 14);
    ctx.fillStyle = '#cfc2a8';
    ctx.beginPath();
    ctx.arc(394, 128, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3b414d';
    roundRect(ctx, 350, 130, 70, 8, 3);
    ctx.fill();

    // Luz cálida central de techo (constante: no avisa visualmente si hay alguien en la puerta)
    const ceilingFlick = safeFlicker(t, 2, reduceFlicker, power < 15 ? 0.25 : 0.72);
    drawRadialGlow(ctx, 0, -140, 20, 480, `rgba(255, 224, 178, ${(0.18 * ceilingFlick).toFixed(3)})`);

    // Luz roja de emergencia pulsando suavemente
    const emergencyPulse = reduceFlicker ? 0.14 : 0.08 + (0.12 + (power < 25 ? 0.16 : 0)) * (0.5 + 0.5 * Math.sin(t * 2.6));
    drawRadialGlow(ctx, 0, -280, 10, 560, `rgba(220, 38, 38, ${emergencyPulse.toFixed(3)})`);

    // Aparición "El Fundador": silueta pálida y translúcida sobre pared izquierda, cartel central o derecha
    if (fundador && fundador.ghostAlpha > 0.01) {
      const fx = fundador.location === 'left' ? -345 : fundador.location === 'right' ? 345 : 0;
      const fy = fundador.location === 'center' ? -36 : 48;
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

  // Puerta IZQUIERDA (-810..-594) y Puerta DERECHA (+594..+810)
  const doorW = 216;
  const doorH = 478;
  const doorY = -245;
  const leftDoorX = -810;
  const rightDoorX = 810 - doorW;

  drawDoorway(ctx, leftDoorX, doorY, doorW, doorH, leftDoor, leftLightLevel, leftAnim, t, blackout, blackoutEyes, 'left', reduceFlicker, panX);
  drawDoorway(ctx, rightDoorX, doorY, doorW, doorH, rightDoor, rightLightLevel, rightAnim, t, blackout, blackoutEyes, 'right', reduceFlicker, panX);

  // Paneles físicos de PUERTA y LUZ montados junto a cada puerta lateral (sin atajos de teclado)
  const panelW = 78;
  const panelH = 152;
  const panelY = -38;
  const leftPanelX = leftDoorX + doorW + 12; // -582 .. -504 (junto a la puerta izquierda)
  const rightPanelX = rightDoorX - panelW - 12; // +504 .. +582 (junto a la puerta derecha)

  const leftHits = drawWallPanel(ctx, leftPanelX, panelY, panelW, panelH, true, leftDoorTarget, leftLight, blackout, leftDoorCooldown);
  const rightHits = drawWallPanel(ctx, rightPanelX, panelY, panelW, panelH, false, rightDoorTarget, rightLight, blackout, rightDoorCooldown);

  ctx.restore(); // fin capa 1

  // ==========================
  // CAPA 2: CABLES Y LÁMPARA DE EMERGENCIA (parallax 1.09x)
  // ==========================
  ctx.save();
  ctx.translate(-camX * 1.09, 0);
  const sway = reduceFlicker ? 0 : Math.sin(t * 1.5) * 6;
  ctx.strokeStyle = '#09090d';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, -370);
  ctx.lineTo(sway, -278);
  ctx.moveTo(-210, -370);
  ctx.quadraticCurveTo(-165, -290, -295, -255);
  ctx.moveTo(225, -370);
  ctx.quadraticCurveTo(180, -280, 315, -245);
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
  // CAPA 3: ESCRITORIO DON POCHOCLÓN, MONITORES, VENTILADOR, POCHOCLOS Y TELÉFONO (parallax 1.2x)
  // ==========================
  ctx.save();
  ctx.translate(-camX * 1.2, 0);

  // Escritorio metálico central con cajonera y borde gastado
  ctx.fillStyle = blackout ? '#08080b' : '#282932';
  roundRect(ctx, -262, 118, 524, 34, 6);
  ctx.fill();
  ctx.strokeStyle = '#0a0a0e';
  ctx.lineWidth = 3;
  ctx.stroke();
  if (!blackout) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.fillRect(-256, 121, 512, 4);
  }

  ctx.fillStyle = blackout ? '#060608' : '#16171e';
  ctx.fillRect(-242, 152, 484, 220);
  // Cajones metálicos laterales del escritorio
  if (!blackout) {
    ctx.strokeStyle = '#0c0d12';
    ctx.lineWidth = 2;
    ctx.strokeRect(-228, 166, 116, 48);
    ctx.strokeRect(-228, 220, 116, 56);
    ctx.strokeRect(112, 166, 116, 48);
    ctx.fillStyle = '#475569';
    roundRect(ctx, -184, 185, 28, 7, 3);
    ctx.fill();
    roundRect(ctx, -184, 244, 28, 7, 3);
    ctx.fill();
    roundRect(ctx, 156, 185, 28, 7, 3);
    ctx.fill();
  }

  // Torre de monitores CRT de seguridad (izquierda del escritorio)
  if (!blackout) {
    [
      [-232, 34, 104, 84],
      [-216, -28, 76, 62],
      [-126, 62, 64, 56],
    ].forEach(([mx, my, mw, mh], idx) => {
      ctx.fillStyle = '#1e2028';
      roundRect(ctx, mx, my, mw, mh, 6);
      ctx.fill();
      ctx.strokeStyle = '#0b0c10';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      const glow = safeFlicker(t, 15 + idx, reduceFlicker, 0.58);
      ctx.fillStyle = `rgba(34, 92, 74, ${(0.48 * glow).toFixed(2)})`;
      roundRect(ctx, mx + 9, my + 9, mw - 18, mh - 18, 3);
      ctx.fill();
      // Líneas finas de señal en el monitor
      ctx.fillStyle = 'rgba(180, 240, 215, 0.14)';
      ctx.fillRect(mx + 12, my + 16 + ((idx * 9) % 18), mw - 24, 3);
      // LED piloto encendido
      ctx.fillStyle = idx === 2 ? '#f59e0b' : '#22c55e';
      ctx.beginPath();
      ctx.arc(mx + mw - 11, my + mh - 6, 2.3, 0, Math.PI * 2);
      ctx.fill();
    });
    // Calcomanía "DP" pegada en el monitor principal
    ctx.fillStyle = '#991b1b';
    roundRect(ctx, -225, 106, 22, 10, 2);
    ctx.fill();
    ctx.fillStyle = '#fef3c7';
    ctx.font = '800 7px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('DP', -214, 113.5);
  }

  // Ventilador metálico girando (centro del escritorio)
  ctx.save();
  ctx.translate(-2, 54);
  ctx.fillStyle = '#14151a';
  ctx.fillRect(-10, 38, 20, 26);
  roundRect(ctx, -36, 56, 72, 10, 4);
  ctx.fill();
  // Jaula metálica con aros concéntricos
  ctx.fillStyle = '#1c1e26';
  ctx.beginPath();
  ctx.arc(0, 0, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#474d5e';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Aspas
  ctx.save();
  ctx.rotate(blackout ? 0.4 : t * 24);
  ctx.fillStyle = '#0a0b0f';
  for (let b = 0; b < 4; b++) {
    ctx.rotate(Math.PI / 2);
    ctx.beginPath();
    ctx.ellipse(0, -19, 9.5, 18, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#525b6e';
  ctx.beginPath();
  ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Balde de pochoclos "Don Pochoclón" con pochoclos rebalsando + granitos sobre el escritorio
  drawPopcornBucketProp(ctx, 84, 118, 48, 56, true, blackout);
  if (!blackout) {
    // Granitos de pochoclo derramados sobre la mesa
    [
      [54, 115, 4.2],
      [62, 117, 3.4],
      [113, 116, 4.0],
    ].forEach(([px, py, pr]) => {
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
    });

    // Salero de mesa chiquito junto al balde
    ctx.fillStyle = '#475569';
    roundRect(ctx, 118, 92, 14, 26, 3);
    ctx.fill();
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(120, 102, 10, 14);
    ctx.fillStyle = '#94a3b8';
    roundRect(ctx, 117, 86, 16, 7, 3);
    ctx.fill();

    // Pote de salsa cheddar abierto con etiqueta amarilla
    ctx.fillStyle = '#d97706';
    roundRect(ctx, 138, 100, 24, 18, 4);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(140, 97, 20, 5);
  }

  // Vaso rojo de gaseosa con tapa blanca y sorbete (extremo izquierdo libre del centro)
  ctx.fillStyle = blackout ? '#0b0a0c' : '#9e1c26';
  ctx.beginPath();
  ctx.moveTo(-64, 78);
  ctx.lineTo(-42, 78);
  ctx.lineTo(-46, 118);
  ctx.lineTo(-60, 118);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#151012';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  if (!blackout) {
    ctx.fillStyle = '#e2e8f0';
    roundRect(ctx, -66, 74, 26, 5, 2);
    ctx.fill();
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-53, 74);
    ctx.lineTo(-49, 60);
    ctx.lineTo(-41, 56);
    ctx.stroke();
  }

  // Teléfono viejo de oficina con cable enrulado (derecha del escritorio)
  ctx.fillStyle = blackout ? '#09090b' : '#2c303a';
  roundRect(ctx, 174, 84, 72, 34, 6);
  ctx.fill();
  ctx.strokeStyle = '#0c0d11';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Tubo
  ctx.fillStyle = blackout ? '#0c0c10' : '#181a21';
  roundRect(ctx, 168, 72, 84, 15, 7);
  ctx.fill();
  // Cable enrulado cayendo por el costado derecho del teléfono
  if (!blackout) {
    ctx.strokeStyle = '#111217';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(244, 102);
    ctx.bezierCurveTo(260, 108, 250, 126, 258, 146);
    ctx.stroke();
    // Teclas diminutas
    ctx.fillStyle = '#475569';
    for (let kr = 0; kr < 3; kr++) {
      for (let kc = 0; kc < 3; kc++) {
        ctx.fillRect(184 + kc * 9, 92 + kr * 7, 6, 4);
      }
    }
  }
  if (state.phoneActive && !blackout) {
    ctx.fillStyle = Math.sin(t * 9) > 0 ? '#ef4444' : '#7f1d1d';
    ctx.beginPath();
    ctx.arc(232, 100, 3.8, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore(); // fin capa 3
  ctx.restore(); // fin transform cámara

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
    const vig = power < 20 ? 0.88 : 0.78;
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

  // Área interactiva del pico de Don Pollo en el cartel de la pared (Easter egg intacto)
  const posterBeakWorld = { x: -24, y: -168, w: 48, h: 40 };

  return {
    leftDoor: toScreen(leftHits.door),
    leftLight: toScreen(leftHits.light),
    rightDoor: toScreen(rightHits.door),
    rightLight: toScreen(rightHits.light),
    posterBeak: toScreen(posterBeakWorld),
  };
}
