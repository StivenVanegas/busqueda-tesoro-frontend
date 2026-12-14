import { DOCUMENT } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Consulta, consultaAlVolver } from './consulta-periodica';
import { EstadoServidor } from './modelos';

/**
 * El estado del servidor se consulta al abrir la página y otra vez solo si el
 * jugador vuelve a la pestaña después de este tiempo: no hace falta tenerlo al
 * segundo, y así el backend en el plan gratuito recibe muchas menos peticiones.
 */
export const REFRESCO_MINIMO_MS = 5 * 60_000;

@Injectable({ providedIn: 'root' })
export class ServidorService {
  private readonly http = inject(HttpClient);
  private readonly documento = inject(DOCUMENT);

  estado(): Observable<EstadoServidor> {
    return this.http.get<EstadoServidor>('/api/servidor/estado');
  }

  /** Al abrir la página y al volver a la pestaña tras {@link REFRESCO_MINIMO_MS}. */
  estadoAlAbrir(): Observable<Consulta<EstadoServidor>> {
    return consultaAlVolver(() => this.estado(), REFRESCO_MINIMO_MS, this.documento);
  }
}
