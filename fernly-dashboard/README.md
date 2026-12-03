# Fôlego · Painel

Painel de operação da agência Fôlego: clientes e contratos, quadro de tarefas, agenda,
cronômetro de horas, equipe e análises. Feito em Vite + React 19 + TypeScript +
Tailwind CSS v4, no padrão de pastas do shadcn/ui, a partir do componente **Fernly**
(Code and Chill, via 21st.dev), redesenhado com a identidade da Fôlego.

Publicado como artefato no claude.ai, com banco compartilhado: todo mundo que tem acesso
ao artefato vê os mesmos dados, ao vivo.

## Rodar

```bash
npm install
npm run dev      # desenvolvimento (dados ficam no navegador)
npm run build    # typecheck + build em dist/
npm run preview  # serve o build
```

Fora do claude.ai o painel roda em **modo local**: os dados ficam no `localStorage`
(`folego:v1:*`). Dentro do artefato ele usa o banco do artefato (`claude.use("db")`).
Use Ajustes › Dados › Copiar backup para levar dados de um para o outro.

## Páginas

| Página     | O que faz |
| ---------- | --------- |
| Painel     | Primeiros passos, clientes ativos e receita, em produção, com o cliente, atrasadas, ritmo da semana, próximo compromisso (com reunião cronometrada), equipe agora, andamento e cronômetro. |
| Tarefas    | Quadro A fazer / Em produção / Com o cliente / Entregue, com arrastar e soltar, filtros (minhas, urgentes, semana, atrasadas, por cliente), checklist e notas. |
| Agenda     | Mês com reuniões, captações, publicações, revisões e os prazos das tarefas. |
| Clientes   | Plano (Fôlego 12 meses, mensal, avulso), mensalidade, mês do contrato, revisões trimestrais, renovações em 60 dias, receita recorrente vs. meta. |
| Análises   | Entregas no mês, horas, % no prazo, tempo médio, entregas por semana, horas por cliente, mapa de constância, entregas por serviço, ranking da equipe, registros de horas, CSV para planilha. |
| Equipe     | Carga de cada pessoa, o que está fazendo agora, entregas e horas do mês, “Sou eu” para ligar a conta. |
| Ajustes    | Perfil, metas da agência e início da semana, avisos do sino, tema claro/escuro, backup, importação e limpeza. |
| Ajuda      | Perguntas frequentes, atalhos de teclado e canais da Fôlego. |

Atalhos: `/` busca, `N` nova tarefa, `C` novo cliente, `A` agendar, `T` tema, `1`–`8` páginas.

## Estrutura

```
src/
  lib/folego/
    types.ts         # modelo: Member, Client, Task, CalEvent, TimeEntry, Activity, Workspace
    format.ts        # datas e moeda pt-BR, rótulos, contrato e receita
    normalize.ts     # valida cada linha vinda do banco compartilhado
    store.ts         # banco do artefato ou localStorage, com a mesma interface
  components/
    ui/folego-dashboard.tsx      # componente principal (estado, ações, cronômetro, atalhos)
    folego/                      # páginas, diálogos, barra lateral, cabeçalho, estilos, logo
    ui/fernly-project-dashboard.tsx  # componente original, mantido como referência
  assets/folego/     # logos oficiais (SVG) gerados pelo artefato da marca
```

## Identidade

- Cores: Laranja Fôlego `#FF5911`, Preto `#1E1E1E`, Branco Gelo `#F6F6F6`, Cinza Areia `#E5E5DA`
- Fontes: Climate Crisis nos títulos, Lato no texto (Google Fonts, no `index.html`)
- Logo: letras de carimbo com o asterisco de oito braços no lugar do último O

## Dados e acesso

- Coleções: `members`, `clients`, `tasks`, `events`, `time`, `activity`, `config`
- Regras padrão do banco: quem tem acesso ao artefato lê; quem tem permissão de edição escreve.
- Preferências pessoais (tema, “quem sou eu”, avisos, cronômetro) ficam no navegador.

> O `shadcn init` não pôde rodar neste ambiente (ui.shadcn.com bloqueado pela rede), então
> `components.json`, `lib/utils.ts` e os tokens em `index.css` foram escritos à mão, com o
> mesmo conteúdo que o `init` gera.
