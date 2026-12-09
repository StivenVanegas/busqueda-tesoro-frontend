import { Component, computed, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { CONSULTANDO, Consulta } from '../../core/consulta-periodica';
import { JugadorPenalizado, Penalizaciones } from '../../core/modelos';
import { PenalizacionService } from '../../core/penalizacion.service';
import { SesionService } from '../../core/sesion.service';
import { formatearRestante, msHasta, relojPorSegundo } from '../../core/tiempo';

type FilaPenalizado = JugadorPenalizado & { restante: string };

@Component({
  selector: 'app-penalizacion',
  imports: [DatePipe],
  templateUrl: './penalizacion.html',
  styleUrl: './penalizacion.scss',
})
export class Penalizacion {
  protected readonly jugador = inject(SesionService).jugador;
  protected readonly consulta = toSignal(inject(PenalizacionService).penalizacionesPeriodicas(), {
    initialValue: CONSULTANDO as Consulta<Penalizaciones>,
  });
  private readonly ahora = relojPorSegundo();

  /** Penalizados con su cuenta regresiva; los que ya cumplieron su tiempo desaparecen. */
  protected readonly penalizados = computed<FilaPenalizado[]>(() => {
    const c = this.consulta();
    if (c.tipo !== 'ok') {
      return [];
    }
    const ahora = this.ahora();
    return c.valor.penalizados
      .map((p) => ({ ...p, ms: msHasta(p.penalizadoHasta, ahora) }))
      .filter((p) => p.ms > 0)
      .map(({ ms, ...p }) => ({ ...p, restante: formatearRestante(ms) }));
  });

  protected bloques(errores: number, maximo: number): boolean[] {
    return Array.from({ length: maximo }, (_, i) => i < errores);
  }

  protected duracion(minutos: number): string {
    if (minutos % 60 === 0) {
      const horas = minutos / 60;
      return horas === 1 ? '1 hora' : `${horas} horas`;
    }
    return `${minutos} minutos`;
  }
}
