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
    expect(localStorage.getItem('busqueda-tesoro.jugador')).toBeNull();
  });

  it('recuerda al jugador anterior al cambiar de nombre', () => {
    const sesion = TestBed.inject(SesionService);
    sesion.iniciar({ uuid: 'u-1', nombre: 'Steve' });
    expect(sesion.jugadorAnterior()).toBeNull();

    sesion.cerrar();
    sesion.iniciar({ uuid: 'u-2', nombre: 'Alex' });
    expect(sesion.jugadorAnterior()).toEqual({ uuid: 'u-1', nombre: 'Steve' });

    // Si vuelve a entrar el mismo jugador, no es "otro" jugador anterior
    sesion.cerrar();
    sesion.iniciar({ uuid: 'u-2', nombre: 'Alex' });
    expect(sesion.jugadorAnterior()).toBeNull();
  });

  it('mantiene el mismo ID de dispositivo aunque cambie el jugador', () => {
    const sesion = TestBed.inject(SesionService);
    const id = sesion.dispositivo();
    expect(id).toMatch(/^[0-9a-f-]{36}$/);
    sesion.iniciar({ uuid: 'u-1', nombre: 'Steve' });
    sesion.cerrar();
    expect(sesion.dispositivo()).toBe(id);
  });

  it('ignora datos corruptos en el almacenamiento', () => {
    localStorage.setItem('busqueda-tesoro.jugador', '{no es json');
    expect(TestBed.inject(SesionService).jugador()).toBeNull();
  });
});
