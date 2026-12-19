/**
 * Lógica pura (sin DOM) de las mecánicas extra:
 * - Campana de pedidos (señuelo con 3 usos, recarga de 30 s y gasto leve de energía).
 * - Mantenimiento de la freidora (aviso cada 60-90 s, 20 s de gracia; sube consumo y ruido, NO mata).
 */

import { FRYER_CONFIG, ORDER_BELL_CONFIG } from './config/mechanics.js';

function randRange(min, max, rng = Math.random) {
  return min + rng() * (max - min);
}

export class OrderBellSystem {
  constructor() {
    this.reset();
  }

  reset() {
    this.unlimited = Boolean(ORDER_BELL_CONFIG.unlimited) || !Number.isFinite(ORDER_BELL_CONFIG.maxUses);
    this.maxUses = this.unlimited ? Infinity : ORDER_BELL_CONFIG.maxUses;
    this.usesLeft = this.maxUses;
    this.cooldown = 0;
  }

  canRing() {
    return (this.unlimited || this.usesLeft > 0) && this.cooldown <= 0;
  }

  ring() {
    if (!this.canRing()) return { ok: false };
    if (!this.unlimited) {
      this.usesLeft -= 1;
    }
    this.cooldown = ORDER_BELL_CONFIG.cooldownSeconds;
    return {
      ok: true,
      powerCost: ORDER_BELL_CONFIG.powerCost,
      stunSeconds: ORDER_BELL_CONFIG.divertStunSeconds,
      usesLeft: this.usesLeft,
      unlimited: this.unlimited,
    };
  }

  update(dt) {
    if (this.cooldown > 0) {
      this.cooldown = Math.max(0, this.cooldown - dt);
    }
  }

  getSnapshot() {
    return {
      unlimited: this.unlimited,
      usesLeft: this.usesLeft,
      maxUses: this.maxUses,
      cooldown: this.cooldown,
      ready: this.canRing(),
    };
  }
}

export class FryerSystem {
  constructor() {
    this.reset();
  }

  reset(rng = Math.random) {
    this.state = 'ok'; // 'ok' | 'alert' | 'overdue'
    this.nextAlertIn = randRange(FRYER_CONFIG.minIntervalSec, FRYER_CONFIG.maxIntervalSec, rng);
    this.alertElapsed = 0;
  }

  get extraPowerPerSec() {
    return this.state === 'overdue' ? FRYER_CONFIG.extraPowerPerSec : 0;
  }

  get extraNoiseLevel() {
    if (this.state === 'overdue') return 1.0;
    if (this.state === 'alert') return 0.25;
    return 0;
  }

  resetFryer(rng = Math.random) {
    if (this.state === 'ok') return false;
    this.state = 'ok';
    this.alertElapsed = 0;
    this.nextAlertIn = randRange(FRYER_CONFIG.minIntervalSec, FRYER_CONFIG.maxIntervalSec, rng);
    return true;
  }

  update(dt, { blackout = false, rng = Math.random } = {}) {
    const events = [];
    if (blackout) return events;

    if (this.state === 'ok') {
      this.nextAlertIn -= dt;
      if (this.nextAlertIn <= 0) {
        this.state = 'alert';
        this.alertElapsed = 0;
        events.push({ type: 'fryer-alert' });
      }
    } else if (this.state === 'alert') {
      this.alertElapsed += dt;
      if (this.alertElapsed >= FRYER_CONFIG.graceSeconds) {
        this.state = 'overdue';
        events.push({ type: 'fryer-overdue' });
      }
    }
    // En estado 'overdue' nunca mata al jugador: solo mantiene consumo extra y ruido hasta reiniciar.
    return events;
  }

  getSnapshot() {
    return {
      state: this.state,
      needsReset: this.state !== 'ok',
      overdue: this.state === 'overdue',
      graceRemaining:
        this.state === 'alert' ? Math.max(0, FRYER_CONFIG.graceSeconds - this.alertElapsed) : 0,
    };
  }
}
