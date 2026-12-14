import { Subject, of } from 'rxjs';
import { vi } from 'vitest';
import { Consulta, consultaAlVolver, consultaPeriodica } from './consulta-periodica';

/** Documento falso para controlar si la pestaña está visible. */
function documentoFalso() {
  const doc = new EventTarget() as EventTarget & { visibilityState: DocumentVisibilityState };
  doc.visibilityState = 'visible';
  const cambiar = (estado: DocumentVisibilityState) => {
    doc.visibilityState = estado;
    doc.dispatchEvent(new Event('visibilitychange'));
  };
  return { doc: doc as unknown as Document, cambiar };
}

describe('consultaPeriodica', () => {
  afterEach(() => vi.useRealTimers());

  it('consulta cada intervalo solo con la pestaña visible', () => {
    vi.useFakeTimers({ now: new Date('2026-12-14T20:00:00Z') });
    const { doc, cambiar } = documentoFalso();
    let llamadas = 0;
    const sub = consultaPeriodica(() => of(++llamadas), 30_000, doc).subscribe();
    expect(llamadas).toBe(1);

    vi.advanceTimersByTime(30_000);
    expect(llamadas).toBe(2);

    // Oculta durante 5 minutos: ninguna consulta
    cambiar('hidden');
    vi.advanceTimersByTime(5 * 60_000);
    expect(llamadas).toBe(2);

    // Al volver consulta enseguida y retoma el intervalo
    cambiar('visible');
    expect(llamadas).toBe(3);
    vi.advanceTimersByTime(30_000);
    expect(llamadas).toBe(4);
    sub.unsubscribe();
  });

  it('al volver pronto espera lo que falta del intervalo', () => {
    vi.useFakeTimers({ now: new Date('2026-12-14T20:00:00Z') });
    const { doc, cambiar } = documentoFalso();
    let llamadas = 0;
    const sub = consultaPeriodica(() => of(++llamadas), 30_000, doc).subscribe();
    vi.advanceTimersByTime(10_000);
    cambiar('hidden');
    vi.advanceTimersByTime(5_000);
    cambiar('visible');
    expect(llamadas).toBe(1);
    vi.advanceTimersByTime(15_000);
    expect(llamadas).toBe(2);
    sub.unsubscribe();
  });
});

describe('consultaAlVolver', () => {
  afterEach(() => vi.useRealTimers());

  it('consulta al abrir y al volver a la pestaña solo si pasó el tiempo mínimo', () => {
    vi.useFakeTimers({ now: new Date('2026-12-14T20:00:00Z'), toFake: ['Date'] });
    const { doc, cambiar } = documentoFalso();
    let llamadas = 0;
    const resultados: Consulta<number>[] = [];
    const sub = consultaAlVolver(() => of(++llamadas), 5 * 60_000, doc).subscribe((r) =>
      resultados.push(r),
    );
    expect(llamadas).toBe(1);

    // Vuelve a los 2 minutos: no consulta de nuevo
    vi.setSystemTime(new Date('2026-12-14T20:02:00Z'));
    cambiar('hidden');
    cambiar('visible');
    expect(llamadas).toBe(1);

    // Vuelve a los 6 minutos: consulta
    vi.setSystemTime(new Date('2026-12-14T20:06:00Z'));
    cambiar('hidden');
    cambiar('visible');
    expect(llamadas).toBe(2);
    expect(resultados.at(-1)).toEqual({ tipo: 'ok', valor: 2 });
    sub.unsubscribe();
  });

  it('informa un error sin cortar las consultas siguientes', () => {
    const { doc } = documentoFalso();
    const respuestas = new Subject<number>();
    const resultados: Consulta<number>[] = [];
    consultaAlVolver(() => respuestas, 0, doc).subscribe((r) => resultados.push(r));
    respuestas.error(new Error('sin conexión'));
    expect(resultados).toEqual([{ tipo: 'error' }]);
  });
});
