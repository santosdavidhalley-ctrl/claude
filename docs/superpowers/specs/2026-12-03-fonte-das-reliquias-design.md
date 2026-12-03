# Fonte das Relíquias: site da loja (design)

Data: 2026-12-03. Pedido: site premium para a Fonte das Relíquias (camisas de time atuais e retrô, São Luís, MA),
reconstruindo a linguagem visual da referência "Hypectrl" (painel de vidro cinza), com o provador "VirtualFit",
animações de scroll no padrão 10k-websites (sem vídeo) e os botões liquid glass e metal.
O usuário pediu para não fazer perguntas desnecessárias: as decisões abaixo são escolhas conservadoras, marcadas como tal.

## Premissa
"Relíquia": toda camisa guarda um jogo. A loja é a fonte onde se encontram as antigas (retrô) e as de agora (atuais),
que um dia também viram relíquia. O site é uma vitrine que dá para comprar.

## Abordagens consideradas
1. **HTML, CSS e JS puros, pasta única, sem build (escolhida).** Igual ao projeto anterior do repositório (site-vercel.zip),
   publica na Vercel sem configuração, abre com dois cliques. Os componentes React (LiquidButton, MetalButton) foram
   portados para CSS puro com os mesmos valores de sombra, filtro SVG e transições.
2. Next.js + Tailwind + shadcn: aceitaria o componente TSX como está, mas exige build e Node, foge do fluxo atual do
   usuário e o prompt do VirtualFit pede JS puro sem bibliotecas.
3. Vite + React só para os botões: peso e complexidade sem ganho visual.

## Sistema visual
- Paleta (amostrada da referência e do logo): fundo externo #DFDFDF; painel cinza #C0C0C0 → #9C9C9C;
  vidro escuro rgba(70,70,72,.55); texto branco; destaque raro azul royal #1E6FE0 (destaques do Instagram) e azul marinho
  #012066 (fundo do logo). As camisas são a única cor saturada da página.
- Tipografia: Outfit 300 a 600 (a fonte da referência) para tudo; Big Shoulders Display 800/900 só para numerais e
  palavras fantasma (MANTO, anos do acervo). Desvio consciente: o VirtualFit pede Inter; uso Outfit para manter uma família só.
- Raio: painel 28px, cards 22 a 24px, pílulas 999px. Vidro: gradiente + backdrop-filter blur(22px) saturate(1.5).

## Estrutura (ordem)
1. **Vitrine (hero, reconstrução da referência):** painel de vidro em tela cheia, logo, navegação em pílula, botão
   WhatsApp (liquid glass) no lugar de "Log in", título de produto em 2 linhas, campo "Qual camisa você procura?" que abre
   o WhatsApp, miniaturas que levam ao provador, modelo de perfil no centro, card com as costas da camisa 10 e tamanhos
   P a XGG, coluna de 7 miniaturas (fotos reais da loja), rodapé interno.
2. **Acervo (jornada de scroll, sem vídeo):** seção fixa de ~520vh; a câmera atravessa um corredor de galeria em 3D CSS
   com as fotos reais da loja emolduradas nas paredes; contador de ano grande; legendas por faixa de scroll.
3. **Provador (VirtualFit):** arco de cards de vidro, modelo no centro, linha de scan que veste a camisa escolhida,
   abas, trilho de ferramentas, card de compra com tamanhos, cores do uniforme e botão Pedir. Roda vertical do mouse rola
   a página (desvio: no original ela gira o arco, o que prenderia o scroll); arrastar, setas, teclado e roda horizontal giram.
4. **Disponíveis:** grade editorial com as fotos reais do Instagram e filtro Retrôs/Atuais/Seleções.
5. **Como pedir:** 4 passos reais (escolha, tamanho, WhatsApp, entrega grátis) com linha que se desenha no scroll.
6. **No Instagram:** os destaques da loja (Disponíveis, Clientes, Feedbacks, Dúvidas, Clips, Lendas) como prova real,
   sem depoimentos inventados.
7. **Dúvidas:** perguntas frequentes com respostas que não prometem nada não confirmado.
8. **Pedido final:** formulário curto que monta a mensagem e abre o WhatsApp (botão metal).
9. **Rodapé.**

## Conteúdo e honestidade
- Dados reais (bio do Instagram): especialistas em camisas de time atuais e retrô, São Luís, MA, entrega grátis,
  contato por WhatsApp (wa.me/message/WOGRCMU2C3PYA1), @fontedasreliquiass.
- Preços: não conhecidos. Cada produto aceita preço em config.js; sem preço aparece "Consulte".
- Imagens do provador e do topo: geradas no Figma (modelo e camisas sem escudos nem marcas). Fotos do catálogo e do
  acervo: recortadas dos posts da loja (trocar pelos originais em alta resolução).
- Nomes de produto do catálogo vêm dos posts; marcados para confirmação.

## Fica para o construtor
Microcopy final, ajustes de faixa de scroll pelo teste de flick, contraste medido.
