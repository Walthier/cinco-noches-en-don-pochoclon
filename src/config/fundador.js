/**
 * Configuración central de la aparición "El Fundador" (fantasma del pochoclo original).
 * Editá este archivo para cambiar el nombre provisorio, frecuencias, tiempos de aviso/evitación
 * y castigos.
 *
 * TODO (arte): reemplazar silueta semitransparente placeholder por arte final en public/img/characters/fundador.png
 * TODO (audio): opcionalmente reemplazar zumbido grave de heladera Web Audio por muestra en public/audio/fundador-hum.ogg
 */

export const FUNDADOR_NAME = 'El Fundador';

export const FUNDADOR_CONFIG = {
  id: 'fundador',
  name: FUNDADOR_NAME,
  role: 'Aparición en oficina · Noche 2+',
  summary:
    'Fantasma pálido y translúcido de la primera mascota del local. Mirá cualquier cámara 2 segundos o girá hacia el lado opuesto antes de 5 segundos.',
  accent: '#e2e8f0',
  startNight: 2,
  isPassiveThreat: true, // No suma al máximo de amenazas simultáneas en puertas

  // Reglas de aparición
  minElapsedSeconds: 30, // No aparece en los primeros 30 segundos de la noche
  maxAppearancesNight2To3: 1,
  maxAppearancesNight4Plus: 2,
  checkIntervalSeconds: 18, // Intervalo entre tiradas aleatorias de aparición
  minSecondsBetweenAppearances: 65,

  // Pista justa y ventana para evitarlo
  telegraphSeconds: 3.0, // Zumbido grave de heladera subiendo 3 s antes de los 5 s
  activeDurationSeconds: 5.0, // Tiempo para evitarlo una vez aparece
  avoidTabletSeconds: 2.0, // Mirar cualquier cámara durante 2 s
  avoidLookAwaySeconds: 0.85, // Girar la vista hacia el lado opuesto

  // Castigos si falla
  lethalFromNight: 4, // Noche 4, Noche 5 y Personalizada: susto final (salvo Modo relajado)
  powerPenalty: 15, // Noches 2 y 3 (o Modo relajado): -15% de energía
  tabletLockSeconds: 5.0, // Bloqueo de tablet 5 s con estática breve

  // Posiciones posibles dentro de la oficina (pared izquierda, cartel central, pared derecha)
  locations: ['left', 'center', 'right'],

  tip: 'Cuando escuches un zumbido grave de heladera y aparezca una silueta pálida en la oficina, mirá cualquier cámara durante 2 segundos o girá la vista hacia el lado opuesto antes de 5 segundos.',
  artTodo:
    'TODO: reemplazar silueta semitransparente placeholder de El Fundador por arte final en public/img/characters/fundador.png',
  audioTodo:
    'TODO: opcionalmente reemplazar zumbido grave de heladera Web Audio por muestra en public/audio/fundador-hum.ogg',
};
