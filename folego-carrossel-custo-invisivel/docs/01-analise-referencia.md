# Engenharia reversa da referência

Referência: prancha "VISUAL · WEB AGENCY" (@RY8STUDIO) com nove posts 4:5 da agência D.CREW.
A prancha tem 736 × 920 px; cada post, cerca de 192 × 240 px, com 6 px de espaço entre eles.
Todas as medidas abaixo foram tiradas dos posts ampliados e convertidas para o slide final de
**1080 × 1350** (fator 5,625). O arquivo da referência não está neste repositório: é trabalho de
terceiros e traz logos de outras marcas.

## 1. Sistema que se repete em todos os posts

| Elemento | Medida na referência | Como ficou na Fôlego |
|---|---|---|
| Formato | 4:5 (192 × 240) | 1080 × 1350, exportado em 2160 × 2700 |
| Margem lateral | ≈ 7% da largura | 76 px |
| Faixa de rótulos | logo à esquerda, categoria à direita, centro a ≈ 77 px do topo | `top: 62px`, altura 30 px |
| Logo | palavra pequena, ≈ 17 px de altura | logotipo Fôlego (asterisco no lugar do O), 26 px |
| Rótulo | minúsculo, grotesca leve | Lato 700, 15 px, caixa alta, espaçamento .16em (estilo de rótulo da marca) |
| Título | grotesca regular, caixa alta, 2 a 4 linhas, entrelinha ≈ 1,0 | Climate Crisis, caixa alta, entrelinha 1,04 |
| Destaque | palavras em laranja dentro do título branco ou preto | `*palavra*` no texto vira laranja Fôlego |
| Texto de apoio | grotesca leve, cinza, ≈ 40% do tamanho do título | Lato 400, cinza suave (#56564F no claro, #8E8E86 no escuro) |
| Paleta | preto puro no fundo, branco, laranja ≈ #FF7313 | fundo dos slides escuros em preto puro (#000), como na referência; Laranja Fôlego #FF5911, Branco Gelo #F6F6F6 e Cinza Areia #E5E5DA; o Preto #1E1E1E da marca fica para textos e detalhes |
| Objeto principal | um só por post, grande, no centro (render 3D ou foto em tom laranja) | mantido, com objetos novos ligados ao tema |
| Textura de fundo | grade quadrada, malha ondulada, linhas finas com cruzes, brilho laranja | todas redesenhadas em vetor (`ferramentas/gerar-graficos.py`) ou CSS |
| Ritmo da sequência | escuro · foto · claro / escuro · claro · escuro / foto · escuro · claro | igual |

**Padrões de composição** que se repetem:

1. **Pergunta, objeto, resposta.** O título fica em cima ou embaixo e o objeto ocupa o centro (posts 1, 3, 5, 9).
2. **Título que conversa com o objeto.** O título se divide em volta da imagem (post 7: em cima à esquerda e embaixo à direita; post 9: o objeto encaixa no vão entre duas palavras).
3. **Interface como prova.** Bolhas de mensagem ou de aviso sobre a imagem dão um tom de "conversa real" (posts 4 e 6).
4. **Um número em laranja** é o ponto de chegada do olhar (post 6).
5. **Nota entre parênteses**, menor e em laranja ou cinza, fecha a ideia (posts 5 e 9).
6. **Botão redondo laranja com seta** é o único elemento de ação (post 9).

## 2. Estrutura de cada slide

### Post 1 → Slide 01 · `capa-digital`
- **Referência:** fundo preto com grade levemente torcida; três rótulos no topo (esquerda, centro em laranja, direita); visor de câmera (quatro cantos brancos, 187 → 893 px × 270 → 945 px); digital laranja com o logo vazado no centro; embaixo, linha pequena "who are" e o nome grande em laranja.
- **Fôlego:** a mesma estrutura. A digital (que aqui também quer dizer *manual*, feito à mão) é desenhada em vetor, com o **asterisco da Fôlego vazado** no lugar do logo da D.CREW. Rótulos: manual · invisível · caro. Título: "seu processo manual tem / CUSTO ZERO?".

### Post 2 → Slide 02 · `foto-titulo`
- **Referência:** foto cheia em tom laranja (cânion com notebook no chão); título branco de 4 linhas no céu, a partir de 76 × 112 px; logo e rótulo na base.
- **Fôlego:** foto nova no mesmo enquadramento (cânion laranja com uma **fatura de papel** no chão, no lugar do notebook). Título: "NÃO TEM. ELE SÓ NÃO APARECE NA FATURA.".

### Post 3 → Slide 03 · `revelacao`
- **Referência:** fundo branco com grade fina e cruzes; mão preta de cima segurando a tampa da cloche; título laranja centralizado no vão; subtítulo cinza; mão de baixo com a bandeja.
- **Fôlego:** a mesma composição. A imagem nova é cortada em duas camadas (cloche e bandeja) para abrir o vão certo para o texto. Título: "O CUSTO VEM SERVIDO EM HORAS".

### Post 4 → Slide 04 · `celular-bolhas`
- **Referência:** fundo escuro com brilho laranja e linhas verticais finas; título em degrau (linha 1 laranja em x = 166, linha 2 branca em x = 256); mão com celular de tela laranja; três avisos (escuro à direita, laranja à esquerda, claro embaixo à direita).
- **Fôlego:** igual. Título: "É RAPIDINHO. / MAS É TODO DIA.". Os três avisos mostram tarefas manuais comuns, cada uma com o tempo que gasta.

### Post 5 → Slide 05 · `tecla-formula`
- **Referência:** fundo cinza-claro; pergunta preta centralizada no topo; tecla 3D laranja com "SMM"; grafite laranja atrás; homem minúsculo andando; nota laranja entre parênteses embaixo.
- **Fôlego:** igual. A tecla mostra **"×52"**, encaixado em perspectiva na face da tecla (homografia calculada em `montar.js`). Título: "A FÓRMULA DO CUSTO INVISÍVEL". A nota de baixo é a própria fórmula.

### Post 6 → Slide 06 · `bolhas-numero`
- **Referência:** fundo preto com moldura de linhas finas e pontos nos cantos; logo e rótulo centralizados sobre a linha de cima; título em branco, cinza e laranja (o número); duas mensagens inclinadas (cinza e laranja) com rabicho e horário; brilho laranja no canto de baixo à direita; rodapé sobre a linha de baixo.
- **Fôlego:** igual. Título: "UMA TAREFA DE 20 MIN CUSTA R$ 13.000/ANO". As mensagens fazem a conta passo a passo; o rodapé avisa que o exemplo é hipotético.

### Post 7 → Slide 07 · `foto-dividida`
- **Referência:** foto cheia laranja com pessoas andando em movimento; título partido: duas linhas em cima à esquerda, duas embaixo à direita.
- **Fôlego:** foto nova (equipe andando apressada com papéis e notebook). Título: "E ISSO É UMA TAREFA. / QUANTAS SUA EQUIPE REPETE?". Ganhou **profundidade**: as pessoas são recortadas numa camada própria, a frase de cima passa atrás delas (com a segunda linha em degrau, como no post 4, para não sumir atrás da primeira cabeça) e a frase de baixo fica na frente, cobrindo os pés.

### Post 8 → Slide 08 · `malha-formula`
- **Referência:** fundo preto com malha ondulada; título de duas linhas no topo, com um "X" laranja abrindo a segunda; quatro logos laranja de parceiros na base.
- **Fôlego:** a malha e o título ficam iguais. O "X" virou o **"×" da fórmula** ("SUA TAREFA × 52 SEMANAS"). Os logos de parceiros viraram **quatro campos para preencher**, cada um com um bloco laranja sólido do mesmo peso visual.

### Post 9 → Slide 09 · `cta-garra`
- **Referência:** fundo branco; garra de máquina de pelúcia segurando um notebook laranja, encaixada no vão da linha 1; linha 2 laranja à esquerda; linha 3 à direita; nota cinza; texto curto e botão redondo laranja com seta; pilha de notebooks laranja cortada na base.
- **Fôlego:** igual. A garra segura um **despertador laranja** (recuperar tempo) e a pilha é de relógios e ampulhetas. Título: "FEZ A [garra] CONTA? / MANDA / O NÚMERO", nota "(no direct da @folego.digital)". A posição da garra é calculada a partir da largura real das palavras, então continua centralizada se o texto mudar.

## 3. O que mudou e por quê

| Ponto | Decisão |
|---|---|
| Imagens da referência | **Não foram reaproveitadas.** Cada post tem cerca de 192 px de largura: ampliado para 2160 px, ficaria borrado. E as imagens são da RY8STUDIO / D.CREW, algumas com logos de outras marcas (Porsche, Nike, H&M, FaZe). Fiz imagens novas no mesmo enquadramento, luz e tom (Figma AI, 1024 × 1280) e redesenhei em vetor os fundos gráficos (grades, malha, digital), que ficam nítidos em qualquer tamanho. |
| Tipografia | A referência usa uma grotesca leve; a Fôlego usa **Climate Crisis**, muito pesada e larga (≈ 0,8 em por letra). Os títulos foram encurtados e quebrados à mão para caber no mesmo espaço sem perder peso. |
| Logos de parceiros (post 8) | Viraram os quatro campos da fórmula, com blocos laranja sólidos para manter o peso da fileira. |
| Texto do botão | A referência só tem a seta; o "Ganhar fôlego" da marca entrou no texto ao lado. |
| Ícones nas bolhas | Os emojis viraram ícones de linha da Fôlego (`assets/icones`). |
