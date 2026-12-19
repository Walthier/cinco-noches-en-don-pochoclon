/**
 * Lógica pura (sin DOM) del animatrónico Salerito y la pochoclera de CAM 07.
 * Permite simular la mecánica de cuerda, caminata de 15 s y frenado desde Node.
 */

import { SALERITO_CONFIG, SALERITO_PRIMERA_NOCHE_ACTIVA } from './config/salerito.js';

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

export class SaleritoSystem {
  constructor(nightConfig = null, isCustom = false) {
    this.reset(nightConfig, isCustom);
  }

  reset(nightConfig = null, isCustom = false) {
    this.nightNumber = nightConfig?.number ?? 1;
    this.isCustom = Boolean(isCustom);
    const unlockedByNight = this.isCustom || this.nightNumber >= SALERITO_PRIMERA_NOCHE_ACTIVA;
    const rawLevel = clamp(Number(nightConfig?.levels?.salerito) || 0, 0, 20);
    this.level = unlockedByNight ? rawLevel : 0;
    this.active = unlockedByNight && this.level > 0;
    this.graceSeconds = nightConfig?.graceSeconds ?? 10;
    this.drainMultiplier = Number(nightConfig?.saleritoDrainMult) || 1.0;
    this.walkDuration = SALERITO_CONFIG.walkDurationSeconds;
    this.meter = 100;
    this.state = 'inside'; // 'inside' | 'peeking' | 'walking'
    this.walkTimer = 0;
    this.crankAngle = 0;
    this.popAccum = 0;
    this.wasFull = true;
    this.windingRecently = 0;
    this.warningNotified = false;
    this.pausedByCall = false;
    this.nightProgress = 0;
  }

  applyLevelDelta(delta) {
    if (!delta) return;
    if (!this.isCustom && this.nightNumber < SALERITO_PRIMERA_NOCHE_ACTIVA) return;
    this.level = clamp(this.level + delta, 0, 20);
    if (this.level > 0) this.active = true;
  }

  get isLow() {
    return this.active && this.meter <= SALERITO_CONFIG.warningThreshold && this.meter > 0;
  }

  get isDanger() {
    return this.active && (this.meter <= 0 || this.state === 'walking');
  }

  get effectiveDrainPerSec() {
    if (!this.active || this.level <= 0) return 0;
    const levelFactor = 0.6 + (this.level / 20) * 0.78;
    // Se descarga progresivamente más rápido a medida que avanza la noche (12 AM -> 6 AM)
    const hourFactor = 1 + clamp(this.nightProgress, 0, 1) * (SALERITO_CONFIG.nightProgressDrainMaxBonus ?? 0.42);
    return SALERITO_CONFIG.baseDrainPerSec * levelFactor * this.drainMultiplier * hourFactor;
  }

  _applyWindGain(gain, angleDelta, relaxedWalkMult = 1.0) {
    const events = [];
    if (!this.active || gain <= 0) return events;

    const prevMeter = this.meter;
    this.meter = clamp(this.meter + gain, 0, 100);
    this.crankAngle += angleDelta;
    this.windingRecently = 0.35;

    // Mientras se da cuerda, saltan pochoclos con efecto visual y sonido "pop"
    this.popAccum += gain;
    while (this.popAccum >= 3.2) {
      this.popAccum -= 3.2;
      events.push({ type: 'salerito-pop' });
    }

    // Si estaba caminando hacia la oficina, darle cuerda lo frena y lo devuelve a la pochoclera
    if (this.state === 'walking') {
      this.walkTimer = Math.max(0, this.walkTimer - gain * 0.22 * relaxedWalkMult);
      if (this.meter >= SALERITO_CONFIG.returnThreshold) {
        this.state = this.meter <= SALERITO_CONFIG.warningThreshold ? 'peeking' : 'inside';
        this.walkTimer = 0;
        this.warningNotified = false;
        events.push({ type: 'salerito-returned' });
      }
    } else if (this.meter > SALERITO_CONFIG.warningThreshold) {
      this.state = 'inside';
      this.warningNotified = false;
    }

    // Campanita corta opcional al llenar del todo el balde
    if (this.meter >= 100 && prevMeter < 98 && !this.wasFull) {
      this.wasFull = true;
      events.push({ type: 'salerito-full' });
    } else if (this.meter < 92) {
      this.wasFull = false;
    }

    return events;
  }

