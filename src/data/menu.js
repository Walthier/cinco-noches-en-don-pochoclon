/**
 * Configuración de la portada grupal del menú principal de "Cinco noches en Don Pochoclón".
 *
 * Cada capa apunta a su futura imagen WebP (fondo transparente) en `public/img/menu/`.
 * Mientras `src` sea `null`, se dibuja automáticamente su silueta placeholder con ojos
 * brillantes en capa independiente (sin provocar errores 404 en consola).
 *
 * TODO (imágenes WebP pendientes en public/img/menu/):
 *   - public/img/menu/fondo.webp     (pasillo/salón oscuro de la pollería, máx. 1920 px de ancho)
 *   - public/img/menu/fundador.webp  (El Fundador, silueta pálida translúcida al fondo, máx. 900 px)
 *   - public/img/menu/salerito.webp  (Salerito de frente, izquierda, máx. 800 px)
 *   - public/img/menu/pollo.webp     (Pollo "DP" de frente, centro-izquierda, máx. 900 px)
 *   - public/img/menu/pochoclo.webp  (Pochoclo de frente, centro destacado, máx. 1000 px)
 *   - public/img/menu/cheddar.webp   (Cheddar de frente, derecha, máx. 900 px)
 */

export const MENU_BACKGROUND = {
  // TODO: asignar './img/menu/fondo.webp' al agregar la imagen final en public/img/menu/fondo.webp
  src: null,
  alt: '',
  todo: 'TODO: public/img/menu/fondo.webp',
};

/**
 * Orden visual de izquierda a derecha en el frente: Salerito, Pollo "DP", Pochoclo (centro destacado) y Cheddar.
 * El Fundador se ubica detrás del grupo como silueta pálida y translúcida.
 * Las coordenadas de `eyes` son porcentajes exactos dentro de la caja de cada personaje.
 */
export const MENU_CHARACTERS = [
  {
    id: 'fundador',
    name: 'El Fundador',
    layerClass: 'menu-char-fundador',
    // TODO: asignar './img/menu/fundador.webp' al agregar el arte final
    src: null,
    todo: 'TODO: public/img/menu/fundador.webp',
    isGhost: true,
    hasGlowingEyes: false,
    eyeColor: '#e2e8f0',
    eyeGlow: 'rgba(226, 232, 240, 0.4)',
    eyes: [],
  },
  {
    id: 'salerito',
    name: 'Salerito',
    layerClass: 'menu-char-salerito',
    // TODO: asignar './img/menu/salerito.webp' al agregar el arte final
    src: null,
    todo: 'TODO: public/img/menu/salerito.webp',
    isGhost: false,
    hasGlowingEyes: true,
    eyeColor: '#f8fafc',
    eyeGlow: 'rgba(248, 250, 252, 0.9)',
    eyes: [
      { side: 'left', x: 41.1, y: 42.4, size: 7.2 },
      { side: 'right', x: 58.9, y: 42.4, size: 7.2 },
    ],
  },
  {
    id: 'pollo',
    name: 'Pollo "DP"',
    layerClass: 'menu-char-pollo',
    // TODO: asignar './img/menu/pollo.webp' al agregar el arte final
    src: null,
    todo: 'TODO: public/img/menu/pollo.webp',
    isGhost: false,
    hasGlowingEyes: true,
    eyeColor: '#ff2e3b',
    eyeGlow: 'rgba(255, 46, 59, 0.95)',
    eyes: [
      { side: 'left', x: 40.0, y: 35.6, size: 7.6 },
      { side: 'right', x: 60.0, y: 35.6, size: 7.6 },
    ],
  },
  {
    id: 'pochoclo',
    name: 'Pochoclo',
    layerClass: 'menu-char-pochoclo',
    // TODO: asignar './img/menu/pochoclo.webp' al agregar el arte final
    src: null,
    todo: 'TODO: public/img/menu/pochoclo.webp',
    isGhost: false,
    hasGlowingEyes: true,
    eyeColor: '#f59e0b',
    eyeGlow: 'rgba(245, 158, 11, 0.95)',
    eyes: [
      { side: 'left', x: 40.0, y: 34.9, size: 8.2 },
      { side: 'right', x: 60.0, y: 34.9, size: 8.2 },
    ],
  },
  {
    id: 'cheddar',
    name: 'Cheddar',
    layerClass: 'menu-char-cheddar',
    // TODO: asignar './img/menu/cheddar.webp' al agregar el arte final
    src: null,
    todo: 'TODO: public/img/menu/cheddar.webp',
    isGhost: false,
    hasGlowingEyes: true,
    eyeColor: '#fff7ed',
    eyeGlow: 'rgba(251, 191, 36, 0.92)',
    eyes: [
      { side: 'left', x: 39.1, y: 34.9, size: 7.8 },
      { side: 'right', x: 60.0, y: 36.0, size: 7.4 },
    ],
  },
];

export const MENU_ANIMATION_CONFIG = {
  // Parpadeo lento y aleatorio, UNO a la vez
  eyeBlinkMinMs: 3200,
  eyeBlinkMaxMs: 5600,
  eyeBlinkDurationMs: 420,
  // Detalle sutil y aleatorio cada 20 a 40 segundos (desactivado con Reducir parpadeo / prefers-reduced-motion)
  rareEventMinMs: 20000,
  rareEventMaxMs: 40000,
  rareEyeOutDurationMs: 950,
  rareFundadorFadeMs: 2600,
};
