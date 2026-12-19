/**
 * Motor principal de "Cinco noches en Don Pochoclón".
 * Coordina el loop de 60 fps, cámara en primera persona, entradas (mouse, teclado, táctil),
 * puertas/luces, energía, secuencia de apagón, llamadas telefónicas, IA, susto y 6 AM.
 */

import { AnimatronicAI } from './ai.js';
import { drawJumpscare, drawMenuBackdrop } from './art/characters.js';
import { drawOffice } from './art/office.js';
import { drawCameraFeed } from './art/rooms.js';
import { clamp, lerp } from './art/utils.js';
import { audio } from './audio.js';
import { CameraSystem } from './cameras.js';
import {
  ANIMATRONICS,
  ANTI_STRESS_CONFIG,
  GAME_CONFIG,
  NIGHTS,
  PHONE_CALLS,
  POSTER_HONK_CONFIG,
  ROOM_BY_ID,
  SALERITO_CONFIG,
} from './data.js';
import { FryerSystem, OrderBellSystem } from './mechanics.js';
import { SaleritoSystem } from './salerito.js';

function hitTest(px, py, rect) {
  return rect && px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h;
}

export class GameEngine {
  constructor(canvas, callbacks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.cb = callbacks;

    this.width = 1280;
    this.height = 720;
    this.dpr = 1;

    this.mode = 'warning'; // 'warning' | 'menu' | 'intro' | 'playing' | 'blackout' | 'jumpscare' | 'win' | 'gameover'
    this.settings = {
      reduceFlicker: false,
      subtitles: true,
      explicitSubtitles: false,
      saleritoHoldMode: SALERITO_CONFIG.defaultHoldMode,
      relaxedMode: false,
    };
    this.time = 0;
    this.frameTick = 0;
    this.rafId = null;
    this.lastNow = 0;

    // Estado de la noche
    this.nightConfig = NIGHTS[0];
    this.isCustom = false;
    this.customLevels = null;
    this.customOptions = null;
    this.elapsed = 0;
    this.currentHour = 0; // 0 = 12 AM .. 6 = 6 AM
    this.power = GAME_CONFIG.START_POWER;
    this.usageBars = 1;

    // Cámara y controles de oficina
    this.panX = 0;
    this.panVel = 0;
    this.pointerNormX = 0.5;
    this.pointerActive = false;
    this.dragState = null;
    this.keys = new Set();
    this.edgeTurn = 0; // -1, 0, +1 (flechas táctiles móviles)

    this.leftDoorTarget = false;
    this.rightDoorTarget = false;
    this.leftDoor = 0;
    this.rightDoor = 0;
    this.doorCooldown = { left: 0, right: 0 };
    this.leftLight = false;
    this.rightLight = false;
    this.leftLightLevel = 0;
    this.rightLightLevel = 0;
    this.doorDarkness = 0;
    this.knockShake = 0;
    this.posterHonkCooldown = 0;
    this.posterHonkAnim = 0;
    this.hitBoxes = {};

    // Sistemas
    this.ai = new AnimatronicAI(NIGHTS[0]);
    this.cameras = new CameraSystem();
    this.salerito = new SaleritoSystem(NIGHTS[0]);
    this.orderBell = new OrderBellSystem();
    this.fryer = new FryerSystem();
    this.saleritoHolding = false;
    this.saleritoTutorialSeen = false;
    this.saleritoTutorialTimer = 0;

    // Llamada telefónica
    this.phone = { phase: 'idle', timer: 0, lines: [], lineIndex: -1, voiceTick: 0 };

    // Secuencias especiales
    this.introEndsAt = 0;
    this.blackoutTimer = 0;
    this.blackoutAttackAt = 10;
    this.blackoutEyes = 0;
    this.blackoutMusicStarted = false;
    this.jumpscare = { who: 'pollo', timer: 0 };

    // Subtítulo de pista sonora breve (para accesibilidad y juego sin auriculares)
    this.cueCaption = { text: '', timer: 0 };
    this.lastHudPush = 0;
    this.pausedByHidden = false;

    this._bindEvents();
    this.resize();
  }

  applySettings(settings) {
    this.settings = { ...this.settings, ...settings };
    audio.applySettings(this.settings);
    if (!this.settings.subtitles && !this.settings.explicitSubtitles) {
      this.cb.onSubtitle('');
      this.cb.onAudioCue('');
    }
  }

