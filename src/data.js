/**
 * Datos centrales y balance de "Cinco noches en Don Pochoclón".
 * Editá este archivo para ajustar duración de horas, consumo de energía,
 * agresividad de animatrónicos (0–20), rutas, salas y diálogos del teléfono.
 */

import { CHEDDAR_CONFIG, CHEDDAR_NAME } from './config/cheddar.js';
import { FUNDADOR_CONFIG, FUNDADOR_NAME } from './config/fundador.js';
import { CALLER_NAME, LLAMADAS, PHONE_CONFIG } from './config/llamadas.js';
import {
  ANTI_STRESS_CONFIG,
  FRYER_CONFIG,
  NIGHTS_CONFIG,
  ORDER_BELL_CONFIG,
  POSTER_HONK_CONFIG,
} from './config/mechanics.js';
import { CAMERA_MAP_VIEWBOX, ROOMS, ROOM_BY_ID, ROOM_COUNT } from './config/rooms.js';
import { SALERITO_CONFIG, SALERITO_NAME, SALERITO_PRIMERA_NOCHE_ACTIVA } from './config/salerito.js';

export {
  ANTI_STRESS_CONFIG,
  CALLER_NAME,
  CAMERA_MAP_VIEWBOX,
  CHEDDAR_CONFIG,
  CHEDDAR_NAME,
  FRYER_CONFIG,
  FUNDADOR_CONFIG,
  FUNDADOR_NAME,
  LLAMADAS,
  NIGHTS_CONFIG,
  ORDER_BELL_CONFIG,
  PHONE_CONFIG,
  POSTER_HONK_CONFIG,
  ROOMS,
  ROOM_BY_ID,
  ROOM_COUNT,
  SALERITO_CONFIG,
  SALERITO_NAME,
  SALERITO_PRIMERA_NOCHE_ACTIVA,
};

export const GAME_CONFIG = {
  SECONDS_PER_HOUR: 70, // 70 s por hora -> 7 minutos totales (12 AM a 6 AM)
  TOTAL_HOURS: 6,
  START_POWER: 100,
  // Consumo base pasivo (ventilador/oficina) y extra por cada sistema activo
  POWER_BASE_PER_SEC: 0.102,
  POWER_EXTRA_PER_SYSTEM: 0.132,
  // Máximo de barras mostradas en el indicador de uso (1..5)
  MAX_USAGE_BARS: 5,
  // Falla intermitente de CAM 03 (Cocina)
  CAM3_GLITCH_MIN_OK: 16,
  CAM3_GLITCH_MAX_OK: 30,
  CAM3_GLITCH_MIN_DOWN: 7,
  CAM3_GLITCH_MAX_DOWN: 13,
  // Tiempo de animación de puerta, cooldown anti-spam, tablet y susto
  DOOR_SPEED: 6.5, // ~0.15 s en cerrar/abrir (respuesta firme y justa)
  DOOR_COOLDOWN_SEC: 1.0, // Cooldown de 1 segundo entre acciones de puerta
  TABLET_SPEED: 5.5, // ~0.18 s en levantar/bajar
  JUMPSCARE_DURATION: 1.45,
};

// Mascotas que recorren salas y atacan por puertas
export const ANIMATRONIC_IDS = ['pollo', 'cono', 'cheddar', 'cascaron'];
// Todas las amenazas configurables en la Noche personalizada (incluye Salerito y El Fundador como amenazas pasivas)
export const ALL_ANIMATRONIC_IDS = ['pollo', 'cono', 'cheddar', 'cascaron', 'salerito', 'fundador'];

