/* Carrossel 01 · "Seu concorrente já usa IA" · reconstrução da referência R9 (agyweb).
   Sistema da referência: ícone da marca no canto superior esquerdo, título centralizado com
   palavras em destaque (cor, tarja ou contorno), cena 3D com brilho laranja, pílulas, e rodapé
   com contato à esquerda e endereço à direita. */
(function () {
  const marca = (h) => `<img class="ico-marca" src="${h.raiz}assets/brand/folego-asterisco-laranja.svg" alt="Fôlego">`;
  const rodape = (h, tx) => `<div class="rodape"><span>${h.esc(tx.rodape.esquerda)}</span><span>${h.esc(tx.rodape.direita)}</span></div>`;
  const numero = (t) => t.numero ? `<span class="numero n-cena">${t.numero}</span>` : '';

  const grafico = (etiquetas = []) => `
    <svg class="grafico" viewBox="0 0 1080 420" aria-hidden="true">
      <defs><linearGradient id="gl" x1="0" x2="1"><stop offset="0" stop-color="#FF5911" stop-opacity=".2"/><stop offset="1" stop-color="#FF5911"/></linearGradient></defs>
      ${[0, 1, 2, 3, 4].map((i) => `<line x1="90" x2="990" y1="${60 + i * 80}" y2="${60 + i * 80}" stroke="rgba(255,255,255,.08)" stroke-width="2"/>`).join('')}
      <polyline points="90,360 260,300 380,330 520,210 640,250 780,130 990,60" fill="none" stroke="url(#gl)" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>
      ${[[520, 210], [780, 130]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11" fill="#FF5911"/>`).join('')}
    </svg>
    ${etiquetas.map((e, i) => `<span class="etiqueta e${i + 1}" data-sobrepoe="1">${e}</span>`).join('')}`;

  window.LAYOUTS = {
    // 01 · cabeça de IA nítida no meio da multidão borrada (ref. post 14)
    capa: (t, im, h, tx) => `
      <section class="slide escuro c01 s-capa">
        ${h.camada(im.fundo, 'cheia')}
        <div class="vinheta"></div>
        ${marca(h)}
        ${h.titulo(t.titulo_pequeno, 'tp')}
        ${h.titulo(t.titulo, 'tg')}
        <p class="frase-tarja"><span class="tarja">${h.esc(t.tarja)}</span></p>
        ${h.pilula(t.pilula, 'cta')}
        ${rodape(h, tx)}
      </section>`,

    // 02 · título grande, notebook com painel sobre a rocha, rastros de luz (ref. post 1)
    notebook: (t, im, h, tx) => {
      const p = t.painel;
      const tela = im.foto && im.foto.tela;
      const painel = tela ? `
        <div class="sobre-imagem painel" style="--x:${tela.x};--y:${tela.y};--w:${tela.w};--h:${tela.h}">
          <div class="p-topo"><i></i><b>${h.esc(p.titulo)}</b><span>esta semana</span></div>
          <div class="p-cartoes">${p.itens.map((i) => `<div><span>${h.esc(i)}</span><em></em></div>`).join('')}</div>
          <svg viewBox="0 0 400 120" preserveAspectRatio="none"><defs><linearGradient id="pf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF5911" stop-opacity=".55"/><stop offset="1" stop-color="#FF5911" stop-opacity="0"/></linearGradient></defs>
            <path d="M0 110 L40 96 L80 100 L120 84 L160 88 L200 66 L240 72 L280 48 L320 54 L360 26 L400 8 L400 120 L0 120 Z" fill="url(#pf)"/>
            <polyline points="0,110 40,96 80,100 120,84 160,88 200,66 240,72 280,48 320,54 360,26 400,8" fill="none" stroke="#FF5911" stroke-width="3"/></svg>
        </div>` : '';
      return `
      <section class="slide escuro c01 s-notebook">
        ${h.camada(im.foto, '', {}, painel)}
        ${marca(h)}
        ${h.titulo(t.titulo, 'tg')}
        ${h.texto(t.texto, 'sub')}
        ${rodape(h, tx)}
      </section>`;
    },

    // 03, 04, 05, 08 · número + título + apoio no topo, cena 3D embaixo (ref. posts 4, 3, 6, 7)
    cena: (t, im, h, tx) => `
      <section class="slide escuro c01 s-cena v-${t.variante}">
        ${h.camada(im.foto)}
        <div class="vinheta"></div>
        ${marca(h)}
        ${numero(t)}
        ${h.titulo(t.titulo, 'tc')}
        ${h.texto(t.texto, 'sub')}
        ${t.variante === 'foguete' || t.variante === 'montanha' ? grafico(t.etiquetas) : ''}
        ${t.pilulas ? `<div class="pilulas">${t.pilulas.map((p) => `<span class="pilula pequena">${h.esc(p)}</span>`).join('')}</div>` : ''}
        ${rodape(h, tx)}
      </section>`,

    // 06 · feixe de luz saindo do vulcão, título escuro dentro do feixe (ref. post 9)
    feixe: (t, im, h, tx) => `
      <section class="slide escuro c01 s-feixe">
        ${h.camada(im.foto)}
        <div class="cone" aria-hidden="true"></div>
        ${marca(h)}
        ${numero(t)}
        ${h.titulo(t.titulo, 'tf')}
        <p class="texto frase-feixe">${h.marcar(t.texto).replace(/\n/g, '<br>')}</p>
        ${rodape(h, tx)}
      </section>`,

    // 07 · rosto com óculos de VR, frases em tarjas no visor, botão (ref. post 13)
    visor: (t, im, h, tx) => `
      <section class="slide escuro c01 s-visor">
        ${h.camada(im.foto)}
        <div class="vinheta"></div>
        ${marca(h)}
        ${numero(t)}
        ${h.titulo(t.titulo, 'tv')}
        ${h.pilula(t.pilula, 'cta')}
        ${rodape(h, tx)}
      </section>`,

    // 09 · tarjas empilhadas, selo redondo, pessoas ao fundo, botão (ref. post 15)
    final: (t, im, h, tx) => `
      <section class="slide escuro c01 s-final">
        ${h.camada(im.fundo, 'cheia')}
        <div class="vinheta"></div>
        ${marca(h)}
        ${h.titulo(t.titulo, 'tq')}
        <div class="pilha">${t.tarjas.map((x, i) => `<span class="bloco b${i + 1}" data-texto="1">${h.esc(x)}</span>`).join('')}</div>
        <span class="selo" data-sobrepoe="1">${h.esc(t.selo).replace(/\n/g, '<br>')}</span>
        ${h.pilula(t.pilula, 'cta')}
        ${rodape(h, tx)}
      </section>`,
  };
})();
