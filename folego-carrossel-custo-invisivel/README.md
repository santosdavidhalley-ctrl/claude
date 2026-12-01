# Fôlego · Carrossel "custo invisível"

Carrossel de 9 slides para o Instagram (4:5) com objetivo de **conversão**. A estrutura visual foi
reconstruída a partir de uma referência de agência (grade de 9 posts) e recebeu a identidade da
Fôlego e conteúdo original.

**Tema:** seu processo manual não tem custo zero, ele só não aparece na fatura.
**Fórmula ensinada:** tempo × vezes por semana × valor da hora × 52.
**Exemplo (hipotético):** 20 min × 30 vezes por semana, a R$ 25/h = R$ 13.000 por ano.
**Chamada:** "Fez a conta? Manda o número no direct."

![Prancha 3 × 3](export/grade-3x3.png)

| # | Papel no carrossel | Texto principal |
|---|---|---|
| 01 | Gancho | seu processo manual tem CUSTO ZERO? |
| 02 | Virada | NÃO TEM. ELE SÓ NÃO APARECE NA FATURA. |
| 03 | Onde está o custo | O CUSTO VEM SERVIDO EM HORAS |
| 04 | Por que ninguém percebe | É RAPIDINHO. MAS É TODO DIA. |
| 05 | A fórmula | A FÓRMULA DO CUSTO INVISÍVEL (×52) |
| 06 | O exemplo | UMA TAREFA DE 20 MIN CUSTA R$ 13.000/ANO |
| 07 | A escala | E ISSO É UMA TAREFA. QUANTAS SUA EQUIPE REPETE? |
| 08 | Sua vez | SUA TAREFA × 52 SEMANAS (campos para preencher) |
| 09 | Conversão | FEZ A CONTA? MANDA O NÚMERO (no direct) |

## Arquivos

```
conteudo/            ★ o que você edita
  textos.json          todos os textos dos 9 slides
  imagens.json         qual imagem vai em cada slide, com posição, tamanho e recorte
assets/
  images/              fotos e renders (trocáveis)
  graficos/            digital, grade e malha em vetor (gerados por ferramentas/gerar-graficos.py)
  icones/              ícones das bolhas e dos campos
  brand/               logotipo, asterisco e submarca da Fôlego em SVG
  fonts/               Climate Crisis e Lato (SIL Open Font License)
estrutura/           a parte visual (não precisa mexer para trocar conteúdo)
  carrossel.html       página que monta os slides
  estilos.css          cores, fontes e posição de cada elemento
  layouts.js           a composição de cada um dos 9 slides
  montar.js            lê o conteúdo, posiciona imagens e confere margens
  grade.html           prancha 3 × 3
ferramentas/
  exportar.js          gera os PNGs e o relatório de validação
  validar.py           compara com a referência
  recortar-pessoas.py  recorta as pessoas da foto do slide 07 (camada da frente)
  gerar-graficos.py    redesenha digital, grade e malha
export/              ★ resultado: slide-01.png … slide-09.png (2160 × 2700) e grade-3x3.png
docs/
  01-analise-referencia.md   engenharia reversa da referência
  02-validacao.md            validação de cada slide
validacao/           relatório automático e métricas
```

## Como trocar textos

Abra `conteudo/textos.json` e mude só o que está entre aspas.

- `\n` quebra a linha. Os títulos são quebrados à mão porque a Climate Crisis é muito larga.
- `*palavra*` deixa a palavra em laranja; `~palavra~` deixa em cinza.
- Se um título não couber, ele encolhe sozinho até 70% do tamanho e o exportador avisa. Se o aviso aparecer, encurte o texto.

## Como trocar imagens

Coloque a nova imagem em `assets/images/` e mude o `arquivo` do slide em `conteudo/imagens.json`.

- `x`, `y` e `largura` posicionam a imagem no slide de 1080 × 1350 (a altura segue a proporção).
- `recorte` usa só uma parte da imagem (valores de 0 a 1). É assim que a foto da cloche vira duas camadas no slide 03.
- `mistura: "multiply"` some com o fundo branco de fotos de estúdio nos slides claros.
- `desvanecer.topo` funde a borda de cima da foto com o fundo.
- `face_tecla` (slide 05) são os 4 cantos da face da tecla na imagem original: o rótulo "×52" é encaixado ali em perspectiva. Se trocar a foto da tecla, meça os 4 cantos novos.
- No slide 09, `"x": "auto"` centraliza a garra no vão entre as duas palavras da linha 1.
- No slide 07, `frente` é a mesma foto só com as pessoas (fundo transparente), na mesma posição e tamanho da foto: é ela que deixa a frase de cima **atrás** das pessoas. Se trocar a foto, rode `python3 ferramentas/recortar-pessoas.py nova-foto.png assets/images/nova-foto-frente.png` (funciona bem com fundo de uma cor só e saturado) ou apague o item `frente` para a frase voltar a ficar por cima. O degrau da segunda linha e a altura das frases ficam em `.s-foto-dividida` (`estrutura/estilos.css`).

## Como gerar os PNGs

Precisa de Node 18+ e do Playwright com Chromium (`npm i -D playwright && npx playwright install chromium`).

```bash
node ferramentas/exportar.js              # export/slide-NN.png em 2160 × 2700 + prancha + relatório
node ferramentas/exportar.js --escala 1   # 1080 × 1350
node ferramentas/exportar.js --slide 7    # só um slide
node ferramentas/exportar.js --servir     # pré-visualizar no navegador: http://localhost:4321/estrutura/carrossel.html
                                          # (?slide=3 mostra um slide só)
python3 ferramentas/validar.py ref.jpg    # compara com a referência (precisa de Pillow e NumPy)
```

O exportador lista os avisos de cada slide (texto perto da borda, sobreposição, título reduzido,
imagem ou fonte que não carregou) e grava tudo em `validacao/relatorio.json`.

## Origem dos elementos

- **Identidade:** "A construção da nossa marca", direção Fôlego (rodada 3): Laranja Fôlego #FF5911, Preto #1E1E1E, Branco Gelo #F6F6F6, Cinza Areia #E5E5DA; Climate Crisis nos títulos e Lato nos textos; asterisco de oito braços no lugar do último O. Os SVGs de `assets/brand` foram exportados do próprio código daquela página.
- **Fotos e renders:** gerados com o Figma AI (modelo gpt-image-2.5-flare, 1024 × 1280) no arquivo Figma "Fôlego — Carrossel Custo Invisível", no mesmo enquadramento da referência. Nenhuma imagem da referência foi usada.
- **Digital, grade e malha:** vetores gerados por `ferramentas/gerar-graficos.py`.
- **Números do slide 06:** exemplo hipotético, como sinalizado no próprio slide.
