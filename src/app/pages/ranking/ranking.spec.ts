import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Ranking as DatosRanking } from '../../core/modelos';
import { SesionService } from '../../core/sesion.service';
import { Ranking } from './ranking';

const puesto = (posicion: number | null, nombre: string, pistas: number, completada = false) => ({
  posicion,
  uuid: `uuid-${nombre}`,
  nombre,
  pistas,
  completada,
  ultimaPistaEn: pistas > 0 ? '2026-12-08T20:00:00Z' : null,
});

describe('Ranking', () => {
  let http: HttpTestingController;
  let ultimaPeticion: ReturnType<HttpTestingController['expectOne']>;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [Ranking],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  async function abrirCon(ranking: Omit<DatosRanking, 'miPuesto'> & Partial<DatosRanking>) {
    const fixture = TestBed.createComponent(Ranking);
    fixture.detectChanges();
    ultimaPeticion = http.expectOne((req) => req.url === '/api/ranking');
    ultimaPeticion.flush({ miPuesto: null, ...ranking });
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('muestra cada jugador con su stepper de pistas', async () => {
    const el = await abrirCon({
      totalPistas: 5,
      jugadores: [puesto(1, 'Campeon', 5, true), puesto(2, 'Steve', 3), puesto(3, 'Alex', 1)],
    });

    const puestos = el.querySelectorAll('.puesto');
    expect(puestos.length).toBe(3);
    expect(puestos[0].classList).toContain('oro');
    expect(puestos[0].querySelector('.completo')?.textContent).toContain('¡Completó!');

    const steve = puestos[1];
    expect(steve.querySelector('.nombre')?.textContent).toContain('Steve');
    expect(steve.querySelector('.conteo')?.textContent).toContain('3/5');
    const pasos = steve.querySelectorAll('.paso');
    expect(pasos.length).toBe(5);
    expect(steve.querySelectorAll('.paso.hecho').length).toBe(3);
    // El siguiente paso a resolver queda resaltado
    expect(pasos[3].classList).toContain('actual');
    expect(steve.querySelector('.stepper')?.getAttribute('aria-label')).toBe(
      '3 de 5 pistas desbloqueadas',
    );
  });

  it('resalta al jugador que está usando la página', async () => {
    TestBed.inject(SesionService).iniciar({ uuid: 'uuid-Steve', nombre: 'Steve' });
    const el = await abrirCon({
      totalPistas: 3,
      jugadores: [puesto(1, 'Alex', 2), puesto(2, 'Steve', 1)],
    });

    const yo = el.querySelector('.puesto.yo')!;
    expect(yo.querySelector('.nombre')?.textContent).toContain('Steve');
    expect(yo.querySelector('.tu')?.textContent).toContain('Tú');
    expect(el.querySelectorAll('.puesto.yo').length).toBe(1);
  });

  it('con muchas pistas usa un stepper compacto', async () => {
    const el = await abrirCon({ totalPistas: 15, jugadores: [puesto(1, 'Steve', 4)] });
    expect(el.querySelector('.stepper')?.classList).toContain('compacto');
  });

  it('muestra un mensaje si nadie ha desbloqueado pistas', async () => {
    const el = await abrirCon({ totalPistas: 5, jugadores: [] });
    expect(el.querySelector('.vacio')?.textContent).toContain('Todavía nadie');
  });

  it('si el jugador no está en el top, lo muestra al final con su puesto', async () => {
    TestBed.inject(SesionService).iniciar({ uuid: 'uuid-Steve', nombre: 'Steve' });
    const el = await abrirCon({
      totalPistas: 4,
      jugadores: [puesto(1, 'Alex', 4, true), puesto(2, 'Notch', 3)],
      miPuesto: puesto(14, 'Steve', 1),
    });

    expect(ultimaPeticion.request.params.get('jugador')).toBe('uuid-Steve');
    expect(el.querySelector('.separador')).not.toBeNull();
    const yo = el.querySelector('.mi-puesto .puesto.yo')!;
    expect(yo.querySelector('.posicion')?.textContent).toContain('14');
    expect(yo.querySelector('.conteo')?.textContent).toContain('1/4');
    expect(yo.querySelectorAll('.paso.hecho').length).toBe(1);
  });

  it('un jugador sin pistas aparece al final sin puesto', async () => {
    TestBed.inject(SesionService).iniciar({ uuid: 'uuid-Nuevo', nombre: 'Nuevo' });
    const el = await abrirCon({
      totalPistas: 4,
      jugadores: [],
      miPuesto: puesto(null, 'Nuevo', 0),
    });

    const yo = el.querySelector('.mi-puesto .puesto')!;
    expect(yo.querySelector('.posicion')?.textContent).toContain('–');
    expect(yo.querySelector('.fecha')?.textContent).toContain('Aún no ha desbloqueado pistas');
    expect(yo.querySelectorAll('.paso')[0].classList).toContain('actual');
  });

  it('sin jugador ingresado no pide su puesto', async () => {
    const el = await abrirCon({ totalPistas: 3, jugadores: [puesto(1, 'Alex', 2)] });
    expect(ultimaPeticion.request.params.has('jugador')).toBe(false);
    expect(el.querySelector('.mi-puesto')).toBeNull();
  });
});
