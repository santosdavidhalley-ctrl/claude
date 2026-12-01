/* Carrossel 03 · "3 erros que fazem seu Instagram não vender" · reconstrução da referência R3.
   Sistema: etiqueta-pílula no topo; título com palavra em destaque e rabiscos à mão; objeto 3D na
   cor de destaque; duas pílulas de ação (arraste / salve); faixa de rodapé com logo e contato;
   fundos preto e branco com grade fina; faixas curvas; painel duplo contínuo no fim. */
(function () {
  const etiqueta = (h, tx, cls = '') => `<span class="etiqueta ${cls}"><i></i>${h.esc(tx.etiqueta)}</span>`;
  const botoes = (h, tx, cls = '') => `<div class="botoes ${cls}"><span class="pilula pequena">${h.icone('seta')}${h.esc(tx.botoes.arraste)}</span><span class="pilula pequena escura">${h.icone('salvar')}${h.esc(tx.botoes.salve)}</span></div>`;
  const rodape = (h, tx, tema) => `
    <div class="faixa-rodape ${tema}">
      ${h.logo(tema === 'escuro' ? 'escuro' : 'claro')}
      <div class="contato"><small>${h.esc(tx.rodape.contato)}</small><span>${h.icone('conversa')}${h.esc(tx.rodape.arroba)}</span></div>
      <p>${h.esc(tx.rodape.aviso).replace(/\n/g, '<br>')}</p>
    </div>`;
  // rabiscos feitos à mão (SVG)
  const zigue = (cls) => `<svg class="rabisco ${cls}" viewBox="0 0 120 70" aria-hidden="true"><path d="M8 52 L28 14 L40 50 L60 12 L72 48 L92 10 L104 44" fill="none" stroke="#FF5911" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const ast = (h, cls) => `<img class="doodle ${cls}" src="${h.raiz}assets/brand/folego-asterisco-laranja.svg" alt="">`;
  const curva = (d, cls = '') => `<svg class="faixa ${cls}" viewBox="0 0 1080 1350" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" fill="none" stroke="#FF5911" stroke-width="22" stroke-linecap="round"/></svg>`;

  window.LAYOUTS = {
    // 01 · fundo preto com estrelas, etiqueta, pergunta, botão, personagem na mesa (ref. post 1)
    estrelas: (t, im, h, tx) => `
      <section class="slide escuro c03 s-estrelas">
        <div class="estrelas" aria-hidden="true">${[[90, 120, 34], [210, 290, 20], [960, 150, 30], [860, 330, 18], [120, 760, 22], [980, 640, 26], [700, 90, 16]].map(([x, y, s]) => `<img src="${h.raiz}assets/brand/folego-asterisco-areia.svg" style="left:${x}px;top:${y}px;width:${s}px" alt="">`).join('')}</div>
        ${h.camada(im.foto)}
        ${etiqueta(h, tx, 'centro')}
        ${h.titulo(t.titulo, 'tc')}
        ${h.texto(t.texto, 'sub')}
        ${h.pilula(t.pilula, 'pequena cta')}
      </section>`,

    // 02 · título em 4 tamanhos com rabisco em volta da palavra, 2 botões, rodapé (ref. post 2)
    erros: (t, im, h, tx) => `
      <section class="slide claro c03 s-erros">
        <div class="textura" aria-hidden="true"></div>
        ${zigue('z-topo')}
        ${t.linhas.map((l, i) => h.titulo(l, 'l' + (i + 1))).join('')}
        ${h.texto(t.texto, 'sub')}
        ${botoes(h, tx, 'centro')}
        ${rodape(h, tx, 'escuro')}
      </section>`,

    // 03 · monitor CRT com o título dentro da tela (ref. post 3)
    monitor: (t, im, h, tx) => {
      const tela = im.foto.tela;
      const dentro = `<div class="sobre-imagem tela" style="--x:${tela.x};--y:${tela.y};--w:${tela.w};--h:${tela.h}">
        <span class="selo">${h.esc(t.selo)}</span>${h.titulo(t.titulo, 'tt livre')}${h.texto(t.texto, 'st')}</div>`;
      return `
      <section class="slide escuro c03 s-monitor">
        ${h.camada(im.foto, '', {}, dentro)}
        ${etiqueta(h, tx, 'direita')}
        ${zigue('z-mon')}
        ${botoes(h, tx, 'centro mon')}
        ${rodape(h, tx, 'escuro')}
      </section>`;
    },

    // 04 · palavra sobreposta em cursiva sobre o título, frase contornada, lembrete (ref. post 4)
    sobreposto: (t, im, h, tx) => `
      <section class="slide claro c03 s-sobreposto">
        <div class="fundo-grade"></div>
        ${curva('M-40 300 C 180 170, 330 120, 560 40', 'fx-topo')}
        <svg class="arco-cinza" viewBox="0 0 1080 1350" aria-hidden="true"><path d="M-60 900 C 200 640, 700 600, 820 1400" fill="none" stroke="#DADAD2" stroke-width="40"/></svg>
        ${zigue('z-dir')}
        ${h.titulo(t.linha1, 'l1')}
        <p class="cursiva" data-sobrepoe="1">${h.esc(t.sobre)}</p>
        ${h.titulo(t.linha2, 'l2')}
        <p class="nota-pq" data-texto="1">${h.esc(t.nota)}</p>
        <p class="destaque-oval" data-texto="1">${h.esc(t.destaque).replace(/\n/g, '<br>')}</p>
        <div class="lembrete"><svg viewBox="0 0 80 60" aria-hidden="true"><path d="M8 10 C 30 50, 50 50, 64 22 M52 26 L64 22 L68 34" fill="none" stroke="#1E1E1E" stroke-width="4" stroke-linecap="round"/></svg><span class="marcador">${h.icone('salvar')}</span><p data-texto="1">${h.marcar(t.lembrete).replace(/\n/g, '<br>')}</p></div>
        ${rodape(h, tx, 'claro')}
      </section>`,

    // 05, 06 · fundo preto com grade (ou cartão inclinado), título, apoio, botões, objeto (ref. posts 5 e 6)
    'cena-escura': (t, im, h, tx) => `
      <section class="slide escuro c03 s-cena v-${t.variante}">
        ${t.variante === 'controle' ? '<div class="cartao-incl"></div>' : '<div class="fundo-grade"></div>'}
        ${t.variante === 'controle' ? curva('M-40 1060 C 300 900, 640 860, 1120 640', 'fx-ctrl') : ''}
        ${h.camada(im.foto)}
        ${zigue('z-cena')}
        ${h.titulo(t.titulo, 'tc')}
        ${h.texto(t.texto, 'sub')}
        ${botoes(h, tx, 'centro cena')}
        ${rodape(h, tx, 'escuro')}
      </section>`,

    // 07 · fundo branco com grade, peça de xadrez gigante cortada, título com palavra enorme (ref. post 7)
    peca: (t, im, h, tx) => `
      <section class="slide claro c03 s-peca">
        <div class="fundo-grade"></div>
        ${h.camada(im.foto)}
        <div class="pontos"><i></i><i></i><i></i>${etiqueta(h, tx, 'inline')}</div>
        ${h.titulo(t.titulo, 'tc')}
        ${h.titulo(t.destaque, 'td')}
        ${h.texto(t.texto, 'sub')}
        ${botoes(h, tx, 'centro peca')}
        ${rodape(h, tx, 'claro')}
      </section>`,

    // 08–09 · painel contínuo de 2160 px: cavalo atravessando a divisa, câmera, faixa curva (ref. posts 8–9)
    panorama: (t, im, h, tx, todas) => {
      const base = t.usa ? tx.slides.find((s) => s.id === t.usa) : t;
      const ims = todas[base.id] || {};
      const e = base.esquerda, d = base.direita;
      return `
      <section class="slide escuro c03 s-panorama lado-${t.lado}">
        <div class="faixa-2160">
          <div class="fundo-grade"></div>
          <svg class="faixa-larga" viewBox="0 0 2160 1350" aria-hidden="true"><path d="M-40 1250 C 500 1090, 900 1300, 1400 1180 S 2000 700, 1900 -40" fill="none" stroke="#FF5911" stroke-width="24" stroke-linecap="round"/></svg>
          ${h.camada(ims.cavalo)}
          ${h.camada(ims.camera)}
          ${ast(h, 'a1')}${ast(h, 'a2')}
          ${h.titulo(e.titulo, 'te')}
          <ul class="itens">${e.itens.map((i) => `<li data-texto="1">${h.esc(i)}</li>`).join('')}</ul>
          <span class="pilula pequena p-esq">${h.icone('seta')}${h.esc(tx.botoes.arraste)}</span>
          ${etiqueta(h, tx, 'p-dir')}
          ${h.titulo(d.titulo, 'td2')}
          ${h.texto(d.texto, 'sd')}
          ${h.pilula(d.pilula, 'cta-d')}
        </div>
      </section>`;
    },
  };
  window.ICONES_EXTRAS = ['salvar', 'conversa'];
})();
