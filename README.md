# bio

Portfólio pessoal de Leandro Ribeiro Vieira em React, Vite e Tailwind CSS, com visual no estilo das Human Interface Guidelines da Apple (Liquid Glass, tema claro). O Supabase guarda o mural de recados, o formulário de contato e os contadores de cliques.

## Estrutura

```
index.html                 entrada do Vite
public/assets/images/      avatar e favicon
docs/style-guide.md        tokens e padrões visuais
src/main.jsx               cria o cliente PostgREST do Supabase e monta o App
src/App.jsx                layout em bento grid e estado do sheet de contato
src/components/            Hero, StackCard, Socials, ContactCard, ContactSheet, Guestbook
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

O site é publicado em dois lugares a partir da `main`:

- **Vercel** (https://bio-ebon-three.vercel.app): `vercel.json` roda `npm ci`, `npm run build` e publica `dist/` na raiz.
- **GitHub Pages** (https://leandrorv.github.io/bio/): o workflow `.github/workflows/pages.yml` roda lint, formatação, testes e o build com `BASE_PATH=/bio/`, e publica `dist/`. Em Settings → Pages, a origem precisa ser **GitHub Actions**.

O mesmo workflow roda os testes em cada pull request, sem publicar.

## Manter o Supabase ativo

O plano gratuito do Supabase pausa o projeto depois de cerca de 7 dias sem atividade, e aí o mural, os contadores e o contato param de funcionar. O workflow `.github/workflows/keepalive.yml` evita isso:

- **Onde roda:** no GitHub Actions, a partir da `main`, sem nada instalado na sua máquina.
- **Quando:** a cada 3 dias, às 12:17 UTC.
- **O que faz:** `scripts/keepalive.mjs` lê uma linha de `click_counters` com a chave pública. É só leitura: não altera contadores nem dados.
- **Se falhar** (projeto pausado ou fora do ar): o run fica vermelho e o GitHub avisa por e-mail. Restaure o projeto em https://supabase.com/dashboard.

Para rodar na hora: aba **Actions** → **Manter Supabase ativo** → **Run workflow**. Localmente: `npm run keepalive`.

O GitHub desativa workflows agendados de repositórios públicos depois de 60 dias sem commits. Se isso acontecer, ele avisa por e-mail; reative em **Actions** → **Manter Supabase ativo** → **Enable workflow**.

## Supabase

Tabelas: `guestbook`, `contact_messages`, `click_counters`; função RPC `increment_click`.

A chave `anon` em `src/config.js` é pública por design e não é um segredo. A proteção dos dados vem das políticas RLS:

- `guestbook`: leitura e inserção públicas; exclusão pública só enquanto `created_at > now() - 1 min`. Quando a janela acaba, o Supabase devolve sucesso com zero linhas, e por isso `store.guestbook.remove` conta as linhas apagadas.
- `contact_messages`: inserção pública; leitura e exclusão só para usuários autenticados.
- `click_counters`: leitura pública; o incremento passa pela função `increment_click` (SECURITY DEFINER).
