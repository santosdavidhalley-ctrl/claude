/* Carrossel 10 · "Quem aparece quando procuram você no Google?" · reconstrução da referência R10 (Elite Rankers).
   Sistema: símbolo da marca no canto superior esquerdo e nome em 2 linhas no direito; um animal ou objeto
   como metáfora; título grande com uma parte em tarja; parágrafo pequeno no canto; iniciais gigantes
   como marca d'água; linhas finas de grade atravessando o quadro; botão-pílula. */
(function () {
  const cab = (h, tx, tema = 'laranja') => `
    <img class="simbolo" src="${h.raiz}assets/brand/folego-submarca-${tema === 'escuro' ? 'laranja' : 'escuro'}.svg" alt="Fôlego">
    <p class="nome" data-texto="1">${h.esc(tx.nome).replace(/\n/g, '<br>')}</p>`;
  const linhas = () => `<div class="linhas" aria-hidden="true"><i class="v1"></i><i class="v2"></i><i class="h1"></i></div>`;
  const marcaDagua = (h, tx) => `<span class="iniciais" aria-hidden="true">${h.esc(tx.iniciais)}</span>`;
  const foto = (h, im) => h.camada(im.foto, im.foto && im.foto.largura ? 'fig' : 'cheia fig');
  const p = (h, s, cls) => s ? `<p class="${cls}" data-texto="1">${h.marcar(s).replace(/\n/g, '<br>')}</p>` : '';

  window.LAYOUTS = {
    // 01 · ave de perfil entrando pelo canto, nome no centro, parágrafo embaixo, iniciais gigantes (ref. post 1)
    abertura: (t, im, h, tx) => `
      <section class="slide laranja c10 s-abertura">
        ${marcaDagua(h, tx)}${foto(h, im)}${linhas()}${cab(h, tx)}
        ${p(h, t.pequeno, 'pequeno')}
        ${h.titulo(t.titulo, 'tt')}
        ${p(h, t.texto, 'canto-esq')}
        ${p(h, t.rodape, 'canto-dir')}
      </section>`,

    // 02 · título espaçado em 2 tamanhos, guepardo correndo, parágrafos nos cantos (ref. post 2)
    corrida: (t, im, h, tx) => `
      <section class="slide laranja c10 s-corrida">
        ${marcaDagua(h, tx)}${foto(h, im)}${linhas()}${cab(h, tx)}
        ${h.titulo(t.titulo, 'tt')}
        <p class="espacado" data-texto="1">${h.esc(t.subtitulo)}</p>
        ${p(h, t.texto, 'canto-dir')}
        ${p(h, t.rodape, 'canto-esq')}
      </section>`,

    // 03 · rei de xadrez com explosão, título em 3 linhas com a do meio em tarja (ref. post 3)
    rei: (t, im, h, tx) => `
      <section class="slide laranja c10 s-rei">
        ${foto(h, im)}${linhas()}${cab(h, tx)}
        <div class="pilha">
          <p class="l1" data-texto="1">${h.esc(t.linha1)}</p>
          <p class="tj" data-texto="1">${h.esc(t.tarja)}</p>
          <p class="l2" data-texto="1">${h.esc(t.linha2)}</p>
        </div>
      </section>`,

    // 04 · escuro: chapéu laranja na multidão, frase pequena + palavra gigante + frase (ref. post 4)
    multidao: (t, im, h, tx) => `
      <section class="slide escuro c10 s-multidao">
        ${foto(h, im)}<div class="sombra"></div>${linhas()}${cab(h, tx, 'escuro')}
        ${p(h, t.pequeno, 'pequeno')}
        ${h.titulo(t.titulo, 'tt')}
        ${p(h, t.texto, 'frase')}
      </section>`,

    // 05 · escuro: frase + título no topo, barco laranja entre barcos escuros, parágrafo no canto (ref. post 5)
    barco: (t, im, h, tx) => `
      <section class="slide escuro c10 s-barco">
        ${foto(h, im)}${linhas()}${cab(h, tx, 'escuro')}
        ${p(h, t.pequeno, 'pequeno')}
        ${h.titulo(t.titulo, 'tt')}
        ${p(h, t.texto, 'canto-esq')}
      </section>`,

    // 06 · escuro: palavra gigante com o ícone de check na frente, frase, botão (ref. post 6)
    check: (t, im, h, tx) => `
      <section class="slide escuro c10 s-check">
        ${h.titulo(t.titulo, 'tt')}
        ${foto(h, im)}${linhas()}${cab(h, tx, 'escuro')}
        ${p(h, t.texto, 'frase')}
        ${h.pilula(t.pilula, 'cta escura-l')}
      </section>`,

    // 07 · águia de frente, título com faixa em tarja, parágrafo no canto (ref. post 7)
    aguia: (t, im, h, tx) => `
      <section class="slide laranja c10 s-aguia">
        ${marcaDagua(h, tx)}${foto(h, im)}${linhas()}${cab(h, tx)}
        <p class="mini-tarja" data-texto="1">${h.esc(t.pequeno)}</p>
        ${h.titulo(t.titulo, 'tt')}
        <p class="faixa-tarja" data-texto="1">${h.esc(t.faixa)}</p>
        ${p(h, t.texto, 'canto-esq')}
      </section>`,

    // 08 · camaleão no galho, palavras soltas em tarjas, parágrafos nos cantos (ref. post 8)
    camaleao: (t, im, h, tx) => `
      <section class="slide laranja c10 s-camaleao">
        ${foto(h, im)}${linhas()}${cab(h, tx)}
        ${t.palavras.map((x, i) => `<p class="palavra w${i + 1}" data-texto="1">${h.esc(x)}</p>`).join('')}
        ${p(h, t.texto, 'canto-esq')}
        ${p(h, t.rodape, 'canto-dir')}
      </section>`,

    // 09 · preguiça no galho, título gigante + subtítulo, parágrafo, botão (ref. post 9)
    preguica: (t, im, h, tx) => `
      <section class="slide laranja c10 s-preguica">
        ${foto(h, im)}${linhas()}${cab(h, tx)}
        ${h.titulo(t.titulo, 'tt')}
        <p class="subt" data-texto="1">${h.esc(t.subtitulo)}</p>
        ${p(h, t.texto, 'canto-esq')}
        ${h.pilula(t.pilula, 'cta escura')}
      </section>`,
  };
})();
