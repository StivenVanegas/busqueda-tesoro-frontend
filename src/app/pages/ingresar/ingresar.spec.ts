import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router, provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { SesionService } from '../../core/sesion.service';
import { Ingresar } from './ingresar';

describe('Ingresar', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [Ingresar],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  async function escribirNombreYEnviar(nombre: string) {
    const fixture = TestBed.createComponent(Ingresar);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const input = el.querySelector('input')!;
    input.value = nombre;
    input.dispatchEvent(new Event('input'));
    el.querySelector('form')!.dispatchEvent(new Event('submit'));
    return fixture;
  }

  it('valida el nombre con el backend y guarda al jugador', async () => {
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    await escribirNombreYEnviar('steve');

    const req = http.expectOne('/api/jugadores');
    expect(req.request.body).toEqual({ nombre: 'steve' });
    req.flush({ uuid: 'u-1', nombre: 'Steve', totalPistas: 3, completada: false, pistas: [] });

    expect(TestBed.inject(SesionService).jugador()).toEqual({ uuid: 'u-1', nombre: 'Steve' });
    expect(navegar).toHaveBeenCalledWith('/');
  });

  it('muestra el error si el nombre no existe en Minecraft', async () => {
    const fixture = await escribirNombreYEnviar('NoExiste123');
    http
      .expectOne('/api/jugadores')
      .flush(
        {
          codigo: 'NOMBRE_NO_EXISTE',
          detail: 'No existe ninguna cuenta de Minecraft llamada "NoExiste123".',
        },
        { status: 404, statusText: 'Not Found' },
      );
    await fixture.whenStable();

    expect(
      (fixture.nativeElement as HTMLElement).querySelector('[role=alert]')?.textContent,
    ).toContain('No existe ninguna cuenta');
    expect(TestBed.inject(SesionService).conJugador()).toBe(false);
  });

  it('no llama al backend con un nombre inválido', async () => {
    await escribirNombreYEnviar('a b');
    http.expectNone('/api/jugadores');
  });
});
