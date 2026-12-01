# Validação visual

Três camadas, todas reproduzíveis:

1. **Automática, no navegador**, a cada exportação (`node motor/exportar.js` → `entrega/relatorio.json`): fontes da marca carregadas, todas as imagens carregadas, nenhum texto a menos de 44 px da borda, nenhum bloco de texto sobre outro e títulos dentro da margem. Se um título não couber, ele encolhe até 70% e o relatório avisa. Nos painéis contínuos (03 · 08–09, 05, 09 · 07–08) cada slide é conferido só na própria janela.
2. **Lado a lado com a referência** (`python3 ferramentas/comparar.py …` → `validacao/comparativos/`): a prancha da referência ao lado da prancha da Fôlego. Esta pasta fica fora do git porque traz as imagens de terceiros.
3. **Revisão a olho** de cada slide durante a montagem. Os problemas encontrados e corrigidos estão listados abaixo.

## Resultado final (exportação em 2160 × 2700)

| Carrossel | Slides | Avisos | Imagens | Fontes | Texto mais perto da borda |
|---|---|---|---|---|---|
| 01 · IA no dia a dia | 9 | 0 | ok | ok | 110 px |
| 02 · Site que trabalha | 9 | 0 | ok | ok | 63 px |
| 03 · Instagram que vende | 9 | 0 | ok | ok | 60 px |
| 04 · Iceberg do marketing | 9 | 0 | ok | ok | 55 px |
| 05 · Site rápido | 8 | 0 | ok | ok | 76 px |
| 06 · Base digital | 9 | 0 | ok | ok | 60 px |
| 07 · Marca lembrada | 9 | 0 | ok | ok | 54 px |
| 08 · Planilha × sistema | 9 | 0 | ok | ok | 60 px |
| 09 · Você tem 2 segundos | 9 | 0 | ok | ok | 46 px* |
| 10 · Google na sua cidade | 9 | 0 | ok | ok | 58 px |
| **Total** | **89** | **0** | | | |

\* O texto vertical do slide 04 do carrossel 09 fica a 46 px da borda de propósito, como o texto vertical da referência.

Os tamanhos de título que o motor reduzia automaticamente foram fixados no CSS, então nenhum slide depende do ajuste automático.

## Problemas encontrados na revisão e como foram resolvidos

- **Objetos com fundo próprio** (boca com megafone, alvo, cabeça holográfica, notebook, figura flutuando, retratos): recortados com `ferramentas/recortar-fundo.py`, que só remove o fundo ligado à borda da imagem e mantém o interior opaco, como a língua e as penas.
- **Roupa escura sobre fundo preto** (figura de turbante, caveira encapuzada): o recorte por cor falha nesses casos. No slide escuro usei máscara radial; no slide claro gerei a imagem de novo em fundo branco.
- **Telas e cartões** (notebook do 02 e do 07, cartão do 02): o conteúdo é HTML encaixado em perspectiva sobre a foto (homografia em `motor/montar.js`), e acompanha a foto se ela mudar de lugar.
- **Fundo laranja das imagens geradas** (#FE5502) × Laranja Fôlego (#FF5911): os fundos dos slides do carrossel 04 usam o tom das imagens, para não aparecer emenda.
- **Títulos largos**: a Climate Crisis é muito mais larga que as condensadas das referências; os títulos foram reescritos curtos e quebrados à mão.

## Contraste

Os pares de cor são os mesmos do carrossel anterior: Branco Gelo sobre preto 19,4 : 1; laranja sobre preto 6,7 : 1; preto sobre laranja 5,3 : 1; cinza de apoio sobre Branco Gelo 6,8 : 1. O único par no limite é **laranja sobre fundo claro (2,9 : 1)**. Ele aparece só em títulos grandes de Climate Crisis, onde vale o mínimo de 3 : 1 para letra grande, e as referências usam a mesma combinação. Branco sobre laranja (≈ 3 : 1) aparece só em títulos grandes e em pílulas com texto preto.
