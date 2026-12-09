import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { CONSULTANDO, Consulta } from '../../core/consulta-periodica';
import { EstadoServidor } from '../../core/modelos';
import { ServidorService } from '../../core/servidor.service';

/** Servidor de Minecraft al estilo de la lista de multijugador del juego. */
@Component({
  selector: 'app-tarjeta-servidor',
  templateUrl: './tarjeta-servidor.html',
  styleUrl: './tarjeta-servidor.scss',
})
export class TarjetaServidor {
  protected readonly consulta = toSignal(inject(ServidorService).estadoPeriodico(), {
    initialValue: CONSULTANDO as Consulta<EstadoServidor>,
  });
}
