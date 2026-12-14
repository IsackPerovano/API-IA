import { afterNextRender, afterRenderEffect, Component, computed, ElementRef, signal, viewChild } from '@angular/core';
import { RouterOutlet } from '@angular/router';

const chaveHistorico = 'ponto-ia.conversas';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  sidebarOpen = signal(false);
  rascunho = signal('');
  conversas = signal<string[][]>([]);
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

  aoPressionarTecla(evento: KeyboardEvent) {
    if (evento.key !== 'Enter' || evento.shiftKey || evento.isComposing) return;

    evento.preventDefault();
    const texto = this.rascunho().trim();
    if (!texto) return;

    const indice = this.indiceAtivo();
    if (indice === null) {
      this.conversas.update(lista => [[texto], ...lista]);
      this.indiceAtivo.set(0);
    } else {
      this.conversas.update(lista =>
        lista.map((mensagens, i) => i === indice ? [...mensagens, texto] : mensagens)
      );
    }

    this.rascunho.set('');
    this.salvarHistorico();
  }

  private carregarHistorico() {
    try {
      const lista = JSON.parse(localStorage.getItem(chaveHistorico) ?? '[]');
      if (Array.isArray(lista) && lista.every(conversa =>
        Array.isArray(conversa) && conversa.length > 0 &&
        conversa.every(texto => typeof texto === 'string')
      )) {
        this.conversas.set(lista);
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


// try{
//       const req = await fetch("https://calculadora-dosimetria-penal.onrender.com/server.php", {
//       method: "POST",
//       headers: {'Content-Type': 'application/json'},
//       body: JSON.stringify(obj),
//     });
//     if (!req.ok) {throw new Error(`Erro na resposta do servidor: ${req.status}`)}