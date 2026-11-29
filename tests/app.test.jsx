import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { render, screen, within, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../src/App.jsx';
import { createMemoryStore } from '../src/memory-store.js';

const iso = (secondsAgo) => new Date(Date.now() - secondsAgo * 1000).toISOString();

function setup(options = {}) {
  const store = createMemoryStore({
    counters: { github: 12, linkedin: 0, instagram: 1, whatsapp: 1 },
    posts: [
      {
        id: 'p1',
        name: '<img src=x onerror=alert(1)>',
        message: '<script>x()</script>',
        created_at: iso(7200),
      },
    ],
    ...options,
  });
  const user = userEvent.setup();
  const view = render(<App store={store} />);
  return { store, user, ...view };
}

let alertSpy;
beforeEach(() => {
  alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});
  document.documentElement.classList.remove('dark');
  localStorage.clear();
});
afterEach(() => {
  vi.restoreAllMocks();
});

describe('conteúdo', () => {
  test('mostra todo o conteúdo do perfil', async () => {
    setup();
    for (const text of [
      'Disponível para projetos',
      'Leandro Ribeiro Vieira',
      'Analista de Sistemas · Engenheiro de Software',
      'Florianópolis · SC',
      'construindo sistemas que desconectam pessoas de processos.',
      'SQL Server',
      'Azure DevOps',
      'REST APIs',
      '@LeandroRV',
      'leandro-ribeiro-vieira',
      '@lrv_leandro',
      'Enviar mensagem',
    ]) {
      expect(screen.getAllByText(text).length).toBeGreaterThan(0);
    }
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Leandro Ribeiro Vieira');
    expect(screen.getByAltText('Foto de Leandro Ribeiro Vieira').getAttribute('src')).toBe(
      '/assets/images/avatar-leandro.jpg',
    );
    await screen.findByText('12');
  });

  test('recado com HTML malicioso aparece como texto', async () => {
    const { container } = setup();
    expect(await screen.findByText('<script>x()</script>')).toBeTruthy();
    expect(screen.getByText('<img src=x onerror=alert(1)>')).toBeTruthy();
    expect(container.querySelectorAll('ul[aria-label="Recados"] img, script').length).toBe(0);
  });

  test('mural vazio mostra o estado vazio', async () => {
    setup({ posts: [] });
    expect(await screen.findByText('Nenhum recado ainda. Seja o primeiro!')).toBeTruthy();
  });
});

describe('mural', () => {
  test('a gaveta começa fechada e inerte, e abre com o aviso dos 60 segundos', async () => {
    const { user } = setup();
    const toggle = screen.getByRole('button', { name: /deixar recado/i });
    const drawer = document.getElementById(toggle.getAttribute('aria-controls'));
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(drawer.hasAttribute('inert')).toBe(true);
    await user.click(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(drawer.hasAttribute('inert')).toBe(false);
    expect(
      within(drawer).getByText('Você terá 60 segundos para deletar após publicar.'),
    ).toBeTruthy();
  });

  test('campos vazios mostram alerta', async () => {
    const { user } = setup();
    await user.click(screen.getByRole('button', { name: /deixar recado/i }));
    await user.click(screen.getByRole('button', { name: 'Publicar recado' }));
    expect(alertSpy).toHaveBeenCalledWith('Preencha nome e recado antes de publicar.');
  });

  test('publicar mostra o recado, limpa, fecha a gaveta e oferece deletar por 60s', async () => {
    const { user } = setup();
    await user.click(screen.getByRole('button', { name: /deixar recado/i }));
    await user.type(screen.getByLabelText('Seu nome'), 'Leo');
    await user.type(screen.getByLabelText('Seu recado'), 'Ótimo portfólio!');
    await user.click(screen.getByRole('button', { name: 'Publicar recado' }));

    expect(await screen.findByText('Ótimo portfólio!')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Deletar (60s)' })).toBeTruthy();
    expect(screen.getByLabelText('Seu nome').value).toBe('');
    expect(
      screen.getByRole('button', { name: /deixar recado/i }).getAttribute('aria-expanded'),
    ).toBe('false');
  });

  test('deletar dentro da janela remove o recado', async () => {
    const { user } = setup();
    await user.click(screen.getByRole('button', { name: /deixar recado/i }));
    await user.type(screen.getByLabelText('Seu nome'), 'Leo');
    await user.type(screen.getByLabelText('Seu recado'), 'vou apagar');
    await user.click(screen.getByRole('button', { name: 'Publicar recado' }));
    await user.click(await screen.findByRole('button', { name: /^Deletar/ }));
    await waitFor(() => expect(screen.queryByText('vou apagar')).toBeNull());
    expect(alertSpy).not.toHaveBeenCalled();
  });

  test('janela expirada no servidor: alerta, recado fica e o botão some', async () => {
    const { user } = setup({ retractWindowMs: 0 });
    await user.click(screen.getByRole('button', { name: /deixar recado/i }));
    await user.type(screen.getByLabelText('Seu nome'), 'Leo');
    await user.type(screen.getByLabelText('Seu recado'), 'fica');
    await user.click(screen.getByRole('button', { name: 'Publicar recado' }));
    await user.click(await screen.findByRole('button', { name: /^Deletar/ }));
    await waitFor(() => expect(alertSpy).toHaveBeenCalledWith('Tempo esgotado para deletar.'));
    expect(screen.getByText('fica')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /^Deletar/ })).toBeNull();
  });

  test('falha ao publicar mostra alerta e mantém os campos', async () => {
    const { user, store } = setup();
    store.failOn('guestbook.insert');
    await user.click(screen.getByRole('button', { name: /deixar recado/i }));
    await user.type(screen.getByLabelText('Seu nome'), 'Leo');
    await user.type(screen.getByLabelText('Seu recado'), 'falha');
    await user.click(screen.getByRole('button', { name: 'Publicar recado' }));
    await waitFor(() =>
      expect(alertSpy).toHaveBeenCalledWith('Erro ao publicar. Tente novamente.'),
    );
    expect(screen.getByLabelText('Seu recado').value).toBe('falha');
  });
});

