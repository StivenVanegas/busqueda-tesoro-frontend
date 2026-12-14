import { DOCUMENT } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Consulta, consultaPeriodica } from './consulta-periodica';
import { Ranking } from './modelos';

/** Cada cuánto se actualiza mientras la pestaña está visible (oculta no consulta). */
export const INTERVALO_RANKING_MS = 30_000;

@Injectable({ providedIn: 'root' })
export class RankingService {
  private readonly http = inject(HttpClient);
  private readonly documento = inject(DOCUMENT);

  /** @param jugador UUID del jugador que consulta, para recibir su puesto si está fuera del top */
  ranking(jugador?: string): Observable<Ranking> {
    const params: Record<string, string> = jugador ? { jugador } : {};
    return this.http.get<Ranking>('/api/ranking', { params });
  }

  rankingPeriodico(jugador?: string): Observable<Consulta<Ranking>> {
    return consultaPeriodica(() => this.ranking(jugador), INTERVALO_RANKING_MS, this.documento);
  }
}
