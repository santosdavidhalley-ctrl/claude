/* Carrossel 09 · "Você tem 2 segundos" · reconstrução da referência R6 (geansone).
   Sistema: colagem em P&B com acentos de cor (aqui laranja no lugar do azul); palavra gigante atrás
   da figura; título em tarjas ou sans pesada; parágrafo curto; pílula pequena com o @; assinatura
   (asterisco) na base; texto vertical; grade técnica fina com marcas nos cantos; painel duplo. */
(function () {
  const arroba = (h, tx, cls = '') => `<span class="arroba ${cls}" data-texto="1">${h.esc(tx.arroba)}</span>`;
  const selo = (h, tema, cls = '') => `<img class="selo-marca ${cls}" src="${h.raiz}assets/brand/folego-asterisco-${tema === 'claro' ? 'preto' : 'areia'}.svg" alt="Fôlego">`;
  const grade = (cls = '') => `<div class="grade-tec ${cls}" aria-hidden="true"><i class="h1"></i><i class="h2"></i><i class="v1"></i><i class="v2"></i><b class="c1"></b><b class="c2"></b><b class="c3"></b><b class="c4"></b></div>`;

  window.LAYOUTS = {
    // 01 · figura com turbante, palavra gigante borrada atrás, duas tarjas no topo (ref. post 1)
    capa: (t, im, h, tx) => `
      <section class="slide escuro c09 s-capa">
        <span class="palavra-borrada" aria-hidden="true">${h.esc(t.palavra)}</span>
        ${h.camada(im.foto, 'fig')}
        <div class="tarjas">${t.tarjas.map((x, i) => `<span class="tj t${i + 1}" data-texto="1">${h.esc(x)}</span>`).join('')}</div>
        ${arroba(h, tx, 'a-capa')}
        ${h.texto(t.texto, 'sub')}
        ${selo(h, 'escuro')}
      </section>`,

    // 02 · claro: título no topo, caveira cromada, palavras gigantes vazadas atrás (ref. post 2)
    'claro-figura': (t, im, h, tx) => `
      <section class="slide claro c09 s-claro">
        <div class="traco"></div>
        <p class="fundo-vazado" aria-hidden="true">${h.esc(t.fundo).replace(/\n/g, '<br>')}</p>
        ${h.camada(im.foto, 'fig')}
        ${h.camada(im.arame, 'ades')}
        ${h.titulo(t.titulo, 'tt')}
        ${h.texto(t.texto, 'sub')}
        ${selo(h, 'claro')}
      </section>`,

    // 03 · escuro: vidro quebrado, dados laranja, figura coroada, título 3 linhas (ref. post 3)
    'escuro-figura': (t, im, h, tx) => `
      <section class="slide escuro c09 s-escuro">
        ${h.camada(im.foto, 'fig')}
        <div class="barra"></div>
        ${h.titulo(t.titulo, 'tt')}
        ${h.texto(t.texto, 'sub')}
        ${selo(h, 'escuro')}
      </section>`,

    // 04 · claro: palavra cortada no topo, figura cortada à esquerda em duotônico, morcegos, título em tarja (ref. post 4)
    'palavra-cortada': (t, im, h, tx) => `
      <section class="slide claro c09 s-cortada">
        ${grade()}
        <span class="palavra-topo" aria-hidden="true">${h.esc(t.palavra)}</span>
        ${h.camada(im.foto, 'fig')}
        ${h.camada(im.morcego1, 'ades')}${h.camada(im.morcego2, 'ades')}${h.camada(im.rei, 'ades')}
        <p class="vertical" data-texto="1">${h.esc(t.vertical)}</p>
        ${h.titulo(t.titulo, 'tt')}
        ${h.texto(t.texto, 'sub')}
        ${selo(h, 'claro')}
      </section>`,

    // 05 · escuro: título pequeno, palavra gigante sobre a estátua, arame, pílula de data (ref. post 5)
    estatua: (t, im, h, tx) => `
      <section class="slide escuro c09 s-estatua">
        ${h.camada(im.foto, 'fig')}
        ${h.camada(im.arame, 'ades')}
        <p class="pequeno" data-texto="1">${h.esc(t.pequeno)}</p>
        <p class="palavra-meio" data-texto="1">${h.esc(t.palavra)}</p>
        <span class="pilula-data" data-texto="1">${h.esc(t.pilula)}</span>
        ${h.texto(t.texto, 'sub')}
        ${selo(h, 'escuro')}
      </section>`,

    // 06 · claro: letras gigantes cortadas, figura mascarada com coroa, título, coroa no chão, círculo laranja (ref. post 6)
    coroa: (t, im, h, tx) => `
      <section class="slide claro c09 s-coroa">
        <span class="palavra-topo" aria-hidden="true">${h.esc(t.palavra)}</span>
        <div class="circulo"></div>
        ${h.camada(im.foto, 'fig')}
        ${h.camada(im.coroa, 'ades')}
        ${h.titulo(t.titulo, 'tt')}
        ${h.texto(t.texto, 'sub')}
        ${selo(h, 'claro')}
      </section>`,

    // 07–08 · painel contínuo de 2160 px: moldura, coluna de anéis atravessando a divisa, cartão com selo de verificado (ref. posts 7–8)
    painel: (t, im, h, tx, todas) => {
      const base = t.usa ? tx.slides.find((s) => s.id === t.usa) : t;
      const ims = todas[base.id] || {};
      const e = base.esquerda, d = base.direita;
      return `
      <section class="slide escuro c09 s-painel lado-${t.lado}">
        <div class="faixa-2160">
          ${h.camada(ims.colagem, 'fig')}
          ${h.camada(ims.dado, 'ades')}
          <div class="sombra-esq"></div>
          ${arroba(h, tx, 'a-painel')}
          ${h.titulo(e.titulo, 'te')}
          ${h.texto(e.texto, 'se')}
          ${grade('g-dir')}
          <div class="cartao">
            <span class="check">${h.icone('check')}</span>
            <p class="cp" data-texto="1">${h.esc(d.pequeno).replace(/\n/g, '<br>')}</p>
            ${h.titulo(d.titulo, 'td livre')}
          </div>
          ${selo(h, 'escuro', 's-esq')}${selo(h, 'escuro', 's-dir')}
        </div>
      </section>`;
    },

    // 09 · escuro: @ no topo, título 3 linhas, figura blindada, código de barras, botão (ref. post 9)
    final: (t, im, h, tx) => `
      <section class="slide escuro c09 s-final">
        ${h.camada(im.foto, 'fig')}
        <div class="codigo" aria-hidden="true"></div>
        ${arroba(h, tx, 'a-final')}
        ${h.titulo(t.titulo, 'tt')}
        ${h.texto(t.texto, 'sub')}
        ${h.pilula(t.pilula, 'cta')}
        ${selo(h, 'escuro')}
      </section>`,
  };
  window.ICONES_EXTRAS = ['check'];
})();
