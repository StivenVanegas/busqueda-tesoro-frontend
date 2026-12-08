import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { EstadoServidor } from './core/modelos';

const estado = (cambios: Partial<EstadoServidor>): EstadoServidor => ({
  configurado: true,
  enLinea: true,
  nombre: 'Cuyolandia',
  jugadoresConectados: 8,
  jugadoresMaximo: 20,
  version: 'Paper 1.21.4',
  latenciaMs: 40,
  descripcion: [
    {
      texto: 'Binvenidos ',
      color: '#00AA00',
      negrita: false,
      cursiva: false,
      subrayado: false,
      tachado: false,
    },
    {
      texto: 'al servidor',
      color: '#AA0000',
      negrita: true,
      cursiva: false,
      subrayado: false,
      tachado: false,
    },
  ],
  descripcionTexto: 'Binvenidos al servidor',
  icono: 'data:image/png;base64,iVBORw0KGgo=',
  consultadoEn: '2026-12-08T20:00:00Z',
  ...cambios,
});

describe('App', () => {
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
  });

  async function abrirCon(
    respuesta: (req: ReturnType<HttpTestingController['expectOne']>) => void,
  ) {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    respuesta(http.expectOne('/api/servidor/estado'));
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('muestra el título', async () => {
    const el = await abrirCon((req) => req.flush(estado({})));
    expect(el.querySelector('h1')?.textContent).toContain('Búsqueda del Tesoro');
  });

  it('muestra nombre, ícono, jugadores y descripción con colores', async () => {
    const el = await abrirCon((req) => req.flush(estado({})));
    const tarjeta = el.querySelector('.servidor')!;
    expect(tarjeta.querySelector('.nombre')?.textContent).toContain('Cuyolandia');
    expect(tarjeta.querySelector('img')?.getAttribute('src')).toBe(
      'data:image/png;base64,iVBORw0KGgo=',
    );
    expect(tarjeta.querySelector('.jugadores.en-linea')?.textContent).toContain('8/20');
    const segmentos = tarjeta.querySelectorAll<HTMLElement>('.motd span');
    expect(segmentos.length).toBe(2);
    expect(segmentos[0].style.color).toBe('rgb(0, 170, 0)');
    expect(segmentos[1].classList).toContain('negrita');
  });

  it('avisa cuando el servidor de Minecraft está apagado', async () => {
    const el = await abrirCon((req) =>
      req.flush(
        estado({
          enLinea: false,
          jugadoresConectados: null,
          jugadoresMaximo: null,
          descripcion: [],
        }),
      ),
    );
    expect(el.querySelector('.servidor.apagado .jugadores')?.textContent).toContain(
      'Fuera de línea',
    );
    expect(el.querySelector('.servidor img')).not.toBeNull();
  });

  it('no muestra nada si el servidor no está configurado', async () => {
    const el = await abrirCon((req) => req.flush(estado({ configurado: false, enLinea: false })));
    expect(el.querySelector('.servidor')).toBeNull();
  });

  it('avisa cuando no hay conexión con el backend', async () => {
    const el = await abrirCon((req) => req.flush(null, { status: 502, statusText: 'Bad Gateway' }));
    expect(el.querySelector('.aviso-conexion')?.textContent).toContain(
      'Sin conexión con la página',
    );
  });
});
