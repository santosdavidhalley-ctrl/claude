/* Carrossel 02 · "Seu site trabalha ou só existe?" · reconstrução da referência R1 (Nexora).
   Sistema: xadrez escuro/claro; logo no canto superior esquerdo; nota curta à direita; título
   condensado de 3–4 linhas com o final em destaque; apoio de 3 linhas; objeto 3D à direita ou
   embaixo; botão redondo com seta e frase curta no rodapé. */
(function () {
  const nota = (h, t) => t.nota ? `<p class="nota" data-texto="1">${h.marcar(t.nota).replace(/\n/g, '<br>')}</p>` : '';
  const rodape = (h, t, lado) => t.frase || lado === 'so-seta'
    ? `<div class="rodape-seta ${lado || ''}">${h.seta()}<p data-texto="1">${h.esc(t.frase || '').replace(/\n/g, '<br>')}</p></div>` : '';

  window.LAYOUTS = {
    padrao: (t, im, h) => {
      const tela = im.foto && im.foto.tela;
      let sobre = '';
      const quad = im.foto && im.foto.quad_tela;
      if (quad && t.variante === 'notebook') sobre = `<div class="sobre-quad tela-carregando" data-quad='${JSON.stringify(quad)}' data-qw="400" data-qh="300"><i></i><span>${h.esc(t.tela)}</span><b></b></div>`;
      if (tela && t.variante === 'cartao') sobre = `<div class="sobre-imagem cartao-texto" style="--x:${tela.x};--y:${tela.y};--w:${tela.w};--h:${tela.h}">${h.marcar(t.cartao).replace(/\n/g, '<br>')}</div>`;
      const icones = t.variante === 'astronauta' ? `<span class="flutua f1">${h.icone('coracao')}</span><span class="flutua f2">${h.icone('pessoa')}</span>` : '';
      return `
      <section class="slide ${t.tema} c02 v-${t.variante}">
        ${h.camada(im.foto, 'foto', {}, sobre)}
        ${t.variante === 'cartao' ? '<div class="faixa-curva"></div>' : ''}
        ${icones}
        ${h.meta(t.tema, '')}
        ${nota(h, t)}
        ${h.titulo(t.titulo, 'tl')}
        ${h.texto(t.texto, 'sub')}
        ${rodape(h, t, t.tema === 'claro' ? 'seta-direita' : '')}
      </section>`;
    },

    // 04 · linha pequena + palavra gigante em destaque (ref. "MADE TO / FIT")
    gigante: (t, im, h) => `
      <section class="slide ${t.tema} c02 s-gigante">
        ${h.camada(im.foto, 'foto')}
        ${h.meta(t.tema, '')}
        ${h.titulo(t.titulo_pequeno, 'tp')}
        ${h.titulo(t.titulo, 'tg')}
        ${h.texto(t.texto, 'sub')}
        ${rodape(h, t, 'seta-direita')}
      </section>`,

    // 06 · letra gigante cortada, pessoas em escala pequena, cartão claro com o título (ref. post 6)
    letra: (t, im, h) => `
      <section class="slide ${t.tema} c02 s-letra">
        <div class="letra-caixa" aria-hidden="true"><span class="letra-gigante">${h.esc(t.letra)}</span></div>
        ${h.camada(im.sentado, 'pessoa')}
        ${h.camada(im.apontando, 'pessoa')}
        <div class="meta direita">${h.logo('claro')}</div>
        ${nota(h, t)}
        <div class="cartao"></div>
        ${h.titulo(t.titulo, 'tl')}
        ${h.texto(t.texto, 'sub')}
      </section>`,

    // 09 · aro de luz cortado à direita, título, botão-pílula com seta (ref. post 9)
    final: (t, im, h) => `
      <section class="slide ${t.tema} c02 s-final">
        <div class="aro" aria-hidden="true"></div>
        ${h.meta(t.tema, '')}
        ${nota(h, t)}
        ${h.titulo(t.titulo, 'tl')}
        ${h.texto(t.texto, 'sub')}
        ${h.pilula(t.pilula, 'cta', 'seta')}
      </section>`,
  };
  window.ICONES_EXTRAS = ['coracao', 'pessoa'];
})();
