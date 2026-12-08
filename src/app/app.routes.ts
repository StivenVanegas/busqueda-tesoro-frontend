import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Búsqueda del Tesoro',
    loadComponent: () => import('./pages/inicio/inicio').then((m) => m.Inicio),
  },
  { path: '**', redirectTo: '' },
];
