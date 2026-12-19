/**
 * Configuración central de las 9 cámaras y salas de "Cinco noches en Don Pochoclón".
 * Editá este archivo para renombrar salas, ajustar la posición en el minimapa,
 * activar/desactivar fallas de señal o configurar las rutas de arte final.
 */

export const CAMERA_MAP_VIEWBOX = {
  width: 260,
  height: 192,
  office: { x: 96, y: 142, w: 68, h: 34, label: 'OFICINA' },
  // Conexiones visuales entre salas en el plano SVG de la tablet
  connectionsPath:
    'M130 38 V48 M82 64 H92 M168 64 H178 M45 80 V90 M130 80 V90 M215 80 V90 M82 106 H92 M168 106 H178 M45 122 V136 M112 122 L68 136 M148 122 L192 136 M215 122 V136 M86 158 H96 M164 158 H174',
};

export const ROOMS = [
  {
    id: 'cam1',
    keyNum: 1,
    code: 'CAM 01',
    name: 'Escenario Principal',
    short: 'ESCENARIO',
    pan: 0.0,
    canGlitch: false,
    artTodo: 'TODO: reemplazar por arte final en public/img/rooms/cam1-escenario.png',
    map: { x: 88, y: 8, w: 84, h: 30 },
  },
  {
    id: 'cam2',
    keyNum: 2,
    code: 'CAM 02',
    name: 'Salón Comedor',
    short: 'COMEDOR',
    pan: 0.0,
    canGlitch: false,
    artTodo: 'TODO: reemplazar por arte final en public/img/rooms/cam2-comedor.png',
    map: { x: 92, y: 48, w: 76, h: 32 },
  },
  {
    id: 'cam3',
    keyNum: 3,
    code: 'CAM 03',
    name: 'Cocina y Freidoras',
    short: 'COCINA',
    pan: -0.62,
    canGlitch: true, // Esta cámara a veces pierde señal
    artTodo: 'TODO: reemplazar por arte final en public/img/rooms/cam3-cocina.png',
    map: { x: 8, y: 90, w: 74, h: 32 },
  },
  {
    id: 'cam4',
    keyNum: 4,
    code: 'CAM 04',
    name: 'Depósito de Maíz',
    short: 'DEPÓSITO',
    pan: 0.62,
    canGlitch: false,
    artTodo: 'TODO: reemplazar por arte final en public/img/rooms/cam4-deposito.png',
    map: { x: 178, y: 48, w: 74, h: 32 },
  },
  {
    id: 'cam5',
    keyNum: 5,
    code: 'CAM 05',
    name: 'Pasillo Izquierdo',
    short: 'PAS. IZQ.',
    pan: -0.84,
    canGlitch: false,
    artTodo: 'TODO: reemplazar por arte final en public/img/rooms/cam5-pasillo-izq.png',
    map: { x: 14, y: 136, w: 72, h: 36 },
  },
  {
    id: 'cam6',
    keyNum: 6,
    code: 'CAM 06',
    name: 'Pasillo Derecho',
    short: 'PAS. DER.',
    pan: 0.84,
    canGlitch: false,
    artTodo: 'TODO: reemplazar por arte final en public/img/rooms/cam6-pasillo-der.png',
    map: { x: 174, y: 136, w: 72, h: 36 },
  },
  {
    id: 'cam7',
    keyNum: 7,
    code: 'CAM 07',
    // Nombre provisorio editable (sede de la pochoclera / Salerito)
    name: 'Mostrador y pochoclera',
    short: 'MOSTRADOR',
    pan: -0.35,
    canGlitch: false,
    isPlaceholder: true,
    artTodo: 'TODO: reemplazar imagen fija placeholder en public/img/rooms/cam7-mostrador.png',
    map: { x: 8, y: 48, w: 74, h: 32 },
  },
  {
    id: 'cam8',
    keyNum: 8,
    code: 'CAM 08',
    // Nombre provisorio editable (se eligió "Cámara Frigorífica" para no repetir "Depósito" de CAM 04)
    name: 'Cámara Frigorífica',
    short: 'FRIGORÍF.',
    pan: 0.55,
    canGlitch: false,
    isPlaceholder: true,
    artTodo: 'TODO: reemplazar imagen fija placeholder en public/img/rooms/cam8-frigorifica.png',
    map: { x: 178, y: 90, w: 74, h: 32 },
  },
  {
    id: 'cam9',
    keyNum: 9,
    code: 'CAM 09',
    // Nombre provisorio editable
    name: 'Pasillo de servicio',
    short: 'SERVICIO',
    pan: 0.0,
    canGlitch: false,
    isPlaceholder: true,
    artTodo: 'TODO: reemplazar imagen fija placeholder en public/img/rooms/cam9-servicio.png',
    map: { x: 92, y: 90, w: 76, h: 32 },
  },
];

export const ROOM_BY_ID = Object.fromEntries(ROOMS.map((r) => [r.id, r]));
export const ROOM_COUNT = ROOMS.length;
