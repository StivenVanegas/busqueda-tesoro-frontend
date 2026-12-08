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
  | 'BUSQUEDA_COMPLETADA'
  | 'MINECRAFT_NO_DISPONIBLE'
  | 'DATOS_INVALIDOS'
  | 'CONFLICTO';
