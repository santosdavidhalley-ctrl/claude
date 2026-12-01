/* Composições dos 9 slides. Cada função recebe (t = textos do slide,
   im = imagens do slide, h = ajudantes) e devolve o HTML do slide.
   As posições finas ficam em estilos.css; aqui só a ordem das camadas. */
(function () {
  const LOGO = {
    escuro: 'assets/brand/folego-wordmark-areia.svg',
    claro: 'assets/brand/folego-wordmark-preto.svg',
    foto: 'assets/brand/folego-wordmark-branco.svg',
  };
  const logo = (tema, raiz) => `<img class="logo" src="${raiz}${LOGO[tema]}" alt="Fôlego">`;

  window.LAYOUTS = {
    // 01 · digital no visor + pergunta (ref. 1)
    'capa-digital': (t, im, h) => `
      <section class="slide escuro s-capa-digital">
        ${h.camada(im.fundo, 'cheia')}
        <div class="meta">${t.rotulos.map((r) => `<span class="rotulo">${h.esc(r)}</span>`).join('')}</div>
        <div class="visor" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
        ${h.camada(im.digital)}
        <p class="chamada">${h.esc(t.chamada)}</p>
        ${h.titulo(t.titulo)}
      </section>`,

    // 02 · foto laranja cheia + título no céu, assinatura na base (ref. 2)
    'foto-titulo': (t, im, h) => `
      <section class="slide escuro s-foto-titulo">
        ${h.camada(im.foto, 'cheia')}
        ${h.titulo(t.titulo)}
        <div class="meta base">${logo('foto', h.raiz)}<span class="rotulo">${h.esc(t.rotulo)}</span></div>
      </section>`,

    // 03 · grade fina, cloche em cima, título no vão, bandeja embaixo (ref. 3)
    'revelacao': (t, im, h) => `
      <section class="slide claro s-revelacao">
        <div class="grade-fina" aria-hidden="true">
          <b class="v" style="left:76px"></b><b class="v" style="left:1003px"></b>
          <b class="h" style="top:134px"></b><b class="h" style="top:1216px"></b>
          <b class="cruz" style="left:76.75px;top:134.75px"></b><b class="cruz" style="left:1003.75px;top:134.75px"></b>
          <b class="cruz" style="left:76.75px;top:1216.75px"></b><b class="cruz" style="left:1003.75px;top:1216.75px"></b>
        </div>
        ${h.camada(im.cloche)}
        ${h.camada(im.bandeja)}
        <div class="meta">${logo('claro', h.raiz)}<span class="rotulo">${h.esc(t.rotulo)}</span></div>
        ${h.titulo(t.titulo)}
        <p class="subtitulo">${h.esc(t.subtitulo)}</p>
      </section>`,

    // 04 · título em degrau, mão com celular, três avisos (ref. 4)
    'celular-bolhas': (t, im, h) => `
      <section class="slide escuro s-celular-bolhas">
        ${h.camada(im.foto)}
        <div class="colunas" aria-hidden="true"></div>
        <div class="meta">${logo('escuro', h.raiz)}<span class="rotulo">${h.esc(t.rotulo)}</span></div>
        ${h.titulo(t.linha1, 't1')}
        ${h.titulo(t.linha2, 't2')}
        ${t.bolhas.map((b, i) => `
          <div class="bolha ${b.estilo} b${i + 1}">
            <span class="ico">${h.icone(b.icone)}</span>
            <p>${h.esc(b.texto)}</p>
            ${b.tempo ? `<span class="tempo">${h.esc(b.tempo)}</span>` : ''}
          </div>`).join('')}
      </section>`,

    // 05 · pergunta no topo, tecla 3D com rótulo, nota laranja embaixo (ref. 5)
    'tecla-formula': (t, im, h) => `
      <section class="slide claro s-tecla-formula">
        ${h.camada(im.foto, '', t.tecla)}
        <div class="meta">${logo('claro', h.raiz)}<span class="rotulo">${h.esc(t.rotulo)}</span></div>
        ${h.titulo(t.titulo)}
        <p class="formula">${h.esc(t.formula)}</p>
      </section>`,

    // 06 · moldura fina, número em destaque, duas mensagens (ref. 6)
    'bolhas-numero': (t, im, h) => `
      <section class="slide escuro s-bolhas-numero">
        <div class="moldura" aria-hidden="true">
          <b class="h" style="top:141px"></b><b class="h" style="top:1207px"></b>
          <b class="v" style="left:73px"></b><b class="v" style="left:1006px"></b>
          <b class="ponto" style="left:73.75px;top:141.75px"></b><b class="ponto" style="left:1006.75px;top:141.75px"></b>
          <b class="ponto" style="left:73.75px;top:1207.75px"></b><b class="ponto" style="left:1006.75px;top:1207.75px"></b>
        </div>
        <div class="meta">${logo('escuro', h.raiz)}<span class="rotulo">${h.esc(t.rotulo)}</span></div>
        ${h.titulo(t.titulo)}
        ${t.bolhas.map((b, i) => `
          <div class="msg ${b.estilo} m${i + 1}"><p>${h.esc(b.texto)}</p><span class="hora">${h.esc(b.hora)} ✓✓</span></div>`).join('')}
        <p class="rodape">${h.esc(t.rodape)}</p>
      </section>`,

    // 07 · foto cheia, título dividido em diagonal (ref. 7), com profundidade:
    //      a frase de cima passa atrás das pessoas (camada 'frente' = pessoas recortadas)
    //      e a de baixo fica na frente de tudo
    'foto-dividida': (t, im, h) => `
      <section class="slide escuro s-foto-dividida">
        ${h.camada(im.foto)}
        ${h.titulo(t.titulo_topo, 'topo')}
        ${h.camada(im.frente, 'frente-pessoas')}
        <div class="atmosfera" aria-hidden="true"></div>
        <div class="meta">${logo('foto', h.raiz)}<span class="rotulo">${h.esc(t.rotulo)}</span></div>
        ${h.titulo(t.titulo_base, 'base')}
      </section>`,

    // 08 · malha ondulada, título no topo, quatro marcas na base (ref. 8)
    'malha-formula': (t, im, h) => `
      <section class="slide escuro s-malha-formula">
        ${h.camada(im.fundo, 'cheia')}
        ${h.titulo(t.titulo)}
        <p class="instrucao">${h.esc(t.instrucao)}</p>
        <div class="campos">
          ${t.campos.map((c, i) => `${i ? '<span class="vezes">×</span>' : ''}
            <div class="campo">
              <span class="ico">${h.icone(c.icone)}</span>
              <span class="valor">${c.prefixo ? `<span class="pre">${h.esc(c.prefixo)}</span>` : ''}<span class="num">${h.esc(c.valor || '')}</span></span>
              <span class="nome">${h.esc(c.rotulo)}</span>
            </div>`).join('')}
        </div>
      </section>`,

    // 09 · título em três linhas com o objeto no vão, botão redondo, pilha na base (ref. 9)
    'cta-garra': (t, im, h) => `
      <section class="slide claro s-cta-garra">
        ${h.camada(im.pilha, 'pilha')}
        <div class="meta">${logo('claro', h.raiz)}<span class="rotulo">${h.esc(t.rotulo)}</span></div>
        ${h.titulo(t.linha1_esquerda, 'l1e')}
        ${h.titulo(t.linha1_direita, 'l1d')}
        ${h.titulo(t.linha2, 'l2')}
        ${h.titulo(t.linha3, 'l3')}
        ${h.camada(im.garra, 'garra')}
        <p class="nota">${h.esc(t.nota)}</p>
        <p class="texto">${h.esc(t.texto)}</p>
        <span class="botao">${h.icone('seta')}</span>
      </section>`,
  };

  /* Ajustes que dependem de medir o texto já desenhado (rodam depois das fontes). */
  window.AJUSTES = {
    'cta-garra'(el, rel) {
      const box = (s) => el.querySelector(s + ' .tx').getBoundingClientRect();
      const base = el.getBoundingClientRect();
      const fimEsq = box('.l1e').right - base.left, iniDir = box('.l1d').left - base.left;
      const garra = el.querySelector('.camada.garra');
      if (garra && garra.dataset.autoX) {
        const w = garra.offsetWidth;
        garra.style.left = Math.round((fimEsq + iniDir) / 2 - w / 2) + 'px';
        if (iniDir - fimEsq < w * 0.86) rel.avisos.push('cta-garra: o vão entre as palavras da linha 1 é menor que a garra; encurte o texto.');
      }
      const l3 = box('.l3').left - base.left;
      el.querySelector('.nota').style.left = Math.round(l3) + 'px';
      el.querySelector('.texto').style.left = Math.round(l3) + 'px';
    },
  };
})();
