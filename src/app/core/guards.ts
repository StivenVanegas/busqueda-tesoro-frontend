import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SesionService } from './sesion.service';

/** Solo deja pasar si el jugador ya ingresó su nombre. */
export const requiereJugador: CanActivateFn = () =>
  inject(SesionService).conJugador() || inject(Router).parseUrl('/ingresar');

/** Si el jugador ya ingresó, lo lleva directo a la búsqueda. */
export const sinJugador: CanActivateFn = () =>
  !inject(SesionService).conJugador() || inject(Router).parseUrl('/');
