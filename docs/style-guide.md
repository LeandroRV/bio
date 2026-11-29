# Guia de estilo

Estética inspirada nas Human Interface Guidelines da Apple (vidro fosco, cantos amplos, tipografia do sistema). Os tokens ficam em `src/index.css` (`@theme`) e as classes compartilhadas em `src/components/glass.js`.

## Atmosfera

A página tem só o tema claro: o modo escuro do sistema não altera o visual.

| Token                    | Valor                                              |
| ------------------------ | -------------------------------------------------- |
| Fundo                    | `#F5F5F7`                                          |
| Degradê ambiente         | manchas sky/violet/emerald a 20–25% com `blur-3xl` |
| Cartão (Liquid Glass)    | `bg-white/75`, borda `white/40`                    |
| Ação principal           | `#007AFF` (azul Apple)                             |
| Destaque WhatsApp/status | `#34C759` (verde iOS)                              |

Cartões: `rounded-3xl`, `backdrop-blur-2xl`, `backdrop-saturate-150`, sombra difusa e `hover:scale-[1.01]`. Animações respeitam `prefers-reduced-motion`.

## Tipografia

- Família: `-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', 'Helvetica Neue', sans-serif`
- Títulos com `tracking-tight`; nome em 30–36px semibold.
- Rótulos de seção: 13px, médio, cinza (`zinc-500`).
- Texto de apoio: 13–15px.

## Componentes

- **Pílulas** (stack, status): `rounded-full`, fundo `black/4`.
- **Ícones**: Lucide com `strokeWidth={1.75}`; GitHub, LinkedIn e Instagram usam os traços originais do Lucide em `BrandIcons.jsx`, porque o pacote v1 removeu ícones de marca.
- **Gaveta do Mural**: expande dentro do cartão (`grid-rows` 0fr → 1fr) e fica `inert` quando fechada.
- **Sheet de contato**: sobe da base no celular e centraliza no desktop; foco preso, Esc e clique fora fecham.

## Larguras de referência

Celular 375px e desktop 1200–1440px. O layout é uma grade de 6 colunas a partir de `md` e uma coluna abaixo disso.
