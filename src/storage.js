/**
 * Persistencia de progreso y ajustes en localStorage.
 */

import { SALERITO_CONFIG } from './config/salerito.js';

const SAVE_KEY = 'donPochoclon_save_v1';
const SETTINGS_KEY = 'donPochoclon_settings_v1';

export const DEFAULT_SAVE = {
  currentNight: 1, // Siguiente noche para "Continuar" (1..5)
  highestCompleted: 0, // 0..5
  hasStarted: false,
  customUnlocked: false,
  beat2020: false,
  saleritoTutorialSeen: false,
  finalVisto: false,
};

export const DEFAULT_SETTINGS = {
  masterVolume: 0.85,
  sfxVolume: 0.9,
  voiceVolume: 0.85,
  muted: false,
  reduceFlicker: false,
  // Subtítulos y pistas sonoras de movimiento en pantalla: DESACTIVADOS por defecto
  soundCues: false,
  // Subtitulado de la llamada telefónica: ACTIVO por defecto
  callSubtitles: true,
  // Mostrar secuencia de recortes de diario al tocar "Nueva noche": ACTIVO por defecto
  showNewspapers: true,
  // Aviso inicial de contenido: se muestra solo la primera vez en el dispositivo
  warningSeen: false,
  saleritoHoldMode: SALERITO_CONFIG.defaultHoldMode,
  relaxedMode: false,
};

export function loadSave() {
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return { ...DEFAULT_SAVE };
    const parsed = JSON.parse(raw);
    const highest = Math.max(0, Math.min(5, Number(parsed.highestCompleted) || 0));
    const current = Math.max(1, Math.min(5, Number(parsed.currentNight) || 1));
    return {
      currentNight: current,
      highestCompleted: highest,
      hasStarted: Boolean(parsed.hasStarted) || highest > 0,
      customUnlocked: Boolean(parsed.customUnlocked) || highest >= 5,
      beat2020: Boolean(parsed.beat2020),
      saleritoTutorialSeen: Boolean(parsed.saleritoTutorialSeen),
      finalVisto: Boolean(parsed.finalVisto),
    };
  } catch {
    return { ...DEFAULT_SAVE };
  }
}

export function writeSave(save) {
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch {
    // Ignorar si el navegador bloquea localStorage
  }
  return save;
}

export function startNewCampaign() {
  const prev = loadSave();
  // Conservamos el desbloqueo de Noche personalizada si ya completó la 5ta antes
  return writeSave({
    ...DEFAULT_SAVE,
    currentNight: 1,
    hasStarted: true,
    highestCompleted: prev.highestCompleted,
    customUnlocked: prev.customUnlocked,
    beat2020: prev.beat2020,
    saleritoTutorialSeen: prev.saleritoTutorialSeen,
    finalVisto: prev.finalVisto,
  });
}

export function markSaleritoTutorialSeen() {
  const prev = loadSave();
  if (prev.saleritoTutorialSeen) return prev;
  return writeSave({ ...prev, saleritoTutorialSeen: true });
}

export function markFinalVisto() {
  const prev = loadSave();
  if (prev.finalVisto) return prev;
  return writeSave({ ...prev, finalVisto: true });
}

export function recordNightComplete(nightNumber, isCustom = false, customLevels = null) {
  const prev = loadSave();
  if (isCustom) {
    const all20 =
      customLevels &&
      customLevels.pollo === 20 &&
      customLevels.cono === 20 &&
      customLevels.cheddar === 20 &&
      customLevels.cascaron === 20 &&
      (customLevels.salerito === undefined || customLevels.salerito === 20) &&
      (customLevels.fundador === undefined || customLevels.fundador === 20);
    return writeSave({
      ...prev,
      beat2020: prev.beat2020 || Boolean(all20),
    });
  }
  const highest = Math.max(prev.highestCompleted, Math.min(5, nightNumber));
  const nextNight = Math.min(5, nightNumber + 1);
  return writeSave({
    ...prev,
    hasStarted: true,
    highestCompleted: highest,
    currentNight: nextNight,
    customUnlocked: prev.customUnlocked || highest >= 5,
  });
}

export function resetAllProgress() {
  return writeSave({ ...DEFAULT_SAVE });
}

export function loadSettings() {
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const p = JSON.parse(raw);
    return {
      masterVolume: clamp01(p.masterVolume, DEFAULT_SETTINGS.masterVolume),
      sfxVolume: clamp01(p.sfxVolume, DEFAULT_SETTINGS.sfxVolume),
      voiceVolume: clamp01(p.voiceVolume, DEFAULT_SETTINGS.voiceVolume),
      muted: Boolean(p.muted),
      reduceFlicker: Boolean(p.reduceFlicker),
      // Compatibilidad con ajustes v1: soundCues arranca desactivado si no existía; callSubtitles respeta subtitles previo o queda activo
      soundCues: p.soundCues === undefined ? false : Boolean(p.soundCues),
      callSubtitles:
        p.callSubtitles !== undefined
          ? Boolean(p.callSubtitles)
          : p.subtitles === undefined
          ? true
          : Boolean(p.subtitles),
      showNewspapers: p.showNewspapers === undefined ? true : Boolean(p.showNewspapers),
      warningSeen: Boolean(p.warningSeen),
      saleritoHoldMode:
        p.saleritoHoldMode === undefined
          ? SALERITO_CONFIG.defaultHoldMode
          : Boolean(p.saleritoHoldMode),
      relaxedMode: Boolean(p.relaxedMode),
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function writeSettings(settings) {
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignorar
  }
  return settings;
}

function clamp01(v, fallback) {
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(0, Math.min(1, n));
}
