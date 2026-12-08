import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Progreso, ResultadoClave } from './modelos';

@Injectable({ providedIn: 'root' })
export class BusquedaApiService {
  private readonly http = inject(HttpClient);

  /** Valida el nombre con Minecraft y devuelve el progreso del jugador. */
  registrar(nombre: string): Observable<Progreso> {
    return this.http.post<Progreso>('/api/jugadores', { nombre });
  }

  progreso(uuid: string): Observable<Progreso> {
    return this.http.get<Progreso>(`/api/jugadores/${uuid}/progreso`);
  }

  enviarPalabraClave(uuid: string, palabraClave: string): Observable<ResultadoClave> {
    return this.http.post<ResultadoClave>(`/api/jugadores/${uuid}/palabras-clave`, {
      palabraClave,
    });
  }
}
