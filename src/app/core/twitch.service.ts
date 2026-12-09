import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Consulta, consultaPeriodica } from './consulta-periodica';
import { EstadoTwitch } from './modelos';

/** Cada cuánto se actualiza el estado (el backend además lo guarda 60 s). */
export const INTERVALO_TWITCH_MS = 60_000;

@Injectable({ providedIn: 'root' })
export class TwitchService {
  private readonly http = inject(HttpClient);

  estado(): Observable<EstadoTwitch> {
    return this.http.get<EstadoTwitch>('/api/twitch/estado');
  }

  estadoPeriodico(): Observable<Consulta<EstadoTwitch>> {
    return consultaPeriodica(() => this.estado(), INTERVALO_TWITCH_MS);
  }
}
