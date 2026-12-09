import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { TarjetaServidor } from './encabezado/tarjeta-servidor/tarjeta-servidor';
import { TarjetaTwitch } from './encabezado/tarjeta-twitch/tarjeta-twitch';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, TarjetaServidor, TarjetaTwitch],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  private readonly router = inject(Router);

  protected readonly pestanas = [
    { seccion: 'busqueda', nombre: 'Búsqueda', ruta: '/' },
    { seccion: 'ranking', nombre: 'Ranking', ruta: '/ranking' },
    { seccion: 'penalizacion', nombre: 'Penalización', ruta: '/penalizacion' },
    { seccion: 'reglas', nombre: 'Reglas', ruta: '/reglas' },
  ] as const;

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((evento) => evento instanceof NavigationEnd),
      map((evento) => evento.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  /** Pestaña activa. "Búsqueda" agrupa la página principal y el ingreso. */
  protected readonly seccion = computed(() => {
    const url = this.url();
    if (url.startsWith('/ranking')) return 'ranking';
    if (url.startsWith('/penalizacion')) return 'penalizacion';
    if (url.startsWith('/reglas')) return 'reglas';
    return 'busqueda';
  });
}