describe('contadores', () => {
  test('clique soma 1 e reverte se o banco falhar', async () => {
    const { store } = setup();
    const link = screen.getByRole('link', { name: /GitHub/ });
    const count = () => document.getElementById('count-github').textContent;
    await waitFor(() => expect(count()).toBe('12'));

    link.addEventListener('click', (e) => e.preventDefault());
    fireEvent.click(link);
    await waitFor(() => expect(count()).toBe('13'));

    store.failOn('counters.increment');
    fireEvent.click(link);
    await waitFor(() => expect(count()).toBe('13'));
  });

  test('WhatsApp tem destaque verde e todos abrem em nova aba com seta', () => {
    setup();
    const links = screen.getAllByRole('link');
    expect(links).toHaveLength(4);
    links.forEach((a) => {
      expect(a.getAttribute('target')).toBe('_blank');
      expect(a.getAttribute('rel')).toContain('noopener');
    });
    expect(screen.getByRole('link', { name: /WhatsApp/ }).className).toContain('bg-ios-green');
  });
});

describe('sheet de contato', () => {
  const open = async (user) => {
    await user.click(screen.getByRole('button', { name: 'Enviar mensagem' }));
    return screen.getByRole('dialog', { name: 'Formulário de contato' });
  };

  test('abre com foco no nome, fecha com Esc e devolve o foco', async () => {
    const { user } = setup();
    const trigger = screen.getByRole('button', { name: 'Enviar mensagem' });
    const dialog = await open(user);
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(document.activeElement).toBe(within(dialog).getByLabelText('Seu nome'));
    expect(document.body.style.overflow).toBe('hidden');
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(trigger);
    expect(document.body.style.overflow).toBe('');
  });

  test('o foco fica preso dentro do sheet', async () => {
    const { user } = setup();
    const dialog = await open(user);
    const close = within(dialog).getByRole('button', { name: 'Fechar' });
    const submit = within(dialog).getByRole('button', { name: 'Enviar mensagem' });
    submit.focus();
    await user.tab();
    expect(document.activeElement).toBe(close);
    await user.tab({ shift: true });
    expect(document.activeElement).toBe(submit);
  });

  test('validação, envio com sucesso e limpeza dos campos', async () => {
    const { user, store } = setup();
    const dialog = await open(user);
    const submit = within(dialog).getByRole('button', { name: 'Enviar mensagem' });
    await user.click(submit);
    expect(within(dialog).getByRole('status').textContent).toBe('Preencha todos os campos.');

    await user.type(within(dialog).getByLabelText('Seu nome'), ' Ana ');
    await user.type(within(dialog).getByLabelText('Seu e-mail'), 'ana@exemplo.com');
    await user.type(within(dialog).getByLabelText('Sua mensagem'), 'Olá!');
    await user.click(submit);

    await waitFor(() =>
      expect(within(dialog).getByRole('status').textContent).toBe(
        'Mensagem enviada! Responderei em breve.',
      ),
    );
    expect(store.contact.messages).toEqual([
      { name: 'Ana', email: 'ana@exemplo.com', message: 'Olá!' },
    ]);
    expect(within(dialog).getByLabelText('Seu nome').value).toBe('');
  });

  test('falha no envio mostra erro e mantém os campos', async () => {
    const { user, store } = setup();
    store.failOn('contact.insert');
    const dialog = await open(user);
    await user.type(within(dialog).getByLabelText('Seu nome'), 'Ana');
    await user.type(within(dialog).getByLabelText('Seu e-mail'), 'a@b.co');
    await user.type(within(dialog).getByLabelText('Sua mensagem'), 'm');
    await user.click(within(dialog).getByRole('button', { name: 'Enviar mensagem' }));
    await waitFor(() =>
      expect(within(dialog).getByRole('status').textContent).toBe(
        'Erro ao enviar. Tente novamente.',
      ),
    );
    expect(within(dialog).getByLabelText('Seu nome').value).toBe('Ana');
  });

  test('clicar fora fecha o sheet', async () => {
    const { user } = setup();
    const dialog = await open(user);
    fireEvent.click(dialog.previousElementSibling);
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

describe('tema', () => {
  test('alterna claro e escuro e lembra a escolha', async () => {
    const { user } = setup();
    await user.click(screen.getByRole('button', { name: 'Ativar modo escuro' }));
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(localStorage.getItem('theme')).toBe('dark');
    await user.click(screen.getByRole('button', { name: 'Ativar modo claro' }));
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(localStorage.getItem('theme')).toBe('light');
  });
});
