/**
 * Configuración central de Salerito (marioneta de hilos con forma de salero).
 * Vive en la pochoclera del mostrador (CAM 07).
 * Editá este archivo para ajustar nombre, desgaste, ganancia por vuelta,
 * tiempo de caminata, notas de la melodía original, colores del balde y modo de control.
 *
 * TODO (arte): reemplazar silueta placeholder de Salerito por arte final en public/img/characters/salerito.png
 * TODO (audio): opcionalmente reemplazar la melodía y pops Web Audio por grabaciones propias en public/audio/
 */

export const SALERITO_NAME = 'Salerito';

// Punto único de control para decidir desde qué noche de campaña se activa la mecánica de Salerito
export const SALERITO_PRIMERA_NOCHE_ACTIVA = 2;

export const SALERITO_CONFIG = {
  id: 'salerito',
  name: SALERITO_NAME,
  role: `Pochoclera CAM 07 · Noche ${SALERITO_PRIMERA_NOCHE_ACTIVA}+`,
  summary:
    'Marioneta de hilos con forma de salero escondida en la pochoclera del mostrador. Dale cuerda en CAM 07 para mantener lleno el balde.',
  cameraId: 'cam7',
  startNight: SALERITO_PRIMERA_NOCHE_ACTIVA,
  accent: '#facc15',
  isPassiveThreat: true, // Amenaza pasiva: NO cuenta para el máximo de amenazas simultáneas en puertas

  // Parámetros de desgaste y recarga
  baseDrainPerSec: 1.42, // Desgaste base por segundo (se escala con agresividad, noche y hora)
  night2DrainMultiplier: 0.54, // Primera noche en que aparece: desgaste lento para aprender sin estrés
  nightProgressDrainMaxBonus: 0.42, // Aceleración progresiva de 12 AM (1.0x) a 6 AM (1.42x) para darle prioridad sin agobiar
  gainPerTurn: 14, // Cuánto (%) suma cada vuelta completa (360°) de la manivela circular
  holdGainPerSec: 22, // Cuánto (%) suma por segundo en modo accesibilidad (mantener presionado / Espacio)
  walkDurationSeconds: 15.0, // Recorrido hasta la oficina (~15 s) cuando el medidor llega a 0
  returnThreshold: 18, // Cuánto medidor hace falta recargar mientras camina para que vuelva a guardarse
  warningThreshold: 32, // Umbral de advertencia visual y desaceleración musical
  tutorialDurationSeconds: 5.0, // Duración del tutorial la primera vez (saltable)

  // Alternativa de accesibilidad (false = girar manivela circular; true = mantener presionado botón / Espacio)
  defaultHoldMode: false,

  // Límites del slider "Velocidad de desgaste" en Noche personalizada
  customDrainMin: 0.5,
  customDrainMax: 2.0,
  customDrainStep: 0.1,
  customDrainDefault: 1.0,

  // Melodía corta y original de feria (7 notas en Hz, composición original sin referencias a otros juegos)
  melodyNotes: [587.33, 659.25, 783.99, 880.0, 739.99, 659.25, 523.25],
  melodyBaseIntervalMs: 390,
  melodySlowIntervalMs: 840,
  melodyMaxDetuneCents: -95,

  // Colores editables del balde de pochoclos (medidor)
  bucketColors: {
    stripeA: '#b91c1c',
    stripeB: '#fef3c7',
    rim: '#f59e0b',
    popcornA: '#fde68a',
    popcornB: '#f59e0b',
    warning: '#f97316',
    danger: '#ef4444',
  },

  tip: 'Revisá CAM 07 (Mostrador y pochoclera) y dale cuerda con la manivela para mantener lleno el balde de pochoclos. Si la melodía de feria se corta, todavía tenés ~15 segundos para volver a darle cuerda y frenar a Salerito.',
  artTodo: 'TODO: reemplazar silueta simple placeholder por arte final en public/img/characters/salerito.png',
};