  /** Girar la manivela circular (deltaRadians en radianes, horario o antihorario) */
  windByAngle(deltaRadians) {
    const absRad = Math.abs(deltaRadians);
    if (absRad < 0.001) return [];
    const gain = (absRad / (Math.PI * 2)) * SALERITO_CONFIG.gainPerTurn;
    return this._applyWindGain(gain, deltaRadians);
  }

  /** Modo accesibilidad: mantener presionado botón o barra espaciadora */
  windByHold(dt) {
    if (dt <= 0) return [];
    const gain = SALERITO_CONFIG.holdGainPerSec * dt;
    return this._applyWindGain(gain, dt * 4.8);
  }

  update(dt, ctx = {}) {
    const events = [];
    if (!this.active || ctx.blackout) {
      this.pausedByCall = false;
      return events;
    }

    const elapsed = ctx.elapsed ?? 0;
    const drainScale = ctx.drainScale ?? 1.0; // ej. 0.7 en Modo relajado
    const walkScale = ctx.walkScale ?? 1.0; // ej. 1.35 en Modo relajado
    const callActive = Boolean(ctx.callActive);
    this.nightProgress = clamp(Number(ctx.nightProgress) || 0, 0, 1);
    this.walkDuration = SALERITO_CONFIG.walkDurationSeconds * walkScale;
    this.pausedByCall = callActive;

    if (this.windingRecently > 0) {
      this.windingRecently = Math.max(0, this.windingRecently - dt);
    }

    // Regla 4.2: durante la llamada inicial (Noche 2+), el medidor NO baja y Salerito NO puede salir
    if (callActive) {
      this.state = 'inside';
      this.walkTimer = 0;
      return events;
    }

    if (elapsed < this.graceSeconds) return events;

    // Si el jugador está dando cuerda activamente, pausamos el desgaste durante ese instante
    if (this.windingRecently <= 0 && this.state !== 'walking') {
      const drain = this.effectiveDrainPerSec * drainScale;
      this.meter = Math.max(0, this.meter - drain * dt);
      if (this.meter < 94) this.wasFull = false;

      if (this.meter <= SALERITO_CONFIG.warningThreshold && this.meter > 0) {
        this.state = 'peeking';
        if (!this.warningNotified) {
          this.warningNotified = true;
          events.push({ type: 'salerito-low' });
        }
      }

      if (this.meter <= 0) {
        this.meter = 0;
        this.state = 'walking';
        this.walkTimer = 0;
        events.push({ type: 'salerito-out' });
      }
    } else if (this.state === 'walking' && this.windingRecently <= 0) {
      // Recorrido hacia la oficina (~15 s): si no le vuelven a dar cuerda a tiempo, ataca
      this.walkTimer += dt;
      if (this.walkTimer >= this.walkDuration) {
        events.push({ type: 'jumpscare', id: SALERITO_CONFIG.id, side: 'center', pan: 0 });
        return events;
      }
    }

    return events;
  }

  getSnapshot() {
    return {
      active: this.active,
      meter: this.meter,
      state: this.state,
      isLow: this.isLow,
      isDanger: this.isDanger,
      pausedByCall: this.pausedByCall,
      crankAngle: this.crankAngle,
      walkProgress: this.state === 'walking' ? clamp(this.walkTimer / Math.max(1, this.walkDuration), 0, 1) : 0,
      walkRemaining: this.state === 'walking' ? Math.max(0, this.walkDuration - this.walkTimer) : this.walkDuration,
    };
  }
}
