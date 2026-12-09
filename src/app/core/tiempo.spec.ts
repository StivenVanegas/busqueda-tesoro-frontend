import { formatearRestante, msHasta } from './tiempo';

describe('tiempo', () => {
  it('formatea el tiempo restante', () => {
    expect(formatearRestante(4 * 3_600_000)).toBe('4 h 0 min');
    expect(formatearRestante(3 * 3_600_000 + 12 * 60_000 + 30_000)).toBe('3 h 12 min');
    expect(formatearRestante(12 * 60_000 + 5_000)).toBe('12 min 05 s');
    expect(formatearRestante(44_100)).toBe('45 s');
  });

  it('calcula lo que falta hasta una fecha', () => {
    const ahora = Date.parse('2026-12-08T20:00:00Z');
    expect(msHasta('2026-12-08T20:00:30Z', ahora)).toBe(30_000);
    expect(msHasta('2026-12-08T19:00:00Z', ahora)).toBe(0);
    expect(msHasta(null, ahora)).toBe(0);
  });
});
