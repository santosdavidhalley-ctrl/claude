/* Carrossel 06 · "Antes do anúncio, a base" · reconstrução da referência R4 (Canlar İnşaat laranja).
   Sistema: assinatura em letras espaçadas no topo e logo na base, sempre no eixo central; arcos
   laranja gigantes cortando o quadro; fotos de arquitetura em preto e branco com laranja; título
   curto com uma palavra em destaque; parágrafo pequeno; palavra empilhada como textura. */
(function () {
  const ass = (h, tx) => `<p class="assinatura" data-texto="1">${h.esc(tx.assinatura)}</p>`;
  const logo = (h, tema) => `<div class="logo-base">${h.logo(tema)}</div>`;
  const arco = (cls) => `<div class="arco ${cls}" aria-hidden="true"></div>`;
  const sec = (cls, tema, corpo, h, tx) => `<section class="slide ${tema} c06 ${cls}">${corpo}${ass(h, tx)}${logo(h, tema === 'claro' ? 'claro' : 'escuro')}</section>`;

  window.LAYOUTS = {
    // 01 · canteiro escuro em laranja, título centralizado em 2 tamanhos (ref. post 1)
    abertura: (t, im, h, tx) => sec('s-abertura', 'escuro', `
      ${h.camada(im.foto)}<div class="sombra"></div>
      ${h.titulo(t.titulo, 'tc')}${h.titulo(t.destaque, 'td')}${h.texto(t.texto, 'sub')}`, h, tx),

    // 02 · prédio em perspectiva com feixe de luz, título espaçado no centro (ref. post 2)
    luz: (t, im, h, tx) => sec('s-luz', 'claro', `
      ${h.camada(im.foto)}
      <p class="rotulo-esp" data-texto="1">${h.esc(t.rotulo)}</p>
      ${h.titulo(t.titulo, 'tc')}${h.texto(t.texto, 'sub')}`, h, tx),

    // 03 · equipe sobre a maquete, título e parágrafo embaixo (ref. post 3)
    equipe: (t, im, h, tx) => sec('s-equipe', 'escuro', `
      ${h.camada(im.foto)}
      ${h.titulo(t.titulo, 'tc')}${h.texto(t.texto, 'sub')}`, h, tx),

    // 04 · laje em perspectiva, arcos laranja e preto, título em degrau à direita (ref. post 4)
    laje: (t, im, h, tx) => sec('s-laje', 'claro', `
      ${arco('a-preto')}${arco('a-laranja')}
      ${h.camada(im.foto)}
      ${h.titulo(t.titulo, 'tc')}${h.texto(t.texto, 'sub')}`, h, tx),

    // 05 · pedra voando com rastro, texto pequeno laranja em coluna (ref. post 5)
    pedra: (t, im, h, tx) => sec('s-pedra', 'escuro', `
      ${arco('a-sutil')}
      ${h.camada(im.foto)}
      ${h.titulo(t.titulo, 'tc')}${h.texto(t.texto, 'sub')}`, h, tx),

    // 06 · palavra empilhada 4× em laranja, obra flutuando no centro (ref. post 6)
    empilhado: (t, im, h, tx) => sec('s-empilhado', 'claro', `
      <div class="pilha-palavra" aria-hidden="true">${[1, 2, 3, 4].map(() => `<span>${h.esc(t.palavra)}</span>`).join('')}</div>
      ${h.camada(im.foto)}
      ${h.titulo(t.titulo, 'tc')}${h.texto(t.texto, 'sub')}`, h, tx),

    // 07 · mão com capacete, palavra gigante na base, bloco laranja (ref. post 7)
    capacete: (t, im, h, tx) => sec('s-capacete', 'escuro', `
      <div class="bloco-lj b1"></div><div class="bloco-lj b2"></div>
      ${h.camada(im.foto)}
      ${h.texto(t.texto, 'sub')}${h.titulo(t.titulo, 'tg')}`, h, tx),

    // 08 · prédios em perspectiva de baixo (linhas), cartão girado com o título (ref. post 8)
    cartao: (t, im, h, tx) => {
      const linhas = Array.from({ length: 22 }, (_, i) => { const x = -400 + i * 90; return `<line x1="${x}" y1="1350" x2="540" y2="380" />`; }).join('')
        + Array.from({ length: 22 }, (_, i) => { const x = -400 + i * 90; return `<line x1="${x}" y1="0" x2="540" y2="980" />`; }).join('');
      return sec('s-cartao', 'claro', `
        <svg class="perspectiva" viewBox="0 0 1080 1350" aria-hidden="true"><g stroke="#1E1E1E" stroke-width="2.5" opacity=".75">${linhas}</g></svg>
        <div class="cartao-girado"><div class="cartao-dentro">
          ${h.titulo(t.titulo, 'tc livre')}
          <ol>${t.itens.map((i) => `<li>${h.esc(i)}</li>`).join('')}</ol>
          <p>${h.esc(t.nota)}</p>
        </div></div>`, h, tx);
    },

    // 09 · título à direita em 3 linhas, parágrafo, escavadeira, arco (ref. post 9)
    escavadeira: (t, im, h, tx) => sec('s-escavadeira', 'escuro', `
      ${arco('a-final')}
      ${h.camada(im.foto)}
      ${h.titulo(t.titulo, 'tc')}${h.texto(t.texto, 'sub')}${h.pilula(t.pilula, 'cta')}`, h, tx),
  };
})();
