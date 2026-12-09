/**
 * Reglas de la búsqueda del tesoro. Para cambiarlas basta con editar este
 * archivo: la página las numera sola, en orden, a través de las secciones.
 */
export interface Regla {
  titulo: string;
  texto: string;
}

export interface SeccionReglas {
  titulo: string;
  reglas: Regla[];
}

export const SECCIONES_REGLAS: SeccionReglas[] = [
  {
    titulo: 'Participación',
    reglas: [
      {
        titulo: 'Usa tu propio nombre de Minecraft.',
        texto:
          'La página no tiene contraseñas y funciona por confianza: jugar con el nombre de otra persona es motivo de descalificación.',
      },
      {
        titulo: 'La búsqueda es individual.',
        texto: 'Cada jugador avanza por su cuenta.',
      },
    ],
  },
  {
    titulo: 'Cómo se juega',
    reglas: [
      {
        titulo: 'Las pistas van en orden.',
        texto:
          'Cada palabra clave desbloquea el mensaje que te lleva a la siguiente. No se puede saltar ninguna.',
      },
      {
        titulo: 'Las palabras clave están escondidas en Cuyolandia.',
        texto: 'Al escribirlas no importan las mayúsculas ni las tildes.',
      },
      {
        titulo: 'No compartas palabras clave ni mensajes.',
        texto: 'Ni en el chat del juego, ni en Discord, ni en el chat de Twitch.',
      },
      {
        titulo: 'Si haces stream, oculta tu pantalla',
        texto: 'mientras escribes una palabra clave o lees una pista.',
      },
    ],
  },
  {
    titulo: 'Juego limpio en el servidor',
    reglas: [
      {
        titulo: 'No destruyas, muevas ni escondas',
        texto: 'los lugares donde están las palabras clave: carteles, libros o construcciones.',
      },
      {
        titulo: 'Prohibidos los hacks y los mods con ventaja:',
        texto: 'x-ray, free cam, radares de entidades o cualquier cosa que revele ubicaciones.',
      },
      {
        titulo: 'No intentes adivinar palabras al azar:',
        texto:
          'si fallas 3 palabras clave seguidas no podrás escribir otra durante 4 horas. Los errores vuelven a cero cada vez que desbloqueas una pista.',
      },
    ],
  },
  {
    titulo: 'Ranking y premios',
    reglas: [
      {
        titulo: 'Gana quien desbloquee más pistas.',
        texto: 'Si dos jugadores empatan, gana quien llegó primero a su última pista.',
      },
      {
        titulo: 'Fechas del evento:',
        texto: 'el inicio y el cierre se anunciarán pronto.',
      },
      {
        titulo: 'Premios:',
        texto: 'por anunciar.',
      },
      {
        titulo: 'Los organizadores pueden descalificar',
        texto: 'a quien rompa las reglas, y su decisión es final.',
      },
    ],
  },
];
