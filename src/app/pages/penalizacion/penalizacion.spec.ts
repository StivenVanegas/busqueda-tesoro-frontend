import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { vi } from 'vitest';
import { Penalizaciones } from '../../core/modelos';
import { SesionService } from '../../core/sesion.service';
import { Penalizacion } from './penalizacion';

const datos = (extra: Partial<Penalizaciones> = {}): Penalizaciones => ({
  maxErrores: 3,
  duracionMinutos: 240,
  penalizados: [
    { uuid: 'u-1', nombre: 'Steve', penalizadoHasta: '2026-12-08T23:12:00Z', penalizaciones: 1 },
    { uuid: 'u-2', nombre: 'Alex', penalizadoHasta: '2026-12-08T20:00:10Z', penalizaciones: 2 },
  ],
  conErrores: [{ uuid: 'u-3', nombre: 'Notch', errores: 2, penalizaciones: 0 }],
  ...extra,
});

describe('Penalizacion', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    vi.useFakeTimers({
      now: new Date('2026-12-08T20:00:00Z'),
      toFake: ['Date', 'setInterval', 'clearInterval'],
    });
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [Penalizacion],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => vi.useRealTimers());

  async function abrir(respuesta: Penalizaciones) {
    const fixture = TestBed.createComponent(Penalizacion);
    fixture.detectChanges();
    http.expectOne('/api/penalizaciones').flush(respuesta);
    await fixture.whenStable();
    return fixture;
  }

  it('muestra la regla, los penalizados con su cuenta regresiva y los que tienen errores', async () => {
    TestBed.inject(SesionService).iniciar({ uuid: 'u-1', nombre: 'Steve' });
    const el = (await abrir(datos())).nativeElement as HTMLElement;

    expect(el.querySelector('.titulo')?.textContent).toContain('durante 4 horas');
    const penalizados = el.querySelectorAll('.fila.penalizado');
    expect(penalizados.length).toBe(2);
    expect(penalizados[0].textContent).toContain('Steve');
    expect(penalizados[0].textContent).toContain('3 h 12 min');
    expect(penalizados[0].classList).toContain('yo');
    expect(penalizados[1].textContent).toContain('2 penalizaciones');
    expect(penalizados[1].textContent).toContain('10 s');

    const conErrores = el.querySelectorAll('.fila:not(.penalizado)');
    expect(conErrores.length).toBe(1);
    expect(conErrores[0].textContent).toContain('Notch');
    expect(conErrores[0].textContent).toContain('2 / 3 errores');
    expect(conErrores[0].querySelectorAll('.bloque.fallado').length).toBe(2);
  });

  it('quita a un jugador de la lista cuando termina su penalización', async () => {
    const fixture = await abrir(datos());
    vi.advanceTimersByTime(10_000);
    await fixture.whenStable();

    const penalizados = (fixture.nativeElement as HTMLElement).querySelectorAll('.fila.penalizado');
    expect(penalizados.length).toBe(1);
    expect(penalizados[0].textContent).toContain('Steve');
  });

  it('avisa cuando no hay nadie penalizado ni con errores', async () => {
    const el = (await abrir(datos({ penalizados: [], conErrores: [] })))
      .nativeElement as HTMLElement;
    expect(el.textContent).toContain('Nadie está penalizado');
    expect(el.textContent).toContain('Nadie tiene palabras erradas');
  });
});
