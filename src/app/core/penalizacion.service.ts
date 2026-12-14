import { DOCUMENT } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Consulta, consultaPeriodica } from './consulta-periodica';
import { Penalizaciones } from './modelos';

/** Cada cuánto se actualiza mientras la pestaña está visible (oculta no consulta). */
export const INTERVALO_PENALIZACIONES_MS = 30_000;

@Injectable({ providedIn: 'root' })
export class PenalizacionService {
  private readonly http = inject(HttpClient);
  private readonly documento = inject(DOCUMENT);

  penalizaciones(): Observable<Penalizaciones> {
    return this.http.get<Penalizaciones>('/api/penalizaciones');
  }

  penalizacionesPeriodicas(): Observable<Consulta<Penalizaciones>> {
    return consultaPeriodica(
      () => this.penalizaciones(),
      INTERVALO_PENALIZACIONES_MS,
      this.documento,
    );
  }
}
