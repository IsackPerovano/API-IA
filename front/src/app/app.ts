import { HttpClient } from '@angular/common/http';
import { afterNextRender, afterRenderEffect, Component, computed, ElementRef, inject, signal, viewChild } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { firstValueFrom } from 'rxjs';

interface Mensagem {
  texto: string;
  autor: 'usuario' | 'ia';
}

const chaveHistorico = 'ponto-ia.conversas';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private http = inject(HttpClient);
  enviando = signal<number | null>(null);
  erro = signal<number | null>(null);
  sidebarOpen = signal(false);
  rascunho = signal('');
  conversas = signal<Mensagem[][]>([]);
  indiceAtivo = signal<number | null>(null);
  mensagens = computed(() => {
    const indice = this.indiceAtivo();
    return indice === null ? [] : this.conversas()[indice];
  });

  private lista = viewChild<ElementRef<HTMLElement>>('lista');

  constructor() {
    afterNextRender(() => this.carregarHistorico());
    afterRenderEffect(() => {
      const lista = this.lista()?.nativeElement;
      if (this.mensagens().length && lista) lista.scrollTop = lista.scrollHeight;
    });
  }

  abrirConversa(indice: number | null) {
    this.indiceAtivo.set(indice);
    this.rascunho.set('');
    this.sidebarOpen.set(false);
  }

  async aoPressionarTecla(evento: KeyboardEvent) {
    if (evento.key !== 'Enter' || evento.shiftKey || evento.isComposing) return;

    evento.preventDefault();
    const texto = this.rascunho().trim();
    if (!texto || this.enviando() !== null) return;

    if (this.indiceAtivo() === null) {
      this.conversas.update(lista => [[], ...lista]);
      this.indiceAtivo.set(0);
    }
    const indice = this.indiceAtivo() ?? 0;
    this.erro.set(null);
    this.enviando.set(indice);
    this.adicionar(indice, { texto, autor: 'usuario' });
    this.rascunho.set('');

    try {
      const { resposta } = await firstValueFrom(
        this.http.post<{ resposta: string }>('http://localhost:8000/mensagem', {
          mensagem: texto,
        }),
      );
      this.adicionar(indice, { texto: resposta, autor: 'ia' });
    } catch {
      this.erro.set(indice);
    } finally {
      this.enviando.set(null);
    }
  }

  private adicionar(indice: number, mensagem: Mensagem) {
    this.conversas.update(lista =>
      lista.map((mensagens, i) => i === indice ? [...mensagens, mensagem] : mensagens)
    );
    this.salvarHistorico();
  }

  private carregarHistorico() {
    try {
      const lista = JSON.parse(localStorage.getItem(chaveHistorico) ?? '[]');
      if (Array.isArray(lista) && lista.every(conversa =>
        Array.isArray(conversa) && conversa.length > 0 &&
        conversa.every(m => typeof m === 'string' ||
          (typeof m?.texto === 'string' && ['usuario', 'ia'].includes(m.autor)))
      )) {
        this.conversas.set(lista.map((conversa: (string | Mensagem)[]) =>
          conversa.map(m => typeof m === 'string' ? { texto: m, autor: 'usuario' } : m)
        ));
      }
    } catch {
      console.warn('Não foi possível carregar o histórico local.');
    }
  }

  private salvarHistorico() {
    try {
      localStorage.setItem(chaveHistorico, JSON.stringify(this.conversas()));
    } catch {
      console.warn('O histórico ficará disponível apenas nesta sessão.');
    }
  }
}
