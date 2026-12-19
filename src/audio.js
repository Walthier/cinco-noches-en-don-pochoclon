/**
 * Motor de audio 100% Web Audio API (sin archivos externos) con panorámica estéreo.
 * Incluye zumbido de ventilador, hum eléctrico, pasos metálicos, golpes en puerta,
 * ruidos en conductos, risa lejana, teléfono, voz filtrada, tablet, cajita musical
 * original de apagón, susto final con compresor de seguridad y campana de las 6 AM.
 */

import { FRYER_CONFIG, POSTER_HONK_CONFIG } from './config/mechanics.js';
import { SALERITO_CONFIG } from './config/salerito.js';

class HorrorAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.sfx = null;
    this.ambient = null;
    this.voice = null;
    this.noiseBuffer = null;

    this.fanNodes = null;
    this.pendingAmbienceMode = null;
    this.lightBuzzNode = null;
    this.fryerNoiseNode = null;
    this.fundadorHumNode = null;
    this.musicTimer = null;
    this.musicStep = 0;

    // Estado de la melodía original de feria de Salerito
    this.saleritoAccum = 0;
    this.saleritoStep = 0;

    this.settings = {
      masterVolume: 0.85,
      sfxVolume: 0.9,
      voiceVolume: 0.85,
      muted: false,
    };
  }

  applySettings(settings) {
    this.settings = { ...this.settings, ...settings };
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    const masterVal = this.settings.muted ? 0 : this.settings.masterVolume;
    this.master.gain.setTargetAtTime(masterVal, now, 0.03);
    this.sfx.gain.setTargetAtTime(this.settings.sfxVolume, now, 0.03);
    this.ambient.gain.setTargetAtTime(this.settings.sfxVolume * 0.72, now, 0.05);
    this.voice.gain.setTargetAtTime(this.settings.voiceVolume, now, 0.03);
  }

  unlock() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -10;
      compressor.knee.value = 14;
      compressor.ratio.value = 8;
      compressor.attack.value = 0.003;
      compressor.release.value = 0.2;

      this.master = this.ctx.createGain();
      this.sfx = this.ctx.createGain();
      this.ambient = this.ctx.createGain();
      this.voice = this.ctx.createGain();

      this.sfx.connect(compressor);
      this.ambient.connect(compressor);
      this.voice.connect(compressor);
      compressor.connect(this.master);
      this.master.connect(this.ctx.destination);

      this.noiseBuffer = this._createNoiseBuffer(2.0);
      this.applySettings(this.settings);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _createNoiseBuffer(seconds) {
    const length = Math.floor(this.ctx.sampleRate * seconds);
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  _connectPanned(node, destination, pan = 0) {
    const clamped = Math.max(-1, Math.min(1, pan));
    if (typeof this.ctx.createStereoPanner === 'function') {
      const panner = this.ctx.createStereoPanner();
      panner.pan.value = clamped;
      node.connect(panner);
      panner.connect(destination);
      return panner;
    }
    node.connect(destination);
    return destination;
  }

  startAmbience(mode = 'office') {
    if (!this.ctx && navigator.userActivation && !navigator.userActivation.hasBeenActive) {
      this.pendingAmbienceMode = mode;
      return;
    }
    this.pendingAmbienceMode = null;
    const ctx = this.unlock();
    if (!ctx) return;
    if (this.fanNodes) {
      this.setAmbienceLevel(mode);
      return;
    }

    const bus = ctx.createGain();
    bus.gain.value = 0.0001;
    bus.connect(this.ambient);

    // Zumbido de ventilador (ruido filtrado + ligera modulación)
    const fanSrc = ctx.createBufferSource();
    fanSrc.buffer = this.noiseBuffer;
    fanSrc.loop = true;
    const fanFilter = ctx.createBiquadFilter();
    fanFilter.type = 'bandpass';
    fanFilter.frequency.value = 135;
    fanFilter.Q.value = 1.6;
    const fanGain = ctx.createGain();
    fanGain.gain.value = 0.24;

    const lfo = ctx.createOscillator();
    lfo.frequency.value = 7.2;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 16;
    lfo.connect(lfoGain);
    lfoGain.connect(fanFilter.frequency);

    fanSrc.connect(fanFilter);
    fanFilter.connect(fanGain);
    fanGain.connect(bus);

    // Hum eléctrico de 50 Hz y 100 Hz
    const hum1 = ctx.createOscillator();
    hum1.type = 'sine';
    hum1.frequency.value = 50;
    const hum2 = ctx.createOscillator();
    hum2.type = 'triangle';
    hum2.frequency.value = 100;
    const humGain = ctx.createGain();
    humGain.gain.value = 0.045;
    hum1.connect(humGain);
    hum2.connect(humGain);
    humGain.connect(bus);

    // Dron grave sutil de tensión
    const drone = ctx.createOscillator();
    drone.type = 'sawtooth';
    drone.frequency.value = 38;
    const droneFilter = ctx.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.value = 95;
    const droneGain = ctx.createGain();
    droneGain.gain.value = 0.04;
    drone.connect(droneFilter);
    droneFilter.connect(droneGain);
    droneGain.connect(bus);

    fanSrc.start();
    lfo.start();
    hum1.start();
    hum2.start();
    drone.start();

    this.fanNodes = { bus, fanGain, humGain, droneGain, fanSrc, lfo, hum1, hum2, drone };
    this.setAmbienceLevel(mode);
  }

  setAmbienceLevel(mode) {
    if (this.pendingAmbienceMode !== null) {
      this.pendingAmbienceMode = mode === 'off' ? null : mode;
    }
    if (!this.fanNodes || !this.ctx) return;
    const now = this.ctx.currentTime;
    const target = mode === 'office' ? 1.0 : mode === 'tablet' ? 0.72 : mode === 'menu' ? 0.44 : mode === 'blackout' ? 0.14 : 0.0001;
    this.fanNodes.bus.gain.setTargetAtTime(target, now, 0.15);
    this.fanNodes.fanGain.gain.setTargetAtTime(mode === 'office' ? 0.24 : mode === 'tablet' ? 0.1 : mode === 'menu' ? 0.015 : 0.02, now, 0.12);
    this.fanNodes.humGain.gain.setTargetAtTime(mode === 'blackout' ? 0.002 : mode === 'menu' ? 0.036 : 0.045, now, 0.1);
    this.fanNodes.droneGain.gain.setTargetAtTime(mode === 'menu' ? 0.048 : 0.04, now, 0.12);
  }

  stopAmbience() {
    this.setLightBuzz(false);
    this.setFryerNoise(0);
    this.setFundadorHum(0);
    this.stopBlackoutMusic();
    if (!this.fanNodes) return;
    const n = this.fanNodes;
    this.fanNodes = null;
    try {
      n.fanSrc.stop();
      n.lfo.stop();
      n.hum1.stop();
      n.hum2.stop();
      n.drone.stop();
      n.bus.disconnect();
    } catch {
      // Ignorar si ya fue detenido
    }
  }

  setLightBuzz(on, pan = 0) {
    if (!on) {
      if (this.lightBuzzNode && this.ctx) {
        const { osc, gain } = this.lightBuzzNode;
        this.lightBuzzNode = null;
        try {
          gain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.02);
          osc.stop(this.ctx.currentTime + 0.08);
        } catch {}
      }
      return;
    }
    const ctx = this.unlock();
    if (!ctx) return;
    this.setLightBuzz(false);
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = 120;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 340;
    filter.Q.value = 2.4;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.055, ctx.currentTime + 0.03);
    osc.connect(filter);
    filter.connect(gain);
    this._connectPanned(gain, this.sfx, pan);
    osc.start();
    this.lightBuzzNode = { osc, gain };
  }

  /**
   * Ruido ambiente sutil de la freidora cuando se ignora su reinicio más de 20 s.
   */
  setFryerNoise(level = 0) {
    const clamped = Math.max(0, Math.min(1, level));
    if (clamped <= 0.01) {
      if (this.fryerNoiseNode && this.ctx) {
        const { src, gain } = this.fryerNoiseNode;
        this.fryerNoiseNode = null;
        try {
          gain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.08);
          src.stop(this.ctx.currentTime + 0.25);
        } catch {}
      }
      return;
    }
    const ctx = this.unlock();
    if (!ctx) return;
    if (!this.fryerNoiseNode) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1650;
      bp.Q.value = 1.2;
      const gain = ctx.createGain();
      gain.gain.value = 0.0001;
      src.connect(bp);
      bp.connect(gain);
      this._connectPanned(gain, this.ambient, -0.35);
      src.start();
      this.fryerNoiseNode = { src, gain };
    }
    this.fryerNoiseNode.gain.gain.setTargetAtTime(
      FRYER_CONFIG.extraNoiseGain * clamped,
      ctx.currentTime,
      0.15
    );
  }

  /**
   * Zumbido grave de heladera vieja para "El Fundador" (sube de volumen en los 3 s previos y durante los 5 s).
   */
  setFundadorHum(level = 0) {
    const clamped = Math.max(0, Math.min(1, level));
    if (clamped <= 0.01) {
      if (this.fundadorHumNode && this.ctx) {
        const { o1, o2, o3, gain } = this.fundadorHumNode;
        this.fundadorHumNode = null;
        try {
          gain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.08);
          const stopAt = this.ctx.currentTime + 0.25;
          o1.stop(stopAt);
          o2.stop(stopAt);
          o3.stop(stopAt);
        } catch {}
      }
      return;
    }
    const ctx = this.unlock();
    if (!ctx) return;
    if (!this.fundadorHumNode) {
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 230;

      const gain = ctx.createGain();
      gain.gain.value = 0.0001;
      lp.connect(gain);
      gain.connect(this.sfx);

      const o1 = ctx.createOscillator();
      o1.type = 'sine';
      o1.frequency.value = 54;
      const g1 = ctx.createGain();
      g1.gain.value = 0.72;
      o1.connect(g1);
      g1.connect(lp);

      const o2 = ctx.createOscillator();
      o2.type = 'triangle';
      o2.frequency.value = 108.6;
      const g2 = ctx.createGain();
      g2.gain.value = 0.42;
      o2.connect(g2);
      g2.connect(lp);

      const o3 = ctx.createOscillator();
      o3.type = 'sawtooth';
      o3.frequency.value = 161.2;
      const g3 = ctx.createGain();
      g3.gain.value = 0.18;
      o3.connect(g3);
      g3.connect(lp);

      o1.start();
      o2.start();
      o3.start();
      this.fundadorHumNode = { o1, o2, o3, gain };
    }
    this.fundadorHumNode.gain.gain.setTargetAtTime(0.24 * clamped, ctx.currentTime, 0.12);
  }

  /**
   * Estática breve y caída de tensión (castigo sin susto fuerte en Noches 2-3 o Modo relajado).
   */
  playFundadorStaticBurst() {
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1400, now);
    bp.frequency.exponentialRampToValueAtTime(320, now + 0.55);
    bp.Q.value = 1.1;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.22, now);
    ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.58);
    src.connect(bp);
    bp.connect(ng);
    ng.connect(this.sfx);
    src.start(now);
    src.stop(now + 0.6);

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(135, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.52);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.2, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.56);
    osc.connect(g);
    g.connect(this.sfx);
    osc.start(now);
    osc.stop(now + 0.58);
  }

  /**
   * Desvanecimiento frío suave cuando el jugador logra evitar a El Fundador.
   */
  playFundadorVanish() {
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(920, now);
    bp.frequency.exponentialRampToValueAtTime(240, now + 0.45);
    bp.Q.value = 3.2;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.sfx);
    src.start(now);
    src.stop(now + 0.5);
  }

  /**
   * Campana metálica de pedidos (señuelo en la tablet).
   */
  playOrderBell() {
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    [
      { f: 1174.66, g: 0.2, d: 0.95 },
      { f: 2349.32, g: 0.11, d: 0.62 },
      { f: 3520.0, g: 0.06, d: 0.38 },
    ].forEach((p) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(p.f, now);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(p.g, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + p.d);
      osc.connect(gain);
      gain.connect(this.sfx);
      osc.start(now);
      osc.stop(now + p.d + 0.03);
    });
  }

  /**
   * Aviso suave de mantenimiento de freidora.
   */
  playFryerAlert() {
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    [660, 880].forEach((f, idx) => {
      const t = now + idx * 0.14;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.065, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      osc.connect(g);
      this._connectPanned(g, this.sfx, -0.35);
      osc.start(t);
      osc.stop(t + 0.14);
    });
  }

  /**
   * Reinicio mecánico de la freidora.
   */
  playFryerReset() {
    const ctx = this.unlock();
    if (!ctx) return;
    this.playSwitchClick(-0.35, true);
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1900, now);
    lp.frequency.exponentialRampToValueAtTime(320, now + 0.25);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.09, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
    src.connect(lp);
    lp.connect(g);
    this._connectPanned(g, this.sfx, -0.35);
    src.start(now);
    src.stop(now + 0.28);
  }

  /**
   * Easter egg del cartel de la oficina: bocinita corta ("honk") original
   * generada con Web Audio API (onda triangular + armónico cuadrado con salto de tono ~0,2 s).
   * Pasa por `this.sfx` para respetar volumen de efectos, volumen general y silencio.
   */
  playPosterHonk() {
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = POSTER_HONK_CONFIG.durationSeconds || 0.2;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1850;
    lp.connect(this.sfx);

    // Onda principal (triangular) con salto de tono tipo bocinita
    const osc1 = ctx.createOscillator();
    osc1.type = POSTER_HONK_CONFIG.waveType || 'triangle';
    osc1.frequency.setValueAtTime(POSTER_HONK_CONFIG.freqStart, now);
    osc1.frequency.exponentialRampToValueAtTime(POSTER_HONK_CONFIG.freqPeak, now + dur * 0.36);
    osc1.frequency.exponentialRampToValueAtTime(POSTER_HONK_CONFIG.freqEnd, now + dur);

    const g1 = ctx.createGain();
    g1.gain.setValueAtTime(0.0001, now);
    g1.gain.linearRampToValueAtTime(0.24, now + 0.014);
    g1.gain.setValueAtTime(0.2, now + dur * 0.65);
    g1.gain.exponentialRampToValueAtTime(0.0001, now + dur + 0.02);
    osc1.connect(g1);
    g1.connect(lp);

    // Armónico sutil cuadrado para timbre nasal de bocina de juguete
    const osc2 = ctx.createOscillator();
    osc2.type = 'square';
    osc2.frequency.setValueAtTime(POSTER_HONK_CONFIG.freqStart * 1.5, now);
    osc2.frequency.exponentialRampToValueAtTime(POSTER_HONK_CONFIG.freqPeak * 1.5, now + dur * 0.36);
    osc2.frequency.exponentialRampToValueAtTime(POSTER_HONK_CONFIG.freqEnd * 1.5, now + dur);

    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.0001, now);
    g2.gain.linearRampToValueAtTime(0.065, now + 0.014);
    g2.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc2.connect(g2);
    g2.connect(lp);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + dur + 0.03);
    osc2.stop(now + dur + 0.03);
  }

  playUiClick() {
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.045);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
    osc.connect(g);
    g.connect(this.sfx);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  /**
   * Tick breve generado con Web Audio API al navegar opciones del menú principal.
   */
  playMenuTick() {
    if (!this.ctx && navigator.userActivation && !navigator.userActivation.hasBeenActive) {
      return;
    }
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.028);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.065, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);
    osc.connect(g);
    g.connect(this.sfx);
    osc.start(now);
    osc.stop(now + 0.036);
  }

  /**
   * Sonido corto de hoja de papel (~150 ms) generado por código con Web Audio API
   * para el cambio de recortes de diario. Respeta volumen de efectos y silencio.
   */
  playPaperRustle() {
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 0.15;

    // Capa principal: roce de papel filtrado (bandpass con barrido suave)
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1150, now);
    bp.frequency.exponentialRampToValueAtTime(2450, now + dur * 0.45);
    bp.frequency.exponentialRampToValueAtTime(920, now + dur);
    bp.Q.value = 1.4;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.22, now + 0.025);
    g.gain.exponentialRampToValueAtTime(0.08, now + dur * 0.72);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    src.connect(bp);
    bp.connect(g);
    g.connect(this.sfx);
    src.start(now);
    src.stop(now + dur + 0.02);

    // Toque agudo breve de pliegue de diario
    const snap = ctx.createBufferSource();
    snap.buffer = this.noiseBuffer;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 2800;
    const sg = ctx.createGain();
    sg.gain.setValueAtTime(0.0001, now + 0.02);
    sg.gain.linearRampToValueAtTime(0.085, now + 0.038);
    sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
    snap.connect(hp);
    hp.connect(sg);
    sg.connect(this.sfx);
    snap.start(now + 0.018);
    snap.stop(now + 0.125);
  }

  playSwitchClick(pan = 0, on = true) {
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(on ? 580 : 340, now);
    osc.frequency.exponentialRampToValueAtTime(on ? 260 : 140, now + 0.035);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.09, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);
    osc.connect(g);
    this._connectPanned(g, this.sfx, pan);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  playDoorToggle(pan = 0, closing = true) {
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Golpe metálico grave
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(closing ? 130 : 85, now);
    osc.frequency.exponentialRampToValueAtTime(closing ? 34 : 155, now + 0.2);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = closing ? 420 : 320;
    const g = ctx.createGain();
    g.gain.setValueAtTime(closing ? 0.34 : 0.18, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
    osc.connect(filter);
    filter.connect(g);
    this._connectPanned(g, this.sfx, pan);
    osc.start(now);
    osc.stop(now + 0.28);

    // Chirrido de riel metálico
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(closing ? 920 : 640, now);
    bp.frequency.exponentialRampToValueAtTime(closing ? 280 : 1100, now + 0.18);
    bp.Q.value = 3.0;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.18, now);
    ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    src.connect(bp);
    bp.connect(ng);
    this._connectPanned(ng, this.sfx, pan);
    src.start(now);
    src.stop(now + 0.24);
  }

  playTablet(up = true) {
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(up ? 180 : 480, now);
    osc.frequency.exponentialRampToValueAtTime(up ? 540 : 140, now + 0.12);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
    osc.connect(g);
    g.connect(this.sfx);
    osc.start(now);
    osc.stop(now + 0.15);

    this.playCamSwitch(0.09);
  }

  playCamSwitch(volume = 0.13) {
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.value = 2100;
    hp.Q.value = 0.9;
    const g = ctx.createGain();
    g.gain.setValueAtTime(volume, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);
    src.connect(hp);
    hp.connect(g);
    g.connect(this.sfx);
    src.start(now);
    src.stop(now + 0.095);
  }

  playFootstep(pan = 0, proximity = 0.5, kind = 'heavy') {
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    const steps = proximity > 0.7 ? 2 : 1;
    const vol = 0.08 + proximity * 0.22;

    for (let i = 0; i < steps; i++) {
      const t = now + i * (kind === 'rattle' ? 0.2 : 0.28);
      const osc = ctx.createOscillator();
      osc.type = kind === 'hollow' ? 'sine' : 'triangle';
      const baseF = kind === 'heavy' ? 88 : kind === 'rattle' ? 165 : kind === 'wet' ? 120 : 210;
      osc.frequency.setValueAtTime(baseF * (0.94 + Math.random() * 0.12), t);
      osc.frequency.exponentialRampToValueAtTime(28, t + 0.16);
      const g = ctx.createGain();
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
      osc.connect(g);
      this._connectPanned(g, this.sfx, pan);
      osc.start(t);
      osc.stop(t + 0.2);

      // Toque metálico o viscoso
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = kind === 'wet' ? 520 : kind === 'rattle' ? 1850 : 780;
      f.Q.value = kind === 'wet' ? 4.2 : 2.2;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(vol * 0.55, t);
      ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
      src.connect(f);
      f.connect(ng);
      this._connectPanned(ng, this.sfx, pan);
      src.start(t);
      src.stop(t + 0.12);
    }
  }

  playDoorKnock(pan = 0) {
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    [0, 0.22, 0.44].forEach((delay, idx) => {
      const t = now + delay;
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(115 - idx * 8, t);
      osc.frequency.exponentialRampToValueAtTime(36, t + 0.17);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.38 - idx * 0.05, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
      osc.connect(g);
      this._connectPanned(g, this.sfx, pan);
      osc.start(t);
      osc.stop(t + 0.22);

      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 460;
      bp.Q.value = 2.0;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.24, t);
      ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      src.connect(bp);
      bp.connect(ng);
      this._connectPanned(ng, this.sfx, pan);
      src.start(t);
      src.stop(t + 0.14);
    });
  }

  playVentNoise(pan = 0) {
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    [0, 0.16, 0.36].forEach((delay) => {
      const t = now + delay;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(340 + Math.random() * 260, t);
      bp.frequency.exponentialRampToValueAtTime(980, t + 0.14);
      bp.Q.value = 6.0;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.16, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
      src.connect(bp);
      bp.connect(g);
      this._connectPanned(g, this.sfx, pan);
      src.start(t);
      src.stop(t + 0.2);
    });
  }

  playLaugh(pan = 0, pitch = 1.0) {
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [440, 392, 349, 311, 277];
    notes.forEach((f, i) => {
      const t = now + i * 0.145;
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f * pitch, t);
      osc.frequency.exponentialRampToValueAtTime(f * pitch * 0.86, t + 0.11);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 920 * pitch;
      bp.Q.value = 5.5;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.12, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      osc.connect(bp);
      bp.connect(g);
      this._connectPanned(g, this.sfx, pan);
      osc.start(t);
      osc.stop(t + 0.14);
    });
  }

  playWhisperCue(pan = 0) {
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1100, now);
    bp.frequency.exponentialRampToValueAtTime(480, now + 0.42);
    bp.Q.value = 4.5;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.19, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
    src.connect(bp);
    bp.connect(g);
    this._connectPanned(g, this.sfx, pan);
    src.start(now);
    src.stop(now + 0.48);
  }

  playSpotted(pan = 0) {
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Acorde original disonante y tenso al descubrir a alguien en la puerta
    [77.78, 82.41, 233.08].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = i === 2 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.96, now + 0.55);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1100;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.22 / (i + 1), now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);
      osc.connect(lp);
      lp.connect(g);
      this._connectPanned(g, this.sfx, pan);
      osc.start(now);
      osc.stop(now + 0.62);
    });
  }

  /**
   * Burbujeo y chisporroteo de salsa cheddar hirviendo; el volumen sube según la cercanía (0..1).
   * TODO: se puede reemplazar por audio grabado en public/audio/cheddar-sizzle.ogg
   */
  playCheddarSizzle(pan = 0, proximity = 0.5) {
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    const prox = Math.max(0.15, Math.min(1, proximity));
    const sizzleDur = 0.35 + prox * 0.45;

    // Capa 1: chisporroteo agudo de salsa hirviendo (ruido filtrado)
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1900 + prox * 900, now);
    bp.frequency.linearRampToValueAtTime(2800 + prox * 800, now + sizzleDur);
    bp.Q.value = 1.4;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.0001, now);
    ng.gain.linearRampToValueAtTime(0.045 + prox * 0.16, now + 0.06);
    ng.gain.exponentialRampToValueAtTime(0.0001, now + sizzleDur);
    src.connect(bp);
    bp.connect(ng);
    this._connectPanned(ng, this.sfx, pan);
    src.start(now);
    src.stop(now + sizzleDur + 0.03);

    // Capa 2: burbujas espesas (pequeños bloop ascendentes)
    const bubbles = prox > 0.7 ? 5 : prox > 0.4 ? 3 : 2;
    for (let i = 0; i < bubbles; i++) {
      const t = now + i * (0.09 + Math.random() * 0.06);
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      const f0 = 165 + Math.random() * 140;
      osc.frequency.setValueAtTime(f0, t);
      osc.frequency.exponentialRampToValueAtTime(f0 * (2.1 + Math.random() * 0.7), t + 0.055);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.035 + prox * 0.11, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.065);
      osc.connect(g);
      this._connectPanned(g, this.sfx, pan);
      osc.start(t);
      osc.stop(t + 0.075);
    }
  }

  playCheddarRetreat(pan = 0) {
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Siseo descendente al retroceder por la luz
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2400, now);
    bp.frequency.exponentialRampToValueAtTime(420, now + 0.45);
    bp.Q.value = 2.2;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.16, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);
    src.connect(bp);
    bp.connect(g);
    this._connectPanned(g, this.sfx, pan);
    src.start(now);
    src.stop(now + 0.5);
  }

  playCheddarHide(pan = 0) {
    this.playCheddarRetreat(pan);
  }

  playCascaronLock(pan = 0) {
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(92, now);
    osc.frequency.exponentialRampToValueAtTime(64, now + 0.38);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
    osc.connect(g);
    this._connectPanned(g, this.sfx, pan);
    osc.start(now);
    osc.stop(now + 0.44);
  }

  playPhoneRing() {
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    [0, 0.72].forEach((offset) => {
      for (let i = 0; i < 6; i++) {
        const t = now + offset + i * 0.065;
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = i % 2 === 0 ? 840 : 1060;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.09, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
        osc.connect(g);
        this._connectPanned(g, this.voice, 0.35);
        osc.start(t);
        osc.stop(t + 0.06);
      }
    });
  }

  playPhonePickup() {
    this.playSwitchClick(0.35, true);
  }

  playVoiceSyllable(pitchBase = 165) {
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 0.075 + Math.random() * 0.07;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(pitchBase * (0.86 + Math.random() * 0.28), now);
    osc.frequency.linearRampToValueAtTime(pitchBase * (0.82 + Math.random() * 0.22), now + dur);

    // Filtro telefónico (300 Hz – 2.2 kHz)
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 680 + Math.random() * 720;
    bp.Q.value = 3.2;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.075, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(bp);
    bp.connect(g);
    this._connectPanned(g, this.voice, 0.35);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  playPowerDown() {
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(26, now + 1.55);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(900, now);
    lp.frequency.exponentialRampToValueAtTime(70, now + 1.55);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.3, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.65);
    osc.connect(lp);
    lp.connect(g);
    g.connect(this.sfx);
    osc.start(now);
    osc.stop(now + 1.7);
  }

  /**
   * Cajita musical inquietante ORIGINAL (escala Fa menor / frigia) para el apagón.
   */
  startBlackoutMusic() {
    const ctx = this.unlock();
    if (!ctx || this.musicTimer) return;
    this.musicStep = 0;
    const melody = [
      698.46, 830.61, 783.99, 523.25,
      554.37, 523.25, 415.3, 392.0,
      698.46, 1046.5, 932.33, 830.61,
      783.99, 659.25, 698.46, 0,
    ];
    const playNote = () => {
      if (!this.ctx) return;
      const freq = melody[this.musicStep % melody.length];
      this.musicStep += 1;
      if (freq > 0) {
        const now = this.ctx.currentTime;
        const drift = 1 + (Math.random() - 0.5) * 0.012;
        [1, 2.005].forEach((mult, i) => {
          const osc = this.ctx.createOscillator();
          osc.type = i === 0 ? 'sine' : 'triangle';
          osc.frequency.setValueAtTime(freq * mult * drift, now);
          const g = this.ctx.createGain();
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(i === 0 ? 0.12 : 0.035, now + 0.012);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);
          osc.connect(g);
          this._connectPanned(g, this.sfx, -0.62);
          osc.start(now);
          osc.stop(now + 0.75);
        });
      }
    };
    playNote();
    this.musicTimer = window.setInterval(playNote, 470);
  }

  stopBlackoutMusic() {
    if (this.musicTimer) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  resetSaleritoMusic() {
    this.saleritoAccum = 0;
    this.saleritoStep = 0;
  }

  /**
   * Sonido corto de "pop" de pochoclo generado por código al girar la manivela.
   */
  playPopcornPop() {
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    const base = 240 + Math.random() * 140;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 2.4, now + 0.018);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.055);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.14, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.062);
    osc.connect(g);
    this._connectPanned(g, this.sfx, -0.25 + (Math.random() - 0.5) * 0.2);
    osc.start(now);
    osc.stop(now + 0.07);

    // Chispazo breve de cáscara al explotar
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1900 + Math.random() * 800;
    bp.Q.value = 3.0;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.07, now);
    ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);
    src.connect(bp);
    bp.connect(ng);
    this._connectPanned(ng, this.sfx, -0.25);
    src.start(now);
    src.stop(now + 0.038);
  }

  /**
   * Campanita corta opcional cuando el balde de pochoclos se llena al 100%.
   */
  playSaleritoFullBell() {
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    [1046.5, 1567.98].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(i === 0 ? 0.13 : 0.06, now + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
      osc.connect(g);
      this._connectPanned(g, this.sfx, -0.25);
      osc.start(now);
      osc.stop(now + 0.38);
    });
  }

  /**
   * Melodía corta y original de feria (6-8 notas) para Salerito.
   * Suena suave cuando el medidor está alto, se vuelve más lenta y desafinada al bajar,
   * y se detiene al llegar a 0 (pausa = señal de peligro).
   */
  updateSaleritoMusic(dt, { active = false, meter = 100, viewingCam7 = false, playing = false } = {}) {
    if (!active || !playing || meter <= 0 || !this.ctx) {
      return;
    }
    const notes = SALERITO_CONFIG.melodyNotes;
    if (!notes || notes.length === 0) return;

    const norm = Math.max(0, Math.min(1, meter / 100));
    // Por encima del 55% va a velocidad normal; por debajo se ralentiza progresivamente
    const slowT = norm >= 0.55 ? 0 : (0.55 - norm) / 0.55;
    const intervalSec =
      (SALERITO_CONFIG.melodyBaseIntervalMs +
        (SALERITO_CONFIG.melodySlowIntervalMs - SALERITO_CONFIG.melodyBaseIntervalMs) *
          slowT *
          slowT) /
      1000;

    this.saleritoAccum += dt;
    if (this.saleritoAccum < intervalSec) return;
    this.saleritoAccum -= intervalSec;

    const freq = notes[this.saleritoStep % notes.length];
    this.saleritoStep += 1;
    if (!freq || freq <= 0) return;

    const now = this.ctx.currentTime;
    // Desafinación progresiva al bajar el medidor + ligero vaivén orgánico
    const detuneCents =
      slowT * SALERITO_CONFIG.melodyMaxDetuneCents +
      slowT * Math.sin(this.saleritoStep * 1.7) * 26;
    const baseGain = viewingCam7 ? 0.072 : 0.026 + slowT * 0.018;
    const noteDur = Math.min(0.68, intervalSec * 0.82);

    const osc1 = this.ctx.createOscillator();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, now);
    osc1.detune.setValueAtTime(detuneCents, now);

    const osc2 = this.ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, now);
    osc2.detune.setValueAtTime(detuneCents + 6, now);

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = viewingCam7 ? 2400 : 1250;

    const g1 = this.ctx.createGain();
    g1.gain.setValueAtTime(0.0001, now);
    g1.gain.linearRampToValueAtTime(baseGain, now + 0.015);
    g1.gain.exponentialRampToValueAtTime(0.0001, now + noteDur);

    const g2 = this.ctx.createGain();
    g2.gain.setValueAtTime(0.0001, now);
    g2.gain.linearRampToValueAtTime(baseGain * 0.25, now + 0.015);
    g2.gain.exponentialRampToValueAtTime(0.0001, now + noteDur * 0.75);

    osc1.connect(g1);
    osc2.connect(g2);
    g1.connect(lp);
    g2.connect(lp);
    this._connectPanned(lp, this.sfx, -0.35);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + noteDur + 0.03);
    osc2.stop(now + noteDur + 0.03);
  }

  playJumpscare(whoId = 'pollo') {
    const ctx = this.unlock();
    if (!ctx) return;
    this.stopBlackoutMusic();
    this.setLightBuzz(false);
    const now = ctx.currentTime;
    const dur = 1.25;

    const pitchMap = { pollo: 1.0, cono: 1.18, cheddar: 0.84, cascaron: 1.32, salerito: 1.24, fundador: 0.72 };
    const mult = pitchMap[whoId] || 1.0;

    // Grito mecánico multicapa original (limitado por DynamicsCompressorNode)
    [
      { f1: 290, f2: 145, type: 'sawtooth', gain: 0.28 },
      { f1: 610, f2: 430, type: 'square', gain: 0.2 },
      { f1: 980, f2: 720, type: 'sawtooth', gain: 0.16 },
      { f1: 72, f2: 32, type: 'triangle', gain: 0.42 },
    ].forEach((layer) => {
      const osc = ctx.createOscillator();
      osc.type = layer.type;
      osc.frequency.setValueAtTime(layer.f1 * mult, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(25, layer.f2 * mult), now + dur);

      const lfo = ctx.createOscillator();
      lfo.frequency.value = 34 * mult;
      const lg = ctx.createGain();
      lg.gain.value = layer.f1 * 0.14;
      lfo.connect(lg);
      lg.connect(osc.frequency);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(layer.gain, now + 0.02);
      g.gain.setValueAtTime(layer.gain * 0.9, now + dur * 0.72);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      osc.connect(g);
      g.connect(this.sfx);
      osc.start(now);
      lfo.start(now);
      osc.stop(now + dur + 0.04);
      lfo.stop(now + dur + 0.04);
    });

    // Estallido metálico / estática
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1400 * mult;
    bp.Q.value = 0.7;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.32, now);
    ng.gain.exponentialRampToValueAtTime(0.0001, now + dur * 0.95);
    src.connect(bp);
    bp.connect(ng);
    ng.connect(this.sfx);
    src.start(now);
    src.stop(now + dur);
  }

  playSixAM() {
    const ctx = this.unlock();
    if (!ctx) return;
    this.stopBlackoutMusic();
    this.setLightBuzz(false);
    const now = ctx.currentTime;

    // 3 campanadas cálidas y profundas de las 6 AM
    [0, 1.05, 2.1].forEach((delay) => {
      const t = now + delay;
      [523.25, 1046.5, 1567.98].forEach((f, i) => {
        const osc = ctx.createOscillator();
        osc.type = i === 0 ? 'sine' : 'triangle';
        osc.frequency.value = f;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.22 / (i + 1), t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 1.8);
        osc.connect(g);
        g.connect(this.sfx);
        osc.start(t);
        osc.stop(t + 1.85);
      });
    });

    // Acorde de alivio / amanecer (Do mayor add9)
    [261.63, 329.63, 392.0, 587.33].forEach((f) => {
      const t = now + 1.6;
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = f;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.055, t + 0.8);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 3.6);
      osc.connect(g);
      g.connect(this.sfx);
      osc.start(t);
      osc.stop(t + 3.7);
    });
  }
}

export const audio = new HorrorAudio();
