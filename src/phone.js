/**
 * Gestor de llamadas telefónicas de Beto.
 * - Si la llamada en `config/llamadas.js` tiene `audio` (.mp3 / .ogg), reproduce ese archivo.
 * - Si no hay archivo grabado, usa Web Speech API (`speechSynthesis`) con voz tranquila en español
 *   y pausas naturales en los puntos.
 * - Si el navegador no dispone de voz en español, muestra únicamente el subtítulo sincronizado.
 * - Respeta el volumen "Teléfono" (`voiceVolume`), el volumen general y el silencio,
 *   se puede cortar en cualquier momento y volver a escuchar desde la tablet sin costo de energía.
 */

import { CALLER_NAME, LLAMADAS, PHONE_CONFIG } from './config/llamadas.js';

export function splitCallSentences(text) {
  if (!text) return [];
  return String(text)
    .trim()
    .split(/(?<=[.!?…])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function buildSentenceTimeline(sentences, targetDurationSec = 68, pauseSec = 0.55) {
  if (!sentences.length) return [];
  const totalChars = sentences.reduce((acc, s) => acc + Math.max(8, s.length), 0);
  const totalPauses = Math.max(0, sentences.length - 1) * pauseSec;
  const speakBudget = Math.max(12, targetDurationSec - totalPauses);
  let cursor = 0;
  return sentences.map((text, idx) => {
    const share = Math.max(8, text.length) / totalChars;
    const dur = Math.max(1.3, speakBudget * share);
    const entry = {
      index: idx,
      text,
      start: cursor,
      dur,
      end: cursor + dur,
    };
    cursor += dur + pauseSec;
    return entry;
  });
}

const MALE_VOICE_RE =
  /\b(tomas|tomás|diego|jorge|raul|raúl|pablo|alvaro|álvaro|alonso|mateo|gonzalo|lorenzo|emilio|alex|sebastian|sebastián|rodrigo|andres|andrés|carlos|federico|roberto|mario|victor|víctor|marcelo|juan|luis|miguel|enrique|antonio|eddy|reed|rocko|male|hombre|masculino)\b|es-(us|es)-x-(esd|esf|eef|eed)/i;

const FEMALE_VOICE_RE =
  /\b(elena|sabina|helena|laura|paulina|monica|mónica|paloma|dalia|elvira|salome|salomé|catalina|valentina|camila|sofia|sofía|lucia|lucía|isabela|maria|maría|rosa|carmen|conchita|penelope|penélope|lupe|mia|marisol|female|mujer|femenin)/i;

function isLikelyMaleVoice(voice) {
  if (!voice) return false;
  const hay = `${voice.name || ''} ${voice.voiceURI || ''}`;
  return MALE_VOICE_RE.test(hay) && !FEMALE_VOICE_RE.test(hay);
}

function pickSpanishVoice() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices?.() || [];
  if (!voices.length) return null;

  const esVoices = voices.filter((v) => /^es([-_]|$)/i.test(v.lang || ''));
  if (!esVoices.length) return null;

  const score = (v) => {
    const lang = (v.lang || '').toLowerCase();
    const hay = `${v.name || ''} ${v.voiceURI || ''}`.toLowerCase();
    let s = 0;
    // Prioridad fuerte a voces masculinas en español (Beto es personaje masculino)
    if (MALE_VOICE_RE.test(hay)) s += 50;
    if (FEMALE_VOICE_RE.test(hay)) s -= 35;

    if (lang.includes('es-ar') || lang.includes('es-uy') || lang.includes('es-419')) s += 8;
    else if (lang.includes('es-mx') || lang.includes('es-us')) s += 6;
    else if (lang.includes('es-es')) s += 4;
    if (hay.includes('natural') || hay.includes('neural') || hay.includes('google') || hay.includes('microsoft')) s += 2;
    if (v.localService) s += 1;
    return s;
  };

  return [...esVoices].sort((a, b) => score(b) - score(a))[0];
}

export class PhoneCallManager {
  constructor(callbacks = {}) {
    this.cb = callbacks;
    this.phase = 'idle'; // 'idle' | 'waiting' | 'ringing' | 'talking' | 'done'
    this.timer = 0;
    this.callData = null;
    this.nightNumber = 1;
    this.isInitialCall = false;
    this.initialCallFinished = true;

    this.sentences = [];
    this.timeline = [];
    this.sentenceIndex = -1;
    this.currentSubtitleText = '';

    // Modo de reproducción: 'audio' | 'speech' | 'subtitles-only'
    this.playbackMode = 'subtitles-only';
    this.audioEl = null;
    this.sessionId = 0;
    this.waitingPauseTimer = 0;
    this.speechSafetyTimer = 0;
    this.paused = false;
    this.esVoice = null;

    this.settings = {
      masterVolume: 0.85,
      voiceVolume: 0.85,
      muted: false,
      callSubtitles: true,
    };

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.esVoice = pickSpanishVoice();
      window.speechSynthesis.addEventListener?.('voiceschanged', () => {
        this.esVoice = pickSpanishVoice();
      });
    }
  }

  get effectiveVolume() {
    if (this.settings.muted) return 0;
    const v = (this.settings.masterVolume ?? 0.85) * (this.settings.voiceVolume ?? 0.85);
    return Math.max(0, Math.min(1, v));
  }

  get hasCallForNight() {
    return Boolean(this.callData && this.sentences.length > 0);
  }

  get isActive() {
    return this.phase === 'ringing' || this.phase === 'talking';
  }

  get isTalking() {
    return this.phase === 'talking';
  }

  /**
   * Indica si la llamada inicial de la noche aún está en curso (esperando, sonando o hablando).
   * Se usa en la Parte 4 para evitar que Salerito desgaste su medidor mientras Beto habla.
   */
  get isInitialCallRunning() {
    return (
      this.hasCallForNight &&
      this.isInitialCall &&
      !this.initialCallFinished &&
      (this.phase === 'waiting' || this.phase === 'ringing' || this.phase === 'talking')
    );
  }

  applySettings(settings) {
    this.settings = { ...this.settings, ...settings };
    if (this.audioEl) {
      this.audioEl.volume = this.effectiveVolume;
    }
    if (this.settings.muted && this.playbackMode === 'speech') {
      this._cancelSpeech();
    }
    this._emitSubtitle();
  }

  reset() {
    this.stop(false);
    this.callData = null;
    this.sentences = [];
    this.timeline = [];
    this.phase = 'idle';
    this.isInitialCall = false;
    this.initialCallFinished = true;
    this.currentSubtitleText = '';
    this.cb.onStateChange?.({ visible: false, ringing: false, talking: false, hasCall: false });
    this.cb.onSubtitle?.('');
  }

  startNightCall(nightNumber, isCustom = false) {
    this.stop(false);
    this.nightNumber = nightNumber;
    this.callData = !isCustom ? LLAMADAS[nightNumber] || null : null;
    this.sentences = this.callData ? splitCallSentences(this.callData.text) : [];
    const pauseSec = this.callData?.pauseSec ?? PHONE_CONFIG.pauseBetweenSentencesSec;
    this.timeline = this.callData
      ? buildSentenceTimeline(this.sentences, this.callData.targetDurationSec, pauseSec)
      : [];

    if (!this.hasCallForNight) {
      this.phase = 'done';
      this.isInitialCall = false;
      this.initialCallFinished = true;
      this.cb.onStateChange?.({ visible: false, ringing: false, talking: false, hasCall: false });
      this.cb.onSubtitle?.('');
      return;
    }

    this.phase = 'waiting';
    this.timer = 0;
    this.isInitialCall = true;
    this.initialCallFinished = false;
    this.sentenceIndex = -1;
    this.currentSubtitleText = '';
    this.cb.onStateChange?.({ visible: false, ringing: false, talking: false, hasCall: true });
    this.cb.onSubtitle?.('');
  }

  /**
   * Permite volver a escuchar la llamada de la noche desde la tablet sin costo de energía.
   */
  replayCall() {
    if (!this.hasCallForNight) return false;
    if (this.isInitialCall && !this.initialCallFinished) {
      // Si se reinicia manualmente mientras todavía corría la inicial, marcamos la inicial cerrada
      this.initialCallFinished = true;
    }
    this.stop(false);
    this.isInitialCall = false;
    this._beginTalking();
    return true;
  }

  hangUp(withClick = true) {
    if (this.phase === 'idle' || this.phase === 'done') return false;
    this.stop(withClick);
    return true;
  }

  stop(withClick = false) {
    this.sessionId += 1;
    this._cancelSpeech();
    this._stopAudioElement();
    this.waitingPauseTimer = 0;
    this.speechSafetyTimer = 0;
    this.sentenceIndex = -1;
    this.currentSubtitleText = '';

    const wasActive = this.phase === 'waiting' || this.phase === 'ringing' || this.phase === 'talking';
    if (this.isInitialCall) {
      this.initialCallFinished = true;
      this.isInitialCall = false;
    }
    this.phase = this.hasCallForNight ? 'done' : 'idle';
    if (withClick && wasActive) {
      this.cb.onPickupClick?.();
    }
    this.cb.onStateChange?.({
      visible: false,
      ringing: false,
      talking: false,
      hasCall: this.hasCallForNight,
    });
    this.cb.onSubtitle?.('');
  }

  setPaused(paused) {
    this.paused = Boolean(paused);
    if (this.audioEl) {
      if (this.paused) {
        try {
          this.audioEl.pause();
        } catch {}
      } else if (this.phase === 'talking' && this.playbackMode === 'audio') {
        this.audioEl.play?.().catch(() => {});
      }
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window && this.playbackMode === 'speech') {
      try {
        if (this.paused) window.speechSynthesis.pause();
        else if (this.phase === 'talking') window.speechSynthesis.resume();
      } catch {}
    }
  }

  _cancelSpeech() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {}
    }
  }

  _stopAudioElement() {
    if (this.audioEl) {
      try {
        this.audioEl.pause();
        this.audioEl.currentTime = 0;
      } catch {}
      this.audioEl = null;
    }
  }

  _emitSubtitle() {
    if (!this.settings.callSubtitles || !this.currentSubtitleText || this.phase !== 'talking') {
      this.cb.onSubtitle?.('');
      return;
    }
    this.cb.onSubtitle?.(`${CALLER_NAME}: "${this.currentSubtitleText}"`);
  }

  _beginTalking() {
    this.sessionId += 1;
    const sid = this.sessionId;
    this.phase = 'talking';
    this.timer = 0;
    this.sentenceIndex = -1;
    this.waitingPauseTimer = 0;
    this.speechSafetyTimer = 0;
    this.cb.onPickupClick?.();
    this.cb.onStateChange?.({
      visible: true,
      ringing: false,
      talking: true,
      hasCall: this.hasCallForNight,
    });

    // 1. Si hay un archivo .mp3 / .ogg configurado en config/llamadas.js, reproducirlo directamente
    if (this.callData?.audio && typeof Audio !== 'undefined') {
      const el = new Audio(this.callData.audio);
      el.volume = this.effectiveVolume;
      el.preload = 'auto';
      this.audioEl = el;
      this.playbackMode = 'audio';
      el.onended = () => {
        if (this.sessionId === sid) this.hangUp(true);
      };
      el.onerror = () => {
        if (this.sessionId !== sid) return;
        this._stopAudioElement();
        this._startSpeechOrSubtitleFallback(sid);
      };
      el.play().catch(() => {
        if (this.sessionId !== sid) return;
        this._stopAudioElement();
        this._startSpeechOrSubtitleFallback(sid);
      });
      return;
    }

    // 2. Sin archivo grabado -> Web Speech API en español o solo subtítulo si no hay voz en español
    this._startSpeechOrSubtitleFallback(sid);
  }

  _startSpeechOrSubtitleFallback(sid) {
    this.esVoice = pickSpanishVoice();
    if (this.esVoice && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.playbackMode = 'speech';
      this._cancelSpeech();
      this._speakSentence(0, sid);
    } else {
      // El navegador no tiene voz en español: mostramos solo el subtítulo con ritmo cómodo de lectura
      this.playbackMode = 'subtitles-only';
      this.timer = 0;
      this.sentenceIndex = -1;
    }
  }

  _speakSentence(idx, sid) {
    if (this.sessionId !== sid || this.phase !== 'talking') return;
    if (idx >= this.sentences.length) {
      this.hangUp(true);
      return;
    }
    this.sentenceIndex = idx;
    const text = this.sentences[idx];
    this.currentSubtitleText = text;
    this._emitSubtitle();

    const estSec = Math.max(2.0, text.length / 12.5);
    const pauseSec = this.callData?.pauseSec ?? PHONE_CONFIG.pauseBetweenSentencesSec;

    // Si está silenciado o volumen Teléfono en 0, avanzamos con temporizador sin bloquear el subtítulo
    if (this.effectiveVolume <= 0.001 || !this.esVoice || typeof SpeechSynthesisUtterance === 'undefined') {
      this.waitingPauseTimer = estSec + pauseSec;
      this.speechSafetyTimer = 0;
      return;
    }

    try {
      const utt = new SpeechSynthesisUtterance(text);
      utt.voice = this.esVoice;
      utt.lang = this.esVoice.lang || 'es-AR';
      utt.rate = this.callData?.rate ?? PHONE_CONFIG.speechRate;
      utt.pitch = isLikelyMaleVoice(this.esVoice)
        ? PHONE_CONFIG.speechPitch
        : PHONE_CONFIG.speechPitchFallback ?? 0.72;
      utt.volume = this.effectiveVolume;

      let settled = false;
      const done = () => {
        if (settled || this.sessionId !== sid || this.phase !== 'talking') return;
        settled = true;
        this.speechSafetyTimer = 0;
        this.waitingPauseTimer = pauseSec;
      };
      utt.onend = done;
      utt.onerror = done;

      this.waitingPauseTimer = 0;
      this.speechSafetyTimer = estSec * 1.9 + 3.5;
      window.speechSynthesis.speak(utt);
    } catch {
      this.playbackMode = 'subtitles-only';
      this.timer = this.timeline[idx]?.start ?? 0;
    }
  }

  update(dt) {
    if (this.paused || this.phase === 'idle' || this.phase === 'done') return;
    this.timer += dt;

    if (this.phase === 'waiting') {
      if (this.timer >= PHONE_CONFIG.waitBeforeRingSec) {
        this.phase = 'ringing';
        this.timer = 0;
        this.cb.onRing?.();
        this.cb.onStateChange?.({
          visible: true,
          ringing: true,
          talking: false,
          hasCall: this.hasCallForNight,
        });
      }
      return;
    }

    if (this.phase === 'ringing') {
      if (this.timer >= PHONE_CONFIG.ringDurationSec) {
        this._beginTalking();
      }
      return;
    }

    if (this.phase === 'talking') {
      if (this.playbackMode === 'speech') {
        if (this.waitingPauseTimer > 0) {
          this.waitingPauseTimer -= dt;
          if (this.waitingPauseTimer <= 0) {
            this._speakSentence(this.sentenceIndex + 1, this.sessionId);
          }
        } else if (this.speechSafetyTimer > 0) {
          this.speechSafetyTimer -= dt;
          if (this.speechSafetyTimer <= 0) {
            this._cancelSpeech();
            this._speakSentence(this.sentenceIndex + 1, this.sessionId);
          }
        }
        return;
      }

      if (this.playbackMode === 'audio' && this.audioEl) {
        const dur = Number.isFinite(this.audioEl.duration) && this.audioEl.duration > 0
          ? this.audioEl.duration
          : this.callData?.targetDurationSec || 70;
        const progress = Math.max(0, Math.min(1, (this.audioEl.currentTime || 0) / dur));
        const totalEnd = this.timeline[this.timeline.length - 1]?.end || dur;
        const mappedT = progress * totalEnd;
        this._syncSubtitleFromTime(mappedT);
        return;
      }

      // Modo solo subtítulo (fallback cuando no hay voz en español)
      this._syncSubtitleFromTime(this.timer);
      const lastEnd = this.timeline[this.timeline.length - 1]?.end ?? 0;
      if (this.timer > lastEnd + 0.6) {
        this.hangUp(true);
      }
    }
  }

  _syncSubtitleFromTime(t) {
    let activeIdx = -1;
    let activeText = '';
    for (let i = 0; i < this.timeline.length; i++) {
      const seg = this.timeline[i];
      if (t >= seg.start && t <= seg.end) {
        activeIdx = i;
        activeText = seg.text;
        break;
      }
    }
    if (activeIdx !== this.sentenceIndex) {
      this.sentenceIndex = activeIdx;
      this.currentSubtitleText = activeText;
      this._emitSubtitle();
    }
  }
}
