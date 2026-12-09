import { TestBed } from '@angular/core/testing';
import { SECCIONES_REGLAS } from './reglas.datos';
import { Reglas } from './reglas';

describe('Reglas', () => {
  async function abrir() {
    const fixture = TestBed.createComponent(Reglas);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('muestra todas las reglas agrupadas por sección', async () => {
    const el = await abrir();
    const totalReglas = SECCIONES_REGLAS.reduce((total, s) => total + s.reglas.length, 0);

    expect(el.querySelectorAll('h3').length).toBe(SECCIONES_REGLAS.length);
    expect(el.querySelectorAll('.reglas li').length).toBe(totalReglas);
    expect(el.textContent).toContain('Usa tu propio nombre de Minecraft.');
    expect(el.textContent).toContain('Las pistas van en orden.');
  });

  it('numera las reglas de corrido entre secciones', async () => {
    const el = await abrir();
    const numeros = Array.from(el.querySelectorAll('.numero')).map((n) => n.textContent?.trim());
    expect(numeros).toEqual(numeros.map((_, i) => String(i + 1)));

    // La segunda sección empieza donde terminó la primera
    const segunda = el.querySelectorAll<HTMLOListElement>('.reglas')[1];
    expect(segunda.start).toBe(SECCIONES_REGLAS[0].reglas.length + 1);
  });
});
