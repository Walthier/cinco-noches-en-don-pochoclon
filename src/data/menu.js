/**
 * Configuración 100% personalizable de la portada grupal del menú principal
 * de "Cinco noches en Don Pochoclón".
 *
 * Composición estilo primer plano escalonado con iluminación dramática lateral
 * (mitad iluminada, mitad en sombra profunda) y estática CRT sutil.
 *
 * Cómo personalizar:
 *   - Cambiá `enabled: false` en cualquier personaje para ocultarlo del menú.
 *   - Ajustá `layout` (`left`, `bottom`, `width`, `zIndex`, `rotateDeg`) para reacomodar el encuadre.
 *   - Cambiá `eyeColor`, `eyeGlow` o `eyes` para ajustar el brillo ocular.
 *   - Para reemplazar un personaje por tu propia imagen WebP (fondo transparente), guardala en
 *     `public/img/menu/<id>.webp` y asigná su ruta en `src` (ej. `'./img/menu/pollo.webp'`).
 *
 * TODO (imágenes WebP opcionales en public/img/menu/):
 *   - public/img/menu/fondo.webp     (fondo oscuro del local, máx. 1920 px de ancho)
 *   - public/img/menu/fundador.webp  (El Fundador, aparición pálida translúcida al fondo, máx. 900 px)
 *   - public/img/menu/salerito.webp  (Salerito colgando en las sombras, máx. 800 px)
 *   - public/img/menu/pollo.webp     (Don Pollo "DP" primer plano 3/4, máx. 1000 px)
 *   - public/img/menu/pochoclo.webp  (Pochoclo / Cono primer plano central, máx. 1100 px)
 *   - public/img/menu/cheddar.webp   (Cheddar primer plano en borde derecho, máx. 1100 px)
 */

export const MENU_STYLE_CONFIG = {
  // Intensidad de la estática horizontal estilo monitor viejo (0 a 1; se reduce automáticamente en modo sin destellos)
  staticOverlayOpacity: 0.42,
  // Fuerza de la sombra oscura sobre el lado izquierdo (zona de lectura del título y menú)
  leftVignetteOpacity: 0.94,
  // Tinte muy tenue del foco lateral sobre los animatrónicos
  spotlightTint: 'rgba(210, 140, 82, 0.09)',
};

export const MENU_BACKGROUND = {
  // TODO: asignar './img/menu/fondo.webp' al agregar una imagen de fondo final
  src: null,
  alt: '',
  todo: 'TODO: public/img/menu/fondo.webp',
};

/**
 * Orden en profundidad (de atrás hacia adelante, escalonados hacia la derecha):
 *   1. El Fundador (aparicion pálida muy tenue en el fondo oscuro)
 *   2. Salerito (asomando desde la penumbra a la izquierda)
 *   3. Don Pollo "DP" (primer plano izquierdo del trío principal)
 *   4. Pochoclo / Cono (primer plano central superpuesto)
 *   5. Cheddar (primer plano gigante en el borde derecho)
 */
export const MENU_CHARACTERS = [
  {
    id: 'fundador',
    name: 'El Fundador',
    enabled: true,
    layerClass: 'menu-char-fundador',
    // TODO: asignar './img/menu/fundador.webp' al agregar el arte final
    src: null,
    todo: 'TODO: public/img/menu/fundador.webp',
    isGhost: true,
    hasGlowingEyes: false,
    aspectRatio: '260 / 360',
    layout: { left: 13, bottom: 44, width: 26, zIndex: 1, rotateDeg: -2 },
    eyeColor: '#e2e8f0',
    eyeGlow: 'rgba(226, 232, 240, 0.35)',
    eyes: [],
  },
  {
    id: 'salerito',
    name: 'Salerito',
    enabled: true,
    layerClass: 'menu-char-salerito',
    // TODO: asignar './img/menu/salerito.webp' al agregar el arte final
    src: null,
    todo: 'TODO: public/img/menu/salerito.webp',
    isGhost: false,
    hasGlowingEyes: true,
    aspectRatio: '220 / 380',
    layout: { left: 0, bottom: 16, width: 25, zIndex: 2, rotateDeg: -1.5 },
    eyeColor: '#f8fafc',
    eyeGlow: 'rgba(248, 250, 252, 0.85)',
    eyes: [
      { side: 'left', x: 35.5, y: 41.6, size: 4.8, opacity: 0.92 },
      { side: 'right', x: 52.7, y: 41.6, size: 4.4, opacity: 0.62 },
    ],
  },
  {
    id: 'pollo',
    name: 'Don Pollo "DP"',
    enabled: true,
    layerClass: 'menu-char-pollo',
    // TODO: asignar './img/menu/pollo.webp' al agregar el arte final
    src: null,
    todo: 'TODO: public/img/menu/pollo.webp',
    isGhost: false,
    hasGlowingEyes: true,
    aspectRatio: '320 / 440',
    layout: { left: 11, bottom: -6, width: 47, zIndex: 3, rotateDeg: -1 },
    eyeColor: '#ff3b47',
    eyeGlow: 'rgba(255, 46, 59, 0.95)',
    eyes: [
      { side: 'left', x: 38.8, y: 37.3, size: 4.8, opacity: 0.96 },
      { side: 'right', x: 58.6, y: 37.3, size: 4.3, opacity: 0.56 },
    ],
  },
  {
    id: 'pochoclo',
    name: 'Pochoclo',
    enabled: true,
    layerClass: 'menu-char-pochoclo',
    // TODO: asignar './img/menu/pochoclo.webp' al agregar el arte final
    src: null,
    todo: 'TODO: public/img/menu/pochoclo.webp',
    isGhost: false,
    hasGlowingEyes: true,
    aspectRatio: '360 / 480',
    layout: { left: 33, bottom: -8, width: 53, zIndex: 4, rotateDeg: 0.5 },
    eyeColor: '#fbbf24',
    eyeGlow: 'rgba(245, 158, 11, 0.96)',
    eyes: [
      { side: 'left', x: 36.7, y: 39.6, size: 4.9, opacity: 0.98 },
      { side: 'right', x: 58.3, y: 39.8, size: 4.4, opacity: 0.58 },
    ],
  },
  {
    id: 'cheddar',
    name: 'Cheddar',
    enabled: true,
    layerClass: 'menu-char-cheddar',
    // TODO: asignar './img/menu/cheddar.webp' al agregar el arte final
    src: null,
    todo: 'TODO: public/img/menu/cheddar.webp',
    isGhost: false,
    hasGlowingEyes: true,
    aspectRatio: '360 / 480',
    layout: { left: 61, bottom: -10, width: 55, zIndex: 5, rotateDeg: 1.2 },
    eyeColor: '#fffbeb',
    eyeGlow: 'rgba(251, 191, 36, 0.92)',
    eyes: [
      { side: 'left', x: 35.2, y: 41.7, size: 5.1, opacity: 0.96 },
      { side: 'right', x: 58.6, y: 42.8, size: 4.4, opacity: 0.52 },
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
