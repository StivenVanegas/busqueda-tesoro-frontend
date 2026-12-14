import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Progreso, ResultadoClave } from './modelos';
import { SesionService } from './sesion.service';

@Injectable({ providedIn: 'root' })
export class BusquedaApiService {
  private readonly http = inject(HttpClient);
  private readonly sesion = inject(SesionService);

  /** Valida el nombre con Minecraft y devuelve el progreso del jugador. */
  registrar(nombre: string): Observable<Progreso> {
    return this.http.post<Progreso>('/api/jugadores', { nombre });
  }

  progreso(uuid: string): Observable<Progreso> {
    return this.http.get<Progreso>(`/api/jugadores/${uuid}/progreso`);
  }

  /** Envía también el navegador y el jugador anterior, para el registro de intentos. */
  enviarPalabraClave(uuid: string, palabraClave: string): Observable<ResultadoClave> {
    const headers: Record<string, string> = { 'X-Dispositivo': this.sesion.dispositivo() };
    const anterior = this.sesion.jugadorAnterior();
    if (anterior) {
      headers['X-Jugador-Anterior'] = anterior.uuid;
    }
    return this.http.post<ResultadoClave>(
      `/api/jugadores/${uuid}/palabras-clave`,
      { palabraClave },
      { headers },
    );
  }
}
