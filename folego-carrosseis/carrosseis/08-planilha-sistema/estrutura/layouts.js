/* Carrossel 08 · "Sua empresa já passou da fase da planilha?" · reconstrução da referência R7 (Canlar amarelo).
   Sistema: assinatura espaçada no topo e logo na base, centralizados; nome gigante cortado atrás do
   assunto; formas diagonais e arcos na cor; cartões arredondados com título; fotos recortadas de
   pessoas e prédios; títulos em frase (Lato 900) alternando com títulos de impacto. */
(function () {
  const ass = (h, tx) => `<p class="assinatura" data-texto="1">${h.esc(tx.assinatura)}</p>`;
  const logo = (h, tema, cls = '') => `<div class="logo-base ${cls}">${h.logo(tema)}</div>`;
  const sec = (cls, tema, corpo, h, tx, lcls) => `<section class="slide ${tema} c08 ${cls}">${corpo}${ass(h, tx)}${logo(h, tema === 'claro' ? 'claro' : 'escuro', lcls)}</section>`;
  const quadrado = (cls = '') => `<i class="quadrado ${cls}"></i>`;

  window.LAYOUTS = {
    // 01 · prédio, título no topo à direita, nome gigante branco sobre arco laranja (ref. post 1)
    capa: (t, im, h, tx) => sec('s-capa', 'claro', `
      <div class="arco-topo"></div>
      ${h.camada(im.foto, 'fig')}
      <div class="arco-base"></div>
      ${h.camada(im.marca, 'marca')}
      ${h.titulo(t.titulo, 'tt')}`, h, tx),

    // 02 · escuro: objeto 3D com bloco laranja atrás, título grande e apoio (ref. post 2)
    'objeto-escuro': (t, im, h, tx) => sec('s-objeto', 'escuro', `
      <div class="bloco"></div>
      ${h.camada(im.foto, 'fig')}
      ${h.titulo(t.titulo, 'tt')}
      ${h.texto(t.texto, 'sub')}`, h, tx),

    // 03 · seta + título, retrato recortado na frente de letras gigantes laranja (ref. post 3)
    retrato: (t, im, h, tx) => sec('s-retrato', 'claro', `
      <span class="letras" aria-hidden="true">${h.esc(t.letras)}</span>
      ${h.camada(im.foto, 'fig')}
      <span class="seta-diag" aria-hidden="true">${h.icone('seta')}</span>
      ${h.titulo(t.titulo, 'tt')}
      ${h.texto(t.texto, 'sub')}`, h, tx, 'esq'),

    // 04 · frase no topo, pessoa de braços abertos vista de cima sobre a palavra gigante (ref. post 4)
    bracos: (t, im, h, tx) => sec('s-bracos', 'claro', `
      <span class="palavra" aria-hidden="true">${h.esc(t.palavra)}</span>
      ${h.camada(im.foto, 'fig')}
      ${h.titulo(t.titulo, 'tt frase')}
      ${h.texto(t.texto, 'sub')}
      ${quadrado('q4')}<i class="linha-v"></i>`, h, tx, 'esq'),

    // 05 · título central, foto de fachada com contorno laranja (ref. post 5)
    contorno: (t, im, h, tx) => sec('s-contorno', 'claro', `
      ${h.titulo(t.titulo, 'tt')}
      ${h.texto(t.texto, 'sub')}
      ${h.camada(im.foto, 'fig')}
      <svg class="contorno-svg" viewBox="0 0 1080 1350" aria-hidden="true"><path d="M110 1140 V 560 H 300 V 520 H 780 V 560 H 970 V 1140" fill="none" stroke="#FF5911" stroke-width="7" stroke-linejoin="round"/><path d="M60 1180 H 520 L 560 1150 H 1020" fill="none" stroke="#FF5911" stroke-width="7"/></svg>`, h, tx),

    // 06 · escuro: cartão laranja arredondado com caixa clara e título, torre de vidro (ref. post 6)
    cartao: (t, im, h, tx) => sec('s-cartao', 'escuro', `
      ${h.camada(im.foto, 'fig')}
      <div class="cartao">
        <div class="caixa">${h.titulo(t.titulo, 'tt livre')}</div>
        <p class="rot" data-texto="1">${h.esc(t.rotulo)}</p>
        <p class="ct" data-texto="1">${h.esc(t.texto).replace(/\n/g, '<br>')}</p>
      </div>`, h, tx, 'dir'),

    // 07 · quadrado + frase em 3 linhas, faixa diagonal laranja, galpão na base, nota (ref. post 7)
    diagonal: (t, im, h, tx) => sec('s-diagonal', 'claro', `
      <div class="diag d1"></div><div class="diag d2"></div>
      ${h.camada(im.foto, 'fig')}
      ${quadrado('q7')}
      ${h.titulo(t.titulo, 'tt frase')}
      ${h.texto(t.texto, 'sub')}
      <p class="nota" data-texto="1">${h.marcar(t.nota).replace(/\n/g, '<br>')}</p>`, h, tx, 'esq'),

    // 08 · escuro: objeto grande atrás, título centralizado grande, parágrafo (ref. post 8)
    engrenagem: (t, im, h, tx) => sec('s-engrenagem', 'escuro', `
      ${h.camada(im.foto, 'fig')}
      <p class="rot" data-texto="1">${h.esc(t.rotulo)}</p>
      ${h.titulo(t.titulo, 'tt')}
      ${h.texto(t.texto, 'sub')}`, h, tx),

    // 09 · pessoa olhando para cima, formas laranja, quadrado + frase, parágrafo, botão (ref. post 9)
    final: (t, im, h, tx) => sec('s-final', 'claro', `
      <div class="forma f1"></div><div class="forma f2"></div>
      ${h.camada(im.foto, 'fig')}
      ${quadrado('q9')}
      ${h.titulo(t.titulo, 'tt frase')}
      ${h.texto(t.texto, 'sub')}
      ${h.pilula(t.pilula, 'cta')}`, h, tx),
  };
})();
