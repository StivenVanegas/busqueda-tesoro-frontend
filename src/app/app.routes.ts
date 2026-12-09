import { Routes } from '@angular/router';
import { requiereJugador, sinJugador } from './core/guards';

export const routes: Routes = [
  {
    path: '',
    title: 'Búsqueda del Tesoro',
    canActivate: [requiereJugador],
    loadComponent: () => import('./pages/inicio/inicio').then((m) => m.Inicio),
  },
  {
    path: 'ingresar',
    title: 'Ingresar · Búsqueda del Tesoro',
    canActivate: [sinJugador],
    loadComponent: () => import('./pages/ingresar/ingresar').then((m) => m.Ingresar),
  },
  {
    path: 'ranking',
    title: 'Ranking · Búsqueda del Tesoro',
    loadComponent: () => import('./pages/ranking/ranking').then((m) => m.Ranking),
  },
  {
    path: 'penalizacion',
    title: 'Penalización · Búsqueda del Tesoro',
    loadComponent: () => import('./pages/penalizacion/penalizacion').then((m) => m.Penalizacion),
  },
  {
    path: 'reglas',
    title: 'Reglas · Búsqueda del Tesoro',
    loadComponent: () => import('./pages/reglas/reglas').then((m) => m.Reglas),
  },
  { path: '**', redirectTo: '' },
];
