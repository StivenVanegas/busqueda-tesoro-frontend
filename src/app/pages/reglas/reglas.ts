import { Component } from '@angular/core';
import { SECCIONES_REGLAS } from './reglas.datos';

@Component({
  selector: 'app-reglas',
  templateUrl: './reglas.html',
  styleUrl: './reglas.scss',
})
export class Reglas {
  /** Cada sección con el número de su primera regla, para numerar de corrido. */
  protected readonly secciones = SECCIONES_REGLAS.map((seccion, i) => ({
    ...seccion,
    inicio: 1 + SECCIONES_REGLAS.slice(0, i).reduce((total, s) => total + s.reglas.length, 0),
  }));
}
