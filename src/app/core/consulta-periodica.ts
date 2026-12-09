import { Observable, catchError, interval, map, of, startWith, switchMap } from 'rxjs';

/** Resultado de una consulta que se repite: aún cargando, con error o con datos. */
export type Consulta<T> = { tipo: 'consultando' } | { tipo: 'error' } | { tipo: 'ok'; valor: T };

export const CONSULTANDO = { tipo: 'consultando' } as const;

/**
 * Ejecuta la consulta de inmediato y luego cada `intervaloMs`.
 * Un error se informa como `{ tipo: 'error' }` y no corta las consultas siguientes.
 */
export function consultaPeriodica<T>(
  consulta: () => Observable<T>,
  intervaloMs: number,
): Observable<Consulta<T>> {
  return interval(intervaloMs).pipe(
    startWith(0),
    switchMap(() =>
      consulta().pipe(
        map((valor): Consulta<T> => ({ tipo: 'ok', valor })),
        catchError(() => of<Consulta<T>>({ tipo: 'error' })),
      ),
    ),
  );
}
