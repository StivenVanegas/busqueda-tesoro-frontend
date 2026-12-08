import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, interval, map, of, startWith, switchMap } from 'rxjs';
import { EstadoServidor } from './modelos';

/** Cada cuánto se actualiza el estado (el backend además lo guarda 30 s). */
export const INTERVALO_ESTADO_MS = 60_000;

export type EstadoVisible =
  { tipo: 'consultando' } | { tipo: 'sin-pagina' } | { tipo: 'servidor'; estado: EstadoServidor };

@Injectable({ providedIn: 'root' })
export class ServidorService {
  private readonly http = inject(HttpClient);

  estado(): Observable<EstadoServidor> {
    return this.http.get<EstadoServidor>('/api/servidor/estado');
  }

  /** Estado actualizado periódicamente; un fallo no corta las siguientes consultas. */
  estadoPeriodico(): Observable<EstadoVisible> {
    return interval(INTERVALO_ESTADO_MS).pipe(
      startWith(0),
      switchMap(() =>
        this.estado().pipe(
          map((estado): EstadoVisible => ({ tipo: 'servidor', estado })),
          catchError(() => of<EstadoVisible>({ tipo: 'sin-pagina' })),
        ),
      ),
    );
  }
}
