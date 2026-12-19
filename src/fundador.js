/**
 * Lógica pura (sin DOM) de la aparición "El Fundador".
 * Permite probar aparición, pista de 3 s, evitación en 5 s (tablet 2 s o mirar al lado opuesto),
 * castigo de energía/bloqueo 5 s en N2-N3 / Modo relajado y ataque letal en N4-N5 / Personalizada.
 */

import { FUNDADOR_CONFIG } from './config/fundador.js';

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

export class FundadorSystem {
  constructor(nightConfig = null, isCustom = false) {
    this.reset(nightConfig, isCustom);
  }

  reset(nightConfig = null, isCustom = false) {
    this.nightNumber = nightConfig?.number ?? 1;
    this.isCustom = Boolean(isCustom);
    this.level = clamp(Number(nightConfig?.levels?.fundador) || 0, 0, 20);

    // En campaña no aparece antes de startNight (Noche 2); en Noche personalizada depende de su slider (0-20)
    if (!this.isCustom && this.nightNumber < FUNDADOR_CONFIG.startNight) {
      this.level = 0;
    }
    this.active = this.level > 0;

    if (!this.active) {
      this.maxAppearances = 0;
    } else if (this.isCustom) {
      this.maxAppearances = this.level >= 14 ? 3 : this.level >= 7 ? 2 : 1;
    } else {
      this.maxAppearances =
        this.nightNumber >= 4
          ? FUNDADOR_CONFIG.maxAppearancesNight4Plus
          : FUNDADOR_CONFIG.maxAppearancesNight2To3;
    }

    this.appearancesCount = 0;
    this.phase = 'idle'; // 'idle' | 'telegraph' | 'active' | 'fading'
    this.phaseTimer = 0;
    this.location = 'center'; // 'left' | 'center' | 'right'
    this.checkTimer = 0;
    this.cooldownTimer = 0;
    this.tabletAvoidTimer = 0;
    this.lookAwayTimer = 0;
    this.tabletLockTimer = 0;
    this.fadeAlpha = 0;
  }

  get isTabletLocked() {
    return this.tabletLockTimer > 0;
  }

  get isThreatening() {
    return this.phase === 'telegraph' || this.phase === 'active';
  }

  isLookingAway(panX) {
    if (this.location === 'left') return panX >= 0.35;
    if (this.location === 'right') return panX <= -0.35;
    // Sobre el cartel central: mirar hacia cualquiera de los dos costados alejados
    return Math.abs(panX) >= 0.55;
  }

  /**
   * Fuerza una aparición (útil en pruebas unitarias/simulaciones).
   */
  triggerAppearance(location = 'center') {
    this.phase = 'telegraph';
    this.phaseTimer = 0;
    this.location = location;
    this.tabletAvoidTimer = 0;
    this.lookAwayTimer = 0;
    this.appearancesCount += 1;
    return { type: 'fundador-telegraph', location };
  }

