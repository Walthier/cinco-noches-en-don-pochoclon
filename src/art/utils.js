/**
 * Utilidades compartidas de Canvas 2D y caché liviana de grano de película (60 fps).
 */

let grainCanvas = null;
let grainPattern = null;

export function roundRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function drawRadialGlow(ctx, x, y, rInner, rOuter, colorInner, colorOuter = 'rgba(0,0,0,0)') {
  const g = ctx.createRadialGradient(x, y, rInner, x, y, rOuter);
  g.addColorStop(0, colorInner);
  g.addColorStop(1, colorOuter);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, rOuter, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Devuelve un valor de parpadeo determinista/orgánico entre min y 1.
 * Si reduceFlicker está activo, devuelve un valor estable y suave sin destellos bruscos.
 */
export function safeFlicker(t, seed = 1, reduceFlicker = false, min = 0.55) {
  if (reduceFlicker) {
    return min + (1 - min) * (0.86 + 0.08 * Math.sin(t * 1.4 + seed));
  }
  const wave =
    Math.sin(t * 17.3 + seed * 3.1) * 0.4 +
    Math.sin(t * 43.7 + seed * 7.7) * 0.35 +
    Math.sin(t * 5.9 + seed * 1.9) * 0.25;
  if (wave < -0.58) return min;
  if (wave < -0.25) return min + (1 - min) * 0.45;
  return 0.92 + 0.08 * wave;
}

export function drawFilmGrain(ctx, w, h, alpha = 0.075, frameTick = 0) {
  if (alpha <= 0.005) return;
  if (!grainCanvas) {
    grainCanvas = document.createElement('canvas');
    grainCanvas.width = 128;
    grainCanvas.height = 128;
    const gctx = grainCanvas.getContext('2d');
    const img = gctx.createImageData(128, 128);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const v = Math.floor(Math.random() * 255);
      d[i] = v;
      d[i + 1] = v;
      d[i + 2] = v;
      d[i + 3] = 255;
    }
    gctx.putImageData(img, 0, 0);
    grainPattern = null;
  }
  if (!grainPattern) {
    grainPattern = ctx.createPattern(grainCanvas, 'repeat');
  }
  if (!grainPattern) return;

  const ox = ((frameTick * 37) % 128) | 0;
  const oy = ((frameTick * 53) % 128) | 0;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(-ox, -oy);
  ctx.fillStyle = grainPattern;
  ctx.fillRect(ox, oy, w + 128, h + 128);
  ctx.restore();
}

export function drawVignette(ctx, w, h, strength = 0.78, tint = '0,0,0') {
  const cx = w * 0.5;
  const cy = h * 0.5;
  const outer = Math.hypot(cx, cy) * 1.04;
  const inner = Math.min(w, h) * 0.28;
  const g = ctx.createRadialGradient(cx, cy, inner, cx, cy, outer);
  g.addColorStop(0, `rgba(${tint},0)`);
  g.addColorStop(0.62, `rgba(${tint},${(strength * 0.36).toFixed(3)})`);
  g.addColorStop(1, `rgba(${tint},${strength.toFixed(3)})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

export function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}
