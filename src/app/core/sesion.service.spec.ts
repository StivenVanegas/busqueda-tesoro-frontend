import { TestBed } from '@angular/core/testing';
import { SesionService } from './sesion.service';

describe('SesionService', () => {
  beforeEach(() => localStorage.clear());

  it('recuerda al jugador entre visitas', () => {
    TestBed.inject(SesionService).iniciar({ uuid: 'u-1', nombre: 'Steve' });

    TestBed.resetTestingModule();
    const nuevaVisita = TestBed.inject(SesionService);
    expect(nuevaVisita.jugador()).toEqual({ uuid: 'u-1', nombre: 'Steve' });
  });

  it('olvida al jugador al cerrar', () => {
    const sesion = TestBed.inject(SesionService);
    sesion.iniciar({ uuid: 'u-1', nombre: 'Steve' });
    sesion.cerrar();
    expect(sesion.conJugador()).toBe(false);
    expect(localStorage.length).toBe(0);
  });

  it('ignora datos corruptos en el almacenamiento', () => {
    localStorage.setItem('busqueda-tesoro.jugador', '{no es json');
    expect(TestBed.inject(SesionService).jugador()).toBeNull();
  });
});
