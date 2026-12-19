/**
 * Configuración central de mecánicas extra, balance de las 5 noches y reglas anti-estrés.
 * Editá este archivo para ajustar la Campana de pedidos, la Freidora, la curva de dificultad
 * y los parámetros del Modo relajado.
 */

import { SALERITO_CONFIG } from './salerito.js';

export const ORDER_BELL_CONFIG = {
  unlimited: true, // Usos ilimitados
  maxUses: Infinity,
  cooldownSeconds: 10, // Recarga rápida de 10 segundos entre usos
  powerCost: 1.5, // Pequeño gasto de energía (%) al sonar la campana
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
 * Curva de dificultad normalizada de las 5 noches (progresión claramente perceptible noche a noche):
 * - Noche 1: introducción tranquila (solo Don Pollo, ritmo pausado y margen amplio).
 * - Noche 2: salto claro (se suman Cono, Salerito con desgaste suave y El Fundador no letal).
 * - Noche 3: presión media-alta (entra Cheddar, hasta 2 amenazas en puertas y Salerito normal).
 * - Noche 4: tensión alta (entra El Cascarón, El Fundador pasa a letal, más ritmo y desgaste).
 * - Noche 5: clímax exigente y estratégico (todos activos a ritmo alto, 100% ganable con gestión).
 */
export const NIGHTS_CONFIG = [
  {
    number: 1,
    label: 'Noche 1',
    subtitle: 'Turno de prueba',
    graceSeconds: 12,
    powerMultiplier: 0.84,
    moveCadenceMult: 0.92,
    doorPatienceMult: 1.14,
    maxDoorThreats: ANTI_STRESS_CONFIG.maxDoorThreatsNight1To2,
    levels: { pollo: 3, cono: 0, cheddar: 0, cascaron: 0, salerito: 0, fundador: 0 },
    hourBoost: {
      2: { pollo: 1 },
      4: { pollo: 1 }, // Don Pollo escala suavemente 3 -> 4 -> 5 (nunca aburrida, siempre justa)
    },
  },
  {
    number: 2,
    label: 'Noche 2',
    subtitle: 'La pochoclera del mostrador',
    graceSeconds: 10,
    powerMultiplier: 0.92,
    moveCadenceMult: 1.0,
    doorPatienceMult: 1.05,
    maxDoorThreats: ANTI_STRESS_CONFIG.maxDoorThreatsNight1To2,
    saleritoDrainMult: SALERITO_CONFIG.night2DrainMultiplier,
    levels: { pollo: 5, cono: 4, cheddar: 0, cascaron: 0, salerito: 4, fundador: 4 },
    hourBoost: {
      2: { pollo: 1, cono: 1 },
      4: { pollo: 1, cono: 1, salerito: 1 },
    },
  },
  {
    number: 3,
    label: 'Noche 3',
    subtitle: 'Salsa hirviendo',
    graceSeconds: 8,
    powerMultiplier: 0.98,
    moveCadenceMult: 1.08,
    doorPatienceMult: 0.98,
    maxDoorThreats: ANTI_STRESS_CONFIG.maxDoorThreatsNight3Plus,
    saleritoDrainMult: 0.84,
    levels: { pollo: 7, cono: 6, cheddar: 6, cascaron: 0, salerito: 6, fundador: 6 },
    hourBoost: {
      2: { pollo: 1, cheddar: 1 },
      4: { cono: 2, cheddar: 2, salerito: 1 },
    },
  },
  {
    number: 4,
    label: 'Noche 4',
    subtitle: 'Más movimiento',
    graceSeconds: 6,
    powerMultiplier: 1.04,
    moveCadenceMult: 1.16,
    doorPatienceMult: 0.91,
    maxDoorThreats: ANTI_STRESS_CONFIG.maxDoorThreatsNight3Plus,
    saleritoDrainMult: 1.02,
    levels: { pollo: 9, cono: 9, cheddar: 9, cascaron: 8, salerito: 9, fundador: 9 },
    hourBoost: {
      2: { pollo: 1, cono: 1, cascaron: 2 },
      4: { cheddar: 2, cascaron: 2, salerito: 2 },
    },
  },
  {
    number: 5,
    label: 'Noche 5',
    subtitle: 'Último turno',
    graceSeconds: 5,
    powerMultiplier: 1.09,
    moveCadenceMult: 1.26,
    doorPatienceMult: 0.85,
    maxDoorThreats: ANTI_STRESS_CONFIG.maxDoorThreatsNight3Plus,
    saleritoDrainMult: 1.16,
    levels: { pollo: 12, cono: 12, cheddar: 11, cascaron: 11, salerito: 12, fundador: 12 },
    hourBoost: {
      2: { pollo: 2, cono: 2, cheddar: 2, salerito: 1 },
      4: { pollo: 2, cono: 2, cheddar: 2, cascaron: 2, salerito: 2 },
    },
  },
];
