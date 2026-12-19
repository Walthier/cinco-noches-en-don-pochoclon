/**
 * Recortes de diario de "El Diario del Barrio" para "Cinco noches en Don Pochoclón".
 * Archivo de datos editable para la secuencia inicial ("Nueva noche") y el recorte final.
 */

export const DIARIO_NOMBRE = 'EL DIARIO DEL BARRIO';

export const RECORTES_INICIALES = [
  {
    id: 'recorte-1',
    cabecera: DIARIO_NOMBRE,
    fecha: '14 de marzo de 2019',
    esClasificado: false,
    inclinacionDeg: -1.4,
    titular: 'DON AURELIO, EL REY DEL POCHOCLO, SALIÓ A COMPRAR SAL Y NO VOLVIÓ',
    cuerpo:
      "El fundador de la pollería Don Pochoclón no regresó a su local el martes por la tarde. Los empleados cuentan que salió con el delantal puesto y la billetera sobre el mostrador. El encargado, Beto, asegura que 'seguro anda por ahí' y que el local seguirá abierto hasta que vuelva.",
  },
  {
    id: 'recorte-2',
    cabecera: DIARIO_NOMBRE,
    fecha: '2 de noviembre de 2020',
    esClasificado: false,
    inclinacionDeg: 1.3,
    titular: 'VECINOS DENUNCIAN LUCES Y RUIDOS EN LA POLLERÍA, CON EL LOCAL CERRADO',
    cuerpo:
      "Varias familias de la cuadra aseguran haber visto luces prendidas de madrugada y oído música de feria desde el interior. La freidora, según una vecina, 'se prende sola'. El encargado dice no saber nada y pide no meterse.",
  },
  {
    id: 'recorte-3',
    cabecera: DIARIO_NOMBRE,
    fecha: '20 de agosto de 2021',
    esClasificado: false,
    inclinacionDeg: -1.1,
    titular: 'CIERRE TEMPORAL POR REFORMAS: FALTA UNA MASCOTA EN EL INVENTARIO',
    cuerpo:
      "Don Pochoclón anunció un cierre 'por reformas' sin fecha de reapertura. En el inventario final no aparece el Pochoclo, la mascota original del local, que figuraba guardada en el depósito. Nadie sabe quién la movió. La puerta del depósito amaneció cerrada con llave desde adentro.",
  },
  {
    id: 'recorte-4',
    cabecera: 'AVISO CLASIFICADO',
    fecha: null,
    esClasificado: true,
    inclinacionDeg: 1.6,
    titular: 'SE BUSCA PERSONAL NOCTURNO',
    cuerpo:
      'Turno de 12 AM a 6 AM. Tareas: vigilar el local. Experiencia no excluyente. Sobrevivir, sí. Se recomienda atender el teléfono. Presentarse esta noche. — Beto',
  },
];

export const RECORTE_FINAL = {
  id: 'recorte-final',
  cabecera: `${DIARIO_NOMBRE} · Edición de la mañana`,
  fecha: null,
  esClasificado: false,
  esFinal: true,
  inclinacionDeg: -0.9,
  titular: 'AMANECE EN DON POCHOCLÓN: EL TURNO NOCTURNO TERMINÓ SIN INCIDENTES (O ESO DICEN)',
  cuerpo:
    "A las seis de la mañana se apagaron las luces de la pollería, una por una, y un joven salió caminando del local con la mirada fija en el piso. Los vecinos aseguran que la puerta del depósito, cerrada con llave desde hace años, amaneció entreabierta, y que la máquina de pochoclos seguía tibia. Una vecina jura haber visto, minutos antes del amanecer, a un hombre con delantal comprando sal en el kiosco de la esquina. Sobre la caja registradora apareció la llave del depósito y una nota: 'Gracias por aguantar. Mañana hay turno otra vez. —Beto'.",
};

export const final = RECORTE_FINAL;

export const DIARIOS = {
  nombre: DIARIO_NOMBRE,
  recortes: RECORTES_INICIALES,
  final: RECORTE_FINAL,
};
