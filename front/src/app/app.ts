import {
  afterNextRender,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  signal,
  viewChild,
} from '@angular/core';
import { RouterOutlet } from '@angular/router';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface Conversation {
  id: number;
  title: string;
  messages: Message[];
  pending: boolean;
  error?: string;
}

@Component({
  imports: [RouterOutlet],
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  private readonly injector = inject(Injector);
  private readonly bottom = viewChild<ElementRef<HTMLElement>>('bottom');
  private nextId = 1;

  protected readonly suggestions = [
    { icon: '✎', title: 'Escrever melhor', prompt: 'Me ajude a escrever um e-mail profissional.' },
    {
      icon: '↗',
      title: 'Aprender algo novo',
      prompt: 'Explique inteligência artificial com um exemplo do dia a dia.',
    },
    {
      icon: '✳',
      title: 'Explorar ideias',
      prompt: 'Me ajude a pensar em ideias para um projeto pessoal.',
    },
  ];

  protected readonly conversations = signal<Conversation[]>([]);
  protected readonly activeId = signal<number | null>(null);
  protected readonly active = computed(() =>
    this.conversations().find(({ id }) => id === this.activeId()),
  );
  protected readonly draft = signal('');
  protected readonly sidebarOpen = signal(false);

  protected selectConversation(id: number | null): void {
    this.activeId.set(id);
    this.draft.set('');
    this.sidebarOpen.set(false);
    this.scrollToBottom();
  }

  protected handleEnter(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      void this.send();
    }
  }

  protected async send(): Promise<void> {
    const content = this.draft().trim();
    const current = this.active();
    if (!content || current?.pending || current?.error) return;

    const messages: Message[] = [...(current?.messages ?? []), { role: 'user', content }];
    const id = current?.id ?? this.nextId++;

    if (current) {
      this.updateConversation(id, { messages });
    } else {
      this.conversations.update((items) => [
        { id, messages, title: content.replace(/\s+/g, ' '), pending: false },
        ...items,
      ]);
      this.activeId.set(id);
    }

    this.draft.set('');
    await this.requestReply(id, messages);
  }

  protected retry(): void {
    const current = this.active();
    if (current?.error && !current.pending) {
      void this.requestReply(current.id, current.messages);
    }
  }

  private async requestReply(id: number, messages: Message[]): Promise<void> {
    this.updateConversation(id, { pending: true, error: undefined });
    this.scrollToBottom();

    try {
      const endpoint = new URL('/chat', window.location.origin);
      endpoint.port = '8000';
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages }),
      });
      if (!response.ok) throw new Error('Chat request failed');

      const { reply } = await response.json();
      if (typeof reply !== 'string' || !reply.trim()) throw new Error('Empty reply');
      this.updateConversation(id, {
        messages: [...messages, { role: 'assistant', content: reply }],
      });
    } catch {
      this.updateConversation(id, {
        error: 'Não foi possível receber uma resposta. Tente novamente.',
      });
    } finally {
      this.updateConversation(id, { pending: false });
      if (this.activeId() === id) this.scrollToBottom();
    }
  }

  private updateConversation(id: number, changes: Partial<Conversation>): void {
    this.conversations.update((items) =>
      items.map((item) => (item.id === id ? { ...item, ...changes } : item)),
    );
  }

  private scrollToBottom(): void {
    afterNextRender(() => this.bottom()?.nativeElement.scrollIntoView({ block: 'end' }), {
      injector: this.injector,
    });
  }
}
