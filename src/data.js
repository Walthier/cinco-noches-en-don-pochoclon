/**
 * Datos centrales y balance de "Cinco noches en Don Pochoclón".
 * Editá este archivo para ajustar duración de horas, consumo de energía,
 * agresividad de animatrónicos (0–20), rutas, salas y diálogos del teléfono.
 */

import { CHEDDAR_CONFIG, CHEDDAR_NAME } from './config/cheddar.js';
import {
  ANTI_STRESS_CONFIG,
  FRYER_CONFIG,
  NIGHTS_CONFIG,
  ORDER_BELL_CONFIG,
  POSTER_HONK_CONFIG,
} from './config/mechanics.js';
import { CAMERA_MAP_VIEWBOX, ROOMS, ROOM_BY_ID, ROOM_COUNT } from './config/rooms.js';
import { SALERITO_CONFIG, SALERITO_NAME } from './config/salerito.js';

export {
  ANTI_STRESS_CONFIG,
  CAMERA_MAP_VIEWBOX,
  CHEDDAR_CONFIG,
  CHEDDAR_NAME,
  FRYER_CONFIG,
  NIGHTS_CONFIG,
  ORDER_BELL_CONFIG,
  POSTER_HONK_CONFIG,
  ROOMS,
  ROOM_BY_ID,
  ROOM_COUNT,
  SALERITO_CONFIG,
  SALERITO_NAME,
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
// Todas las mascotas configurables en la Noche personalizada (incluye a Salerito como amenaza pasiva)
export const ALL_ANIMATRONIC_IDS = ['pollo', 'cono', 'cheddar', 'cascaron', 'salerito'];

export const ANIMATRONICS = {
  pollo: {
    id: 'pollo',
    name: 'Don Pollo',
    role: 'Pasillo izquierdo',
    summary: 'Pollo mecánico gigante. Se acerca por el lado izquierdo con pasos pesados.',
    startRoom: 'cam1',
    moveInterval: 4.85,
    doorSide: 'left',
    stepKind: 'heavy',
    accent: '#f59e0b',
    tip: 'Escuchá los pasos metálicos a la izquierda, revisá la luz izquierda y cerrá la puerta cuando veas a Don Pollo en el marco.',
    // Mapa de transiciones permitidas desde cada sala (incluye salas nuevas CAM 07 y CAM 09)
    transitions: {
      cam1: [
        { to: 'cam2', weight: 0.68 },
        { to: 'cam7', weight: 0.32 },
      ],
      cam7: [
        { to: 'cam3', weight: 0.62 },
        { to: 'cam2', weight: 0.38 },
      ],
      cam2: [
        { to: 'cam5', weight: 0.38 },
        { to: 'cam9', weight: 0.28 },
        { to: 'cam3', weight: 0.24 },
        { to: 'cam1', weight: 0.1 },
      ],
      cam3: [
        { to: 'cam5', weight: 0.62 },
        { to: 'cam9', weight: 0.24 },
        { to: 'cam2', weight: 0.14 },
      ],
      cam9: [
        { to: 'cam5', weight: 0.76 },
        { to: 'cam3', weight: 0.24 },
      ],
      cam5: [
        { to: 'door-left', weight: 0.82 },
        { to: 'cam9', weight: 0.1 },
        { to: 'cam2', weight: 0.08 },
      ],
    },
    retreatRooms: ['cam2', 'cam3', 'cam7', 'cam9'],
    basePatience: 7.4,
    minPatience: 4.1,
  },
  cono: {
    id: 'cono',
    name: 'Cono',
    role: 'Pasillo derecho',
    summary: 'Cono gigante de pochoclos. Acecha y ataca por el pasillo derecho.',
    startRoom: 'cam1',
    moveInterval: 4.65,
    doorSide: 'right',
    stepKind: 'rattle',
    accent: '#ef4444',
    tip: 'Cono avanza siempre por la derecha. Si oís cascabeleo a tu derecha, iluminá esa puerta y cerrala a tiempo.',
    transitions: {
      cam1: [
        { to: 'cam2', weight: 0.72 },
        { to: 'cam7', weight: 0.28 },
      ],
      cam7: [
        { to: 'cam2', weight: 0.64 },
        { to: 'cam9', weight: 0.36 },
      ],
      cam2: [
        { to: 'cam6', weight: 0.36 },
        { to: 'cam4', weight: 0.28 },
        { to: 'cam8', weight: 0.26 },
        { to: 'cam1', weight: 0.1 },
      ],
      cam4: [
        { to: 'cam8', weight: 0.56 },
        { to: 'cam6', weight: 0.3 },
        { to: 'cam2', weight: 0.14 },
      ],
      cam8: [
        { to: 'cam6', weight: 0.74 },
        { to: 'cam9', weight: 0.16 },
        { to: 'cam4', weight: 0.1 },
      ],
      cam9: [
        { to: 'cam6', weight: 0.74 },
        { to: 'cam8', weight: 0.26 },
      ],
      cam6: [
        { to: 'door-right', weight: 0.82 },
        { to: 'cam8', weight: 0.1 },
        { to: 'cam2', weight: 0.08 },
      ],
    },
    retreatRooms: ['cam2', 'cam4', 'cam8', 'cam9'],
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
};

/**
 * Definición de las 5 noches principales (importada desde src/config/mechanics.js).
 */
export const NIGHTS = NIGHTS_CONFIG;

export const CUSTOM_NIGHT_PRESETS = [
  { name: 'Equilibrada', levels: { pollo: 8, cono: 8, cheddar: 6, cascaron: 6, salerito: 6 }, saleritoDrain: 1.0 },
  { name: 'Dobles pasos', levels: { pollo: 16, cono: 16, cheddar: 0, cascaron: 0, salerito: 0 }, saleritoDrain: 1.0 },
  { name: 'Feria y cocina', levels: { pollo: 4, cono: 4, cheddar: 14, cascaron: 6, salerito: 16 }, saleritoDrain: 1.3 },
  { name: 'Caos 20/20', levels: { pollo: 20, cono: 20, cheddar: 20, cascaron: 20, salerito: 20 }, saleritoDrain: 1.5 },
];

/**
 * Mensajes telefónicos del guardia anterior (Martín) con subtítulos sincronizados.
 * start: segundo desde que atiende la llamada; dur: duración en segundos.
 */
export const PHONE_CALLS = {
  1: [
    { start: 0.4, dur: 4.2, text: '¿Hola? ¿Hola? Bienvenido a tu primer turno en Don Pochoclón.' },
    { start: 4.9, dur: 4.8, text: 'Soy Martín, el guardia anterior. Te dejé esta grabación para que no te agarre de sorpresa.' },
    { start: 10.0, dur: 5.0, text: 'El local cerró hace años, pero los dueños dejaron las mascotas mecánicas enchufadas.' },
    { start: 15.3, dur: 4.8, text: 'De noche se mueven por su cuenta. Tu trabajo es simple: aguantá hasta la campana de las 6 AM.' },
    { start: 20.4, dur: 5.0, text: 'Mirá a los costados girando la cámara. En las paredes tenés los botones de las puertas y las luces.' },
    { start: 25.7, dur: 5.0, text: 'Abajo levantás la tablet con las nueve cámaras. Ojo: la energía se acaba rápido si dejás todo prendido.' },
    { start: 31.0, dur: 5.2, text: 'Esta noche estate atento a Don Pollo por el pasillo izquierdo. Si hace falta, tenés la campana de pedidos en la tablet.' },
    { start: 36.5, dur: 4.5, text: 'Si oís pasos cerca, prendé la luz. Si ves una silueta en el marco, cerrá la puerta. ¡Suerte!' },
  ],
  2: [
    { start: 0.4, dur: 3.8, text: '¿Hola? ¡Bien ahí! Pasaste la primera noche.' },
    { start: 4.5, dur: 5.0, text: 'Esta noche además de Don Pollo y Cono se activa la pochoclera del mostrador en CAM 07.' },
    { start: 9.8, dur: 5.2, text: 'Adentro vive Salerito, una marioneta con forma de salero. Girá la manivela en CAM 07 para llenar el balde.' },
    { start: 15.3, dur: 5.0, text: 'Darle cuerda no gasta energía extra. Si la melodía de feria se corta, corré a CAM 07 antes de que llegue.' },
    { start: 20.6, dur: 4.0, text: 'Hoy baja despacio para que le agarres la mano. ¡Suerte!' },
  ],
  3: [
    { start: 0.4, dur: 4.0, text: '¿Hola? Che... escuchame bien esta noche.' },
    { start: 4.7, dur: 5.0, text: 'Se despertó Cheddar en la cocina. Vas a escuchar burbujeo y chisporroteo cada vez más fuerte al acercarse.' },
    { start: 10.0, dur: 5.2, text: 'Puede venir por cualquiera de las dos puertas. Cuando lo oigas ahí, mantené la luz de ese lado 2 segundos.' },
    { start: 15.5, dur: 5.0, text: 'Si cerrás la puerta contra Cheddar, la golpea con fuerza y te gasta energía extra. Y no te olvides de CAM 07.' },
  ],
  4: [
    { start: 0.4, dur: 3.8, text: '¿Hola?... *kshhh*... Hoy se complica bastante el turno.' },
    { start: 4.5, dur: 5.0, text: 'En el depósito de maíz, CAM 04, despertó El Cascarón: solo parece moverse cuando dejás de mirarlo.' },
    { start: 9.8, dur: 5.0, text: 'Si la freidora pide reinicio en la tablet, tocala rápido para no gastar energía extra ni tapar el audio.' },
    { start: 15.1, dur: 4.8, text: 'Usá la campana de pedidos con cabeza cuando se te junten amenazas. Aguantá hasta las 6 AM. *kshhh*' },
  ],
  5: [
    { start: 0.4, dur: 4.2, text: '*kshhh*... ¿Seguís ahí? Te felicito por llegar al último turno.' },
    { start: 4.9, dur: 5.0, text: 'Hoy están todos activos: Don Pollo, Cono, Cheddar, El Cascarón y Salerito en CAM 07.' },
    { start: 10.2, dur: 5.2, text: 'Combiná la luz para Cheddar, puertas firmes, la campana de pedidos y rondas rápidas por la pochoclera.' },
    { start: 15.7, dur: 5.0, text: 'Escuchá bien de qué lado vienen los sonidos y reiniciá la freidora cuando avise.' },
    { start: 21.0, dur: 4.2, text: 'Cuando suene la campana de las 6 AM, salí y no mires atrás. *clic*' },
  ],
};
