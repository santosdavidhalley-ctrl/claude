/* Monta os slides a partir de /conteudo/textos.json e /conteudo/imagens.json.
   ?slide=3 mostra só o slide 3; sem parâmetro mostra todos.
   ?exportar=1 tira o espaçamento (usado pelo exportador). */
(async function () {
  const RAIZ = '../';
  const W = 1080, H = 1350, MARGEM_SEGURA = 56;
  const q = new URLSearchParams(location.search);
  const relatorio = { slides: [], avisos: [], pronto: false };
  window.RELATORIO = relatorio;
  if (q.get('exportar')) document.body.classList.add('exportar');

  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // *laranja*  ~cinza~  \n = nova linha
  const marcar = (s) => esc(s).replace(/\*([^*]+)\*/g, '<span class="acento">$1</span>').replace(/~([^~]+)~/g, '<span class="suave">$1</span>');
  const titulo = (s, cls = '') => `<h2 class="titulo ${cls}">${String(s).split('\n').map((l) => `<span class="ln"><span class="tx">${marcar(l)}</span></span>`).join('')}</h2>`;

  const icones = {};
  async function carregarIcones(nomes) {
    await Promise.all([...new Set(nomes)].map(async (n) => {
      const r = await fetch(`${RAIZ}assets/icones/${n}.svg`);
      icones[n] = r.ok ? (await r.text()).replace(/<title>.*?<\/title>/, '') : '';
      if (!r.ok) relatorio.avisos.push(`ícone não encontrado: ${n}`);
    }));
  }
  const camada = (slot, cls = '', rotuloTecla) => slot
    ? `<div class="camada ${cls}" data-slot="${esc(JSON.stringify(slot))}"${rotuloTecla ? ` data-tecla="${esc(rotuloTecla)}"` : ''}></div>`
    : '';
  const h = { esc, titulo, camada, raiz: RAIZ, icone: (n) => icones[n] || '' };

  /* ---------- homografia: retângulo w×h → quadrilátero (para o rótulo da tecla) ---------- */
  function matrizQuad(w, hh, p) {
    const src = [[0, 0], [w, 0], [w, hh], [0, hh]], A = [], b = [];
    for (let i = 0; i < 4; i++) {
      const [x, y] = src[i], [u, v] = p[i];
      A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u);
      A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v);
    }
    for (let c = 0; c < 8; c++) { // eliminação de Gauss
      let m = c; for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[m][c])) m = r;
      [A[c], A[m]] = [A[m], A[c]]; [b[c], b[m]] = [b[m], b[c]];
      for (let r = 0; r < 8; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k < 8; k++) A[r][k] -= f * A[c][k]; b[r] -= f * b[c]; }
    }
    const [a, bb, c, d, e, f, g, hh2] = b.map((v, i) => v / A[i][i]);
    return `matrix3d(${a},${d},0,${g},${bb},${e},0,${hh2},0,0,1,0,${c},${f},0,1)`;
  }

  async function montarCamada(div) {
    const s = JSON.parse(div.dataset.slot);
    const img = new Image();
    img.src = RAIZ + s.arquivo;
    try { await img.decode(); } catch (e) { relatorio.avisos.push(`imagem não carregou: ${s.arquivo}`); return; }
    img.alt = '';
    if (div.classList.contains('cheia')) {
      div.appendChild(img);
      if (s.filtro) img.style.filter = s.filtro;
      return;
    }
    const nw = img.naturalWidth, nh = img.naturalHeight;
    const r = Object.assign({ x0: 0, y0: 0, x1: 1, y1: 1 }, s.recorte || {});
    const k = s.largura / ((r.x1 - r.x0) * nw);
    const bw = s.largura, bh = (r.y1 - r.y0) * nh * k;
    Object.assign(img.style, { width: nw * k + 'px', height: nh * k + 'px', left: -r.x0 * nw * k + 'px', top: -r.y0 * nh * k + 'px' });
    if (s.filtro) img.style.filter = s.filtro;
    const y = s.base !== undefined ? H - bh - s.base : s.y;
    Object.assign(div.style, { width: bw + 'px', height: bh + 'px', top: y + 'px', left: (s.x === 'auto' ? 0 : s.x) + 'px', overflow: 'hidden' });
    if (s.x === 'auto') div.dataset.autoX = '1';
    if (s.mistura) div.style.mixBlendMode = s.mistura;
    if (s.desvanecer && s.desvanecer.topo) {
      const m = `linear-gradient(to bottom, transparent 0, #000 ${s.desvanecer.topo}px)`;
      div.style.webkitMaskImage = m; div.style.maskImage = m;
    }
    div.appendChild(img);
    if (s.face_tecla && div.dataset.tecla) {
      const quad = s.face_tecla.map(([x, yy]) => [(x - r.x0 * nw) * k, (yy - r.y0 * nh) * k]);
      const rot = document.createElement('div');
      rot.className = 'rotulo-tecla';
      rot.textContent = div.dataset.tecla;
      rot.style.transform = matrizQuad(400, 300, quad);
      div.appendChild(rot);
    }
  }

  /* Títulos que não cabem encolhem (até 70%) e ficam registrados no relatório. */
  function caber(slide, info) {
    const base = slide.getBoundingClientRect();
    slide.querySelectorAll('.titulo').forEach((t) => {
      const orig = parseFloat(getComputedStyle(t).fontSize);
      let fs = orig;
      const estoura = () => [...t.querySelectorAll('.tx')].some((x) => {
        const b = x.getBoundingClientRect();
        return b.left - base.left < MARGEM_SEGURA - 1 || base.right - b.right < MARGEM_SEGURA - 1;
      });
      while (estoura() && fs > orig * 0.7) { fs -= 1; t.style.fontSize = fs + 'px'; }
      if (fs !== orig) info.avisos.push(`título reduzido de ${orig}px para ${fs}px: "${t.textContent.slice(0, 40)}"`);
      if (estoura()) info.avisos.push(`título ainda passa da margem: "${t.textContent.slice(0, 40)}"`);
    });
  }

  /* Confere textos fora da área segura e sobreposição entre blocos de texto.
     Mede a área ocupada pelas letras (não a caixa inteira do bloco). */
  function areaTexto(el) {
    if (el.classList.contains('titulo')) { // largura das linhas × altura do bloco
      const xs = [...el.querySelectorAll('.tx')].map((t) => t.getBoundingClientRect());
      const b = el.getBoundingClientRect();
      return { left: Math.min(...xs.map((r) => r.left)), right: Math.max(...xs.map((r) => r.right)), top: b.top, bottom: b.bottom };
    }
    if (el.matches('.bolha, .msg, .campos')) return el.getBoundingClientRect();
    const r = document.createRange(); r.selectNodeContents(el);
    return r.getBoundingClientRect();
  }
  function conferir(slide, info) {
    const base = slide.getBoundingClientRect();
    const blocos = [...slide.querySelectorAll('.titulo, .rotulo, .chamada, .subtitulo, .formula, .rodape, .instrucao, .nota, .texto, .bolha, .msg, .campos')]
      .filter((el) => !el.closest('.bolha, .msg, .campos') || el.matches('.bolha, .msg, .campos'));
    const caixas = blocos.map((el) => ({ el, b: areaTexto(el) }));
    let menor = Infinity;
    caixas.forEach(({ el, b }) => {
      const d = Math.min(b.left - base.left, b.top - base.top, base.right - b.right, base.bottom - b.bottom);
      menor = Math.min(menor, d);
      if (d < 48) info.avisos.push(`texto a ${Math.round(d)}px da borda: "${el.textContent.trim().slice(0, 30)}"`);
    });
    info.menor_distancia_borda_px = Math.round(menor);
    for (let i = 0; i < caixas.length; i++) for (let j = i + 1; j < caixas.length; j++) {
      const a = caixas[i], c = caixas[j];
      const x = Math.min(a.b.right, c.b.right) - Math.max(a.b.left, c.b.left);
      const y = Math.min(a.b.bottom, c.b.bottom) - Math.max(a.b.top, c.b.top);
      // bolhas podem cobrir de leve o celular/foto, mas não outros textos
      if (x > 2 && y > 2) info.avisos.push(`sobreposição: "${a.el.textContent.trim().slice(0, 20)}" × "${c.el.textContent.trim().slice(0, 20)}"`);
    }
  }

  const [textos, imagens] = await Promise.all([
    fetch(RAIZ + 'conteudo/textos.json').then((r) => r.json()),
    fetch(RAIZ + 'conteudo/imagens.json').then((r) => r.json()),
  ]);
  const nomesIcones = ['seta'];
  textos.slides.forEach((s) => { (s.bolhas || []).forEach((b) => b.icone && nomesIcones.push(b.icone)); (s.campos || []).forEach((c) => nomesIcones.push(c.icone)); });
  await carregarIcones(nomesIcones);

  const so = q.get('slide');
  const lista = so ? textos.slides.filter((s, i) => String(i + 1) === so || s.id === so.padStart(2, '0')) : textos.slides;
  const palco = document.getElementById('palco');
  palco.innerHTML = lista.map((s) => {
    const fn = window.LAYOUTS[s.layout];
    if (!fn) { relatorio.avisos.push(`layout desconhecido: ${s.layout}`); return ''; }
    return fn(s, imagens[s.id] || {}, h).replace('<section ', `<section data-id="${s.id}" data-layout="${s.layout}" `);
  }).join('');

  const FONTES = ['400 40px "Climate Crisis"', '400 20px Lato', '700 20px Lato', '900 20px Lato'];
  await Promise.all(FONTES.map((f) => document.fonts.load(f, 'ÁÃÇÉÊÍÓÔÕÚ×R$0123')));
  await document.fonts.ready;
  await Promise.all([...palco.querySelectorAll('.camada[data-slot]')].map(montarCamada));
  const fontesOk = FONTES.every((f) => document.fonts.check(f));
  if (!fontesOk) relatorio.avisos.push('alguma fonte da marca não carregou');

  palco.querySelectorAll('section.slide').forEach((el) => {
    const info = { id: el.dataset.id, layout: el.dataset.layout, avisos: [] };
    caber(el, info);
    if (window.AJUSTES[el.dataset.layout]) window.AJUSTES[el.dataset.layout](el, info);
    conferir(el, info);
    info.imagens = [...el.querySelectorAll('.camada img')].map((i) => ({ arquivo: decodeURI(i.src.split('/assets/')[1] || i.src), ok: i.complete && i.naturalWidth > 0, px: `${i.naturalWidth}×${i.naturalHeight}` }));
    relatorio.slides.push(info);
  });
  relatorio.fontes = fontesOk;
  relatorio.pronto = true;
  document.body.dataset.pronto = '1';
})();