export const ANIMATRONICS = {
  pollo: {
    id: 'pollo',
    name: 'Don Pollo',
    role: 'Pasillos izq. o der.',
    summary: 'Pollo mecánico gigante. Puede acercarse al azar por el lado izquierdo o el derecho con pasos pesados.',
    startRoom: 'cam1',
    moveInterval: 4.85,
    doorSide: 'both',
    stepKind: 'heavy',
    accent: '#f59e0b',
    tip: 'Escuchá de qué lado vienen los pasos metálicos de Don Pollo (puede llegar por izquierda o derecha), revisá la luz de ese lado y cerrá la puerta cuando lo veas en el marco.',
    // Mapa de transiciones simétrico: puede avanzar hacia puerta izquierda (CAM 05) o derecha (CAM 06) al azar
    transitions: {
      cam1: [
        { to: 'cam2', weight: 0.66 },
        { to: 'cam7', weight: 0.34 },
      ],
      cam7: [
        { to: 'cam3', weight: 0.44 },
        { to: 'cam2', weight: 0.34 },
        { to: 'cam9', weight: 0.22 },
      ],
      cam2: [
        { to: 'cam5', weight: 0.24 },
        { to: 'cam6', weight: 0.24 },
        { to: 'cam9', weight: 0.24 },
        { to: 'cam3', weight: 0.14 },
        { to: 'cam8', weight: 0.14 },
      ],
      cam3: [
        { to: 'cam5', weight: 0.58 },
        { to: 'cam9', weight: 0.3 },
        { to: 'cam2', weight: 0.12 },
      ],
      cam8: [
        { to: 'cam6', weight: 0.6 },
        { to: 'cam9', weight: 0.28 },
        { to: 'cam2', weight: 0.12 },
      ],
      cam9: [
        { to: 'cam5', weight: 0.46 },
        { to: 'cam6', weight: 0.46 },
        { to: 'cam2', weight: 0.08 },
      ],
      cam5: [
        { to: 'door-left', weight: 0.84 },
        { to: 'cam9', weight: 0.1 },
        { to: 'cam2', weight: 0.06 },
      ],
      cam6: [
        { to: 'door-right', weight: 0.84 },
        { to: 'cam9', weight: 0.1 },
        { to: 'cam2', weight: 0.06 },
      ],
    },
    retreatRooms: ['cam2', 'cam3', 'cam7', 'cam8', 'cam9'],
    basePatience: 7.4,
    minPatience: 4.1,
  },
  cono: {
    id: 'cono',
    name: 'Cono',
    role: 'Pasillos izq. o der.',
    summary: 'Cono gigante de pochoclos. Acecha y puede atacar al azar por la puerta izquierda o la derecha.',
    startRoom: 'cam1',
    moveInterval: 4.65,
    doorSide: 'both',
    stepKind: 'rattle',
    accent: '#ef4444',
    tip: 'Cono puede acercarse tanto por la izquierda como por la derecha. Si oís cascabeleo seco de un lado, iluminá esa puerta y cerrala a tiempo.',
    transitions: {
      cam1: [
        { to: 'cam2', weight: 0.68 },
        { to: 'cam7', weight: 0.32 },
      ],
      cam7: [
        { to: 'cam2', weight: 0.42 },
        { to: 'cam9', weight: 0.34 },
        { to: 'cam3', weight: 0.24 },
      ],
      cam2: [
        { to: 'cam5', weight: 0.22 },
        { to: 'cam6', weight: 0.22 },
        { to: 'cam9', weight: 0.22 },
        { to: 'cam4', weight: 0.18 },
        { to: 'cam8', weight: 0.16 },
      ],
      cam3: [
        { to: 'cam5', weight: 0.6 },
        { to: 'cam9', weight: 0.26 },
        { to: 'cam2', weight: 0.14 },
      ],
      cam4: [
        { to: 'cam8', weight: 0.54 },
        { to: 'cam6', weight: 0.3 },
        { to: 'cam2', weight: 0.16 },
      ],
      cam8: [
        { to: 'cam6', weight: 0.66 },
        { to: 'cam9', weight: 0.22 },
        { to: 'cam4', weight: 0.12 },
      ],
      cam9: [
        { to: 'cam5', weight: 0.46 },
        { to: 'cam6', weight: 0.46 },
        { to: 'cam8', weight: 0.08 },
      ],
      cam5: [
        { to: 'door-left', weight: 0.84 },
        { to: 'cam9', weight: 0.1 },
        { to: 'cam2', weight: 0.06 },
      ],
      cam6: [
        { to: 'door-right', weight: 0.84 },
        { to: 'cam9', weight: 0.1 },
        { to: 'cam2', weight: 0.06 },
      ],
    },
    retreatRooms: ['cam2', 'cam3', 'cam4', 'cam8', 'cam9'],
    basePatience: 7.3,
    minPatience: 4.0,
  },
  cheddar: CHEDDAR_CONFIG,
  cascaron: {
    id: 'cascaron',
    name: 'El Cascarón',
    role: 'Desde Noche 4',
    summary: 'Prototipo agrietado del depósito. Solo se mueve cuando dejás de mirarlo.',
    startRoom: 'cam4',
    moveInterval: 4.9,
    doorSide: 'both',
    stepKind: 'hollow',
    accent: '#e2e8f0',
    lookCooldownBonus: 3.6, // Frenado extra tras mirarlo por cámara
    tip: 'El Cascarón solo se mueve cuando no lo mirás. Vigilá CAM 04 (y el pasillo si avanzó) para congelarlo; si llega a la puerta, oirás su risa lejana.',
    transitions: {
      cam4: [
        { to: 'cam8', weight: 0.55 },
        { to: 'cam2', weight: 0.45 },
      ],
      cam8: [
        { to: 'cam6', weight: 0.52 },
        { to: 'cam9', weight: 0.48 },
      ],
      cam2: [
        { to: 'cam9', weight: 0.42 },
        { to: 'cam5', weight: 0.32 },
        { to: 'cam6', weight: 0.26 },
      ],
      cam9: [
        { to: 'cam5', weight: 0.5 },
        { to: 'cam6', weight: 0.5 },
      ],
      cam5: [{ to: 'door-left', weight: 0.88 }, { to: 'cam9', weight: 0.12 }],
      cam6: [{ to: 'door-right', weight: 0.88 }, { to: 'cam9', weight: 0.12 }],
    },
    retreatRooms: ['cam4', 'cam8', 'cam2'],
    basePatience: 6.2,
    minPatience: 3.8,
  },
  salerito: SALERITO_CONFIG,
  fundador: FUNDADOR_CONFIG,
};

/**
 * Definición de las 5 noches principales (importada desde src/config/mechanics.js).
 */
export const NIGHTS = NIGHTS_CONFIG;

export const CUSTOM_NIGHT_PRESETS = [
  { name: 'Equilibrada', levels: { pollo: 8, cono: 8, cheddar: 6, cascaron: 6, salerito: 6, fundador: 6 }, saleritoDrain: 1.0 },
  { name: 'Dobles pasos', levels: { pollo: 16, cono: 16, cheddar: 0, cascaron: 0, salerito: 0, fundador: 0 }, saleritoDrain: 1.0 },
  { name: 'Feria y fantasma', levels: { pollo: 4, cono: 4, cheddar: 12, cascaron: 6, salerito: 14, fundador: 16 }, saleritoDrain: 1.2 },
  { name: 'Caos 20/20', levels: { pollo: 20, cono: 20, cheddar: 20, cascaron: 20, salerito: 20, fundador: 20 }, saleritoDrain: 1.5 },
];

/**
 * Guiones de las llamadas telefónicas (importados desde src/config/llamadas.js).
 */
export const PHONE_CALLS = LLAMADAS;
