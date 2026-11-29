# bio

Portfólio pessoal de Leandro Ribeiro Vieira em React, Vite e Tailwind CSS, com visual no estilo das Human Interface Guidelines da Apple (Liquid Glass, temas claro e escuro). O Supabase guarda o mural de recados, o formulário de contato e os contadores de cliques.

## Estrutura

```
index.html                 entrada do Vite (aplica o tema antes da primeira pintura)
public/assets/images/      avatar e favicon
docs/style-guide.md        tokens e padrões visuais
src/main.jsx               cria o cliente PostgREST do Supabase e monta o App
src/App.jsx                layout em bento grid e estado do sheet de contato
src/components/            Hero, StackCard, Socials, ContactCard, ContactSheet, Guestbook, ThemeToggle
src/store.js               adapter Supabase (mural, contadores, contato)
src/memory-store.js        adapter em memória com a mesma interface, para testes
src/guestbook.js           Mural: listar, publicar e retirar (janela de 60 s)
src/counters.js            Contador de cliques, otimista e com reversão em falha
tests/                     Vitest + Testing Library (jsdom)
```

Os módulos de regra (`guestbook`, `counters`) e os componentes recebem o store por parâmetro, então os testes rodam sem rede contra o `memory-store`.

## Desenvolvimento

```bash
npm install
npm run dev        # servidor de desenvolvimento
npm run build      # gera dist/
npm run preview    # serve o build
npm run lint       # ESLint
npm run format     # Prettier
npm test           # Vitest
```

## Deploy

A Vercel usa `vercel.json`: `npm ci`, `npm run build` e publica `dist/`. Um merge na `main` publica em produção.

## Supabase

Tabelas: `guestbook`, `contact_messages`, `click_counters`; função RPC `increment_click`.

A chave `anon` em `src/config.js` é pública por design e não é um segredo. A proteção dos dados vem das políticas RLS:

- `guestbook`: leitura e inserção públicas; exclusão pública só enquanto `created_at > now() - 1 min`. Quando a janela acaba, o Supabase devolve sucesso com zero linhas, e por isso `store.guestbook.remove` conta as linhas apagadas.
- `contact_messages`: inserção pública; leitura e exclusão só para usuários autenticados.
- `click_counters`: leitura pública; o incremento passa pela função `increment_click` (SECURITY DEFINER).
