# Fôlego · 10 carrosséis para o Instagram

Dez carrosséis (89 slides, 4:5, 2160 × 2700) com **conteúdo original da Fôlego**. Cada um reconstrói a
estrutura visual de uma das 10 referências enviadas, com a identidade da Fôlego: Laranja #FF5911,
preto, Branco Gelo e Cinza Areia, Climate Crisis nos títulos, Lato nos textos e o logotipo com asterisco.
Todos foram pensados para fazer a pessoa ver até o fim e clicar no **link da bio**.

| # | Carrossel | Referência | Gancho | CTA |
|---|---|---|---|---|
| 01 | IA no dia a dia | R9 agyweb | SEU CONCORRENTE JÁ USA IA. | diagnóstico de automação |
| 02 | Site que trabalha | R1 Nexora | SEU SITE TRABALHA OU SÓ EXISTE? | diagnóstico do site |
| 03 | Instagram que vende | R3 Design que vende | POSTAR TODO DIA OU POSTAR CERTO? | análise do perfil |
| 04 | Iceberg do marketing | R5 Comunico | ICEBERG DO SEU MARKETING | conversa gratuita |
| 05 | Site rápido | R8 wejustclick | POR QUE SEU SITE PRECISA SER RÁPIDO | teste de velocidade |
| 06 | Base digital | R4 Canlar laranja | CRESCER COMEÇA PELA BASE. | revisão da base digital |
| 07 | Marca lembrada | R2 lucknmore | SEU CONCORRENTE É PIOR. E VENDE MAIS. | conversa sobre posicionamento |
| 08 | Planilha × sistema | R7 Canlar amarelo | SUA EMPRESA JÁ PASSOU DA FASE DA PLANILHA? | conversa sobre sistema |
| 09 | Você tem 2 segundos | R6 geansone | VOCÊ TEM 2 SEGUNDOS. | análise do perfil |
| 10 | Google na sua cidade | R10 Elite Rankers | QUEM APARECE? | revisão do perfil no Google |

**Para postar:** `entrega/<carrossel>/carrossel-NN_slide-NN.jpg`, na ordem dos números. As legendas
prontas estão em `docs/04-legendas.md` e as pranchas de visão geral em `entrega/_pranchas/`.

> As ofertas dos CTAs (diagnóstico, análise, revisão gratuita) são sugestões: ajuste nos `textos.json`
> para o que a Fôlego realmente oferece.

## Pastas

```
carrosseis/NN-nome/
  conteudo/textos.json    ★ todos os textos do carrossel
  conteudo/imagens.json   ★ qual imagem vai em cada slide, com posição, tamanho e recorte
  imagens/                fotos e renders (trocáveis)
  estrutura/layouts.js    composição de cada slide (reconstruída da referência)
  estrutura/estilos.css   posições, tamanhos e cores daquele carrossel
  README.md               slide a slide: qual post da referência e o que foi mantido
motor/                    o que todos os carrosséis usam
  base.css                tokens da marca e componentes comuns (pílula, seta, tarja, grade…)
  montar.js               lê o conteúdo, monta os slides e confere margens e sobreposições
  carrossel.html          página que mostra um carrossel
  prancha.html            prancha 3 × 3
  exportar.js             gera os JPG, as pranchas e o relatório
assets/                   logotipo, asterisco, logotipo borrifado, fontes e ícones da Fôlego
ferramentas/              recortes, download de imagens, comparação com as referências
docs/                     análise das referências, plano de conteúdo, validação e legendas
entrega/                  ★ resultado final
```

## Como editar

**Texto:** abra `carrosseis/NN-*/conteudo/textos.json` e mude só o que está entre aspas.
`\n` quebra a linha · `*palavra*` laranja · `[palavra]` tarja · `{palavra}` vazada · `((palavra))` contornada · `**palavra**` negrito.
Se um título ficar largo demais, ele encolhe sozinho até 70% e o exportador avisa. Nesse caso, encurte o texto.

**Imagem:** coloque o arquivo em `carrosseis/NN-*/imagens/` e troque o `arquivo` em `conteudo/imagens.json`.
`x`, `y` e `largura` posicionam a imagem no slide de 1080 × 1350; `recorte` usa um pedaço dela (0 a 1);
`mistura` (`multiply`, `lighten`, `screen`) funde fundos lisos; `desvanecer` suaviza bordas; `girar` gira.
Para tirar o fundo liso de uma imagem: `python3 ferramentas/recortar-fundo.py entrada.jpg saida.png`.

## Como gerar as imagens

Precisa de Node 18+ e do Playwright com Chromium (`npm i -D playwright && npx playwright install chromium`).

```bash
node motor/exportar.js                          # tudo: 89 slides + 10 pranchas + relatório
node motor/exportar.js --c 03                   # só o carrossel 03
node motor/exportar.js --c 03 --slide 4 --escala 1   # rascunho rápido de um slide
node motor/exportar.js --servir                 # pré-visualizar: http://localhost:4322/motor/carrossel.html?c=03-instagram-vende
```

## Origem dos elementos

- **Identidade:** "A construção da nossa marca", direção Fôlego (rodada 3). O logotipo e o asterisco foram exportados do código daquela página; o logotipo borrifado do carrossel 07 é o mesmo vetor com filtro de ruído.
- **Fotos e renders:** gerados com o Figma AI no arquivo "Fôlego — Carrossel Custo Invisível", no papel e enquadramento de cada post da referência. Nenhuma imagem das referências foi usada.
- **Gráficos, telas, grades, arcos, faixas e ícones:** HTML, CSS e SVG.
- **Números:** a única estatística citada (abandono acima de 3 s no celular) é do Google; os demais são exemplos.
