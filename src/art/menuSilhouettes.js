/**
 * Siluetas SVG placeholder para la portada grupal del menú principal.
 * Cada personaje se reemplaza automáticamente cuando se agrega su archivo WebP
 * en `public/img/menu/<id>.webp` y se configura `src` en `src/data/menu.js`.
 *
 * Arte 100% original para "Cinco noches en Don Pochoclón".
 */

export function getMenuSilhouetteSvg(id) {
  switch (id) {
    case 'fundador':
      return `
        <svg class="menu-char-svg" viewBox="0 0 220 340" aria-hidden="true">
          <defs>
            <linearGradient id="mf-ghost" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#f3ead6" stop-opacity="0.72"/>
              <stop offset="56%" stop-color="#e4d8bf" stop-opacity="0.38"/>
              <stop offset="100%" stop-color="#d6c7a8" stop-opacity="0.02"/>
            </linearGradient>
            <linearGradient id="mf-stripe" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#991b1b" stop-opacity="0.22"/>
              <stop offset="100%" stop-color="#991b1b" stop-opacity="0"/>
            </linearGradient>
          </defs>
          <!-- Corona fantasmal de pochoclo pálido -->
          <path d="M58 118 C40 100 44 64 70 58 C78 30 112 20 132 40 C156 28 182 48 176 76 C192 88 184 114 166 122 Z" fill="url(#mf-ghost)"/>
          <!-- Caja a rayas desvanecida -->
          <polygon points="56,118 164,118 152,326 68,326" fill="url(#mf-ghost)" stroke="rgba(243,234,214,0.22)" stroke-width="1.5"/>
          <polygon points="72,122 88,122 84,316 74,316" fill="url(#mf-stripe)"/>
          <polygon points="102,122 118,122 118,316 102,316" fill="url(#mf-stripe)"/>
          <polygon points="132,122 148,122 145,316 135,316" fill="url(#mf-stripe)"/>
          <!-- Ojos vacíos profundos (sin brillo) -->
          <ellipse cx="89" cy="108" rx="11" ry="13" fill="#07050a" opacity="0.86"/>
          <ellipse cx="131" cy="108" rx="11" ry="13" fill="#07050a" opacity="0.86"/>
          <!-- Boca abierta silenciosa -->
          <ellipse cx="110" cy="144" rx="14" ry="8" fill="#07050a" opacity="0.62"/>
        </svg>
      `;

    case 'salerito':
      return `
        <svg class="menu-char-svg" viewBox="0 0 180 340" overflow="visible" aria-hidden="true">
          <defs>
            <linearGradient id="ms-string" gradientUnits="userSpaceOnUse" x1="0" y1="-260" x2="0" y2="210">
              <stop offset="0%" stop-color="#e2e8f0" stop-opacity="0"/>
              <stop offset="55%" stop-color="#e2e8f0" stop-opacity="0.28"/>
              <stop offset="100%" stop-color="#e2e8f0" stop-opacity="0.34"/>
            </linearGradient>
            <linearGradient id="ms-body" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#221c2a"/>
              <stop offset="55%" stop-color="#110e16"/>
              <stop offset="100%" stop-color="#07050b"/>
            </linearGradient>
            <linearGradient id="ms-cap" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#252230"/>
              <stop offset="50%" stop-color="#474258"/>
              <stop offset="100%" stop-color="#1b1824"/>
            </linearGradient>
          </defs>
          <!-- Hilos de marioneta subiendo hacia la oscuridad del techo -->
          <line x1="90" y1="-260" x2="90" y2="80" stroke="url(#ms-string)" stroke-width="1.2"/>
          <line x1="56" y1="-260" x2="46" y2="210" stroke="url(#ms-string)" stroke-width="1"/>
          <line x1="124" y1="-260" x2="134" y2="210" stroke="url(#ms-string)" stroke-width="1"/>
          <!-- Tapa metálica perforada de salero -->
          <path d="M58 104 C58 76 122 76 122 104 Z" fill="url(#ms-cap)" stroke="rgba(226,232,240,0.22)" stroke-width="1.4"/>
          <rect x="54" y="102" width="72" height="12" rx="4" fill="#2c2838" stroke="rgba(226,232,240,0.18)" stroke-width="1"/>
          <circle cx="76" cy="91" r="2.2" fill="#07050a"/>
          <circle cx="90" cy="87" r="2.4" fill="#07050a"/>
          <circle cx="104" cy="91" r="2.2" fill="#07050a"/>
          <!-- Brazos delgados de marioneta -->
          <path d="M56 154 L32 212 L42 224 L62 174 Z" fill="#100d15" stroke="rgba(226,232,240,0.14)" stroke-width="1"/>
          <path d="M124 154 L148 212 L138 224 L118 174 Z" fill="#100d15" stroke="rgba(226,232,240,0.14)" stroke-width="1"/>
          <!-- Cuerpo facetado de salero -->
          <polygon points="56,114 124,114 134,296 46,296" fill="url(#ms-body)" stroke="rgba(226,232,240,0.2)" stroke-width="1.5"/>
          <line x1="74" y1="118" x2="68" y2="292" stroke="rgba(226,232,240,0.08)" stroke-width="1.4"/>
          <line x1="106" y1="118" x2="112" y2="292" stroke="rgba(226,232,240,0.08)" stroke-width="1.4"/>
          <!-- Base sombreada -->
          <rect x="42" y="294" width="96" height="46" rx="4" fill="#08060c"/>
          <!-- Cuencas oscuras (los ojos brillantes se superponen en capa aparte en 74,144 y 106,144) -->
          <ellipse cx="74" cy="144" rx="10" ry="12" fill="#040306"/>
          <ellipse cx="106" cy="144" rx="10" ry="12" fill="#040306"/>
          <!-- Sonrisa fina pintada en el vidrio -->
          <path d="M72 176 Q90 188 108 176" fill="none" stroke="rgba(226,232,240,0.24)" stroke-width="2" stroke-linecap="round"/>
        </svg>
      `;

    case 'pollo':
      return `
        <svg class="menu-char-svg" viewBox="0 0 220 360" aria-hidden="true">
          <defs>
            <linearGradient id="mp-body" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#221922"/>
              <stop offset="52%" stop-color="#120e15"/>
              <stop offset="100%" stop-color="#060409"/>
            </linearGradient>
          </defs>
          <!-- Cresta dentada del Pollo "DP" -->
          <path d="M74 74 C70 42 94 34 102 58 C108 26 132 30 130 60 C142 44 158 58 148 80 Z" fill="#2d1016" stroke="rgba(239,68,68,0.34)" stroke-width="1.5"/>
          <!-- Hombros y torso animatrónico -->
          <path d="M36 226 C38 188 68 176 110 176 C152 176 182 188 184 226 L194 360 L26 360 Z" fill="url(#mp-body)" stroke="rgba(248,113,113,0.18)" stroke-width="1.5"/>
          <!-- Cabeza con plumitas laterales -->
          <path d="M56 128 C52 92 78 68 110 68 C142 68 168 92 164 128 C172 138 168 158 156 164 C146 180 130 188 110 188 C90 188 74 180 64 164 C52 158 48 138 56 128 Z" fill="url(#mp-body)" stroke="rgba(248,113,113,0.22)" stroke-width="1.5"/>
          <!-- Cuencas oculares (ojos rojos brillantes en capa aparte en 88,128 y 132,128) -->
          <ellipse cx="88" cy="128" rx="13" ry="14" fill="#040306"/>
          <ellipse cx="132" cy="128" rx="13" ry="14" fill="#040306"/>
          <!-- Pico silueteado -->
          <polygon points="110,140 90,158 110,170 130,158" fill="#1f1410" stroke="rgba(245,158,11,0.32)" stroke-width="1.4"/>
          <line x1="92" y1="158" x2="128" y2="158" stroke="#050407" stroke-width="2"/>
          <!-- Moño rojo oscuro -->
          <polygon points="110,192 84,180 86,204" fill="#3a0d14" stroke="rgba(239,68,68,0.28)" stroke-width="1"/>
          <polygon points="110,192 136,180 134,204" fill="#3a0d14" stroke="rgba(239,68,68,0.28)" stroke-width="1"/>
          <circle cx="110" cy="192" r="6" fill="#4c1019"/>
          <!-- Babero tenue con sigla DP -->
          <path d="M74 224 Q110 214 146 224 L142 304 Q110 314 78 304 Z" fill="rgba(232,220,192,0.06)" stroke="rgba(232,220,192,0.14)" stroke-width="1.2"/>
          <text x="110" y="270" text-anchor="middle" fill="rgba(239,68,68,0.34)" font-family="monospace" font-weight="900" font-size="24" letter-spacing="3">DP</text>
        </svg>
      `;

    case 'pochoclo':
      return `
        <svg class="menu-char-svg" viewBox="0 0 260 390" aria-hidden="true">
          <defs>
            <linearGradient id="mpo-head" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#2b211a"/>
              <stop offset="55%" stop-color="#171215"/>
              <stop offset="100%" stop-color="#08060a"/>
            </linearGradient>
            <linearGradient id="mpo-box" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#1d1216"/>
              <stop offset="100%" stop-color="#060408"/>
            </linearGradient>
          </defs>
          <!-- Hombros anchos en primer plano -->
          <path d="M24 252 C28 206 64 190 130 190 C196 190 232 206 236 252 L248 390 L12 390 Z" fill="url(#mpo-box)" stroke="rgba(245,158,11,0.2)" stroke-width="1.6"/>
          <!-- Torso estilo balde rayado de cine/pollería -->
          <polygon points="56,204 204,204 192,390 68,390" fill="url(#mpo-box)" stroke="rgba(232,220,192,0.16)" stroke-width="1.5"/>
          <polygon points="74,208 94,208 88,390 72,390" fill="rgba(185,28,28,0.2)"/>
          <polygon points="120,208 140,208 140,390 120,390" fill="rgba(185,28,28,0.2)"/>
          <polygon points="166,208 186,208 188,390 172,390" fill="rgba(185,28,28,0.2)"/>
          <!-- Cabeza imponente con lóbulos de pochoclo -->
          <path d="M52 152 C34 134 38 92 66 80 C68 48 102 30 130 46 C158 30 192 48 194 80 C222 92 226 134 208 152 C214 176 194 198 172 198 L168 208 L92 208 L88 198 C66 198 46 176 52 152 Z" fill="url(#mpo-head)" stroke="rgba(245,158,11,0.28)" stroke-width="1.8"/>
          <!-- Ceño sombrío -->
          <path d="M78 112 L116 120 M182 112 L144 120" stroke="#060408" stroke-width="5" stroke-linecap="round"/>
          <!-- Cuencas oculares (ojos ámbar brillantes en capa aparte en 104,136 y 156,136) -->
          <ellipse cx="104" cy="136" rx="15" ry="16" fill="#040306"/>
          <ellipse cx="156" cy="136" rx="15" ry="16" fill="#040306"/>
          <!-- Sonrisa inquietante -->
          <path d="M88 174 Q130 194 172 174 Q130 184 88 174 Z" fill="#040306" stroke="rgba(245,158,11,0.22)" stroke-width="1.2"/>
        </svg>
      `;

    case 'cheddar':
      return `
        <svg class="menu-char-svg" viewBox="0 0 230 350" aria-hidden="true">
          <defs>
            <linearGradient id="mc-body" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#2a1d11"/>
              <stop offset="48%" stop-color="#17100c"/>
              <stop offset="100%" stop-color="#070508"/>
            </linearGradient>
          </defs>
          <!-- Masa encorvada y gotas densas de salsa derritiéndose -->
          <path d="M36 224 C34 184 56 168 74 162 C60 144 58 106 78 86 C86 64 114 54 134 66 C158 58 182 78 180 108 C196 122 194 150 178 166 C198 178 206 202 206 236 L214 350 L24 350 Z" fill="url(#mc-body)" stroke="rgba(245,158,11,0.24)" stroke-width="1.6"/>
          <!-- Goteos espesos cayendo de la cabeza y los hombros -->
          <path d="M62 150 C62 174 52 194 58 214 C64 224 72 214 70 196 C70 180 74 166 76 154 Z" fill="#21160d" stroke="rgba(251,191,36,0.2)" stroke-width="1"/>
          <path d="M168 158 C170 184 182 204 176 226 C170 238 160 226 162 206 C162 190 158 172 158 160 Z" fill="#21160d" stroke="rgba(251,191,36,0.2)" stroke-width="1"/>
          <path d="M108 164 C108 184 116 198 112 212 C108 220 100 212 102 196 Z" fill="#24180e" stroke="rgba(251,191,36,0.18)" stroke-width="1"/>
          <!-- Burbujas tenues en la corona -->
          <circle cx="96" cy="74" r="9" fill="#22170e" stroke="rgba(251,191,36,0.18)" stroke-width="1"/>
          <circle cx="152" cy="80" r="7" fill="#22170e" stroke="rgba(251,191,36,0.18)" stroke-width="1"/>
          <!-- Cuencas ligeramente asimétricas (ojos en capa aparte en 90,122 y 138,126) -->
          <ellipse cx="90" cy="122" rx="14" ry="13" fill="#040306"/>
          <ellipse cx="138" cy="126" rx="13" ry="14" fill="#040306"/>
          <!-- Boca derretida -->
          <path d="M84 154 Q112 170 144 156 Q128 166 118 176 Q106 164 84 154 Z" fill="#040306"/>
        </svg>
      `;

    default:
      return '';
  }
}
