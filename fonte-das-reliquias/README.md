# Fonte das Relíquias: site

Site de uma página para a Fonte das Relíquias, loja de camisas de time atuais e retrôs em São Luís, MA (Instagram [@fontedasreliquiass](https://www.instagram.com/fontedasreliquiass/)).

HTML, CSS e JavaScript puros. Sem build, sem dependências. Abre direto no navegador e publica na Vercel como site estático.

## O que tem na página

1. **Vitrine**: a reconstrução da referência (painel de vidro cinza, navegação em pílula, título à esquerda, modelo de perfil no centro, card escuro com os tamanhos na vertical, trilho de miniaturas à direita). Mostra a camisa em destaque do `config.js`.
2. **Acervo**: um corredor de galeria em 3D que anda conforme a pessoa rola a página. As molduras usam as fotos reais da loja, e o ano no canto acompanha a caminhada (1999 até 2026). Sem vídeo, só animação.
3. **Provador**: o arco VirtualFit. Cards de vidro em volta do modelo, troca de camisa com a linha de scan, abas, trilho, card de compra e cursor de vidro.
4. **Disponíveis**: catálogo com filtros (retrôs, atuais, seleções). Cada foto tem o botão "Pedir no WhatsApp".
5. **Como pedir**: quatro passos. A linha entre eles se desenha com o scroll.
6. **Instagram**: os destaques reais do perfil (Disponíveis, Clientes, Feedbacks, Dúvidas, Clips, Lendas, Raspadinha).
7. **Dúvidas**: perguntas frequentes.
8. **Pedido**: formulário que monta a mensagem para o WhatsApp.

Os botões com efeito de vidro líquido (`LiquidButton`) e metal (`MetalButton`) vêm do componente `liquid-glass-button.tsx`, portado para CSS puro em `components/ui/buttons.css`. Estão no botão WhatsApp do topo, no "Pedir no WhatsApp" do card, no fim do acervo, no "Pedir" do provador, no botão do Instagram e no envio do pedido.

## Arquivos

```
fonte-das-reliquias/
  index.html               estrutura da página
  style.css                todo o visual
  main.js                  vitrine, acervo, catálogo, passos, dúvidas, pedido
  provador.js              o arco VirtualFit
  config.js                O ARQUIVO QUE VOCÊ EDITA (WhatsApp, produtos, preços)
  components/ui/buttons.css  LiquidButton e MetalButton
  favicon.svg
  vercel.json              cabeçalhos e cache
  assets/
    vitrine/               modelo de perfil, versão desfocada, costas da camisa 10
    provador/              vestiário, 5 figuras do modelo, 6 camisas (a camisa-6, azul, fica de reserva)
    acervo/                fotos da loja (recortes dos posts do Instagram) + miniaturas
```

## Como editar

Quase tudo muda no `config.js`, sem mexer no resto:

- **WhatsApp com mensagem pronta**: preencha `whatsapp.telefone` com país + DDD, só números (ex.: `"5598999999999"`). Com o número, cada botão abre a conversa já com a camisa e o tamanho escritos. Sem o número, o site usa o link da bio (`wa.me/message/WOGRCMU2C3PYA1`) e copia a mensagem para a pessoa colar.
- **Preços**: troque `preco: null` por um número (ex.: `preco: 189.9`). Com `null`, aparece "Consulte".
- **Camisa em destaque** (topo): bloco `destaque`.
- **Catálogo**: lista `catalogo`. Cada item usa a foto `assets/acervo/<id>.webp` (640 x 800 px). Para incluir uma camisa nova, adicione a foto com esse nome e uma linha na lista.
- **Provador**: lista `provador`. Cada item aponta para `assets/provador/modelo-N.webp` (330 x 864 px, fundo transparente) e `camisa-N.webp` (480 x 480 px, fundo transparente).
- **Aviso das imagens**: `avisoImagens`. Quando as ilustrações forem trocadas por fotos reais, deixe `""`.
- **Crédito no rodapé**: `desenvolvedor`.

## Ver no computador

Na pasta `fonte-das-reliquias`:

```
python3 -m http.server 8000
```

e abra `http://localhost:8000`.

## Publicar na Vercel

1. Na Vercel, **Add New > Project** e importe este repositório.
2. **Root Directory**: `fonte-das-reliquias`.
3. **Framework Preset**: Other. Sem comando de build, sem pasta de saída.
4. Deploy.

Depois que o site tiver endereço, complete as três linhas marcadas com `DEPLOY STEP` no `<head>` do `index.html` (`og:url`, `og:image` e `canonical`). A imagem de compartilhamento ainda não existe: um print da vitrine em 1200 x 630 px serve.

## O que é real e o que precisa de confirmação

**Real (do Instagram da loja):** nome, cidade, a frase "especialistas em camisas de time, atuais e retrôs", entrega grátis, o link do WhatsApp da bio, os destaques do perfil e as fotos do acervo e do catálogo.

**Confirmar com a loja** (marcado como `CONFIRMAR` no `config.js`):
- se as camisas do catálogo ainda estão em estoque, e os nomes e temporadas;
- se a Flamengo 1981 do destaque está disponível;
- os tamanhos (o site oferece P, M, G, GG e XGG);
- o número do WhatsApp, para a mensagem sair pronta;
- os preços.

O site não inventa depoimento, nota ou número de clientes. A prova social é o próprio Instagram.

## Sobre as imagens

- **Vitrine e provador**: ilustrações geradas por IA no Figma. As camisas não têm escudo, patrocinador nem logotipo de marca, de propósito. O rodapé avisa que são ilustrações (texto em `avisoImagens`).
- **Acervo e catálogo**: recortes das fotos publicadas no Instagram da loja.

## Diferenças em relação às especificações

Decisões tomadas para encaixar as referências numa loja de camisas brasileira:

- **Vitrine**: a composição, as proporções e o material seguem a referência. Os textos foram trocados pelos da loja, e o botão "Log in" virou "WhatsApp" (a loja vende pela conversa). Abaixo de 900 px a composição empilha.
- **Tipografia**: Outfit no texto e Big Shoulders Display nos números e na palavra fantasma, no lugar do Inter da especificação VirtualFit, para ficar com cara de numeração de camisa.
- **Provador**:
  - imagens separadas por camisa, em vez de uma folha única;
  - a palavra fantasma é "MANTO", não "FIT";
  - o provador é uma seção no meio da página, não uma tela inteira. Por isso a roda vertical do mouse rola a página, e só a roda horizontal (trackpad), o arrasto, as setas e os cliques giram o arco;
  - as abas (Todas, Retrôs, Seleções) dão a volta completa como na especificação e param na primeira camisa da categoria, esmaecendo as outras;
  - tamanhos P a XGG, preço "Consulte" e um botão "Pedir" a mais no card de compra;
  - as bolinhas de cor mostram as cores do uniforme e não entram na mensagem do pedido;
  - no tablet em pé, o arco usa a escala do celular.
- **Acervo**: no celular, no tablet em pé, em telas muito baixas, com economia de dados ou com movimento reduzido, o corredor 3D vira uma parede de quadros parada, com o mesmo conteúdo.

## Acessibilidade e movimento

- Com "reduzir movimento" ligado no sistema, tudo aparece no estado final: o acervo fica parado, o provador troca a camisa sem scan e os textos trocam sem rolar.
- Foco visível no teclado. O provador responde às setas, e os tamanhos funcionam como grupo de opções com setas.
- As animações pausam quando a aba do navegador não está visível.

## Verificação feita

Testado no Chromium (Playwright):
- larguras 1920, 1440, 1366, 1280, 1024, 768 e 375 px, sem rolagem horizontal e sem erro no console;
- corredor do acervo em seis pontos do scroll; versão parada no celular, no tablet e com movimento reduzido;
- provador: seta, teclado, abas, arrasto e scan da troca;
- busca (camisa encontrada leva ao catálogo; não encontrada leva ao pedido), filtros, validação do formulário, mensagem do WhatsApp com e sem número e cópia para a área de transferência.

Não testado: Safari e Firefox de verdade, celular físico e velocidade numa conexão real. O efeito de distorção do vidro líquido só aparece no Chrome e no Edge; nos outros navegadores o botão fica com o desfoque simples.
