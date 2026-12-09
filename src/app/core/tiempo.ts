import { Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { interval, map } from 'rxjs';

/**
 * Hora actual (ms) que se actualiza cada segundo, para cuentas regresivas.
 * Debe llamarse en un contexto de inyección; se detiene al destruir el componente.
 */
export function relojPorSegundo(): Signal<number> {
  return toSignal(interval(1000).pipe(map(() => Date.now())), { initialValue: Date.now() });
}

/** Milisegundos que faltan hasta `fecha` (ISO), o 0 si ya pasó. */
export function msHasta(fecha: string | null, ahora: number): number {
  return fecha ? Math.max(0, new Date(fecha).getTime() - ahora) : 0;
}

/** Tiempo restante legible: "3 h 12 min", "12 min 05 s" o "45 s". */
export function formatearRestante(ms: number): string {
  const totalSegundos = Math.ceil(ms / 1000);
  const horas = Math.floor(totalSegundos / 3600);
  const minutos = Math.floor((totalSegundos % 3600) / 60);
  const segundos = totalSegundos % 60;
  if (horas > 0) {
    return `${horas} h ${minutos} min`;
  }
  if (minutos > 0) {
    return `${minutos} min ${String(segundos).padStart(2, '0')} s`;
  }
  return `${segundos} s`;
}
