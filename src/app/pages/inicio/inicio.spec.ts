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
const progreso = (
  pistas = [pista1],
  completada = false,
  extra: Partial<Progreso> = {},
): Progreso => ({
  uuid: 'u-1',
  nombre: 'Steve',
  totalPistas: 3,
  completada,
  pistas,
  errores: 0,
  maxErrores: 3,
  penalizadoHasta: null,
  ...extra,
});

describe('Inicio', () => {
  let http: HttpTestingController;

  afterEach(() => vi.useRealTimers());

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

  it('solo deja escribir letras', async () => {
    const fixture = await abrir(progreso());
    const el = fixture.nativeElement as HTMLElement;
    const input = el.querySelector<HTMLInputElement>('#palabraClave')!;
    expect(el.querySelector('.ayuda.alerta')).toBeNull();

    input.value = 'Dia 2man-te!ñ';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    expect(input.value).toBe('Diamanteñ');
    expect(el.querySelector('.ayuda.alerta')).not.toBeNull();
    expect(el.querySelector<HTMLButtonElement>('button[type=submit]')!.disabled).toBe(false);
  });

  it('envía el dispositivo y el jugador anterior para el registro de intentos', async () => {
    const sesion = TestBed.inject(SesionService);
    sesion.cerrar();
    sesion.iniciar({ uuid: 'u-1', nombre: 'Steve' });
    localStorage.setItem(
      'busqueda-tesoro.jugador-anterior',
      JSON.stringify({ uuid: 'u-9', nombre: 'Alex' }),
    );
    const fixture = await abrir(progreso());
    await enviarPalabra(fixture, 'diamante');

    const req = http.expectOne('/api/jugadores/u-1/palabras-clave');
    expect(req.request.headers.get('X-Dispositivo')).toBe(sesion.dispositivo());
    expect(req.request.headers.get('X-Jugador-Anterior')).toBe('u-9');
  });

  it('muestra los intentos que quedan antes de la penalización', async () => {
    const el = (await abrir(progreso())).nativeElement as HTMLElement;
    expect(el.querySelector('.intentos')?.textContent).toContain('3 intentos antes');
    expect(el.querySelectorAll('.intentos .bloque').length).toBe(3);
    expect(el.querySelectorAll('.intentos .bloque.usado').length).toBe(0);
  });

  it('avisa cuando la palabra es incorrecta y descuenta un intento', async () => {
    const fixture = await abrir(progreso());
    await enviarPalabra(fixture, 'zombie');
    http.expectOne('/api/jugadores/u-1/palabras-clave').flush(
      {
        codigo: 'PALABRA_INCORRECTA',
        detail: 'Esa no es la palabra clave de tu pista actual. Te quedan 2 intentos.',
        errores: 1,
        intentosRestantes: 2,
      },
      { status: 422, statusText: 'Unprocessable Content' },
    );
    http.expectOne('/api/jugadores/u-1/progreso').flush(progreso([pista1], false, { errores: 1 }));
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.aviso.error')?.textContent).toContain('no es la palabra clave');
    expect(el.querySelector('.intentos')?.textContent).toContain('Te quedan 2 de 3');
    expect(el.querySelectorAll('.intentos .bloque.usado').length).toBe(1);
  });

  it('al tercer error muestra la penalización en lugar del formulario', async () => {
    vi.useFakeTimers({ now: new Date('2026-12-08T20:00:00Z'), toFake: ['Date'] });
    const fixture = await abrir(progreso([pista1], false, { errores: 2 }));
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.intentos.ultimo')?.textContent).toContain('Te queda 1 intento');

    await enviarPalabra(fixture, 'creeper');
    http.expectOne('/api/jugadores/u-1/palabras-clave').flush(
      {
        codigo: 'JUGADOR_PENALIZADO',
        detail: 'Fallaste 3 palabras clave seguidas. No podrás escribir otra durante 4 horas.',
        penalizadoHasta: '2026-12-09T00:00:00Z',
      },
      { status: 429, statusText: 'Too Many Requests' },
    );
    http
      .expectOne('/api/jugadores/u-1/progreso')
      .flush(progreso([pista1], false, { errores: 3, penalizadoHasta: '2026-12-09T00:00:00Z' }));
    await fixture.whenStable();

    expect(el.querySelector('form')).toBeNull();
    expect(el.querySelector('.aviso.error')?.textContent).toContain('4 horas');
    expect(el.querySelector('.penalizacion .cuenta')?.textContent).toContain('4 h 0 min');
  });

  it('vuelve a mostrar el formulario cuando termina la penalización', async () => {
    vi.useFakeTimers({
      now: new Date('2026-12-08T20:00:00Z'),
      toFake: ['Date', 'setInterval', 'clearInterval'],
    });
    const fixture = await abrir(
      progreso([pista1], false, { errores: 3, penalizadoHasta: '2026-12-08T20:00:05Z' }),
    );
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('form')).toBeNull();
    expect(el.querySelector('.penalizacion .cuenta')?.textContent).toContain('5 s');

    vi.advanceTimersByTime(5_000);
    await fixture.whenStable();

    expect(el.querySelector('.penalizacion')).toBeNull();
    expect(el.querySelector('form')).not.toBeNull();
    expect(el.querySelector('.intentos')?.textContent).toContain('3 intentos antes');
    expect(el.querySelector('.aviso.info')?.textContent).toContain('Terminó tu penalización');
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
