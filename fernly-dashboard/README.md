# Fernly Dashboard

Vite + React 19 + TypeScript + Tailwind CSS v4, organizado no padrão do shadcn/ui,
com o componente **Fernly — Project Management Dashboard with Kanban** (peça gratuita
da Code and Chill, via 21st.dev) integrado.

## Rodar

```bash
npm install
npm run dev      # desenvolvimento
npm run build    # typecheck + build em dist/
npm run preview  # serve o build
```

## Estrutura

```
components.json                         # config do shadcn (aliases @/components, @/lib/utils, @/components/ui)
src/
  index.css                             # Tailwind v4 + tokens do shadcn (background, foreground, border…)
  lib/utils.ts                          # helper cn() do shadcn
  components/
    ui/fernly-project-dashboard.tsx     # o componente, copiado sem alterações
    fernly-demo.tsx                     # o demo do prompt (segue a classe .dark do <html>)
  App.tsx                               # renderiza o demo
```

### Por que `components/ui`?

O CLI do shadcn (`npx shadcn add …`) instala componentes em `@/components/ui`, e os
componentes do ecossistema (21st.dev incluso) importam uns aos outros por esse caminho
(`@/components/ui/button`, etc.). Manter os primitivos de UI nessa pasta deixa os imports
estáveis, permite adicionar novos componentes pelo CLI sem ajustar caminhos e separa peças
reutilizáveis de componentes de página.

## Dependências do componente

- `motion` (antigo Framer Motion) — animações, `motion/react`
- `lucide-react` — ícones
- Fonte **Plus Jakarta Sans**, carregada do Google Fonts no `index.html`

Não há imagens: avatares são iniciais sobre cores, e os ícones de projeto são desenhados em CSS.

## Props

| Prop            | Tipo                  | Padrão           | O que faz                                              |
| --------------- | --------------------- | ---------------- | ------------------------------------------------------ |
| `accent`        | `string` (cor CSS)    | `#1d7347`        | Cor base; todos os tons derivam dela. Muda ao vivo em Settings › Appearance. |
| `workspaceName` | `string`              | `Fernly`         | Nome na sidebar e no e-mail do usuário.                |
| `userName`      | `string`              | `Noah Castell`   | Usuário logado (topo e dono de "My tasks").            |
| `theme`         | `"light" \| "dark"`   | `light`          | Tema inicial; depois o botão do topo e Settings controlam. |
| `className`     | `string`              | `""`             | Classes extras no elemento raiz.                       |

O estado (tarefas, projetos, equipe, timer) vive dentro do componente, com dados de exemplo;
não precisa de provider nem de store externa. Layout responsivo: sidebar a partir de 1024px,
barra de abas inferior no celular.

> O shadcn `init` não pôde rodar neste ambiente (o host ui.shadcn.com estava bloqueado pela
> rede), então `components.json`, `lib/utils.ts` e os tokens em `index.css` foram escritos à mão,
> com o mesmo conteúdo que o `init` gera. `npx shadcn add <componente>` funciona normalmente
> numa máquina com acesso à internet.
