import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Consulta, consultaPeriodica } from './consulta-periodica';
import { EstadoServidor } from './modelos';

/** Cada cuánto se actualiza el estado (el backend además lo guarda 30 s). */
export const INTERVALO_SERVIDOR_MS = 60_000;

@Injectable({ providedIn: 'root' })
export class ServidorService {
  private readonly http = inject(HttpClient);

  estado(): Observable<EstadoServidor> {
    return this.http.get<EstadoServidor>('/api/servidor/estado');
  }

  estadoPeriodico(): Observable<Consulta<EstadoServidor>> {
    return consultaPeriodica(() => this.estado(), INTERVALO_SERVIDOR_MS);
  }
}
