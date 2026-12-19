# Cinco noches en Don Pochoclón

Juego web original de terror y supervivencia en primera persona ambientado en la pollería abandonada **Don Pochoclón**. Hecho con **HTML5, CSS3, JavaScript puro (ES Modules) y Vite**, sin librerías pesadas, sin imágenes externas y con todo el audio sintetizado mediante **Web Audio API**.

- **Jugar en vivo:** https://walthier.github.io/cinco-noches-en-don-pochoclon/
- **Repositorio:** https://github.com/Walthier/cinco-noches-en-don-pochoclon

> **Aviso de contenido:** contiene sustos repentinos, sonidos fuertes y luces parpadeantes. Incluye una opción para reducir el parpadeo y subtítulos activables en pantalla.

## Mascotas y mecánicas

Sobreviví desde las **12 AM hasta las 6 AM** (70 segundos por hora) administrando una batería al **100%**, dos puertas blindadas, luces de pasillo y una tablet con **6 cámaras** (la **CAM 03 — Cocina** falla de forma intermitente).

- **Don Pollo:** pollo mecánico gigante. Avanza principalmente por el pasillo izquierdo (`CAM 05`).
- **Cono:** cono gigante de pochoclos. Ataca por el pasillo derecho (`CAM 06`).
- **Cheddar:** salsa cheddar con ojos. Se desplaza por cocina, comedor y conductos; **si lo mirás directamente por cámara se esconde y retrocede**.
- **El Cascarón** *(desde Noche 3)*: prototipo agrietado del depósito (`CAM 04`). **Solo se mueve cuando no lo estás mirando por cámara**.

Incluye **5 noches completas** con dificultad creciente, llamadas telefónicas del guardia anterior con subtítulos, secuencia de apagón con cajita musical original si la energía llega a 0%, guardado automático en `localStorage` y **Noche personalizada** (desbloqueable al ganar la Noche 5, con niveles `0–20` por personaje).

## Controles

- **Computadora:**
  - `Mouse` en los bordes (o arrastrar) / `A` y `D` / `←` y `→`: girar la cámara en la oficina.
  - **Clic** en los botones físicos de la pared: puertas y luces izquierda/derecha.
  - `Q` / `E`: puerta izquierda / puerta derecha.
  - `Shift + Q` (o `Z`) / `Shift + E` (o `X`): luz izquierda / luz derecha.
  - `Espacio` (o `S` / `↓`): levantar / bajar la tablet de cámaras.
  - `1`–`6` (con la tablet levantada): cambiar rápido de cámara.
  - `F`: pantalla completa · `M`: silenciar audio.
- **Celular:**
  - Arrastrar el dedo a izquierda o derecha (o usar las flechas laterales) para girar la cámara.
  - Tocar directamente los botones físicos de la pared para puertas y luces.
  - Deslizar hacia arriba o tocar la barra inferior para abrir/cerrar la tablet de cámaras.
  - Si tu navegador no admite pantalla completa automática, agregá la página a la pantalla de inicio desde el menú del navegador.

## Cómo correrlo en localhost

### Opción 1 (Windows, doble clic)
Hacé doble clic en **`iniciar.bat`**. Instala `node_modules` la primera vez y abre el servidor en `http://localhost:5173/`.

### Opción 2 (Terminal / PowerShell)
```powershell
npm.cmd install
npm.cmd run dev
```
*(En PowerShell en Windows se usa `npm.cmd` si la política de ejecución bloquea `npm.ps1`.)*

## Cómo publicar en GitHub Pages

Hacé doble clic en **`publicar.bat`**. Guarda tus cambios en `main`, compila `dist/` con Vite y publica en la rama `gh-pages`.

## Estructura y cómo reemplazar los dibujos

Cada personaje y cada sala está separado en su propia función de Canvas 2D para que puedas reemplazarlos por tus propios dibujos o sprites cuando quieras:

```text
cinco-noches-en-don-pochoclon/
├── index.html
├── favicon.svg
├── iniciar.bat
├── publicar.bat
├── package.json
├── vite.config.js
├── public/
│   ├── .nojekyll
│   ├── favicon.svg
│   └── manifest.webmanifest
└── src/
    ├── main.js              # Punto de entrada y pantalla completa
    ├── style.css            # Estilos, CRT, viñeta y soporte táctil
    ├── data.js              # Datos ajustables: noches, IA, rutas, salas y llamadas
    ├── storage.js           # Guardado en localStorage y ajustes
    ├── audio.js             # Motor Web Audio API con panorámica estéreo
    ├── ai.js                # Inteligencia artificial y reglas de justicia
    ├── cameras.js           # Tablet de cámaras, interferencia y falla de CAM 03
    ├── engine.js            # Motor principal (60 fps, cámara, energía, reloj, apagón)
    ├── ui.js                # Menús, aviso inicial, subtítulos, 6 AM y Game Over
    └── art/
        ├── utils.js         # Utilidades Canvas 2D y textura de grano
        ├── characters.js    # drawDonPollo, drawCono, drawCheddar, drawElCascaron
        ├── rooms.js         # drawCam1Escenario .. drawCam6PasilloDer
        └── office.js        # Oficina en primera persona con parallax y botones físicos
```
