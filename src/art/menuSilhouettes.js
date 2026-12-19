/**
 * Retratos en primer plano con iluminación dramática lateral (claroscuro) para la
 * portada grupal del menú principal de "Cinco noches en Don Pochoclón".
 *
 * Cada personaje se renderiza en su propia capa independiente (párpados curvos
 * recortados en cuenca y sombras laterales recortadas a la silueta exacta) y se
 * reemplaza automáticamente al configurar `src` con un WebP en `src/data/menu.js`.
 *
 * Arte 100% original basado en las mascotas de Don Pochoclón:
 * El Fundador, Salerito, Don Pollo "DP", Pochoclo (Cono) y Cheddar.
 */

export function getMenuSilhouetteSvg(id) {
  switch (id) {
    /* =========================================================================
       1. EL FUNDADOR — Fantasma crema/pálido de la mascota original al fondo
       ========================================================================= */
    case 'fundador':
      return `
        <svg class="menu-char-svg" viewBox="0 0 260 360" aria-hidden="true">
          <defs>
            <radialGradient id="mf-glow" cx="36%" cy="34%" r="66%">
              <stop offset="0%" stop-color="#f5eedc" stop-opacity="0.58"/>
              <stop offset="56%" stop-color="#cfc5b0" stop-opacity="0.24"/>
              <stop offset="100%" stop-color="#050407" stop-opacity="0"/>
            </radialGradient>
            <linearGradient id="mf-box" x1="0" y1="0" x2="1" y2="0.22">
              <stop offset="0%" stop-color="#ede4cf" stop-opacity="0.56"/>
              <stop offset="48%" stop-color="#beb39d" stop-opacity="0.26"/>
              <stop offset="82%" stop-color="#1a161b" stop-opacity="0.06"/>
              <stop offset="100%" stop-color="#040306" stop-opacity="0"/>
            </linearGradient>
            <linearGradient id="mf-fade-b" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#ffffff" stop-opacity="1"/>
              <stop offset="68%" stop-color="#ffffff" stop-opacity="0.85"/>
              <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
            </linearGradient>
            <mask id="mf-mask">
              <rect x="0" y="0" width="260" height="360" fill="url(#mf-fade-b)"/>
            </mask>
            <linearGradient id="mf-stripe" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#991b1b" stop-opacity="0.22"/>
              <stop offset="100%" stop-color="#991b1b" stop-opacity="0"/>
            </linearGradient>
          </defs>
          <g mask="url(#mf-mask)">
            <!-- Corona fantasmal de pochoclo -->
            <path d="M56 150 C34 128 38 82 70 72 C78 36 122 22 148 48 C178 34 212 58 206 94 C224 110 214 146 190 154 Z" fill="url(#mf-glow)"/>
            <!-- Caja a rayas desvanecida -->
            <polygon points="58,150 198,150 182,350 74,350" fill="url(#mf-box)"/>
            <polygon points="78,154 98,154 92,340 80,340" fill="url(#mf-stripe)"/>
            <polygon points="118,154 138,154 138,340 118,340" fill="url(#mf-stripe)"/>
            <polygon points="158,154 176,154 172,340 160,340" fill="url(#mf-stripe)"/>
            <!-- Ojos vacíos profundos (sin brillo) -->
            <ellipse cx="102" cy="126" rx="14" ry="16" fill="#040306" opacity="0.92"/>
            <ellipse cx="152" cy="126" rx="14" ry="16" fill="#040306" opacity="0.72"/>
            <ellipse cx="126" cy="172" rx="18" ry="10" fill="#040306" opacity="0.72"/>
          </g>
        </svg>
      `;

    /* =========================================================================
       2. SALERITO — Marioneta de salero emergiendo desde las sombras a la izquierda
       ========================================================================= */
    case 'salerito':
      return `
        <svg class="menu-char-svg" viewBox="0 0 220 380" overflow="visible" aria-hidden="true">
          <defs>
            <linearGradient id="ms-string" gradientUnits="userSpaceOnUse" x1="0" y1="-240" x2="0" y2="230">
              <stop offset="0%" stop-color="#e2e8f0" stop-opacity="0"/>
              <stop offset="45%" stop-color="#cbd5e1" stop-opacity="0.28"/>
              <stop offset="100%" stop-color="#94a3b8" stop-opacity="0.34"/>
            </linearGradient>
            <linearGradient id="ms-cap" x1="0" y1="0" x2="1" y2="0.15">
              <stop offset="0%" stop-color="#94a3b8"/>
              <stop offset="28%" stop-color="#475569"/>
              <stop offset="64%" stop-color="#151720"/>
              <stop offset="100%" stop-color="#050408"/>
            </linearGradient>
            <linearGradient id="ms-glass" x1="0" y1="0" x2="1" y2="0.1">
              <stop offset="0%" stop-color="#64748b"/>
              <stop offset="24%" stop-color="#2c3140"/>
              <stop offset="60%" stop-color="#0d0e15"/>
              <stop offset="100%" stop-color="#040307"/>
            </linearGradient>
            <linearGradient id="ms-spec" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#f8fafc" stop-opacity="0.46"/>
              <stop offset="100%" stop-color="#f8fafc" stop-opacity="0"/>
            </linearGradient>
            <linearGradient id="ms-fade-bottom" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#ffffff" stop-opacity="1"/>
              <stop offset="76%" stop-color="#ffffff" stop-opacity="1"/>
              <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
            </linearGradient>
            <mask id="ms-bottom-mask">
              <rect x="-40" y="-260" width="300" height="640" fill="url(#ms-fade-bottom)"/>
            </mask>
            <clipPath id="ms-eye-l"><ellipse cx="78" cy="158" rx="14" ry="16"/></clipPath>
            <clipPath id="ms-eye-r"><ellipse cx="116" cy="158" rx="13" ry="15"/></clipPath>
          </defs>
          <g mask="url(#ms-bottom-mask)">
            <!-- Hilos finos subiendo a la oscuridad -->
            <line x1="104" y1="-240" x2="104" y2="86" stroke="url(#ms-string)" stroke-width="1.3"/>
            <line x1="56" y1="-240" x2="40" y2="236" stroke="url(#ms-string)" stroke-width="1.1"/>
            <line x1="148" y1="-240" x2="156" y2="236" stroke="url(#ms-string)" stroke-width="1"/>
            <!-- Hombro/brazo izquierdo articulado -->
            <path d="M58 192 L24 270 L40 282 L68 214 Z" fill="#181b24" stroke="#06050a" stroke-width="2"/>
            <circle cx="52" cy="196" r="10" fill="#2b3140"/>
            <!-- Cuerpo acanalado de salero -->
            <polygon points="56,136 154,136 168,380 42,380" fill="url(#ms-glass)" stroke="#060509" stroke-width="2.5"/>
            <!-- Reflejo vertical brillante sobre el borde izquierdo del vidrio -->
            <polygon points="64,142 80,142 68,376 52,376" fill="url(#ms-spec)" opacity="0.5"/>
            <line x1="94" y1="140" x2="88" y2="376" stroke="rgba(226,232,240,0.12)" stroke-width="2"/>
            <line x1="126" y1="140" x2="134" y2="376" stroke="rgba(0,0,0,0.45)" stroke-width="2"/>
            <!-- Tapa metálica perforada -->
            <path d="M58 128 C58 80 152 80 152 128 Z" fill="url(#ms-cap)" stroke="#050408" stroke-width="2.5"/>
            <path d="M68 118 C72 94 92 88 104 90 C84 94 76 106 74 120 Z" fill="#e2e8f0" opacity="0.34"/>
            <rect x="52" y="124" width="106" height="16" rx="5" fill="url(#ms-cap)" stroke="#050408" stroke-width="2"/>
            <!-- Perforaciones de salero -->
            <circle cx="80" cy="106" r="3.2" fill="#06050a"/>
            <circle cx="100" cy="100" r="3.4" fill="#06050a"/>
            <circle cx="120" cy="106" r="3.2" fill="#06050a"/>
            <circle cx="90" cy="114" r="2.8" fill="#06050a"/>
            <circle cx="110" cy="114" r="2.8" fill="#06050a"/>
            <!-- Cuencas oculares hundidas con párpados recortados suavemente -->
            <ellipse cx="78" cy="158" rx="14" ry="16" fill="#050408" stroke="#334155" stroke-width="1.6"/>
            <g clip-path="url(#ms-eye-l)">
              <path d="M62 151 Q78 146 94 152 L94 138 L62 138 Z" fill="#1e222e"/>
            </g>
            <ellipse cx="116" cy="158" rx="13" ry="15" fill="#040307" stroke="#1e293b" stroke-width="1.4"/>
            <g clip-path="url(#ms-eye-r)">
              <path d="M101 152 Q116 147 131 152 L131 138 L101 138 Z" fill="#0b0c12"/>
            </g>
            <!-- Sonrisa tallada -->
            <path d="M74 196 Q98 212 126 196 Q98 202 74 196 Z" fill="#040307" stroke="rgba(226,232,240,0.22)" stroke-width="1.2"/>
          </g>
        </svg>
      `;

    /* =========================================================================
       3. DON POLLO "DP" — Primer plano 3/4 estilo animatrónico desgastado
       ========================================================================= */
    case 'pollo':
      return `
        <svg class="menu-char-svg" viewBox="0 0 320 440" aria-hidden="true">
          <defs>
            <radialGradient id="mp-head" cx="26%" cy="36%" r="74%">
              <stop offset="0%" stop-color="#ede1be"/>
              <stop offset="30%" stop-color="#c4b07e"/>
              <stop offset="58%" stop-color="#57472f"/>
              <stop offset="82%" stop-color="#141010"/>
              <stop offset="100%" stop-color="#050407"/>
            </radialGradient>
            <linearGradient id="mp-body" x1="0" y1="0.1" x2="0.95" y2="0.2">
              <stop offset="0%" stop-color="#d5c294"/>
              <stop offset="34%" stop-color="#8c7751"/>
              <stop offset="68%" stop-color="#221b15"/>
              <stop offset="100%" stop-color="#050407"/>
            </linearGradient>
            <linearGradient id="mp-apron" x1="0" y1="0" x2="1" y2="0.15">
              <stop offset="0%" stop-color="#e7e1d5"/>
              <stop offset="40%" stop-color="#b5ada0"/>
              <stop offset="74%" stop-color="#2b2624"/>
              <stop offset="100%" stop-color="#060508"/>
            </linearGradient>
            <linearGradient id="mp-comb" x1="0" y1="0" x2="1" y2="0.3">
              <stop offset="0%" stop-color="#dc2626"/>
              <stop offset="45%" stop-color="#881337"/>
              <stop offset="82%" stop-color="#24070e"/>
              <stop offset="100%" stop-color="#080306"/>
            </linearGradient>
            <linearGradient id="mp-beak" x1="0" y1="0" x2="1" y2="0.3">
              <stop offset="0%" stop-color="#f59e0b"/>
              <stop offset="48%" stop-color="#b45309"/>
              <stop offset="84%" stop-color="#341605"/>
              <stop offset="100%" stop-color="#0a0504"/>
            </linearGradient>
            <radialGradient id="mp-cheek" cx="35%" cy="35%" r="65%">
              <stop offset="0%" stop-color="#e11d48" stop-opacity="0.72"/>
              <stop offset="60%" stop-color="#881337" stop-opacity="0.65"/>
              <stop offset="100%" stop-color="#2e0a16" stop-opacity="0"/>
            </radialGradient>
            <linearGradient id="mp-right-shade" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#040307" stop-opacity="0"/>
              <stop offset="52%" stop-color="#040307" stop-opacity="0.68"/>
              <stop offset="100%" stop-color="#040307" stop-opacity="0.95"/>
            </linearGradient>
            <clipPath id="mp-head-clip"><ellipse cx="158" cy="158" rx="92" ry="94"/></clipPath>
            <clipPath id="mp-eye-l"><ellipse cx="124" cy="158" rx="26" ry="28"/></clipPath>
            <clipPath id="mp-eye-r"><ellipse cx="188" cy="158" rx="24" ry="26"/></clipPath>
          </defs>

          <!-- Brazo articulado izquierdo -->
          <path d="M52 292 C28 318 16 378 14 440 L74 440 L84 316 Z" fill="url(#mp-body)" stroke="#08060a" stroke-width="3"/>
          <ellipse cx="64" cy="306" rx="22" ry="26" fill="url(#mp-head)" stroke="#09070b" stroke-width="2.5"/>
          <path d="M50 296 C46 306 48 318 56 324" fill="none" stroke="rgba(255,250,235,0.42)" stroke-width="4" stroke-linecap="round"/>

          <!-- Torso robusto -->
          <path d="M58 292 C70 250 114 238 172 242 C232 246 272 268 282 320 L292 440 L48 440 Z" fill="url(#mp-body)" stroke="#07050a" stroke-width="3"/>

          <!-- Delantal manchado de pollería "DP" -->
          <path d="M88 268 Q162 256 230 278 L224 440 L74 440 Z" fill="url(#mp-apron)" stroke="#1b1719" stroke-width="2.5"/>
          <circle cx="116" cy="352" r="16" fill="rgba(92,52,18,0.28)"/>
          <circle cx="164" cy="398" r="11" fill="rgba(92,52,18,0.22)"/>
          <text x="148" y="362" text-anchor="middle" fill="#7f1d1d" opacity="0.86" font-family="monospace" font-weight="900" font-size="44" letter-spacing="4">DP</text>

          <!-- Moño rojo torcido -->
          <polygon points="154,264 114,246 116,286" fill="url(#mp-comb)" stroke="#16060b" stroke-width="2"/>
          <polygon points="154,264 196,248 194,288" fill="#3a0a14" stroke="#120508" stroke-width="2"/>
          <circle cx="154" cy="265" r="11" fill="#7f1d1d" stroke="#16060b" stroke-width="2"/>

          <!-- Cuello de endoesqueleto oscuro -->
          <rect x="128" y="222" width="48" height="36" fill="#131017"/>
          <line x1="138" y1="224" x2="138" y2="256" stroke="#3b3440" stroke-width="3"/>
          <line x1="154" y1="224" x2="154" y2="256" stroke="#25202a" stroke-width="3"/>

          <!-- Cresta roja de 3 lóbulos arriba de la cabeza -->
          <path d="M104 86 C86 38 124 24 142 62 C152 14 196 22 190 68 C212 42 238 66 216 98 Z" fill="url(#mp-comb)" stroke="#18050a" stroke-width="3"/>
          <path d="M110 66 C112 48 124 44 132 58" fill="none" stroke="rgba(255,210,210,0.42)" stroke-width="4" stroke-linecap="round"/>

          <!-- Cabeza 3D en primer plano (todo el detalle sombreado recortado limpiamente al cráneo) -->
          <ellipse cx="158" cy="158" rx="92" ry="94" fill="url(#mp-head)" stroke="#0b080e" stroke-width="3"/>
          <g clip-path="url(#mp-head-clip)">
            <!-- Brillo especular curvo en la frente/sien izquierda -->
            <path d="M84 126 C90 92 114 74 142 74 C118 84 102 104 96 134 Z" fill="#fffbeb" opacity="0.34"/>
            <!-- Pecas/suciedad tenue de animatrónico viejo -->
            <circle cx="110" cy="112" r="3" fill="rgba(20,14,10,0.2)"/>
            <circle cx="122" cy="102" r="2.2" fill="rgba(20,14,10,0.18)"/>
            <!-- Mejilla rosada desgastada izquierda -->
            <ellipse cx="94" cy="192" rx="22" ry="18" fill="url(#mp-cheek)"/>
            <ellipse cx="87" cy="186" rx="6" ry="4" fill="#ffe4e6" opacity="0.48"/>
            <!-- Costuras mecánicas y grieta sutil -->
            <path d="M188 78 L194 104 L208 114" fill="none" stroke="rgba(10,8,12,0.58)" stroke-width="2.5" stroke-linecap="round"/>
            <path d="M72 178 Q128 206 238 182" fill="none" stroke="rgba(10,8,12,0.35)" stroke-width="2"/>
            <!-- Sombra profunda del lado derecho recortada EXACTAMENTE dentro del cráneo -->
            <rect x="166" y="56" width="96" height="206" fill="url(#mp-right-shade)"/>
          </g>

          <!-- Ojo izquierdo (cuenca + globo + párpado curvo recortado dentro de la cuenca) -->
          <ellipse cx="124" cy="158" rx="26" ry="28" fill="#050408" stroke="#2d262b" stroke-width="3"/>
          <g clip-path="url(#mp-eye-l)">
            <circle cx="124" cy="162" r="18" fill="#1e1820"/>
            <circle cx="124" cy="163" r="12" fill="#2d1a1f"/>
            <path d="M94 154 Q124 147 154 154 L154 126 L94 126 Z" fill="url(#mp-head)"/>
            <path d="M94 154 Q124 147 154 154" fill="none" stroke="#0d090c" stroke-width="3.4"/>
          </g>

          <!-- Ojo derecho (en la mitad sombreada, párpado recortado en cuenca) -->
          <ellipse cx="188" cy="158" rx="24" ry="26" fill="#030205" stroke="#18131a" stroke-width="2.6"/>
          <g clip-path="url(#mp-eye-r)">
            <circle cx="187" cy="162" r="15" fill="#110d14"/>
            <path d="M160 154 Q188 148 216 155 L216 128 L160 128 Z" fill="#140f13"/>
            <path d="M160 154 Q188 148 216 155" fill="none" stroke="#050407" stroke-width="3"/>
          </g>

          <!-- Cejas pesadas caídas -->
          <path d="M90 132 Q122 121 146 131" fill="none" stroke="#362210" stroke-width="8.5" stroke-linecap="round"/>
          <path d="M164 133 Q192 123 218 134" fill="none" stroke="#160d09" stroke-width="7.5" stroke-linecap="round"/>

          <!-- Interior oscuro de la boca + dientes metálicos del endoesqueleto -->
          <ellipse cx="152" cy="214" rx="34" ry="18" fill="#050306"/>
          <g fill="#cbd5e1" opacity="0.82">
            <rect x="128" y="206" width="7" height="8" rx="1"/>
            <rect x="139" y="207" width="7" height="8" rx="1"/>
            <rect x="150" y="207" width="7" height="8" rx="1"/>
            <rect x="161" y="206" width="6" height="7" rx="1" opacity="0.55"/>
            <rect x="132" y="218" width="7" height="7" rx="1" opacity="0.72"/>
            <rect x="144" y="219" width="7" height="7" rx="1" opacity="0.72"/>
            <rect x="155" y="218" width="6" height="7" rx="1" opacity="0.45"/>
          </g>

          <!-- Pico superior articulado 3D -->
          <path d="M108 194 Q152 174 196 196 L150 214 Z" fill="url(#mp-beak)" stroke="#1d0d04" stroke-width="2.6"/>
          <path d="M118 192 Q142 182 162 186" fill="none" stroke="#fef3c7" opacity="0.45" stroke-width="3" stroke-linecap="round"/>
          <!-- Pico inferior caído -->
          <path d="M118 220 L150 244 L188 220 Q152 228 118 220 Z" fill="#6b2e06" stroke="#170a03" stroke-width="2.5"/>
        </svg>
      `;

    /* =========================================================================
       4. POCHOCLO (CONO) — Primer plano central imponente (balde rayado + corona)
       ========================================================================= */
    case 'pochoclo':
      return `
        <svg class="menu-char-svg" viewBox="0 0 360 480" aria-hidden="true">
          <defs>
            <radialGradient id="mpo-puff-lit" cx="28%" cy="28%" r="72%">
              <stop offset="0%" stop-color="#fcf0c5"/>
              <stop offset="36%" stop-color="#dbb45e"/>
              <stop offset="70%" stop-color="#583d14"/>
              <stop offset="100%" stop-color="#100a07"/>
            </radialGradient>
            <radialGradient id="mpo-puff-mid" cx="24%" cy="30%" r="72%">
              <stop offset="0%" stop-color="#d2aa54"/>
              <stop offset="44%" stop-color="#5b4118"/>
              <stop offset="78%" stop-color="#18100a"/>
              <stop offset="100%" stop-color="#060408"/>
            </radialGradient>
            <radialGradient id="mpo-puff-dark" cx="20%" cy="30%" r="74%">
              <stop offset="0%" stop-color="#5c441e"/>
              <stop offset="46%" stop-color="#1e140c"/>
              <stop offset="84%" stop-color="#080608"/>
              <stop offset="100%" stop-color="#040307"/>
            </radialGradient>
            <linearGradient id="mpo-rim" x1="0" y1="0" x2="1" y2="0.1">
              <stop offset="0%" stop-color="#e3c478"/>
              <stop offset="36%" stop-color="#9e7a3b"/>
              <stop offset="70%" stop-color="#22170d"/>
              <stop offset="100%" stop-color="#050407"/>
            </linearGradient>
            <linearGradient id="mpo-bucket" x1="0" y1="0" x2="1" y2="0.12">
              <stop offset="0%" stop-color="#eadcc0"/>
              <stop offset="36%" stop-color="#ab9a7a"/>
              <stop offset="68%" stop-color="#271f1a"/>
              <stop offset="100%" stop-color="#050407"/>
            </linearGradient>
            <linearGradient id="mpo-stripe" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#b91c28"/>
              <stop offset="62%" stop-color="#6b1019"/>
              <stop offset="100%" stop-color="#180408"/>
            </linearGradient>
            <linearGradient id="mpo-right-abyss" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#040307" stop-opacity="0"/>
              <stop offset="52%" stop-color="#040307" stop-opacity="0.74"/>
              <stop offset="100%" stop-color="#040307" stop-opacity="0.96"/>
            </linearGradient>
            <clipPath id="mpo-box-clip">
              <polygon points="48,256 308,256 286,480 70,480"/>
            </clipPath>
            <clipPath id="mpo-eye-l"><ellipse cx="132" cy="188" rx="27" ry="25"/></clipPath>
            <clipPath id="mpo-eye-r"><ellipse cx="210" cy="190" rx="25" ry="23"/></clipPath>
          </defs>

          <!-- Hombro / cable mecánico izquierdo -->
          <path d="M46 288 C14 316 4 388 8 480 L76 480 L76 288 Z" fill="#1b1820" stroke="#060408" stroke-width="3"/>
          <ellipse cx="44" cy="316" rx="20" ry="28" fill="#2c2732" stroke="#08060c" stroke-width="2.5"/>

          <!-- Torso de balde de pochoclos a rayas rojas y crema -->
          <polygon points="48,256 308,256 286,480 70,480" fill="url(#mpo-bucket)" stroke="#09060b" stroke-width="3.5"/>
          <g clip-path="url(#mpo-box-clip)">
            <polygon points="72,256 112,256 102,480 68,480" fill="url(#mpo-stripe)"/>
            <polygon points="154,256 196,256 192,480 156,480" fill="url(#mpo-stripe)"/>
            <polygon points="238,256 278,256 268,480 232,480" fill="#3a0a10"/>
            <ellipse cx="122" cy="410" rx="44" ry="26" fill="rgba(20,12,8,0.28)"/>
            <rect x="172" y="250" width="144" height="240" fill="url(#mpo-right-abyss)"/>
          </g>

          <!-- Boca metálica dentada abierta en el frente del balde -->
          <rect x="104" y="328" width="136" height="44" rx="14" fill="#050307" stroke="#1f1818" stroke-width="3"/>
          <g fill="#dfd4ba">
            <rect x="118" y="330" width="14" height="14" rx="2"/>
            <rect x="138" y="330" width="14" height="15" rx="2"/>
            <rect x="158" y="330" width="14" height="15" rx="2"/>
            <rect x="178" y="330" width="14" height="14" rx="2" opacity="0.65"/>
            <rect x="198" y="330" width="13" height="13" rx="2" opacity="0.32"/>
            <rect x="122" y="357" width="14" height="13" rx="2" opacity="0.82"/>
            <rect x="142" y="357" width="14" height="13" rx="2" opacity="0.82"/>
            <rect x="162" y="357" width="14" height="13" rx="2" opacity="0.7"/>
            <rect x="182" y="357" width="13" height="12" rx="2" opacity="0.42"/>
          </g>

          <!-- Borde metálico dorado del balde -->
          <rect x="34" y="232" width="290" height="32" rx="14" fill="url(#mpo-rim)" stroke="#0d0807" stroke-width="3"/>
          <path d="M50 241 L148 241" stroke="#fef3c7" opacity="0.45" stroke-width="3.5" stroke-linecap="round"/>

          <!-- Corona gigante de granos de pochoclo 3D (iluminación progresiva de izq. a der. sin rectángulos) -->
          <circle cx="76" cy="186" r="56" fill="url(#mpo-puff-lit)" stroke="#140c07" stroke-width="3"/>
          <circle cx="112" cy="116" r="62" fill="url(#mpo-puff-lit)" stroke="#140c07" stroke-width="3"/>
          <circle cx="176" cy="88" r="66" fill="url(#mpo-puff-mid)" stroke="#0d0807" stroke-width="3"/>
          <circle cx="242" cy="118" r="60" fill="url(#mpo-puff-dark)" stroke="#090608" stroke-width="3"/>
          <circle cx="274" cy="186" r="56" fill="url(#mpo-puff-dark)" stroke="#080508" stroke-width="3"/>
          <circle cx="136" cy="158" r="54" fill="url(#mpo-puff-lit)"/>
          <circle cx="216" cy="162" r="52" fill="url(#mpo-puff-dark)"/>
          <!-- Brillos mantecosos en los lóbulos izquierdos -->
          <ellipse cx="94" cy="96" rx="18" ry="11" transform="rotate(-24 94 96)" fill="#fffbeb" opacity="0.34"/>
          <ellipse cx="56" cy="164" rx="15" ry="9" transform="rotate(-32 56 164)" fill="#fffbeb" opacity="0.28"/>
          <ellipse cx="154" cy="60" rx="18" ry="9" transform="rotate(-14 154 60)" fill="#fffbeb" opacity="0.22"/>

          <!-- Cavidad oscura profunda entre los pochoclos con mirada amenazante -->
          <path d="M72 192 C82 152 254 152 266 196 C254 226 92 226 72 192 Z" fill="#040306"/>

          <!-- Cuenca izquierda (párpado curvo recortado dentro de la cuenca) -->
          <ellipse cx="132" cy="188" rx="27" ry="25" fill="#07050a" stroke="#3c2f24" stroke-width="2.6"/>
          <g clip-path="url(#mpo-eye-l)">
            <circle cx="132" cy="190" r="17" fill="#1e1714"/>
            <circle cx="132" cy="191" r="11" fill="#3a250b"/>
            <path d="M102 182 Q132 176 162 184 L162 158 L102 158 Z" fill="#3a2915"/>
            <path d="M102 182 Q132 176 162 184" fill="none" stroke="#0b0706" stroke-width="3"/>
          </g>

          <!-- Cuenca derecha (en la sombra, párpado curvo recortado en cuenca) -->
          <ellipse cx="210" cy="190" rx="25" ry="23" fill="#040307" stroke="#1b1518" stroke-width="2.4"/>
          <g clip-path="url(#mpo-eye-r)">
            <circle cx="210" cy="191" r="15" fill="#120e12"/>
            <path d="M182 184 Q210 178 238 185 L238 162 L182 162 Z" fill="#120c0b"/>
            <path d="M182 184 Q210 178 238 185" fill="none" stroke="#050306" stroke-width="2.8"/>
          </g>
        </svg>
      `;

    /* =========================================================================
       5. CHEDDAR — Primer plano gigante en el borde derecho (salsa brillante y oscura)
       ========================================================================= */
    case 'cheddar':
      return `
        <svg class="menu-char-svg" viewBox="0 0 360 480" aria-hidden="true">
          <defs>
            <radialGradient id="mc-cheese" cx="20%" cy="32%" r="72%">
              <stop offset="0%" stop-color="#fde68a"/>
              <stop offset="20%" stop-color="#f59e0b"/>
              <stop offset="48%" stop-color="#9a3412"/>
              <stop offset="74%" stop-color="#220b04"/>
              <stop offset="100%" stop-color="#050306"/>
            </radialGradient>
            <linearGradient id="mc-drip" x1="0" y1="0" x2="1" y2="0.2">
              <stop offset="0%" stop-color="#fbbf24"/>
              <stop offset="42%" stop-color="#b45309"/>
              <stop offset="80%" stop-color="#260c04"/>
              <stop offset="100%" stop-color="#060306"/>
            </linearGradient>
            <linearGradient id="mc-steel" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#94a3b8"/>
              <stop offset="34%" stop-color="#475569"/>
              <stop offset="70%" stop-color="#161a22"/>
              <stop offset="100%" stop-color="#050407"/>
            </linearGradient>
            <linearGradient id="mc-abyss" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#040307" stop-opacity="0"/>
              <stop offset="46%" stop-color="#040307" stop-opacity="0.76"/>
              <stop offset="100%" stop-color="#040307" stop-opacity="0.98"/>
            </linearGradient>
            <clipPath id="mc-mass-clip">
              <path d="M46 286 C30 166 86 64 178 66 C268 68 334 156 322 290 L300 378 C286 410 264 388 266 346 L236 392 C222 424 198 400 202 342 L162 414 C146 446 118 422 126 350 L86 388 C68 412 52 384 60 330 Z"/>
            </clipPath>
            <clipPath id="mc-eye-l"><ellipse cx="126" cy="198" rx="31" ry="30"/></clipPath>
            <clipPath id="mc-eye-r"><ellipse cx="211" cy="204" rx="28" ry="27"/></clipPath>
          </defs>

          <!-- Válvula / boquilla metálica oxidada sobresaliendo arriba -->
          <g transform="translate(158 10) rotate(-9)">
            <rect x="-24" y="8" width="48" height="64" rx="8" fill="url(#mc-steel)" stroke="#09080c" stroke-width="3"/>
            <rect x="-42" y="0" width="84" height="18" rx="6" fill="url(#mc-steel)" stroke="#09080c" stroke-width="3"/>
            <rect x="-32" y="4" width="24" height="6" rx="2" fill="#e2e8f0" opacity="0.4"/>
          </g>

          <!-- Base metálica de dispensador industrial asomando abajo -->
          <path d="M36 332 C42 292 86 276 176 276 C266 276 320 296 334 344 L348 480 L24 480 Z" fill="url(#mc-steel)" stroke="#07060a" stroke-width="3.5"/>
          <ellipse cx="64" cy="368" rx="34" ry="74" fill="url(#mc-cheese)" opacity="0.88"/>

          <!-- Masa gigante y viscosa de salsa cheddar derritiéndose -->
          <path d="M46 286 C30 166 86 64 178 66 C268 68 334 156 322 290 L300 378 C286 410 264 388 266 346 L236 392 C222 424 198 400 202 342 L162 414 C146 446 118 422 126 350 L86 388 C68 412 52 384 60 330 Z" fill="url(#mc-cheese)" stroke="#180803" stroke-width="3.5"/>

          <!-- Detalles brillantes y sombra derecha recortados EXACTAMENTE a la silueta -->
          <g clip-path="url(#mc-mass-clip)">
            <circle cx="110" cy="108" r="22" fill="url(#mc-cheese)" stroke="#2c0f04" stroke-width="2.5"/>
            <circle cx="236" cy="112" r="18" fill="#2c0f04" stroke="#0d0504" stroke-width="2"/>
            <circle cx="80" cy="166" r="13" fill="#f59e0b" opacity="0.62"/>
            <!-- Brillos húmedos del lado iluminado -->
            <path d="M72 198 C76 134 112 94 154 88 C124 106 102 144 94 208 Z" fill="#fef9c3" opacity="0.44"/>
            <ellipse cx="102" cy="100" rx="8" ry="5" transform="rotate(-25 102 100)" fill="#fffbeb" opacity="0.58"/>
            <path d="M138 358 C134 384 136 402 142 412" fill="none" stroke="#fef3c7" opacity="0.48" stroke-width="5" stroke-linecap="round"/>
            <!-- Sombra profunda del flanco derecho sin salirse del contorno -->
            <rect x="164" y="56" width="196" height="400" fill="url(#mc-abyss)"/>
          </g>

          <!-- Cuencas hundidas asimétricas con párpados curvos recortados en cuenca -->
          <ellipse cx="126" cy="198" rx="31" ry="30" fill="#070407" stroke="#3d1704" stroke-width="3.2"/>
          <g clip-path="url(#mc-eye-l)">
            <circle cx="127" cy="200" r="20" fill="#221712"/>
            <circle cx="127" cy="200" r="13" fill="#3a2810"/>
            <path d="M92 191 Q126 184 160 194 L160 162 L92 162 Z" fill="url(#mc-drip)"/>
            <path d="M92 191 Q126 184 160 194" fill="none" stroke="#180803" stroke-width="3.4"/>
          </g>

          <ellipse cx="211" cy="204" rx="28" ry="27" fill="#040206" stroke="#1d0b04" stroke-width="2.6"/>
          <g clip-path="url(#mc-eye-r)">
            <circle cx="211" cy="205" r="17" fill="#120c0c"/>
            <path d="M180 197 Q211 190 242 200 L242 170 L180 170 Z" fill="#190803"/>
            <path d="M180 197 Q211 190 242 200" fill="none" stroke="#080305" stroke-width="3"/>
          </g>

          <!-- Boca oscura y goteante con rejilla metálica interior -->
          <path d="M92 268 Q166 304 246 270 Q222 326 164 328 Q112 324 92 268 Z" fill="#060306" stroke="#220a03" stroke-width="3"/>
          <g fill="#cbd5e1" opacity="0.65">
            <rect x="118" y="280" width="11" height="12" rx="2"/>
            <rect x="136" y="284" width="11" height="12" rx="2"/>
            <rect x="154" y="286" width="11" height="12" rx="2"/>
            <rect x="172" y="284" width="11" height="11" rx="2" opacity="0.45"/>
          </g>
          <!-- Gota espesa colgando del labio superior -->
          <path d="M144 278 C142 296 146 312 152 312 C158 312 160 296 156 278 Z" fill="url(#mc-drip)"/>
        </svg>
      `;

    default:
      return '';
  }
}
