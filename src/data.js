/**
 * Datos centrales y balance de "Cinco noches en Don Pochoclón".
 * Editá este archivo para ajustar duración de horas, consumo de energía,
 * agresividad de animatrónicos (0–20), rutas, salas y diálogos del teléfono.
 */

import { CHEDDAR_CONFIG, CHEDDAR_NAME } from './config/cheddar.js';
import { CAMERA_MAP_VIEWBOX, ROOMS, ROOM_BY_ID, ROOM_COUNT } from './config/rooms.js';
import { SALERITO_CONFIG, SALERITO_NAME } from './config/salerito.js';

export {
  CAMERA_MAP_VIEWBOX,
  CHEDDAR_CONFIG,
  CHEDDAR_NAME,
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
    role: 'Desde Noche 3',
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
 * Definición de las 5 noches principales.
 * hourBoost: subidas graduales de agresividad al entrar a ciertas horas (1..5).
 */
export const NIGHTS = [
  {
    number: 1,
    label: 'Noche 1',
    subtitle: 'Turno de prueba',
    graceSeconds: 14,
    powerMultiplier: 0.9,
    levels: { pollo: 3, cono: 0, cheddar: 0, cascaron: 0, salerito: 0 },
    hourBoost: {
      2: { pollo: 1 },
      3: { cono: 2 },
      4: { pollo: 1, cono: 1 },
    },
  },
  {
    number: 2,
    label: 'Noche 2',
    subtitle: 'La pochoclera del mostrador',
    graceSeconds: 10,
    powerMultiplier: 0.96,
    saleritoDrainMult: SALERITO_CONFIG.night2DrainMultiplier,
    levels: { pollo: 4, cono: 3, cheddar: 0, cascaron: 0, salerito: 3 },
    hourBoost: {
      2: { cono: 1 },
      4: { pollo: 1, cono: 1 },
    },
  },
  {
    number: 3,
    label: 'Noche 3',
    subtitle: 'Salsa hirviendo',
    graceSeconds: 9,
    powerMultiplier: 1.0,
    saleritoDrainMult: 1.0,
    levels: { pollo: 6, cono: 5, cheddar: 5, cascaron: 0, salerito: 5 },
    hourBoost: {
      2: { cheddar: 1 },
      4: { pollo: 1, cono: 1, cheddar: 1 },
    },
  },
  {
    number: 4,
    label: 'Noche 4',
    subtitle: 'Fallas eléctricas',
    graceSeconds: 8,
    powerMultiplier: 1.03,
    saleritoDrainMult: 1.05,
    levels: { pollo: 8, cono: 8, cheddar: 7, cascaron: 7, salerito: 7 },
    hourBoost: {
      2: { pollo: 1, cono: 1 },
      4: { cheddar: 1, cascaron: 2, salerito: 1 },
    },
  },
  {
    number: 5,
    label: 'Noche 5',
    subtitle: 'Último turno',
    graceSeconds: 7,
    powerMultiplier: 1.06,
    saleritoDrainMult: 1.12,
    levels: { pollo: 10, cono: 10, cheddar: 9, cascaron: 9, salerito: 10 },
    hourBoost: {
      2: { cascaron: 1, cheddar: 1, salerito: 1 },
      4: { pollo: 2, cono: 2, salerito: 1 },
    },
  },
];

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
    { start: 31.0, dur: 5.2, text: 'Esta noche estate atento a Don Pollo por el pasillo izquierdo y a Cono por la derecha.' },
    { start: 36.5, dur: 4.5, text: 'Si oís pasos cerca, prendé la luz. Si los ves en el marco, cerrá la puerta. ¡Suerte!' },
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
    { start: 0.4, dur: 3.8, text: '¿Hola?... *kshhh*... Perdón, la línea está andando horrible.' },
    { start: 4.5, dur: 4.8, text: 'Hoy los cuatro están mucho más inquietos. Los sensores de la oficina no paran de parpadear.' },
    { start: 9.6, dur: 5.0, text: 'No te quedes mirando una sola cámara. Hacé rondas cortas y ahorrá cada punto de batería.' },
    { start: 14.9, dur: 4.8, text: 'Si te quedás al 0%, se apaga todo el tablero y... bueno, rezá por estar cerca de las 6.' },
    { start: 20.0, dur: 4.0, text: 'Aguantá una noche más. *kshhh*' },
  ],
  5: [
    { start: 0.4, dur: 4.2, text: '*kshhh*... ¿Seguís ahí? Te felicito por llegar al último turno.' },
    { start: 4.9, dur: 5.0, text: 'A mí me cerraron el paso el viernes a las cinco y media. Dejé mi placa arriba del escritorio.' },
    { start: 10.2, dur: 5.2, text: 'Si escuchás golpes, esperá a confirmar que se fueron antes de abrir. Esta noche no perdonan.' },
    { start: 15.7, dur: 5.0, text: 'Escuchá bien de qué lado vienen los ruidos, frená al Cascarón y espantá a Cheddar en la tablet.' },
    { start: 21.0, dur: 4.2, text: 'Cuando suene la campana de las 6 AM, salí y no mires atrás. *clic*' },
  ],
};
