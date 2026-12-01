# Validação visual

Três camadas de verificação, todas reproduzíveis:

1. **Automática, no navegador** (`node ferramentas/exportar.js` → `validacao/relatorio.json`): fontes da marca carregadas, imagens carregadas, nenhum texto a menos de 48 px da borda, nenhum bloco de texto sobre outro, títulos dentro da margem (se não couberem, encolhem até 70% e o relatório avisa).
2. **Comparação com a referência** (`python3 ferramentas/validar.py referencia.jpg` → `validacao/metricas.json` e `validacao/comparativos/`): mapa de claros e escuros, mapa das áreas laranja e tipo de fundo, slide por slide.
3. **Revisão a olho**, em 2x, de cada slide ao lado do post original (notas abaixo).

## Resultado

| Slide | Layout | Texto mais perto da borda | Avisos | Massas* | Laranja* | Fundo (ref → Fôlego) |
|---|---|---|---|---|---|---|
| 01 | capa-digital | 68 px | 0 | 0,69 | 0,20 | escuro → escuro |
| 02 | foto-titulo | 69 px | 0 | 0,79 | 0,58 | foto laranja → foto laranja |
| 03 | revelacao | 68 px | 0 | 0,68 | 0,00 | claro → claro |
| 04 | celular-bolhas | 68 px | 0 | 0,88 | 0,45 | escuro → escuro |
| 05 | tecla-formula | 68 px | 0 | 0,63 | 0,41 | claro → claro |
| 06 | bolhas-numero | 128 px | 0 | 0,73 | 0,47 | escuro → escuro |
| 07 | foto-dividida | 68 px | 0 | 0,29 | 0,51 | foto laranja → foto laranja |
| 08 | malha-formula | 76 px | 0 | 0,60 | 0,14 | escuro → escuro |
| 09 | cta-garra | 68 px | 0 | 0,59 | 0,22 | claro → claro |

\* De 0 a 1. **Massas** é a correlação entre os mapas de claro e escuro (grade de 24 × 30): mostra se o peso e os vazios estão nos mesmos lugares. **Laranja** é a sobreposição das áreas laranja; só mede bem áreas grandes, porque letra fina some quando a imagem é reduzida.

Os 9 slides saem em 2160 × 2700 px, com as fontes Climate Crisis e Lato carregadas e todas as imagens presentes.

## Notas por slide

- **Fundo dos slides escuros (01, 04, 06, 08)** — preto puro (#000), como na referência, medido no próprio PNG: os cantos dos slides 01, 06 e 08 saem com valor 0; o 04 usa a foto, quase preta. As grades e a moldura foram escurecidas junto (#1C1C1C a #262626) para continuarem discretas. Com isso, os slides 04 e 06 ficaram mais parecidos com a referência.
- **01** — Visor, digital, pergunta e rótulos nos mesmos lugares. A digital é vetor e fica nítida em qualquer tamanho. O "laranja" caiu de 0,30 para 0,20 só porque, no fundo preto, as cristas finas da digital escurecem ao reduzir a imagem para medir; o desenho não mudou.
- **02** — Mesmo enquadramento de cânion e mesmo bloco de título no céu. O título passa um pouco sobre a rocha da esquerda, como na referência.
- **03** — O "laranja 0,00" vem do jeito de medir: o título laranja da referência é fino demais para aparecer no mapa reduzido. A olho, título e subtítulo ocupam o mesmo vão entre cloche e bandeja. A primeira imagem gerada tinha o braço entrando pelo canto e cobrindo o rótulo; foi gerada de novo com o braço descendo do alto, como na referência.
- **04** — A estrutura mais fiel (0,86): título em degrau, celular no centro, três avisos nas mesmas posições.
- **05** — O grafite da imagem nova é mais denso e mais saturado que o da referência, e o laranja Fôlego (#FF5911) é mais forte que o da D.CREW. A cena fica mais "quente", mas o vazio em cima, a tecla no centro e a nota embaixo estão nos mesmos lugares.
- **06** — Moldura, título, mensagens inclinadas e brilho no canto iguais. O texto fica mais longe da borda porque a moldura é recuada.
- **07** — Tem **profundidade**: as pessoas foram recortadas da foto (`ferramentas/recortar-pessoas.py`) numa camada própria. A frase de cima passa **atrás** delas e a de baixo fica **na frente**, cobrindo os pés. A segunda linha de cima entra em degrau (o mesmo recurso do post 4) para começar depois da primeira cabeça, que fica na margem e esconderia "UM". As outras três cabeças cobrem cerca de um terço da altura das letras, e "UMA TAREFA." continua legível. A luz da cena fica por cima da frase de trás, que ganha um leve tom da foto, como algo mais distante. A foto foi ampliada 8% para as pernas descerem e a frase de baixo voltar à altura da referência. É o número mais baixo (0,29): a foto nova é mais uniforme que a original, e o degrau na frase de cima é uma diferença proposital.
- **08** — Na primeira versão, os campos com ícones de linha fina pesavam bem menos que os logos sólidos da referência (laranja 0,06). Com blocos laranja sólidos, o peso da fileira voltou (0,14). A diferença que sobra é de forma: logos cheios de um lado, ícones vazados do outro.
- **09** — A garra se posiciona sozinha no vão entre "FEZ A" e "CONTA?", medindo a largura real das palavras. A nota e o texto se alinham ao início de "O NÚMERO", como na referência.

## Contraste (WCAG 2.1)

| Par de cores | Contraste | Onde |
|---|---|---|
| Branco Gelo sobre preto puro | 19,4 : 1 | títulos e textos nos slides escuros |
| Laranja sobre preto puro | 6,7 : 1 | títulos e rótulos laranja nos slides escuros |
| Cinza Areia sobre preto puro | 16,6 : 1 | instrução e rótulos do slide 08 |
| Cinza suave sobre preto puro | 6,4 : 1 | rodapé e trechos em cinza do slide 06 |
| Cinza suave sobre Branco Gelo | 6,8 : 1 | subtítulos, notas e texto do slide 09 |
| Preto sobre Laranja | 5,3 : 1 | texto das bolhas laranja |
| **Laranja sobre Branco Gelo** | **2,9 : 1** | títulos laranja dos slides 03, 05 e 09 e fórmula do 05 |
| **Branco Gelo sobre céu laranja** | **≈ 3,0 : 1** | título do slide 02 |

Os dois últimos ficam no limite de 3 : 1, que vale para letra grande. Eles só aparecem em títulos de 52 px ou mais em Climate Crisis ou na fórmula em Lato 900 de 31 px, e a referência usa as mesmas combinações. Se quiser folga maior, troque esse laranja por preto: no slide 05, tire os asteriscos do título em `conteudo/textos.json`; nos slides 03 e 09, mude `color` em `.s-revelacao .titulo` e `.s-cta-garra .l2` (`estrutura/estilos.css`).
