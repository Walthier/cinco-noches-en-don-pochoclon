/**
 * Guiones y configuración de las llamadas telefónicas del empleado anterior.
 * Editá CALLER_NAME o el campo `audio` de cada noche cuando tengas archivos .mp3 u .ogg grabados
 * (el sistema reproducirá el archivo automáticamente sin cambiar nada de código).
 */

export const CALLER_NAME = 'Beto';

export const PHONE_CONFIG = {
  callerName: CALLER_NAME,
  waitBeforeRingSec: 2.0,
  ringDurationSec: 2.0,
  // Parámetros de voz tranquila para Web Speech API (cuando no hay archivo de audio)
  speechRate: 0.9,
  speechPitch: 0.94,
  pauseBetweenSentencesSec: 0.55,
  night5SpeechRate: 0.84,
  night5PauseSec: 0.78,
};

/**
 * Un texto por noche (Noches 1 a 5).
 * Para reemplazar la voz sintética por audio grabado, completá `audio` con la ruta del archivo
 * (por ejemplo './audio/llamada-noche-1.ogg' o './audio/llamada-noche-1.mp3').
 */
export const LLAMADAS = {
  1: {
    night: 1,
    // TODO: reemplazar por ruta de audio grabado (ej. './audio/llamada-noche-1.ogg' o '.mp3')
    audio: null,
    targetDurationSec: 72,
    text: 'Hola, hola... ¿me escuchás? Soy Beto, el que cubría el turno de noche antes que vos. Bienvenido a Don Pochoclón, la mejor pollería del barrio. Bueno, la única que quedó abierta. Escuchá bien, porque esto es sencillo. Estás en la oficina. Podés girar la vista hacia los costados. A cada lado hay una puerta y una luz, con botones en la pared. La puerta te protege, y la luz te deja ver qué hay afuera. Pero ojo: todo gasta energía, y la tablet de cámaras también. Si se te acaba, se acaba todo. Esta noche el que más se mueve es el pollo. Anda por el local, y cuando se acerca, vas a escuchar pasos de ese lado. Si los oís, prendé la luz y fijate. Si está ahí, cerrá la puerta. Cuando se vaya, abrila para no gastar de más. Tranquilo, la primera noche es suave. Sobreviví hasta las seis de la mañana. Ah, y no mires fijo los carteles de la pared. Es broma. Creo.',
  },
  2: {
    night: 2,
    // TODO: reemplazar por ruta de audio grabado (ej. './audio/llamada-noche-2.ogg' o '.mp3')
    audio: null,
    targetDurationSec: 76,
    text: 'Buenas, soy Beto otra vez. Qué bueno que volviste. El anterior no duró ni una noche, así que ya vas ganando. Hoy se suma el pochoclo. Ese es más sigiloso. Se mueve distinto y suena distinto, un crujido seco. Aprendé a diferenciarlo del pollo. Y hay otra cosa, en el mostrador. En la tablet, en la cámara de la pochoclera, vive Salerito, el salero de hilos. Funciona a cuerda. Tenés que girar la manivela en círculos para llenar el balde de pochoclos. Mientras suene la musiquita, está tranquilo. Si la música se pone lenta y desafinada, o se corta, se está por soltar. Dale cuerda a tiempo y se vuelve a guardar. Pero ojo, mirar esa cámara te deja la oficina sola. Organizate. Una última cosa, y esto es raro. Si sentís un frío de golpe, o un zumbido grave, no lo mires. Mirá cualquier otra cosa. Confiá en mí. Nos vemos.',
  },
  3: {
    night: 3,
    // TODO: reemplazar por ruta de audio grabado (ej. './audio/llamada-noche-3.ogg' o '.mp3')
    audio: null,
    targetDurationSec: 68,
    text: 'Beto de nuevo. Vas bien. Hoy llega Cheddar. Es de los que quedaron en la cocina, y se parece más a una salsa que a un animatrónico. Lo vas a oír antes de verlo: burbujeo, chisporroteo, como salsa hirviendo. Cuanto más fuerte, más cerca. Viene por una puerta o por la otra, nunca se sabe cuál. Si lo tenés en la puerta, no alcanza con cerrar. Golpea y te chupa la energía. Prendé la luz de ese lado y mantenela unos dos segundos, y se va. También tenés la campana del mostrador, en la tablet. La tocás, suena, y los demás van a ver qué pasa. Tiene pocos usos y tarda en recargarse, así que guardala para cuando todo se complica. Y no te olvides de darle cuerda a Salerito. Ese no perdona.',
  },
  4: {
    night: 4,
    // TODO: reemplazar por ruta de audio grabado (ej. './audio/llamada-noche-4.ogg' o '.mp3')
    audio: null,
    targetDurationSec: 64,
    text: 'Beto. Casi no llamo hoy, estoy ocupado. Ja. El local anda movido esta noche. Una cosa más: la freidora. Cada tanto aparece un aviso en la tablet para reiniciarla. Tocalo y listo. Si lo ignorás, sube el gasto de energía y se oye más ruido de fondo, pero no te mata. Es un fastidio, nada más. Ahora lo importante: hoy todo se junta. Pollo, pochoclo, Cheddar, Salerito. No intentes hacerlo todo a la vez. Resolvé primero lo que suena más cerca. Escuchá siempre. Si tenés auriculares, usalos. Y una pregunta mía: ¿alguna vez te preguntaste por qué cerraron este lugar? Yo tampoco. Nos vemos mañana. Si hay mañana.',
  },
  5: {
    night: 5,
    // TODO: reemplazar por ruta de audio grabado (ej. './audio/llamada-noche-5.ogg' o '.mp3')
    audio: null,
    targetDurationSec: 34,
    rate: PHONE_CONFIG.night5SpeechRate,
    pauseSec: PHONE_CONFIG.night5PauseSec,
    text: 'Última noche. No tengo nada nuevo para enseñarte. Ya sabés todo. Escuchá. Lo que más suena es lo que más importa. Hay algo más, algo que estuvo acá antes que todos. No se lo ve venir y no le importan las puertas. Si aparece, no lo enfrentes. Mirá para otro lado. Aguantá hasta las seis y salí de acá. Gracias por... bueno. Suerte.',
  },
};
