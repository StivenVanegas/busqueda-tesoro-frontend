import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { Router, provideRouter } from '@angular/router';
import { App } from './app';

@Component({ template: '' })
class PaginaVacia {}

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter([
          { path: '', component: PaginaVacia },
          { path: 'ranking', component: PaginaVacia },
          { path: 'penalizacion', component: PaginaVacia },
          { path: 'reglas', component: PaginaVacia },
        ]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();
  });

  it('muestra el título y las tarjetas del encabezado', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('h1')?.textContent).toContain('Búsqueda del Tesoro');
    expect(el.querySelector('app-tarjeta-servidor')).not.toBeNull();
    expect(el.querySelector('app-tarjeta-twitch')).not.toBeNull();
  });

  it('marca la pestaña activa según la página', async () => {
    const fixture = TestBed.createComponent(App);
    const el = fixture.nativeElement as HTMLElement;
    const router = TestBed.inject(Router);

    await router.navigateByUrl('/');
    await fixture.whenStable();
    expect(el.querySelector('.pestanas a.activa')?.textContent).toContain('Búsqueda');

    await router.navigateByUrl('/ranking');
    await fixture.whenStable();
    expect(el.querySelector('.pestanas a.activa')?.textContent).toContain('Ranking');

    await router.navigateByUrl('/penalizacion');
    await fixture.whenStable();
    expect(el.querySelector('.pestanas a.activa')?.textContent).toContain('Penalización');

    await router.navigateByUrl('/reglas');
    await fixture.whenStable();
    expect(el.querySelector('.pestanas a.activa')?.textContent).toContain('Reglas');
    expect(el.querySelectorAll('.pestanas a').length).toBe(4);
  });
});
