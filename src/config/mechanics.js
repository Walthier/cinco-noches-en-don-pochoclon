/**
 * Configuración central de mecánicas extra, balance de las 5 noches y reglas anti-estrés.
 * Editá este archivo para ajustar la Campana de pedidos, la Freidora, la curva de dificultad
 * y los parámetros del Modo relajado.
 */

import { SALERITO_CONFIG } from './salerito.js';

export const ORDER_BELL_CONFIG = {
  maxUses: 3, // Máximo 3 usos por noche
  cooldownSeconds: 30, // Recarga de 30 segundos entre usos
  powerCost: 2.2, // Pequeño gasto de energía (%) al sonar la campana
  divertStunSeconds: 7.5, // Tiempo que queda desviada/retenida la mascota más cercana
  // TODO: opcionalmente reemplazar síntesis Web Audio por muestra en public/audio/order-bell.ogg
  audioTodo: 'TODO: opcionalmente reemplazar campana de pedidos Web Audio por muestra grabada',
};

export const FRYER_CONFIG = {
  minIntervalSec: 60, // Aparece cada 60 a 90 segundos
  maxIntervalSec: 90,
  graceSeconds: 20, // Si se ignora más de 20 s, sube consumo eléctrico y ruido ambiente (NO mata)
  extraPowerPerSec: 0.068,
  extraNoiseGain: 0.065,
  // TODO: opcionalmente reemplazar sonido de freidora Web Audio por muestra en public/audio/fryer.ogg
  audioTodo: 'TODO: opcionalmente reemplazar audio ambiente de freidora por muestra grabada',
};

export const ANTI_STRESS_CONFIG = {
  maxDoorThreatsNight1To2: 1, // Máximo UNA amenaza en puertas en Noches 1 y 2 (sin contar Salerito)
  maxDoorThreatsNight3Plus: 2, // Máximo DOS amenazas en puertas desde Noche 3 (sin contar Salerito)
  preAttackAudioLeadMinSec: 3.0, // Pista sonora clara 3 a 5 segundos antes del ataque
  preAttackAudioLeadMaxSec: 5.0,
  minDoorReactionMarginSec: 1.5, // Margen mínimo de reacción (~1,5 s) tras llegar a la puerta
  relaxedAggressionScale: 0.7, // Modo relajado: -30% agresividad (no afecta Noche personalizada)
  relaxedReactionMultiplier: 1.35, // Modo relajado: +35% tiempos de reacción / paciencia
};

/**
 * Easter egg del cartel en la pared de la oficina (tocar el pico de la mascota).
 * TODO (arte): reemplazar el cartel procedural placeholder por arte final en public/img/office-poster.png
 */
export const POSTER_HONK_CONFIG = {
  cooldownSeconds: 1.0, // Pausa mínima de 1 segundo entre usos
  durationSeconds: 0.2, // Salto de tono corto (~0,2 s)
  waveType: 'triangle',
  freqStart: 350,
  freqPeak: 540,
  freqEnd: 430,
  artTodo: 'TODO: reemplazar cartel placeholder de la oficina por imagen final en public/img/office-poster.png',
};

/**
 * Curva de dificultad de las 5 noches (adaptada a las 5 mascotas del juego):
 * - Noche 1: 0–3, solo la mascota principal (Don Pollo).
 * - Noche 2: 3–5, entra Cono y Salerito (con tutorial y desgaste lento).
 * - Noche 3: 5–7, entra Cheddar.
 * - Noche 4: 7–10, más movimiento y entra El Cascarón.
 * - Noche 5: 9–12, todos activos (requiere estrategia).
 */
export const NIGHTS_CONFIG = [
  {
    number: 1,
    label: 'Noche 1',
    subtitle: 'Turno de prueba',
    graceSeconds: 14,
    powerMultiplier: 0.88,
    maxDoorThreats: ANTI_STRESS_CONFIG.maxDoorThreatsNight1To2,
    levels: { pollo: 2, cono: 0, cheddar: 0, cascaron: 0, salerito: 0, fundador: 0 },
    hourBoost: {
      3: { pollo: 1 }, // Sube suavemente a 3 (rango 0-3, solo Don Pollo)
    },
  },
  {
    number: 2,
    label: 'Noche 2',
    subtitle: 'La pochoclera del mostrador',
    graceSeconds: 10,
    powerMultiplier: 0.94,
    maxDoorThreats: ANTI_STRESS_CONFIG.maxDoorThreatsNight1To2,
    saleritoDrainMult: SALERITO_CONFIG.night2DrainMultiplier,
    levels: { pollo: 4, cono: 3, cheddar: 0, cascaron: 0, salerito: 3, fundador: 6 },
    hourBoost: {
      2: { cono: 1 },
      4: { pollo: 1, cono: 1 }, // Rango 3-5
    },
  },
  {
    number: 3,
    label: 'Noche 3',
    subtitle: 'Salsa hirviendo',
    graceSeconds: 9,
    powerMultiplier: 0.98,
    maxDoorThreats: ANTI_STRESS_CONFIG.maxDoorThreatsNight3Plus,
    saleritoDrainMult: 0.95,
    levels: { pollo: 6, cono: 5, cheddar: 5, cascaron: 0, salerito: 5, fundador: 8 },
    hourBoost: {
      2: { cheddar: 1 },
      4: { pollo: 1, cono: 1, cheddar: 1, salerito: 1 }, // Rango 5-7
    },
  },
  {
    number: 4,
    label: 'Noche 4',
    subtitle: 'Más movimiento',
    graceSeconds: 8,
    powerMultiplier: 1.01,
    maxDoorThreats: ANTI_STRESS_CONFIG.maxDoorThreatsNight3Plus,
    saleritoDrainMult: 1.04,
    levels: { pollo: 8, cono: 8, cheddar: 7, cascaron: 7, salerito: 7, fundador: 10 },
    hourBoost: {
      2: { pollo: 1, cono: 1, cascaron: 1 },
      4: { cheddar: 1, cascaron: 2, salerito: 1 }, // Rango 7-10
    },
  },
  {
    number: 5,
    label: 'Noche 5',
    subtitle: 'Último turno',
    graceSeconds: 7,
    powerMultiplier: 1.04,
    maxDoorThreats: ANTI_STRESS_CONFIG.maxDoorThreatsNight3Plus,
    saleritoDrainMult: 1.12,
    levels: { pollo: 10, cono: 10, cheddar: 9, cascaron: 9, salerito: 10, fundador: 12 },
    hourBoost: {
      2: { cheddar: 1, cascaron: 1, salerito: 1 },
      4: { pollo: 2, cono: 2, cheddar: 1, cascaron: 1, salerito: 1 }, // Rango 9-12
    },
  },
];
