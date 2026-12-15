import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    })
      .compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render title', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Como posso ajudar?');
  });

  it('envia a mensagem e salva a resposta na conversa de origem', async () => {
    const app = TestBed.createComponent(App).componentInstance;
    const http = TestBed.inject(HttpTestingController);
    app.rascunho.set(' Olá ');
    const envio = app.aoPressionarTecla(new KeyboardEvent('keydown', { key: 'Enter' }));
    const req = http.expectOne('http://localhost:8000/mensagem');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ mensagem: 'Olá' });
    app.abrirConversa(null);
    req.flush({ resposta: 'Oi!' });
    await envio;
    expect(app.mensagens()).toEqual([]);
    expect(app.conversas()[0]).toEqual([
      { autor: 'usuario', texto: 'Olá' },
      { autor: 'ia', texto: 'Oi!' },
    ]);
    http.verify();
    localStorage.removeItem('ponto-ia.conversas');
  });
});
