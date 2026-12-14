import {
  EMPTY,
  Observable,
  catchError,
  distinctUntilChanged,
  filter,
  fromEvent,
  interval,
  map,
  of,
  startWith,
  switchMap,
  tap,
  timer,
} from 'rxjs';

/** Resultado de una consulta que se repite: aún cargando, con error o con datos. */
export type Consulta<T> = { tipo: 'consultando' } | { tipo: 'error' } | { tipo: 'ok'; valor: T };

export const CONSULTANDO = { tipo: 'consultando' } as const;

/**
 * Ejecuta la consulta de inmediato y luego cada `intervaloMs`, pero solo
 * mientras la pestaña está visible: oculta o minimizada no hace peticiones.
 * Al volver, consulta enseguida si ya pasó el intervalo.
 * Un error se informa como `{ tipo: 'error' }` y no corta las consultas siguientes.
 */
export function consultaPeriodica<T>(
  consulta: () => Observable<T>,
  intervaloMs: number,
  documento: Document,
): Observable<Consulta<T>> {
  let ultima = 0;
  return fromEvent(documento, 'visibilitychange').pipe(
    map(() => documento.visibilityState === 'visible'),
    startWith(documento.visibilityState === 'visible'),
    distinctUntilChanged(),
    switchMap((visible) => {
      if (!visible) {
        return EMPTY;
      }
      const espera = Math.max(0, intervaloMs - (Date.now() - ultima));
      // Sin espera la primera consulta es inmediata (síncrona), como al abrir la página
      return espera === 0 ? interval(intervaloMs).pipe(startWith(0)) : timer(espera, intervaloMs);
    }),
    tap(() => (ultima = Date.now())),
    switchMap(() => ejecutar(consulta)),
  );
}

function ejecutar<T>(consulta: () => Observable<T>): Observable<Consulta<T>> {
  return consulta().pipe(
    map((valor): Consulta<T> => ({ tipo: 'ok', valor })),
    catchError(() => of<Consulta<T>>({ tipo: 'error' })),
  );
}

/**
 * Ejecuta la consulta una vez y la repite solo cuando el usuario vuelve a la
 * pestaña, si pasaron al menos `minimoMs` desde la anterior. Mientras la
 * página está abierta y quieta no hace peticiones.
 */
export function consultaAlVolver<T>(
  consulta: () => Observable<T>,
  minimoMs: number,
  documento: Document,
): Observable<Consulta<T>> {
  let ultima = 0;
  return fromEvent(documento, 'visibilitychange').pipe(
    filter(() => documento.visibilityState === 'visible' && Date.now() - ultima >= minimoMs),
    startWith(null),
    tap(() => (ultima = Date.now())),
    switchMap(() => ejecutar(consulta)),
  );
}
