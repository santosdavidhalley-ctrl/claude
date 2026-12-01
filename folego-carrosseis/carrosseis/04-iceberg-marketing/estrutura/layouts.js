/* Carrossel 04 · "O iceberg do seu marketing" · reconstrução da referência R5 (Comunico).
   Sistema: logo pequeno centralizado no topo; título gigante empilhado dominando o quadro;
   introdução em letra menor com tarja; objeto que atravessa ou se sobrepõe ao título; listras e
   grade em perspectiva; pílula contornada no rodapé ("veja na legenda" → passo do mergulho). */
(function () {
  const topo = (h, tema) => `<div class="logo-topo">${h.logo(tema === 'laranja' ? 'laranja' : 'escuro')}</div>`;
  const pilula = (h, s, cls = '') => s ? `<span class="pilula pequena contorno-p rodape-p ${cls}">${h.marcar(s)}</span>` : '';
  const intro = (h, s, cls = '') => s ? `<p class="intro ${cls}" data-texto="1">${h.marcar(s)}</p>` : '';
  const listras = (cls) => `<div class="listras ${cls}" aria-hidden="true">${'<i></i>'.repeat(7)}</div>`;

  window.LAYOUTS = {
    // 01 · iceberg cortado na linha d'água, título gigante, rótulos com linhas (ref. post 10)
    iceberg: (t, im, h) => {
      const rot = (lista, ys, lado0, cls) => lista.map((r, i) => {
        const esq = (i + lado0) % 2 === 0;
        return `<span class="rotulo-ice ${cls} ${esq ? 'esq' : 'dir'}" style="top:${ys[i]}px" data-texto="1">${h.esc(r)}</span>`;
      }).join('');
      return `
      <section class="slide laranja c04 s-iceberg">
        ${h.camada(im.foto, 'cheia')}
        ${topo(h, 'laranja')}
        ${h.titulo(t.titulo, 'tg')}
        ${h.titulo(t.titulo_lado, 'tl')}
        ${rot(t.acima, [344, 344, 410, 410], 0, 'acima')}
        <div class="linha-agua"></div>
        ${rot(t.abaixo, [540, 680, 820, 960, 1100], 1, 'abaixo')}
        ${pilula(h, t.pilula, 'claro-p')}
      </section>`;
    },

    // 02 · preto com grade em perspectiva, avisos laterais, título gigante (ref. post 1)
    grade: (t, im, h) => `
      <section class="slide escuro c04 s-grade">
        <div class="chao" aria-hidden="true"></div>
        ${topo(h, 'escuro')}
        ${t.avisos.map((a, i) => `<span class="aviso a${i + 1}" data-sobrepoe="1"><i></i>${h.esc(a)}</span>`).join('')}
        ${h.titulo(t.titulo, 'tg')}
        ${pilula(h, t.pilula)}
      </section>`,

    // 03, 04 · fundo laranja, título gigante, objeto atravessando, palavra gigante ao fundo (ref. posts 2 e 4)
    objeto: (t, im, h) => `
      <section class="slide laranja c04 s-objeto v-${t.variante}">
        ${t.fundo_palavra ? `<span class="palavra-fundo" aria-hidden="true">${h.esc(t.fundo_palavra)}</span>` : ''}
        ${h.camada(im.foto)}
        ${topo(h, 'laranja')}
        ${intro(h, t.intro)}
        ${h.titulo(t.titulo, 'tg')}
        ${h.texto(t.texto, 'sub')}
        ${t.selo ? `<span class="selo" data-texto="1">${h.esc(t.selo)}</span>` : ''}
        ${pilula(h, t.pilula)}
      </section>`,

    // 05 · preto com listras laranja, mão com anéis de luz, título à direita (ref. post 5)
    listras: (t, im, h) => `
      <section class="slide escuro c04 s-listras">
        ${listras('l-esq')}
        ${h.camada(im.foto)}
        ${topo(h, 'escuro')}
        ${intro(h, t.intro)}
        ${h.titulo(t.titulo, 'tg')}
        ${h.texto(t.texto, 'sub')}
        ${pilula(h, t.pilula)}
      </section>`,

    // 06 · celular com conversa, listras dos dois lados, título no topo (ref. post 7)
    celular: (t, im, h) => `
      <section class="slide escuro c04 s-celular">
        ${listras('l-esq2')}${listras('l-dir2')}
        ${topo(h, 'escuro')}
        ${intro(h, t.intro)}
        ${h.titulo(t.titulo, 'tg')}
        <p class="faixa-tarja" data-texto="1"><span class="tarja">${h.esc(t.tarja)}</span></p>
        <div class="fone"><div class="fone-tela"><div class="fone-topo"><i></i><b>Cliente</b><span>online</span></div>
          ${t.conversa.map(([q, m]) => `<p class="bal ${q}">${h.esc(m)}</p>`).join('')}</div></div>
        ${pilula(h, t.pilula)}
      </section>`,

    // 07 · estátua vendada, tarja e título 3 linhas (ref. post 11)
    estatua: (t, im, h) => `
      <section class="slide escuro c04 s-estatua">
        ${h.camada(im.foto)}
        ${topo(h, 'escuro')}
        <p class="faixa-tarja" data-texto="1"><span class="tarja">${h.esc(t.tarja)}</span></p>
        ${h.titulo(t.titulo, 'tg')}
        <p class="rodape-txt" data-texto="1">${h.esc(t.texto)}</p>
      </section>`,

    // 08 · cartão de vidro com lista de checks, formas laranja, botão (ref. post 9)
    lista: (t, im, h) => `
      <section class="slide escuro c04 s-lista">
        <div class="bolha b1"></div><div class="bolha b2"></div>
        ${topo(h, 'escuro')}
        ${h.titulo(t.titulo, 'tg')}
        ${h.titulo(t.destaque, 'td')}
        <div class="vidro">${t.itens.map((i) => `<p data-texto="1">${h.icone('check')}${h.esc(i)}</p>`).join('')}</div>
        ${h.pilula(t.pilula, 'cta', 'salvar')}
      </section>`,

    // 09 · pessoa com celular, tarja e título, botão (ref. post 12)
    pessoa: (t, im, h) => `
      <section class="slide laranja c04 s-pessoa">
        ${h.camada(im.foto, 'cheia')}
        ${topo(h, 'laranja')}
        <p class="faixa-tarja" data-texto="1"><span class="tarja">${h.esc(t.tarja)}</span></p>
        ${h.titulo(t.titulo, 'tg')}
        ${h.pilula(t.pilula, 'escura cta')}
      </section>`,
  };
  window.ICONES_EXTRAS = ['check', 'salvar'];
})();
