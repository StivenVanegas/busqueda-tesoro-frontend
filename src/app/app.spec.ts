import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';

describe('App', () => {
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
  });

  it('muestra el título', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Búsqueda del Tesoro');
  });

  it('indica cuando el servidor está conectado', async () => {
    const fixture = TestBed.createComponent(App);
    httpMock
      .expectOne('/api/status')
      .flush({ status: 'ok', serverTime: '2026-12-08T00:00:00Z', twitchConfigured: false });
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).querySelector('.estado')?.textContent).toContain(
      'Servidor conectado',
    );
  });

  it('indica cuando no hay conexión con el servidor', async () => {
    const fixture = TestBed.createComponent(App);
    httpMock.expectOne('/api/status').flush(null, { status: 502, statusText: 'Bad Gateway' });
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).querySelector('.estado')?.textContent).toContain(
      'Sin conexión',
    );
  });
});
