import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router, provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { Progreso } from '../../core/modelos';
import { SesionService } from '../../core/sesion.service';
import { Inicio } from './inicio';

const pista1 = {
  orden: 1,
  mensaje: 'Ve al faro del norte.',
  desbloqueadaEn: '2026-12-08T20:00:00Z',
};
const progreso = (pistas = [pista1], completada = false): Progreso => ({
  uuid: 'u-1',
  nombre: 'Steve',
  totalPistas: 3,
  completada,
  pistas,
});

describe('Inicio', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [Inicio],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    TestBed.inject(SesionService).iniciar({ uuid: 'u-1', nombre: 'Steve' });
  });

  async function abrir(respuesta: Progreso) {
    const fixture = TestBed.createComponent(Inicio);
    fixture.detectChanges();
    http.expectOne('/api/jugadores/u-1/progreso').flush(respuesta);
    await fixture.whenStable();
    return fixture;
  }

  async function enviarPalabra(fixture: Awaited<ReturnType<typeof abrir>>, palabra: string) {
    const el = fixture.nativeElement as HTMLElement;
    const input = el.querySelector<HTMLInputElement>('#palabraClave')!;
    input.value = palabra;
    input.dispatchEvent(new Event('input'));
    el.querySelector('form')!.dispatchEvent(new Event('submit'));
  }

  it('muestra la pista actual y el progreso', async () => {
    const el = (await abrir(progreso())).nativeElement as HTMLElement;
    expect(el.querySelector('.mensaje.actual')?.textContent).toContain('Ve al faro del norte.');
    expect(el.querySelector('.progreso')?.textContent).toContain('1 / 3');
  });

  it('desbloquea la siguiente pista con la palabra correcta', async () => {
    const fixture = await abrir(progreso());
    await enviarPalabra(fixture, ' diamante ');

    const req = http.expectOne('/api/jugadores/u-1/palabras-clave');
    expect(req.request.body).toEqual({ palabraClave: 'diamante' });
    const pista2 = {
      orden: 2,
      mensaje: 'Busca bajo el puente.',
      desbloqueadaEn: '2026-12-08T21:00:00Z',
    };
    req.flush({ pista: pista2, nueva: true, progreso: progreso([pista1, pista2]) });
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.mensaje.actual')?.textContent).toContain('Busca bajo el puente.');
    expect(el.querySelector('.aviso.exito')?.textContent).toContain('pista 2');
    expect(el.querySelector('.historial summary')?.textContent).toContain('(1)');
  });

  it('avisa cuando la palabra es incorrecta', async () => {
    const fixture = await abrir(progreso());
    await enviarPalabra(fixture, 'zombie');
    http
      .expectOne('/api/jugadores/u-1/palabras-clave')
      .flush(
        { codigo: 'PALABRA_INCORRECTA', detail: 'Esa no es la palabra clave de tu pista actual.' },
        { status: 422, statusText: 'Unprocessable Content' },
      );
    await fixture.whenStable();

    expect(
      (fixture.nativeElement as HTMLElement).querySelector('.aviso.error')?.textContent,
    ).toContain('no es la palabra clave');
  });

  it('oculta el formulario al completar la búsqueda', async () => {
    const el = (await abrir(progreso([pista1], true))).nativeElement as HTMLElement;
    expect(el.querySelector('form')).toBeNull();
    expect(el.textContent).toContain('¡Completaste la búsqueda!');
  });

  it('vuelve al ingreso si el jugador ya no existe en el servidor', async () => {
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    TestBed.createComponent(Inicio).detectChanges();
    http
      .expectOne('/api/jugadores/u-1/progreso')
      .flush(
        { codigo: 'JUGADOR_NO_REGISTRADO', detail: 'No registrado' },
        { status: 404, statusText: 'Not Found' },
      );
    expect(TestBed.inject(SesionService).conJugador()).toBe(false);
    expect(navegar).toHaveBeenCalledWith('/ingresar');
  });
});
