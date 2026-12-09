import { Component, inject } from '@angular/core';
import { DatePipe, NgTemplateOutlet } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { CONSULTANDO, Consulta } from '../../core/consulta-periodica';
import { Ranking as DatosRanking } from '../../core/modelos';
import { RankingService } from '../../core/ranking.service';
import { SesionService } from '../../core/sesion.service';

/** Con más pistas que esto, el stepper muestra solo los pasos, sin números. */
const MAXIMO_PASOS_CON_NUMERO = 10;

@Component({
  selector: 'app-ranking',
  imports: [DatePipe, NgTemplateOutlet],
  templateUrl: './ranking.html',
  styleUrl: './ranking.scss',
})
export class Ranking {
  protected readonly jugador = inject(SesionService).jugador;
  protected readonly consulta = toSignal(
    inject(RankingService).rankingPeriodico(this.jugador()?.uuid),
    { initialValue: CONSULTANDO as Consulta<DatosRanking> },
  );

  /** Números de paso 1..total para dibujar el stepper. */
  protected pasos(total: number): number[] {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  protected compacto(total: number): boolean {
    return total > MAXIMO_PASOS_CON_NUMERO;
  }
}
