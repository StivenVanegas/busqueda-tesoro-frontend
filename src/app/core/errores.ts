import { HttpErrorResponse } from '@angular/common/http';
import { CodigoError } from './modelos';

export interface ErrorApi {
  codigo?: CodigoError;
  mensaje: string;
}

/** Extrae un mensaje legible para el jugador de un error HTTP. */
export function leerError(error: unknown): ErrorApi {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) {
      return { mensaje: 'No hay conexión con el servidor. Intenta de nuevo.' };
    }
    const cuerpo = error.error as { codigo?: CodigoError; detail?: string } | null;
    if (cuerpo?.detail) {
      return { codigo: cuerpo.codigo, mensaje: cuerpo.detail };
    }
  }
  return { mensaje: 'Ocurrió un error inesperado. Intenta de nuevo.' };
}