  start() {
    if (this.rafId !== null) return;
    this.lastNow = performance.now();
    const loop = (now) => {
      this.rafId = requestAnimationFrame(loop);
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastNow) / 1000));
      this.lastNow = now;
      if (!this.pausedByHidden) {
        this.update(dt);
        this.render();
      }
    };
    this.rafId = requestAnimationFrame(loop);
  }

  resize() {
    const vw = window.visualViewport ? window.visualViewport.width : window.innerWidth;
    const vh = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    document.documentElement.style.setProperty('--app-h', `${Math.round(vh)}px`);
    this.width = Math.max(320, Math.round(vw));
    this.height = Math.max(320, Math.round(vh));
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
  }

  enterMenu() {
    this.mode = 'menu';
    this.cameras.reset();
    this.salerito.reset(null);
    this.orderBell.reset();
    this.fryer.reset();
    this.saleritoHolding = false;
    this.saleritoTutorialTimer = 0;
    this.leftLight = false;
    this.rightLight = false;
    this.leftLightLevel = 0;
    this.rightLightLevel = 0;
    this.doorDarkness = 0;
    this.doorCooldown = { left: 0, right: 0 };
    this.posterHonkCooldown = 0;
    this.posterHonkAnim = 0;
    audio.setLightBuzz(false);
    audio.setFryerNoise(0);
    audio.stopBlackoutMusic();
    audio.resetSaleritoMusic();
    audio.startAmbience('menu');
    this.cb.onModeChange('menu', {});
    this.cb.onPhoneState(false, false);
    this.cb.onSubtitle('');
    this.cb.onAudioCue('');
    this._pushSaleritoUi();
    this._pushExtrasUi();
  }

  setSaleritoTutorialSeen(seen) {
    this.saleritoTutorialSeen = Boolean(seen);
  }

  skipSaleritoTutorial() {
    if (this.saleritoTutorialTimer > 0) {
      this.saleritoTutorialTimer = 0;
      this.saleritoTutorialSeen = true;
      this.cb.onSaleritoTutorialDone?.();
      this._pushSaleritoUi();
    }
  }

  startNight(nightNumber, isCustom = false, customLevels = null, customOptions = null) {
    audio.unlock();
    this.isCustom = isCustom;
    this.customLevels = customLevels ? { ...customLevels } : null;
    this.customOptions = customOptions ? { ...customOptions } : null;

    if (isCustom && customLevels) {
      const salLevel = customLevels.salerito ?? 0;
      const salDrain = customOptions?.saleritoDrain ?? SALERITO_CONFIG.customDrainDefault;
      this.nightConfig = {
        number: 6,
        label: 'Noche personalizada',
        subtitle: `${customLevels.pollo}/${customLevels.cono}/${customLevels.cheddar}/${customLevels.cascaron}/${salLevel}`,
        graceSeconds: 6,
        powerMultiplier: 1.04,
        saleritoDrainMult: salDrain,
        levels: { ...customLevels, salerito: salLevel },
        hourBoost: {},
      };
    } else {
      const idx = clamp((nightNumber || 1) - 1, 0, NIGHTS.length - 1);
      this.nightConfig = NIGHTS[idx];
    }

    this.elapsed = 0;
    this.currentHour = 0;
    this.power = GAME_CONFIG.START_POWER;
    this.usageBars = 1;
    this.panX = 0;
    this.panVel = 0;
    this.leftDoorTarget = false;
    this.rightDoorTarget = false;
    this.leftDoor = 0;
    this.rightDoor = 0;
    this.doorCooldown = { left: 0, right: 0 };
    this.leftLight = false;
    this.rightLight = false;
    this.leftLightLevel = 0;
    this.rightLightLevel = 0;
    this.doorDarkness = 0;
    this.knockShake = 0;
    this.posterHonkCooldown = 0;
    this.posterHonkAnim = 0;
    this.keys.clear();
    this.edgeTurn = 0;

    this.ai.reset(this.nightConfig);
    this.cameras.reset();
    this.salerito.reset(this.nightConfig);
    this.orderBell.reset();
    this.fryer.reset();
    this.saleritoHolding = false;
    this.saleritoTutorialTimer =
      this.salerito.active && !this.saleritoTutorialSeen && !isCustom
        ? SALERITO_CONFIG.tutorialDurationSeconds
        : 0;
    audio.resetSaleritoMusic();
    audio.setFryerNoise(0);

    // Llamada telefónica (en Noches 1 a 5)
    const lines = !isCustom ? PHONE_CALLS[this.nightConfig.number] || [] : [];
    this.phone = {
      phase: lines.length > 0 ? 'waiting' : 'done',
      timer: 0,
      lines,
      lineIndex: -1,
      voiceTick: 0,
    };

    this.cueCaption = { text: '', timer: 0 };
    this.blackoutTimer = 0;
    this.blackoutEyes = 0;
    this.blackoutMusicStarted = false;

    this.mode = 'intro';
    this.introEndsAt = performance.now() + 2300;
    audio.stopBlackoutMusic();
    audio.setLightBuzz(false);
    audio.setAmbienceLevel('off');

    this.cb.onSubtitle('');
    this.cb.onAudioCue('');
    this.cb.onPhoneState(false, false);
    this.cb.onTabletChange(false, this.cameras.activeCam, false);
    this.cb.onModeChange('intro', {
      label: this.nightConfig.label,
      subtitle: this.nightConfig.subtitle,
      number: this.nightConfig.number,
    });
    this._pushHud(true);
    this._pushSaleritoUi();
    this._pushExtrasUi();
  }

  retryNight() {
    this.startNight(
      this.isCustom ? 6 : this.nightConfig.number,
      this.isCustom,
      this.customLevels,
      this.customOptions
    );
  }

  _recalcUsage() {
    const activeSystems =
      (this.leftDoorTarget ? 1 : 0) +
      (this.rightDoorTarget ? 1 : 0) +
      (this.leftLight ? 1 : 0) +
      (this.rightLight ? 1 : 0) +
      (this.cameras.targetOpen ? 1 : 0);
    this.usageBars = clamp(1 + activeSystems, 1, GAME_CONFIG.MAX_USAGE_BARS);
    return activeSystems;
  }

  toggleDoor(side) {
    if (this.mode !== 'playing' || this.cameras.targetOpen) return;
    if (this.doorCooldown[side] > 0) {
      audio.playSwitchClick(side === 'left' ? -0.8 : 0.8, false);
      return;
    }
    this.doorCooldown[side] = GAME_CONFIG.DOOR_COOLDOWN_SEC;
    if (side === 'left') {
      this.leftDoorTarget = !this.leftDoorTarget;
      audio.playDoorToggle(-0.8, this.leftDoorTarget);
    } else {
      this.rightDoorTarget = !this.rightDoorTarget;
      audio.playDoorToggle(0.8, this.rightDoorTarget);
    }
    this._recalcUsage();
    this._pushHud(true);
  }

  toggleLight(side) {
    if (this.mode !== 'playing' || this.cameras.targetOpen) return;
    if (side === 'left') {
      this.leftLight = !this.leftLight;
      if (this.leftLight) this.rightLight = false;
      audio.playSwitchClick(-0.75, this.leftLight);
      audio.setLightBuzz(this.leftLight, -0.75);
    } else {
      this.rightLight = !this.rightLight;
      if (this.rightLight) this.leftLight = false;
      audio.playSwitchClick(0.75, this.rightLight);
      audio.setLightBuzz(this.rightLight, 0.75);
    }
    this._recalcUsage();
    this._pushHud(true);
  }

  toggleTablet(force = null) {
    if (this.mode !== 'playing') return;
    const changed = this.cameras.toggle(force);
    if (!changed) return;
    if (this.cameras.targetOpen) {
      // Al levantar la tablet se apagan las luces del pasillo para evitar gasto accidental
      this.leftLight = false;
      this.rightLight = false;
      audio.setLightBuzz(false);
    } else {
      this.saleritoHolding = false;
    }
    audio.playTablet(this.cameras.targetOpen);
    audio.setAmbienceLevel(this.cameras.targetOpen ? 'tablet' : 'office');
    this.cb.onTabletChange(this.cameras.targetOpen, this.cameras.activeCam, this.cameras.cam3Down);
    this._recalcUsage();
    this._pushHud(true);
    this._pushSaleritoUi();
    this._pushExtrasUi();
  }

  selectCamera(camId) {
    if (this.mode !== 'playing' || !this.cameras.targetOpen) return;
    if (this.cameras.selectCam(camId)) {
      if (camId !== SALERITO_CONFIG.cameraId) {
        this.saleritoHolding = false;
      }
      audio.playCamSwitch();
      this.cb.onTabletChange(true, this.cameras.activeCam, this.cameras.cam3Down);
      this._pushSaleritoUi();
    }
  }

  windSaleritoByCrank(deltaRadians) {
    if (
      this.mode !== 'playing' ||
      !this.cameras.targetOpen ||
      this.cameras.activeCam !== SALERITO_CONFIG.cameraId ||
      !this.salerito.active
    ) {
      return;
    }
    const evs = this.salerito.windByAngle(deltaRadians);
    this._handleSaleritoEvents(evs);
    this._pushSaleritoUi();
  }

  setSaleritoHold(holding) {
    this.saleritoHolding = Boolean(holding);
  }

  _handleSaleritoEvents(events) {
    for (const ev of events) {
      switch (ev.type) {
        case 'salerito-pop':
          audio.playPopcornPop();
          this.cb.onSaleritoPop?.();
          break;
        case 'salerito-full':
          audio.playSaleritoFullBell();
          break;
        case 'salerito-low':
          this._showCue(
            'La melodía de feria se vuelve lenta y desafinada',
            `[El balde de ${SALERITO_CONFIG.name} está bajo — revisá CAM 07]`,
            2.4
          );
          break;
        case 'salerito-out':
          this._showCue(
            'La melodía de la pochoclera se detuvo',
            `[¡${SALERITO_CONFIG.name} salió de CAM 07! Dale cuerda antes de 15 s]`,
            3.2
          );
          break;
        case 'salerito-returned':
          audio.playSaleritoFullBell();
          this._showCue(
            'La melodía de feria vuelve a sonar',
            `[${SALERITO_CONFIG.name} volvió a la pochoclera]`,
            2.2
          );
          break;
        case 'jumpscare':
          this._triggerJumpscare(ev.id);
          return;
      }
    }
  }

  _pushSaleritoUi() {
    this.cb.onSaleritoUpdate?.(this.salerito.getSnapshot(), {
      isTabletOpen: this.mode === 'playing' && this.cameras.targetOpen,
      activeCam: this.cameras.activeCam,
      holdMode: Boolean(this.settings.saleritoHoldMode),
      tutorialActive: this.mode === 'playing' && this.saleritoTutorialTimer > 0,
    });
  }

  ringOrderBell() {
    if (this.mode !== 'playing' || !this.cameras.targetOpen) return;
    const res = this.orderBell.ring();
    if (!res.ok) return;

    audio.playOrderBell();
    this.power = Math.max(0, this.power - res.powerCost);
    const diverted = this.ai.divertClosestFromDoors(res.stunSeconds);
    if (diverted) {
      if (this.cameras.viewedCam === diverted.from || this.cameras.viewedCam === diverted.to) {
        this.cameras.triggerStatic(0.65);
      }
      const name = ANIMATRONICS[diverted.id]?.name || 'una mascota';
      this._showCue(
        'Campanada metálica — pasos alejándose',
        `[Campana de pedidos: ${name} se desvió de las puertas]`,
        2.4
      );
    } else {
      this._showCue('Campanada de mostrador', '[Campana de pedidos activada]', 2.0);
    }
    this._pushHud(true);
    this._pushExtrasUi();
  }

  resetFryer() {
    if (this.mode !== 'playing' || !this.cameras.targetOpen) return;
    if (this.fryer.resetFryer()) {
      audio.playFryerReset();
      audio.setFryerNoise(0);
      this._showCue('Chasquido de freidora reiniciada', '[Freidora reiniciada correctamente]', 2.0);
      this._pushExtrasUi();
    }
  }

  triggerPosterHonk() {
    if (this.mode !== 'playing' || this.cameras.targetOpen) return false;
    if (this.posterHonkCooldown > 0) return false;
    this.posterHonkCooldown = POSTER_HONK_CONFIG.cooldownSeconds;
    this.posterHonkAnim = 1.0;
    audio.playPosterHonk();
    return true;
  }

  _pushExtrasUi() {
    this.cb.onExtrasUpdate?.({
      bell: this.orderBell.getSnapshot(),
      fryer: this.fryer.getSnapshot(),
      isTabletOpen: this.mode === 'playing' && this.cameras.targetOpen,
    });
  }

  hangUpPhone() {
    if (this.phone.phase === 'ringing' || this.phone.phase === 'talking' || this.phone.phase === 'waiting') {
      this.phone.phase = 'done';
      audio.playPhonePickup();
      this.cb.onPhoneState(false, false);
      this.cb.onSubtitle('');
    }
  }

  setEdgeTurn(dir) {
    this.edgeTurn = dir;
  }

  _showCue(soundText, explicitText = null, duration = 2.6) {
    const useExplicit = Boolean(this.settings.explicitSubtitles);
    if (!useExplicit && !this.settings.subtitles) return;
    const text = useExplicit ? explicitText || soundText : soundText;
    if (!text) return;
    this.cueCaption = { text, timer: duration };
    this.cb.onAudioCue(text);
  }

  _triggerBlackout() {
    if (this.mode !== 'playing') return;
    this.mode = 'blackout';
    this.power = 0;
    this.leftDoorTarget = false;
    this.rightDoorTarget = false;
    this.leftLight = false;
    this.rightLight = false;
    if (this.cameras.targetOpen) {
      this.cameras.toggle(false);
      this.cb.onTabletChange(false, this.cameras.activeCam, false);
    }
    this.hangUpPhone();
    audio.setLightBuzz(false);
    audio.setFryerNoise(0);
    audio.setAmbienceLevel('blackout');
    audio.playPowerDown();

    this.blackoutTimer = 0;
    this.blackoutEyes = 0;
    this.blackoutMusicStarted = false;
    // Entre 9 y 15 segundos de suspenso antes del ataque final (posible salvarse si faltan segundos para las 6 AM)
    this.blackoutAttackAt = 9.5 + Math.random() * 5.0;
    this.cb.onModeChange('blackout', {});
    this._pushSaleritoUi();
    this._showCue(
      'Corte eléctrico — zumbido apagándose',
      '[Se cortó la energía — oscuridad total]',
      3.5
    );
    this._pushHud(true);
  }

  _triggerJumpscare(whoId) {
    if (this.mode === 'jumpscare' || this.mode === 'win' || this.mode === 'gameover') return;
    this.mode = 'jumpscare';
    this.jumpscare = { who: whoId, timer: 0 };
    this.cameras.toggle(false);
    this.cameras.openAmt = 0;
    this.leftLight = false;
    this.rightLight = false;
    this.hangUpPhone();
    audio.setFryerNoise(0);
    audio.playJumpscare(whoId);
    audio.setAmbienceLevel('off');
    this.cb.onTabletChange(false, this.cameras.activeCam, false);
    this.cb.onAudioCue('');
    this.cb.onModeChange('jumpscare', { who: whoId });
    this._pushSaleritoUi();
  }

  _triggerWin() {
    if (this.mode === 'win' || this.mode === 'jumpscare') return;
    this.mode = 'win';
    this.currentHour = GAME_CONFIG.TOTAL_HOURS;
    this.cameras.toggle(false);
    this.cameras.openAmt = 0;
    this.hangUpPhone();
    audio.setFryerNoise(0);
    audio.playSixAM();
    audio.setAmbienceLevel('off');
    this.cb.onTabletChange(false, this.cameras.activeCam, false);
    this.cb.onAudioCue('');
    this.cb.onModeChange('win', {
      nightNumber: this.nightConfig.number,
      isCustom: this.isCustom,
      customLevels: this.customLevels,
    });
    this._pushSaleritoUi();
  }

  _updatePhone(dt) {
    const p = this.phone;
    if (p.phase === 'idle' || p.phase === 'done') return;
    p.timer += dt;

    if (p.phase === 'waiting' && p.timer >= 2.2) {
      p.phase = 'ringing';
      p.timer = 0;
      audio.playPhoneRing();
      this.cb.onPhoneState(true, true);
      this._showCue('Timbre de teléfono', '[Suena el teléfono]', 2.0);
    } else if (p.phase === 'ringing' && p.timer >= 2.1) {
      p.phase = 'talking';
      p.timer = 0;
      p.lineIndex = -1;
      audio.playPhonePickup();
      this.cb.onPhoneState(true, false);
    } else if (p.phase === 'talking') {
      let activeLine = null;
      let activeIdx = -1;
      let lastEnd = 0;
      for (let i = 0; i < p.lines.length; i++) {
        const l = p.lines[i];
        lastEnd = Math.max(lastEnd, l.start + l.dur);
        if (p.timer >= l.start && p.timer <= l.start + l.dur) {
          activeLine = l;
          activeIdx = i;
          break;
        }
      }
      if (activeIdx !== p.lineIndex) {
        p.lineIndex = activeIdx;
        if (this.settings.subtitles || this.settings.explicitSubtitles) {
          this.cb.onSubtitle(activeLine ? `Martín: "${activeLine.text}"` : '');
        }
      }
      if (activeLine) {
        p.voiceTick -= dt;
        if (p.voiceTick <= 0) {
          p.voiceTick = 0.13 + Math.random() * 0.08;
          audio.playVoiceSyllable(this.nightConfig.number >= 4 ? 148 : 168);
        }
      }
      if (p.timer > lastEnd + 0.6) {
        this.hangUpPhone();
      }
    }
  }

  _updatePan(dt) {
    if (this.cameras.targetOpen) return;

    let inputDir = 0;
    if (this.keys.has('ArrowLeft') || this.keys.has('KeyA')) inputDir -= 1;
    if (this.keys.has('ArrowRight') || this.keys.has('KeyD')) inputDir += 1;
    if (this.edgeTurn !== 0) inputDir = this.edgeTurn;

    if (inputDir !== 0) {
      this.panVel = lerp(this.panVel, inputDir * 2.25, 1 - Math.exp(-14 * dt));
    } else if (this.pointerActive && !this.dragState) {
      // Zona muerta central del 42%; giro proporcional cerca de los bordes (estilo clásico)
      const dx = this.pointerNormX - 0.5;
      if (Math.abs(dx) > 0.21) {
        const strength = clamp((Math.abs(dx) - 0.21) / 0.26, 0, 1);
        const speed = Math.sign(dx) * (0.65 + strength * 2.1);
        this.panVel = lerp(this.panVel, speed, 1 - Math.exp(-12 * dt));
      } else {
        this.panVel = lerp(this.panVel, 0, 1 - Math.exp(-12 * dt));
      }
    } else {
      this.panVel = lerp(this.panVel, 0, 1 - Math.exp(-14 * dt));
    }

    this.panX = clamp(this.panX + this.panVel * dt, -1, 1);
  }

  _handleAIEvents(events) {
    for (const ev of events) {
      const sideLabel =
        ev.side === 'left' || ev.pan < -0.25
          ? 'izquierda'
          : ev.side === 'right' || ev.pan > 0.25
          ? 'derecha'
          : 'al frente';
      const sidePrep = sideLabel === 'al frente' ? 'al frente' : `a la ${sideLabel}`;
      const name = ANIMATRONICS[ev.id]?.name || 'Algo';

      switch (ev.type) {
        case 'step': {
          audio.playFootstep(ev.pan, ev.proximity, ev.kind);
          if (ev.proximity > 0.55) {
            const soundDesc =
              ev.kind === 'rattle'
                ? `Cascabeleo ${sidePrep}`
                : ev.kind === 'hollow'
                ? `Crujido hueco ${sidePrep}`
                : `Pasos ${sidePrep}`;
            this._showCue(soundDesc, `[${name} se acerca — ${sideLabel}]`, 2.0);
          }
          break;
        }
        case 'vent':
          audio.playVentNoise(ev.pan);
          this._showCue(`Algo se arrastra ${sidePrep}`, `[${name} en los conductos — ${sideLabel}]`, 2.2);
          break;
        case 'laugh':
          audio.playLaugh(ev.pan, ev.pitch || 1);
          this._showCue(`Risa lejana ${sidePrep}`, `[Risa de ${name} — ${sideLabel}]`, 2.4);
          break;
        case 'door-arrive': {
          audio.playFootstep(ev.pan, 1.0, ev.kind);
          const soundNear =
            ev.kind === 'rattle'
              ? `Cascabeleo cerca ${sidePrep}`
              : ev.kind === 'wet'
              ? `Chisporroteo cerca ${sidePrep}`
              : ev.kind === 'hollow'
              ? `Crujido seco cerca ${sidePrep}`
              : `Pasos fuertes ${sidePrep}`;
          this._showCue(soundNear, `[${name} en la puerta ${sideLabel}]`, 2.4);
          break;
        }
        case 'door-warn': {
          audio.playWhisperCue(ev.pan);
          const warnSound =
            ev.id === 'cheddar'
              ? `Chisporroteo fuerte ${sidePrep}`
              : `Respiración metálica ${sidePrep}`;
          this._showCue(warnSound, `[¡${name} está por atacar en puerta ${sideLabel}!]`, 2.2);
          break;
        }
        case 'door-knock':
          audio.playDoorKnock(ev.pan);
          this.knockShake = 0.85;
          this._showCue(
            `Golpes metálicos ${sidePrep}`,
            `[Golpes en puerta ${sideLabel} — ${name} se retiró]`,
            2.2
          );
          break;
        case 'spotted':
          audio.playSpotted(ev.pan);
          break;
        case 'cheddar-sizzle': {
          audio.playCheddarSizzle(ev.pan, ev.proximity ?? 0.5);
          if ((ev.proximity ?? 0) >= 0.9) {
            this._showCue(
              `Burbujeo y chisporroteo cerca ${sidePrep}`,
              `[${name} hirviendo en puerta ${sideLabel} — mantené la luz 2 s]`,
              2.2
            );
          } else if ((ev.proximity ?? 0) >= 0.48) {
            this._showCue(
              `Chisporroteo ${sidePrep}`,
              `[${name} acercándose — ${sideLabel}]`,
              2.0
            );
          }
          break;
        }
        case 'cheddar-repel':
          audio.playCheddarRetreat(ev.pan);
          this._showCue(
            `Siseo alejándose ${sidePrep}`,
            `[${name} retrocedió por la luz]`,
            2.1
          );
          break;
        case 'cheddar-door-bang':
          audio.playDoorKnock(ev.pan);
          audio.playCheddarSizzle(ev.pan, 1.0);
          this.knockShake = 0.95;
          if (ev.powerPenalty > 0) {
            this.power = Math.max(0, this.power - ev.powerPenalty);
            this._pushHud(true);
          }
          this._showCue(
            `Golpe metálico y chisporroteo ${sidePrep}`,
            `[${name} golpeó la puerta ${sideLabel} (-${ev.powerPenalty || 0}% energía)]`,
            2.4
          );
          break;
        case 'cheddar-hide':
          audio.playCheddarHide(ev.pan);
          this._showCue(null, `[${name} se escondió]`, 2.2);
          break;
        case 'cascaron-lock':
          audio.playCascaronLock(ev.pan);
          break;
        case 'cam-static':
          this.cameras.triggerStatic(0.75);
          break;
        case 'jumpscare':
          this._triggerJumpscare(ev.id);
          return;
      }
    }
  }

  update(dt) {
    this.time += dt;
    this.frameTick += 1;

    if (this.cueCaption.timer > 0) {
      this.cueCaption.timer -= dt;
      if (this.cueCaption.timer <= 0) {
        this.cb.onAudioCue('');
      }
    }

    if (this.mode === 'intro') {
      if (performance.now() >= this.introEndsAt) {
        this.mode = 'playing';
        audio.startAmbience('office');
        this.cb.onModeChange('playing', { label: this.nightConfig.label });
        this._pushSaleritoUi();
      }
      return;
    }

    // Animación de puertas siempre suave (también al abrirse en apagón)
    this.leftDoor = clamp(
      this.leftDoor + (this.leftDoorTarget ? 1 : -1) * dt * GAME_CONFIG.DOOR_SPEED,
      0,
      1
    );
    this.rightDoor = clamp(
      this.rightDoor + (this.rightDoorTarget ? 1 : -1) * dt * GAME_CONFIG.DOOR_SPEED,
      0,
      1
    );
    this.doorCooldown.left = Math.max(0, this.doorCooldown.left - dt);
    this.doorCooldown.right = Math.max(0, this.doorCooldown.right - dt);
    this.posterHonkCooldown = Math.max(0, this.posterHonkCooldown - dt);
    this.posterHonkAnim = Math.max(0, this.posterHonkAnim - dt * 4.5);
    this.knockShake = Math.max(0, this.knockShake - dt * 2.4);

    // Transiciones suaves de luz de pasillo y oscurecimiento por amenaza en puerta
    const hasDoorThreat =
      this.mode === 'playing' &&
      Boolean(this.ai.getDoorOccupant('left') || this.ai.getDoorOccupant('right'));
    const darkSpeed = this.settings.reduceFlicker ? 2.6 : 4.8;
    const lightSpeed = this.settings.reduceFlicker ? 5.2 : 14.0;
    this.doorDarkness = lerp(this.doorDarkness, hasDoorThreat ? 1 : 0, 1 - Math.exp(-darkSpeed * dt));
    this.leftLightLevel = lerp(this.leftLightLevel, this.leftLight ? 1 : 0, 1 - Math.exp(-lightSpeed * dt));
    this.rightLightLevel = lerp(this.rightLightLevel, this.rightLight ? 1 : 0, 1 - Math.exp(-lightSpeed * dt));

    if (this.mode === 'playing') {
      // Reloj (12 AM a 6 AM)
      this.elapsed += dt;
      const newHour = Math.floor(this.elapsed / GAME_CONFIG.SECONDS_PER_HOUR);
      if (newHour > this.currentHour) {
        this.currentHour = newHour;
        if (this.currentHour >= GAME_CONFIG.TOTAL_HOURS) {
          this._triggerWin();
          return;
        }
        this.ai.applyHourBoost(this.currentHour);
        const salBoost = this.nightConfig.hourBoost?.[this.currentHour]?.salerito || 0;
        if (salBoost) this.salerito.applyLevelDelta(salBoost);
        this._pushHud(true);
      }

      // Tutorial breve de Salerito (5 s, auto-cierre la primera vez)
      if (this.saleritoTutorialTimer > 0) {
        this.saleritoTutorialTimer = Math.max(0, this.saleritoTutorialTimer - dt);
        if (this.saleritoTutorialTimer <= 0) {
          this.saleritoTutorialSeen = true;
          this.cb.onSaleritoTutorialDone?.();
        }
      }

      // Cámaras
      const prevCam3Down = this.cameras.cam3Down;
      this.cameras.update(dt);
      if (prevCam3Down !== this.cameras.cam3Down && this.cameras.targetOpen) {
        this.cb.onTabletChange(true, this.cameras.activeCam, this.cameras.cam3Down);
      }

      // Mecánicas extra: recarga de campana de pedidos y mantenimiento de freidora
      this.orderBell.update(dt);
      const fryerEvs = this.fryer.update(dt, { blackout: false });
      for (const fev of fryerEvs) {
        if (fev.type === 'fryer-alert') {
          audio.playFryerAlert();
          audio.setFryerNoise(this.fryer.extraNoiseLevel);
          this._showCue(
            'Pitido suave de cocina',
            '[La freidora requiere reinicio en la tablet]',
            2.4
          );
        } else if (fev.type === 'fryer-overdue') {
          audio.setFryerNoise(this.fryer.extraNoiseLevel);
          this._showCue(
            'Zumbido y aceite fuerte en la cocina',
            '[Freidora ignorada >20 s: subió el consumo y el ruido]',
            2.5
          );
        }
      }

      // Consumo de energía (la tablet mantiene su consumo original; freidora vencida suma un poco)
      const activeSystems = this._recalcUsage();
      const drain =
        (GAME_CONFIG.POWER_BASE_PER_SEC +
          activeSystems * GAME_CONFIG.POWER_EXTRA_PER_SYSTEM +
          this.fryer.extraPowerPerSec) *
        (this.nightConfig.powerMultiplier || 1);
      this.power = Math.max(0, this.power - drain * dt);
      if (this.power <= 0) {
        this._triggerBlackout();
        return;
      }

      this._updatePan(dt);
      this._updatePhone(dt);

      // Modo relajado: solo aplica en las noches normales (NO afecta la Noche personalizada)
      const relaxedActive = Boolean(this.settings.relaxedMode && !this.isCustom);

      // IA de los animatrónicos (estado exacto de puertas cerradas + reglas anti-estrés)
      const events = this.ai.update(dt, {
        elapsed: this.elapsed,
        viewedCam: this.cameras.viewedCam,
        doors: {
          left: this.leftDoor >= 0.85 && this.leftDoorTarget,
          right: this.rightDoor >= 0.85 && this.rightDoorTarget,
        },
        lights: { left: this.leftLight, right: this.rightLight },
        cam3Down: this.cameras.cam3Down,
        blackout: false,
        relaxedMode: relaxedActive,
      });
      this._handleAIEvents(events);

      // Mecánica pasiva de Salerito (CAM 07): dar cuerda en modo mantener o actualizar desgaste + melodía
      if (this.mode === 'playing' && this.salerito.active) {
        const viewingCam7 = this.cameras.targetOpen && this.cameras.activeCam === SALERITO_CONFIG.cameraId;
        const holdingSpace = Boolean(this.settings.saleritoHoldMode && viewingCam7 && this.keys.has('Space'));
        if (viewingCam7 && (this.saleritoHolding || holdingSpace)) {
          const windEvs = this.salerito.windByHold(dt);
          this._handleSaleritoEvents(windEvs);
        }
        const salEvs = this.salerito.update(dt, {
          elapsed: this.elapsed,
          blackout: false,
          drainScale: relaxedActive ? ANTI_STRESS_CONFIG.relaxedAggressionScale : 1.0,
          walkScale: relaxedActive ? ANTI_STRESS_CONFIG.relaxedReactionMultiplier : 1.0,
        });
        this._handleSaleritoEvents(salEvs);
        audio.updateSaleritoMusic(dt, {
          active: this.salerito.active,
          meter: this.salerito.meter,
          viewingCam7,
          playing: this.mode === 'playing',
        });
      }

      this._pushHud(false);
      this._pushSaleritoUi();
      this._pushExtrasUi();
    } else if (this.mode === 'blackout') {
      // El reloj sigue avanzando (posibilidad épica de llegar a las 6 AM durante el apagón)
      this.elapsed += dt;
      if (this.elapsed >= GAME_CONFIG.SECONDS_PER_HOUR * GAME_CONFIG.TOTAL_HOURS) {
        this._triggerWin();
        return;
      }
      this.cameras.update(dt);
      this._updatePan(dt);
      this.blackoutTimer += dt;

      if (this.blackoutTimer >= 2.2 && !this.blackoutMusicStarted) {
        this.blackoutMusicStarted = true;
        audio.startBlackoutMusic();
        this._showCue(
          'Melodía metálica a la izquierda',
          '[Cajita musical — Don Pollo en la puerta izquierda]',
          3.0
        );
      }
      if (this.blackoutTimer >= 2.2 && this.blackoutTimer < this.blackoutAttackAt - 2.0) {
        const flick = this.settings.reduceFlicker ? 0.65 : Math.sin(this.time * 13) > -0.2 ? 0.88 : 0.22;
        this.blackoutEyes = flick;
      } else {
        this.blackoutEyes = 0;
        if (this.blackoutTimer >= this.blackoutAttackAt - 2.0) {
          audio.stopBlackoutMusic();
        }
      }
      if (this.blackoutTimer >= this.blackoutAttackAt) {
        this._triggerJumpscare('pollo');
      }
    } else if (this.mode === 'jumpscare') {
      this.jumpscare.timer += dt;
      if (this.jumpscare.timer >= GAME_CONFIG.JUMPSCARE_DURATION) {
        this.mode = 'gameover';
        const info = ANIMATRONICS[this.jumpscare.who] || ANIMATRONICS.pollo;
        this.cb.onModeChange('gameover', {
          who: info.id,
          name: info.name,
          tip: info.tip,
          nightLabel: this.nightConfig.label,
          hourText: this.currentHour === 0 ? '12 AM' : `${this.currentHour} AM`,
        });
      }
    }
  }

  render() {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    if (this.mode === 'warning' || this.mode === 'menu') {
      drawMenuBackdrop(ctx, w, h, this.time, this.settings.reduceFlicker);
    } else if (this.mode === 'intro' || this.mode === 'win' || this.mode === 'gameover') {
      ctx.fillStyle = '#040306';
      ctx.fillRect(0, 0, w, h);
    } else if (this.mode === 'jumpscare') {
      const p = clamp(this.jumpscare.timer / GAME_CONFIG.JUMPSCARE_DURATION, 0, 1);
      drawJumpscare(ctx, w, h, this.jumpscare.who, p, this.settings.reduceFlicker);
    } else {
      // Oficina en primera persona
      this.hitBoxes = drawOffice(
        ctx,
        w,
        h,
        this.time,
        {
          panX: this.panX,
          leftDoor: this.leftDoor,
          rightDoor: this.rightDoor,
          leftDoorTarget: this.leftDoorTarget,
          rightDoorTarget: this.rightDoorTarget,
          leftLight: this.leftLight,
          rightLight: this.rightLight,
          leftLightLevel: this.leftLightLevel,
          rightLightLevel: this.rightLightLevel,
          leftDoorCooldown: this.doorCooldown.left / GAME_CONFIG.DOOR_COOLDOWN_SEC,
          rightDoorCooldown: this.doorCooldown.right / GAME_CONFIG.DOOR_COOLDOWN_SEC,
          doorDarkness: this.doorDarkness,
          leftAnim: this.ai.getDoorOccupant('left'),
          rightAnim: this.ai.getDoorOccupant('right'),
          blackout: this.mode === 'blackout',
          blackoutEyes: this.blackoutEyes,
          reduceFlicker: this.settings.reduceFlicker,
          knockShake: this.knockShake,
          power: this.power,
          posterHonkAnim: this.posterHonkAnim,
          phoneActive: this.phone.phase === 'ringing' || this.phone.phase === 'talking',
        },
        this.frameTick
      );

      // Tablet de cámaras con animación de levantado vertical + perspectiva
      if (this.cameras.isVisible) {
        const a = this.cameras.openAmt;
        const ease = 1 - Math.pow(1 - a, 3);
        ctx.save();
        ctx.translate(0, h * (1 - ease));
        ctx.scale(1, 0.25 + ease * 0.75);
        const present = this.ai.getRoomOccupants(this.cameras.activeCam);
        drawCameraFeed(
          ctx,
          w,
          h,
          this.cameras.activeCam,
          this.time,
          present,
          this.cameras,
          this.settings.reduceFlicker,
          this.frameTick,
          { salerito: this.salerito.getSnapshot() }
        );
        ctx.restore();
      }
    }

    ctx.restore();
  }

  _pushHud(force) {
    if (!force && this.time - this.lastHudPush < 0.2) return;
    this.lastHudPush = this.time;
    const hourText = this.currentHour === 0 ? '12 AM' : `${this.currentHour} AM`;
    this.cb.onHudUpdate({
      hourText,
      nightLabel: this.nightConfig.label,
      power: Math.ceil(this.power),
      usageBars: this.usageBars,
      camInfo: ROOM_BY_ID[this.cameras.activeCam],
      cam3Down: this.cameras.cam3Down,
    });
  }

  _bindEvents() {
    window.addEventListener('resize', () => this.resize());
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', () => this.resize());
    }

    document.addEventListener('visibilitychange', () => {
      this.pausedByHidden = document.hidden;
      if (document.hidden) {
        audio.setLightBuzz(false);
        audio.setFryerNoise(0);
        audio.stopBlackoutMusic();
        audio.setAmbienceLevel('off');
      } else {
        this.lastNow = performance.now();
        if (this.mode === 'playing') {
          audio.setAmbienceLevel(this.cameras.targetOpen ? 'tablet' : 'office');
          audio.setFryerNoise(this.fryer.extraNoiseLevel);
        } else if (this.mode === 'blackout') {
          audio.setAmbienceLevel('blackout');
          if (this.blackoutMusicStarted && this.blackoutTimer < this.blackoutAttackAt - 2.0) {
            audio.startBlackoutMusic();
          }
        } else if (this.mode === 'menu') {
          audio.setAmbienceLevel('menu');
        }
      }
    });

    // Teclado
    window.addEventListener('keydown', (e) => {
      this.keys.add(e.code);
      if (this.mode !== 'playing') return;
      if (e.repeat) {
        if (e.code === 'Space' && this.cameras.targetOpen) e.preventDefault();
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        // Si el modo "mantener presionado" está activo y estamos en CAM 07 con Salerito, Espacio da cuerda en vez de bajar la tablet
        const windingWithSpace =
          this.settings.saleritoHoldMode &&
          this.cameras.targetOpen &&
          this.cameras.activeCam === SALERITO_CONFIG.cameraId &&
          this.salerito.active;
        if (!windingWithSpace) {
          this.toggleTablet();
        }
      } else if (e.code === 'KeyS' || e.code === 'ArrowDown') {
        e.preventDefault();
        this.toggleTablet();
      } else if (e.code === 'KeyQ') {
        if (e.shiftKey) this.toggleLight('left');
        else this.toggleDoor('left');
      } else if (e.code === 'KeyE') {
        if (e.shiftKey) this.toggleLight('right');
        else this.toggleDoor('right');
      } else if (e.code === 'KeyZ') {
        this.toggleLight('left');
      } else if (e.code === 'KeyX') {
        this.toggleLight('right');
      } else if (this.cameras.targetOpen) {
        const camMatch = /^(?:Digit|Numpad)([1-9])$/.exec(e.code);
        if (camMatch) {
          this.selectCamera(`cam${camMatch[1]}`);
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    // Mouse y táctil unificados (Pointer Events) sobre el canvas
    this.canvas.addEventListener('pointerdown', (e) => {
      audio.unlock();
      if (this.mode !== 'playing' && this.mode !== 'blackout') return;
      if (this.cameras.targetOpen) return;

      const rect = this.canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;

      // Comprobar botones físicos dibujados en la pared
      if (this.mode === 'playing') {
        if (hitTest(px, py, this.hitBoxes.leftDoor)) {
          this.toggleDoor('left');
          return;
        }
        if (hitTest(px, py, this.hitBoxes.leftLight)) {
          this.toggleLight('left');
          return;
        }
        if (hitTest(px, py, this.hitBoxes.rightDoor)) {
          this.toggleDoor('right');
          return;
        }
        if (hitTest(px, py, this.hitBoxes.rightLight)) {
          this.toggleLight('right');
          return;
        }
        // Easter egg del cartel: tocar el pico de la mascota (pausa 1 s, sin gasto de energía)
        if (hitTest(px, py, this.hitBoxes.posterBeak)) {
          this.triggerPosterHonk();
          return;
        }
      }

      // Iniciar arrastre (para celular y opcional en mouse)
      this.dragState = {
        id: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        startPan: this.panX,
        moved: false,
      };
      this.canvas.setPointerCapture?.(e.pointerId);
    });

    this.canvas.addEventListener('pointermove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;

      if (e.pointerType === 'mouse') {
        this.pointerActive = true;
        this.pointerNormX = clamp(px / Math.max(1, rect.width), 0, 1);

        // Cambiar cursor a pointer al pasar sobre los botones físicos de la pared
        if (this.mode === 'playing' && !this.cameras.targetOpen) {
          const overBtn =
            hitTest(px, py, this.hitBoxes.leftDoor) ||
            hitTest(px, py, this.hitBoxes.leftLight) ||
            hitTest(px, py, this.hitBoxes.rightDoor) ||
            hitTest(px, py, this.hitBoxes.rightLight);
          this.canvas.style.cursor = overBtn ? 'pointer' : 'default';
        } else {
          this.canvas.style.cursor = 'default';
        }
      }

      if (this.dragState && e.pointerId === this.dragState.id) {
        const dx = e.clientX - this.dragState.startX;
        const dy = e.clientY - this.dragState.startY;
        if (Math.abs(dx) > 6 || Math.abs(dy) > 6) this.dragState.moved = true;
        // Arrastrar hacia la izquierda mira hacia la derecha (giro natural)
        const sensitivity = e.pointerType === 'touch' ? 2.8 : 1.9;
        this.panX = clamp(this.dragState.startPan - (dx / Math.max(240, rect.width)) * sensitivity, -1, 1);

        // Gesto rápido hacia arriba desde la parte baja para levantar la tablet
        if (this.mode === 'playing' && dy < -75 && Math.abs(dy) > Math.abs(dx) * 1.4 && this.dragState.startY > rect.height * 0.55) {
          this.dragState = null;
          this.toggleTablet(true);
        }
      }
    });

    const endDrag = (e) => {
      if (this.dragState && e.pointerId === this.dragState.id) {
        this.dragState = null;
      }
    };
    this.canvas.addEventListener('pointerup', endDrag);
    this.canvas.addEventListener('pointercancel', endDrag);
    this.canvas.addEventListener('pointerleave', () => {
      this.pointerActive = false;
    });
  }
}
