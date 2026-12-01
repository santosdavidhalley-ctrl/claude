/* Carrossel 07 · "Seu concorrente é pior. E vende mais." · reconstrução da referência R2 (lucknmore).
   Sistema: a marca vira textura (logotipo borrifado gigante, palavra cortada nas bordas); arcos e
   semicírculos enormes em degradê; cabeças 3D cromadas; título em 2–3 linhas; parágrafo pequeno;
   pílula com o endereço e um cursor de clique; assinatura espaçada; texto vertical na lateral. */
(function () {
  const site = (h, tx, cls = '') => `<span class="pilula-site ${cls}" data-texto="1">${h.esc(tx.site)}<i>${h.icone('clique')}</i></span>`;
  const ass = (h, tx, cls = '') => `<p class="assinatura ${cls}" data-texto="1">${h.esc(tx.assinatura)}</p>`;
  const vertical = (h, tx) => `<p class="vertical" data-texto="1">${h.esc(tx.vertical)}</p>`;
  const pequeno = (h, s, cls) => `<p class="pequeno ${cls}" data-texto="1">${h.esc(s).replace(/\n/g, '<br>')}</p>`;

  window.LAYOUTS = {
    // 01 · claro: pílula com cursor e chamada no topo, logotipo borrifado, notebook por cima (ref. post 1)
    'borrifado-notebook': (t, im, h, tx) => {
      const nb = im.notebook || {};
      const tela = nb.quad_tela ? `<div class="sobre-quad tela-nb" data-quad='${JSON.stringify(nb.quad_tela)}' data-qw="420" data-qh="300">${h.esc(t.tela).replace(/\n/g, '<br>')}</div>` : '';
      return `
      <section class="slide claro c07 s-nb">
        <div class="textura-clara"></div>
        ${h.camada(im.marca, 'marca')}
        ${h.camada(im.notebook, 'obj', {}, tela)}
        ${site(h, tx, 'topo-esq')}
        <p class="chamada" data-texto="1">${h.esc(t.chamada)}</p>
        <div class="logo-esq">${h.logo('claro')}</div>
        <p class="frase-dir" data-texto="1">${h.marcar(t.frase).replace(/\n/g, '<br>')}</p>
      </section>`;
    },

    // 02 · escuro: palavra cortada no topo (invertida) e na base, título, parágrafo, logo (ref. post 2)
    'palavra-cortada': (t, im, h, tx) => `
      <section class="slide escuro c07 s-cortada">
        <span class="palavra p-topo" aria-hidden="true">${h.esc(t.palavra)}</span>
        <span class="palavra p-base" aria-hidden="true">${h.esc(t.palavra)}</span>
        ${ass(h, tx)}
        ${h.titulo(t.titulo, 'tt')}
        ${h.texto(t.texto, 'sub')}
        <div class="logo-centro">${h.logo('escuro')}</div>
      </section>`,

    // 03 · claro: logotipo borrifado gigante, cabeça cromada por cima, frase e pílula (ref. post 3)
    'borrifado-cabeca': (t, im, h, tx) => `
      <section class="slide claro c07 s-cabeca">
        <div class="textura-clara"></div>
        <div class="logo-centro topo">${h.logo('claro')}</div>
        ${h.camada(im.marca, 'marca')}
        ${h.camada(im.cabeca, 'obj')}
        <p class="frase-dir" data-texto="1">${h.esc(t.frase).replace(/\n/g, '<br>')}</p>
        ${site(h, tx, 'centro-base')}
      </section>`,

    // 04 · escuro: título em 3 linhas, logotipo grande, cabeça com faixa de LED, bloco em degradê (ref. post 4)
    'cabeca-bloco': (t, im, h, tx) => `
      <section class="slide escuro c07 s-bloco">
        <div class="bloco-grad"></div>
        ${h.camada(im.foto, 'obj')}
        ${h.titulo(t.titulo, 'tt')}
        <img class="logo-grande" src="${h.raiz}assets/brand/folego-submarca-laranja.svg" alt="">
        ${pequeno(h, t.rodape, 'rod-dir')}
        ${site(h, tx, 'base-esq')}
      </section>`,

    // 05 · degradê: lista em caixa alta espaçada, figura flutuando, parágrafo, pílula (ref. post 5)
    'lista-espacada': (t, im, h, tx) => `
      <section class="slide escuro c07 s-lista">
        <div class="degrade"></div>
        <div class="logo-dir">${h.logo('foto')}</div>
        <ul class="lista">${t.itens.map((i) => `<li>${h.esc(i)}</li>`).join('')}</ul>
        ${h.camada(im.foto, 'obj')}
        ${h.texto(t.texto, 'sub')}
        ${site(h, tx, 'dir-base')}
      </section>`,

    // 06 · escuro: título no topo, silhueta sobre semicírculo claro, texto vertical, bloco lateral (ref. post 6)
    silhueta: (t, im, h, tx) => `
      <section class="slide escuro c07 s-silhueta">
        <div class="semicirculo"></div>
        <div class="faixa-lateral"></div>
        ${h.camada(im.foto, 'obj')}
        <div class="logo-dir">${h.logo('escuro')}</div>
        ${h.titulo(t.titulo, 'tt')}
        ${vertical(h, tx)}
        ${pequeno(h, t.rodape, 'rod-esq')}
        ${site(h, tx, 'dir-base')}
      </section>`,

    // 07 · escuro: logo + linha + endereço no topo, pergunta gigante vazada, arcos em degradê, parágrafo (ref. post 7)
    pergunta: (t, im, h, tx) => `
      <section class="slide escuro c07 s-pergunta">
        <div class="arcos"><i></i><i></i></div>
        <div class="topo-linha">${h.logo('escuro')}<b></b><span>${h.esc(tx.site)}</span></div>
        ${h.titulo(t.titulo, 'tt')}
        ${h.texto(t.texto, 'sub')}
      </section>`,

    // 08 · claro/laranja dividido: cabeça cromada pedindo silêncio, logo, frase (ref. post 8)
    silencio: (t, im, h, tx) => `
      <section class="slide escuro c07 s-silencio">
        ${h.camada(im.foto, 'obj')}
        <div class="metade"></div>
        <div class="logo-meio">${h.logo('foto')}</div>
        <p class="frase-esq" data-texto="1">${h.esc(t.frase).replace(/\n/g, '<br>')}</p>
      </section>`,

    // 09 · escuro: assinatura, título grande em destaque, parágrafo, arco gigante, texto vertical, logo (ref. post 9)
    final: (t, im, h, tx) => `
      <section class="slide escuro c07 s-final">
        <div class="arco-final"></div><div class="d-base"></div>
        ${ass(h, tx, 'esq')}
        ${h.titulo(t.titulo, 'tt')}
        ${h.texto(t.texto, 'sub')}
        ${vertical(h, tx)}
        ${site(h, tx, 'final-p')}
        <div class="logo-centro">${h.logo('escuro')}</div>
      </section>`,
  };
  window.ICONES_EXTRAS = ['clique'];
})();
