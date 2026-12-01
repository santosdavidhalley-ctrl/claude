/* Carrossel 05 · "5 motivos para o seu site ser rápido" · reconstrução da referência R8 (wejustclick).
   O carrossel inteiro é uma faixa contínua de 8640 × 1350 sobre seda branca: cada slide mostra a sua
   janela de 1080 px e o personagem atravessa a divisa entre os slides. Título condensado com o
   final em destaque, número grande, parágrafo com palavras em destaque, logo + @ no canto. */
(function () {
  const L = 1080;
  function blocos(s, i, h, tx) {
    const x0 = i * L;
    const lado = s.lado === 'dir' ? 'dir' : 'esq';
    const pos = (cls, html) => `<div class="bloco ${cls} ${lado} t-${s.tipo}" style="left:${x0}px">${html}</div>`;
    let html = '';
    if (s.numero) html += `<span class="numero" data-texto="1">${h.esc(s.numero)}</span>`;
    html += h.titulo(s.titulo, 'tt');
    if (s.texto) html += h.texto(s.texto, 'pp');
    if (s.pilula) html += h.pilula(s.pilula, 'cta', 'seta');
    let extra = '';
    if (s.medidor) extra = `<div class="medidor" style="left:${x0 + 610}px"><svg viewBox="0 0 200 120"><path d="M20 110 A80 80 0 0 1 180 110" fill="none" stroke="#E5E5DA" stroke-width="18" stroke-linecap="round"/><path d="M20 110 A80 80 0 0 1 150 45" fill="none" stroke="#FF5911" stroke-width="18" stroke-linecap="round"/><line x1="100" y1="110" x2="146" y2="58" stroke="#1E1E1E" stroke-width="7" stroke-linecap="round"/><circle cx="100" cy="110" r="10" fill="#1E1E1E"/></svg><b>${h.esc(s.medidor.valor)}</b><span>${h.esc(s.medidor.rotulo)}</span><small>${h.esc(s.medidor.nota)}</small></div>`;
    const rod = `<div class="assinatura" style="left:${x0 + 76}px"><img src="${h.raiz}assets/brand/folego-asterisco-preto.svg" alt=""><span>${h.esc(tx.rodape)}</span></div>`;
    return pos('', html) + extra + rod;
  }

  window.LAYOUTS = {
    faixa: (t, im, h, tx, todas) => {
      const i = tx.slides.findIndex((s) => s.id === t.id);
      const faixa = (todas.faixa || []).map((p) => h.camada(p, 'corredor')).join('');
      return `
      <section class="slide claro c05">
        <div class="faixa" style="left:${-i * L}px">
          <div class="seda"></div>
          ${faixa}
          ${tx.slides.map((s, j) => blocos(s, j, h, tx)).join('')}
        </div>
      </section>`;
    },
  };
})();
