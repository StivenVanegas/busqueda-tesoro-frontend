export interface PistaDesbloqueada {
  orden: number;
  mensaje: string;
  desbloqueadaEn: string;
}

export interface Progreso {
  uuid: string;
  nombre: string;
  totalPistas: number;
  completada: boolean;
  pistas: PistaDesbloqueada[];
  /** Palabras erradas seguidas desde la última pista desbloqueada */
  errores: number;
  /** Errores que provocan una penalización */
  maxErrores: number;
  /** Fin de la penalización activa, o null si puede escribir palabras clave */
  penalizadoHasta: string | null;
}

export interface ResultadoClave {
  pista: PistaDesbloqueada;
  /** false si la palabra ya se había usado antes (se repite el mensaje) */
  nueva: boolean;
  progreso: Progreso;
}

/** Jugador guardado en el navegador tras validar su nombre. */
export interface JugadorSesion {
  uuid: string;
  nombre: string;
}

/** Errores del backend (RFC 9457 ProblemDetail). */
export type CodigoError =
  | 'NOMBRE_NO_EXISTE'
  | 'JUGADOR_NO_REGISTRADO'
  | 'PALABRA_INCORRECTA'
  | 'JUGADOR_PENALIZADO'
  | 'BUSQUEDA_COMPLETADA'
  | 'MINECRAFT_NO_DISPONIBLE'
  | 'DATOS_INVALIDOS'
  | 'CONFLICTO';

/** Trozo de la descripción del servidor con un mismo estilo. */
export interface SegmentoTexto {
  texto: string;
  /** Color CSS (#RRGGBB) o null para el color por defecto */
  color: string | null;
  negrita: boolean;
  cursiva: boolean;
  subrayado: boolean;
  tachado: boolean;
}

/** Estado del servidor de Minecraft del evento. */
export interface EstadoServidor {
  /** false si el backend no tiene configurada la dirección del servidor */
  configurado: boolean;
  enLinea: boolean;
  nombre: string | null;
  jugadoresConectados: number | null;
  jugadoresMaximo: number | null;
  version: string | null;
  latenciaMs: number | null;
  /** Descripción del servidor (MOTD) con sus colores */
  descripcion: SegmentoTexto[];
  descripcionTexto: string | null;
  /** Ícono del servidor como data URI PNG */
  icono: string | null;
  consultadoEn: string;
}

/** Estado del canal de Twitch del evento. */
export interface EstadoTwitch {
  /** false si el backend no tiene credenciales de Twitch o canal */
  configurado: boolean;
  /** false si no se pudo consultar Twitch */
  disponible: boolean;
  enVivo: boolean;
  login: string | null;
  nombre: string | null;
  /** Foto de perfil */
  imagen: string | null;
  url: string | null;
  /** Título del stream en vivo, o del último stream si está offline */
  titulo: string | null;
  /** Juego del stream en vivo, o del último stream si está offline */
  juego: string | null;
  espectadores: number | null;
  enVivoDesde: string | null;
  consultadoEn: string;
}

/** Un jugador en el ranking. */
export interface PuestoRanking {
  /** Puesto en el ranking, o null si aún no tiene pistas */
  posicion: number | null;
  uuid: string;
  nombre: string;
  /** Pistas desbloqueadas */
  pistas: number;
  completada: boolean;
  ultimaPistaEn: string | null;
}

export interface Ranking {
  totalPistas: number;
  jugadores: PuestoRanking[];
  /** El jugador que consulta, si no aparece en el top */
  miPuesto: PuestoRanking | null;
}

/** Jugador que no puede escribir palabras clave por ahora. */
export interface JugadorPenalizado {
  uuid: string;
  nombre: string;
  penalizadoHasta: string;
  /** Penalizaciones recibidas en total, contando la actual */
  penalizaciones: number;
}

/** Jugador con palabras erradas que aún no llega a la penalización. */
export interface JugadorConErrores {
  uuid: string;
  nombre: string;
  errores: number;
  penalizaciones: number;
}

export interface Penalizaciones {
  maxErrores: number;
  duracionMinutos: number;
  penalizados: JugadorPenalizado[];
  conErrores: JugadorConErrores[];
}
