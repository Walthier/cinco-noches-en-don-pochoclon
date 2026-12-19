/**
 * Configuración central de Cheddar (animatrónico de la cocina).
 * Editá este archivo para cambiar el nombre provisorio, agresividad base,
 * tiempos de freno con luz, penalización de energía por cerrar la puerta y rutas.
 *
 * TODO (arte): reemplazar silueta/dibujo placeholder por arte final en public/img/characters/cheddar.png
 * TODO (audio): reemplazar síntesis Web Audio de salsa hirviendo por archivo en public/audio/cheddar-sizzle.ogg
 */

export const CHEDDAR_NAME = 'Cheddar';

export const CHEDDAR_CONFIG = {
  id: 'cheddar',
  name: CHEDDAR_NAME,
  startNight: 3,
  role: 'Luz 2 s en puerta · Noche 3+',
  summary:
    'Salsa cheddar hirviendo que sale de la cocina y ataca por una puerta al azar. Se frena manteniendo la luz 2 segundos.',
  startRoom: 'cam3',
  moveInterval: 5.0,
  doorSide: 'both',
  stepKind: 'wet',
  accent: '#fb923c',

  // Mecánica de freno y castigo de puerta
  lightRepelSeconds: 2.0, // Mantener encendida la luz del lado de Cheddar unos 2 segundos para hacerlo retroceder
  lightRepelDecayRate: 0.65,
  closedDoorBangDelay: 1.15, // Tiempo tras cerrar la puerta hasta que golpea y se retira
  closedDoorPowerPenalty: 3.5, // Energía extra (%) perdida si cerrás la puerta contra Cheddar
  repelStunSeconds: 7.5,
  sizzleIntervalAtDoor: 1.4,

  basePatience: 7.4,
  minPatience: 4.5,

  // Intensidad del burbujeo/chisporroteo según cercanía
  sizzleProximityByRoom: {
    cam3: 0.24,
    cam2: 0.42,
    cam9: 0.5,
    cam8: 0.52,
    cam5: 0.76,
    cam6: 0.76,
    'door-left': 1.0,
    'door-right': 1.0,
  },

  // Rutas según la puerta objetivo elegida al azar al salir de la cocina
  routes: {
    left: {
      cam3: [
        { to: 'cam9', weight: 0.58 },
        { to: 'cam2', weight: 0.42 },
      ],
      cam2: [
        { to: 'cam5', weight: 0.68 },
        { to: 'cam9', weight: 0.32 },
      ],
      cam9: [{ to: 'cam5', weight: 1.0 }],
      cam5: [{ to: 'door-left', weight: 1.0 }],
    },
    right: {
      cam3: [
        { to: 'cam9', weight: 0.55 },
        { to: 'cam2', weight: 0.45 },
      ],
      cam2: [
        { to: 'cam8', weight: 0.52 },
        { to: 'cam6', weight: 0.48 },
      ],
      cam9: [
        { to: 'cam8', weight: 0.55 },
        { to: 'cam6', weight: 0.45 },
      ],
      cam8: [{ to: 'cam6', weight: 1.0 }],
      cam6: [{ to: 'door-right', weight: 1.0 }],
    },
  },

  // Transiciones generales (referencia para inspección de rutas)
  transitions: {
    cam3: [
      { to: 'cam9', weight: 0.55 },
      { to: 'cam2', weight: 0.45 },
    ],
    cam2: [
      { to: 'cam5', weight: 0.35 },
      { to: 'cam6', weight: 0.35 },
      { to: 'cam8', weight: 0.3 },
    ],
    cam9: [
      { to: 'cam5', weight: 0.4 },
      { to: 'cam6', weight: 0.35 },
      { to: 'cam8', weight: 0.25 },
    ],
    cam8: [{ to: 'cam6', weight: 1.0 }],
    cam5: [{ to: 'door-left', weight: 1.0 }],
    cam6: [{ to: 'door-right', weight: 1.0 }],
  },

  retreatRooms: ['cam3'],
  tip: 'Cuando escuches burbujeo y chisporroteo cerca, encendé la luz de ese lado y mantenela unos 2 segundos para hacer retroceder a Cheddar. Cerrar la puerta lo hace golpear y gasta energía extra.',
  artTodo: 'TODO: reemplazar placeholder/silueta de Cheddar por arte final en public/img/characters/cheddar.png',
};
