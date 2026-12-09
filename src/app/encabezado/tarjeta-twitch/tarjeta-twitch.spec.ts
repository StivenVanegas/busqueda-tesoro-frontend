import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { EstadoTwitch } from '../../core/modelos';
import { TarjetaTwitch } from './tarjeta-twitch';

const offline: EstadoTwitch = {
  configurado: true,
  disponible: true,
  enVivo: false,
  login: 'linnaqt',
  nombre: 'Linnaqt',
  imagen: 'https://static-cdn.jtvnw.net/foto.png',
  url: 'https://www.twitch.tv/linnaqt',
  titulo: 'Construyendo en Cuyolandia',
  juego: 'Minecraft',
  espectadores: null,
  enVivoDesde: null,
  consultadoEn: '2026-12-08T20:00:00Z',
};

const enVivo: EstadoTwitch = {
  ...offline,
  enVivo: true,
  titulo: 'Búsqueda del tesoro en Cuyolandia',
  juego: 'Minecraft',
  espectadores: 1234,
  enVivoDesde: '2026-12-08T19:00:00Z',
};

describe('TarjetaTwitch', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TarjetaTwitch],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  async function abrirCon(
    responder: (req: ReturnType<HttpTestingController['expectOne']>) => void,
  ) {
    const fixture = TestBed.createComponent(TarjetaTwitch);
    fixture.detectChanges();
    responder(http.expectOne('/api/twitch/estado'));
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('muestra que el canal está en vivo con título, categoría y espectadores', async () => {
    const el = await abrirCon((req) => req.flush(enVivo));
    const tarjeta = el.querySelector<HTMLAnchorElement>('a.twitch.en-vivo')!;
    expect(tarjeta.href).toBe('https://www.twitch.tv/linnaqt');
    expect(tarjeta.target).toBe('_blank');
    expect(tarjeta.querySelector('.insignia.vivo')?.textContent).toContain('En vivo');
    expect(tarjeta.querySelector('.resumen')?.textContent).toContain(
      'Búsqueda del tesoro en Cuyolandia',
    );
    expect(tarjeta.querySelector('.detalle')?.textContent).toContain('Minecraft');
    expect(tarjeta.querySelector('.detalle')?.textContent).toContain('1,234 espectadores');
    expect(tarjeta.querySelector('img')?.getAttribute('src')).toBe(
      'https://static-cdn.jtvnw.net/foto.png',
    );
  });

  it('muestra offline con el título y el juego del último stream', async () => {
    const el = await abrirCon((req) => req.flush(offline));
    const tarjeta = el.querySelector('a.twitch')!;
    expect(tarjeta.classList).not.toContain('en-vivo');
    expect(tarjeta.querySelector('.insignia')?.textContent).toContain('Offline');
    expect(tarjeta.querySelector('.resumen')?.textContent).toContain('Construyendo en Cuyolandia');
    expect(tarjeta.querySelector('.detalle')?.textContent?.trim()).toBe('Minecraft');
  });

  it('explica cómo entrar al servidor con las recompensas del canal', async () => {
    const el = await abrirCon((req) => req.flush(offline));
    expect(el.querySelector('a.twitch .recompensa')?.textContent).toContain(
      'Accede al servidor canjeando las recompensas del canal',
    );
  });

  it('sin título ni juego muestra el enlace al canal', async () => {
    const el = await abrirCon((req) => req.flush({ ...offline, titulo: null, juego: null }));
    expect(el.querySelector('.resumen')).toBeNull();
    expect(el.querySelector('.detalle')?.textContent).toContain('twitch.tv/linnaqt');
  });

  it('no muestra nada si Twitch no está configurado o no responde', async () => {
    let el = await abrirCon((req) =>
      req.flush({ ...offline, configurado: false, disponible: false }),
    );
    expect(el.querySelector('.twitch')).toBeNull();

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [TarjetaTwitch],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    el = await abrirCon((req) => req.flush(null, { status: 502, statusText: 'Bad Gateway' }));
    expect(el.querySelector('.twitch')).toBeNull();
  });
});
