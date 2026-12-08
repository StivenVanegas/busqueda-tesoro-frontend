import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterOutlet } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { StatusService } from './core/status.service';

type EstadoBackend = 'conectando' | 'conectado' | 'sin-conexion';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  private readonly statusService = inject(StatusService);

  protected readonly estadoBackend = toSignal(
    this.statusService.getStatus().pipe(
      map((): EstadoBackend => 'conectado'),
      catchError(() => of<EstadoBackend>('sin-conexion')),
    ),
    { initialValue: 'conectando' as EstadoBackend },
  );
}
