import { Injectable, computed, signal } from '@angular/core';
import { JugadorSesion } from './modelos';

const CLAVE_ALMACENAMIENTO = 'busqueda-tesoro.jugador';
const CLAVE_ANTERIOR = 'busqueda-tesoro.jugador-anterior';
const CLAVE_DISPOSITIVO = 'busqueda-tesoro.dispositivo';

/**
 * Guarda en el navegador (localStorage) al jugador que ya validó su nombre,
 * para que no tenga que escribirlo cada vez que entra.
 *
 * Para el seguimiento de intentos también guarda un ID aleatorio del navegador
 * y el último jugador que salió con "No soy yo". Ninguno de los dos se borra al
 * cambiar de jugador.
 */
@Injectable({ providedIn: 'root' })
export class SesionService {
  private readonly _jugador = signal<JugadorSesion | null>(leerJugador(CLAVE_ALMACENAMIENTO));

  readonly jugador = this._jugador.asReadonly();
  readonly conJugador = computed(() => this._jugador() !== null);

  iniciar(jugador: JugadorSesion): void {
    localStorage.setItem(CLAVE_ALMACENAMIENTO, JSON.stringify(jugador));
    this._jugador.set(jugador);
  }

  cerrar(): void {
    const actual = this._jugador();
    if (actual) {
      localStorage.setItem(CLAVE_ANTERIOR, JSON.stringify(actual));
    }
    localStorage.removeItem(CLAVE_ALMACENAMIENTO);
    this._jugador.set(null);
  }

  /** El jugador que usó este navegador antes que el actual, si fue otro. */
  jugadorAnterior(): JugadorSesion | null {
    const anterior = leerJugador(CLAVE_ANTERIOR);
    return anterior && anterior.uuid !== this._jugador()?.uuid ? anterior : null;
  }

  /** ID aleatorio de este navegador; se crea la primera vez. */
  dispositivo(): string {
    let id = localStorage.getItem(CLAVE_DISPOSITIVO);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(CLAVE_DISPOSITIVO, id);
    }
    return id;
  }
}

function leerJugador(clave: string): JugadorSesion | null {
  try {
    const valor = JSON.parse(localStorage.getItem(clave) ?? 'null');
    return typeof valor?.uuid === 'string' && typeof valor?.nombre === 'string' ? valor : null;
  } catch {
    return null;
  }
}
