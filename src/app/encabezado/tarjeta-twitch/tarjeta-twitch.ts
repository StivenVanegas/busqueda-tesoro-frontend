import { Component, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { CONSULTANDO, Consulta } from '../../core/consulta-periodica';
import { EstadoTwitch } from '../../core/modelos';
import { TwitchService } from '../../core/twitch.service';

/** Canal de Twitch del evento: en vivo (con título y espectadores) u offline. */
@Component({
  selector: 'app-tarjeta-twitch',
  imports: [DecimalPipe],
  templateUrl: './tarjeta-twitch.html',
  styleUrl: './tarjeta-twitch.scss',
})
export class TarjetaTwitch {
  protected readonly consulta = toSignal(inject(TwitchService).estadoPeriodico(), {
    initialValue: CONSULTANDO as Consulta<EstadoTwitch>,
  });
}
