import { Injectable, computed, signal } from '@angular/core';
import { JugadorSesion } from './modelos';

const CLAVE_ALMACENAMIENTO = 'busqueda-tesoro.jugador';

/**
 * Guarda en el navegador (localStorage) al jugador que ya validó su nombre,
 * para que no tenga que escribirlo cada vez que entra.
 */
@Injectable({ providedIn: 'root' })
export class SesionService {
  private readonly _jugador = signal<JugadorSesion | null>(leerAlmacenado());

  readonly jugador = this._jugador.asReadonly();
  readonly conJugador = computed(() => this._jugador() !== null);

  iniciar(jugador: JugadorSesion): void {
    localStorage.setItem(CLAVE_ALMACENAMIENTO, JSON.stringify(jugador));
    this._jugador.set(jugador);
  }

  cerrar(): void {
    localStorage.removeItem(CLAVE_ALMACENAMIENTO);
    this._jugador.set(null);
  }
}

function leerAlmacenado(): JugadorSesion | null {
  try {
    const valor = JSON.parse(localStorage.getItem(CLAVE_ALMACENAMIENTO) ?? 'null');
    return typeof valor?.uuid === 'string' && typeof valor?.nombre === 'string' ? valor : null;
  } catch {
    return null;
  }
}