  update(dt, ctx = {}) {
    const {
      elapsed = 0,
      hasDoorThreat = false,
      tabletOpen = false,
      panX = 0,
      blackout = false,
      relaxedMode = false,
      rng = Math.random,
    } = ctx;

    const events = [];
    if (this.tabletLockTimer > 0) {
      this.tabletLockTimer = Math.max(0, this.tabletLockTimer - dt);
    }

    if (blackout) {
      this.phase = 'idle';
      this.fadeAlpha = 0;
      return events;
    }

    if (this.phase === 'fading') {
      this.fadeAlpha = Math.max(0, this.fadeAlpha - dt * 2.2);
      if (this.fadeAlpha <= 0.001) {
        this.phase = 'idle';
      }
      return events;
    }

    if (!this.active) return events;

    if (this.cooldownTimer > 0) {
      this.cooldownTimer = Math.max(0, this.cooldownTimer - dt);
    }

    if (this.phase === 'idle') {
      if (this.appearancesCount >= this.maxAppearances) return events;
      if (elapsed < FUNDADOR_CONFIG.minElapsedSeconds) return events;
      if (hasDoorThreat || this.cooldownTimer > 0) return events;

      this.checkTimer += dt;
      if (this.checkTimer >= FUNDADOR_CONFIG.checkIntervalSeconds) {
        this.checkTimer -= FUNDADOR_CONFIG.checkIntervalSeconds;
        // Probabilidad controlada por nivel (0..20)
        const chance = 0.08 + (this.level / 20) * 0.44;
        if (rng() < chance) {
          const locs = FUNDADOR_CONFIG.locations;
          const loc = locs[Math.floor(rng() * locs.length)];
          events.push(this.triggerAppearance(loc));
        }
      }
      return events;
    }

    if (this.phase === 'telegraph') {
      // Si llega un animatrónico a una puerta antes de manifestarse, abortamos sin contar como aparición perdida
      if (hasDoorThreat) {
        this.phase = 'idle';
        this.phaseTimer = 0;
        this.appearancesCount = Math.max(0, this.appearancesCount - 1);
        this.cooldownTimer = 15;
        return events;
      }
      this.phaseTimer += dt;
      if (this.phaseTimer >= FUNDADOR_CONFIG.telegraphSeconds) {
        this.phase = 'active';
        this.phaseTimer = 0;
        this.tabletAvoidTimer = 0;
        this.lookAwayTimer = 0;
        events.push({ type: 'fundador-appear', location: this.location });
      }
      return events;
    }

    if (this.phase === 'active') {
      this.phaseTimer += dt;

      // Forma 1 de evitarlo: abrir la tablet y mirar cualquier cámara durante 2 segundos
      if (tabletOpen && !this.isTabletLocked) {
        this.tabletAvoidTimer += dt;
        if (this.tabletAvoidTimer >= FUNDADOR_CONFIG.avoidTabletSeconds) {
          this.phase = 'fading';
          this.fadeAlpha = 0.55;
          this.cooldownTimer = FUNDADOR_CONFIG.minSecondsBetweenAppearances;
          events.push({ type: 'fundador-avoided', by: 'tablet' });
          return events;
        }
      } else {
        this.tabletAvoidTimer = Math.max(0, this.tabletAvoidTimer - dt * 0.6);
      }

      // Forma 2 de evitarlo: girar la vista hacia el lado opuesto
      if (!tabletOpen && this.isLookingAway(panX)) {
        this.lookAwayTimer += dt;
        if (this.lookAwayTimer >= FUNDADOR_CONFIG.avoidLookAwaySeconds) {
          this.phase = 'fading';
          this.fadeAlpha = 0.55;
          this.cooldownTimer = FUNDADOR_CONFIG.minSecondsBetweenAppearances;
          events.push({ type: 'fundador-avoided', by: 'look-away' });
          return events;
        }
      } else {
        this.lookAwayTimer = Math.max(0, this.lookAwayTimer - dt * 0.8);
      }

      // Si pasan 5 segundos sin evitarlo -> castigo según noche y Modo relajado
      if (this.phaseTimer >= FUNDADOR_CONFIG.activeDurationSeconds) {
        this.cooldownTimer = FUNDADOR_CONFIG.minSecondsBetweenAppearances;
        const energyPunishOnly =
          Boolean(relaxedMode) || (!this.isCustom && this.nightNumber < FUNDADOR_CONFIG.lethalFromNight);

        if (energyPunishOnly) {
          this.phase = 'fading';
          this.fadeAlpha = 0.65;
          this.tabletLockTimer = FUNDADOR_CONFIG.tabletLockSeconds;
          events.push({
            type: 'fundador-drain',
            powerPenalty: FUNDADOR_CONFIG.powerPenalty,
            lockSeconds: FUNDADOR_CONFIG.tabletLockSeconds,
          });
        } else {
          this.phase = 'idle';
          this.fadeAlpha = 0;
          events.push({ type: 'jumpscare', id: FUNDADOR_CONFIG.id, side: 'center', pan: 0 });
        }
        return events;
      }
    }

    return events;
  }

  getSnapshot() {
    let humIntensity = 0;
    let ghostAlpha = 0;
    let chillAlpha = 0;

    if (this.phase === 'telegraph') {
      const p = clamp(this.phaseTimer / FUNDADOR_CONFIG.telegraphSeconds, 0, 1);
      humIntensity = 0.1 + p * 0.55;
      chillAlpha = p * 0.14;
      ghostAlpha = 0;
    } else if (this.phase === 'active') {
      const p = clamp(this.phaseTimer / FUNDADOR_CONFIG.activeDurationSeconds, 0, 1);
      humIntensity = 0.65 + p * 0.35;
      chillAlpha = 0.14 + p * 0.16;
      ghostAlpha = 0.24 + Math.min(1, this.phaseTimer / 0.9) * 0.34;
    } else if (this.phase === 'fading') {
      ghostAlpha = this.fadeAlpha;
      chillAlpha = this.fadeAlpha * 0.25;
      humIntensity = 0;
    }

    return {
      active: this.active,
      phase: this.phase,
      location: this.location,
      humIntensity,
      ghostAlpha,
      chillAlpha,
      tabletLocked: this.isTabletLocked,
      tabletLockRemaining: this.tabletLockTimer,
    };
  }
}
