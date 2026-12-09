import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Consulta, consultaPeriodica } from './consulta-periodica';
import { Penalizaciones } from './modelos';

export const INTERVALO_PENALIZACIONES_MS = 30_000;

@Injectable({ providedIn: 'root' })
export class PenalizacionService {
  private readonly http = inject(HttpClient);

  penalizaciones(): Observable<Penalizaciones> {
    return this.http.get<Penalizaciones>('/api/penalizaciones');
  }

  penalizacionesPeriodicas(): Observable<Consulta<Penalizaciones>> {
    return consultaPeriodica(() => this.penalizaciones(), INTERVALO_PENALIZACIONES_MS);
  }
}
