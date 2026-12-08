import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterOutlet } from '@angular/router';
import { EstadoVisible, ServidorService } from './core/servidor.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly servidor = toSignal(inject(ServidorService).estadoPeriodico(), {
    initialValue: { tipo: 'consultando' } as EstadoVisible,
  });
}
