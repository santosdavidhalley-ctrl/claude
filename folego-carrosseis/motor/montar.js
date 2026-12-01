/* Monta um carrossel a partir de carrosseis/<c>/conteudo (textos e imagens)
   e carrosseis/<c>/estrutura (layouts.js e estilos.css).
   Uso: carrossel.html?c=01-ia-concorrente            todos os slides
        carrossel.html?c=01-ia-concorrente&slide=3    só o slide 3
        &exportar=1                                    sem espaçamento (exportador) */
(async function () {
  const RAIZ = '../';
  const H = 1350, MARGEM = 56;
  const q = new URLSearchParams(location.search);
  const C = q.get('c');
  const BASE = `${RAIZ}carrosseis/${C}/`;
  const relatorio = { slides: [], avisos: [], pronto: false };
  window.RELATORIO = relatorio;
  if (q.get('exportar')) document.body.classList.add('exportar');

  const carregar = (tag, attrs) => new Promise((ok, erro) => {
    const el = Object.assign(document.createElement(tag), attrs);
    el.onload = ok; el.onerror = () => erro(new Error('não carregou: ' + (attrs.src || attrs.href)));
    document.head.appendChild(el);
  });
  await carregar('link', { rel: 'stylesheet', href: BASE + 'estrutura/estilos.css' });
  await carregar('script', { src: BASE + 'estrutura/layouts.js' });

  /* ---------- marcação do texto ----------
     \n nova linha · *laranja* · ~cinza~ · [tarja] · {vazado} · ((contornado)) · **negrito** */
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const marcar = (s) => esc(s)
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
    .replace(/\*([^*]+)\*/g, '<span class="acento">$1</span>')
    .replace(/~([^~]+)~/g, '<span class="suave">$1</span>')
    .replace(/\[([^\]]+)\]/g, '<span class="tarja">$1</span>')
    .replace(/\{([^}]+)\}/g, '<span class="contorno">$1</span>')
    .replace(/\(\(([^)]+)\)\)/g, '<span class="circulado">$1</span>');
  const titulo = (s, cls = '') => s ? `<h2 class="titulo ${cls}">${String(s).split('\n').map((l) => `<span class="ln"><span class="tx">${marcar(l)}</span></span>`).join('')}</h2>` : '';
  const texto = (s, cls = '') => s ? `<p class="texto ${cls}">${marcar(s)}</p>` : '';

  const icones = {};
  async function carregarIcone(n) {
    if (icones[n] !== undefined) return;
    const r = await fetch(`${RAIZ}assets/icones/${n}.svg`);
    icones[n] = r.ok ? (await r.text()).replace(/<title>.*?<\/title>/, '') : '';
    if (!r.ok) relatorio.avisos.push(`ícone não encontrado: ${n}`);
  }
  const LOGOS = { escuro: 'folego-wordmark-areia.svg', claro: 'folego-wordmark-preto.svg', foto: 'folego-wordmark-branco.svg', laranja: 'folego-wordmark-laranja-bg.svg' };
  // inner: HTML posto sobre a imagem, em coordenadas da imagem original (classe .sobre-imagem, --x --y --w --h)
  const camada = (slot, cls = '', extra = {}, inner = '') => slot
    ? `<div class="camada ${cls}" data-slot="${esc(JSON.stringify(slot))}"${Object.entries(extra).map(([k, v]) => ` data-${k}="${esc(v)}"`).join('')}>${inner}</div>`
    : '';
  const h = {
    esc, marcar, titulo, texto, camada, raiz: RAIZ, base: BASE,
    icone: (n) => icones[n] || '',
    logo: (tema = 'escuro', cls = '') => `<img class="logo ${cls}" src="${RAIZ}assets/brand/${LOGOS[tema]}" alt="Fôlego">`,
    meta: (tema, rotulo, cls = '') => `<div class="meta ${cls}"><img class="logo" src="${RAIZ}assets/brand/${LOGOS[tema]}" alt="Fôlego">${rotulo ? `<span class="rotulo">${esc(rotulo)}</span>` : ''}</div>`,
    seta: (cls = '') => `<span class="seta ${cls}">${icones.seta || ''}</span>`,
    pilula: (s, cls = '', icone) => s ? `<span class="pilula ${cls}">${marcar(s)}${icone ? icones[icone] || '' : ''}</span>` : '',
  };

  /* ---------- homografia: retângulo → quadrilátero (texto em perspectiva) ---------- */
  function matrizQuad(w, hh, p) {
    const src = [[0, 0], [w, 0], [w, hh], [0, hh]], A = [], b = [];
    for (let i = 0; i < 4; i++) {
      const [x, y] = src[i], [u, v] = p[i];
      A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u);
      A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v);
    }
    for (let c = 0; c < 8; c++) {
      let m = c; for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[m][c])) m = r;
      [A[c], A[m]] = [A[m], A[c]]; [b[c], b[m]] = [b[m], b[c]];
      for (let r = 0; r < 8; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k < 8; k++) A[r][k] -= f * A[c][k]; b[r] -= f * b[c]; }
    }
    const [a, bb, c, d, e, f, g, h2] = b.map((v, i) => v / A[i][i]);
    return `matrix3d(${a},${d},0,${g},${bb},${e},0,${h2},0,0,1,0,${c},${f},0,1)`;
  }
  window.MATRIZ_QUAD = matrizQuad;

  /* ---------- imagens ----------
     slot: { arquivo, x, y, largura, recorte:{x0,y0,x1,y1}, base, mistura, filtro,
             desvanecer:{topo,base,esquerda,direita}, girar, espelhar, opacidade } */
  async function montarCamada(div) {
    const s = JSON.parse(div.dataset.slot);
    const img = new Image();
    img.src = (s.arquivo.startsWith('assets/') ? RAIZ : BASE) + s.arquivo;
    try { await img.decode(); } catch (e) { relatorio.avisos.push(`imagem não carregou: ${s.arquivo}`); return; }
    img.alt = '';
    if (s.filtro) img.style.filter = s.filtro;
    if (s.opacidade !== undefined) div.style.opacity = s.opacidade;
    if (s.mistura) div.style.mixBlendMode = s.mistura;
    const mascaras = [];
    const d = s.desvanecer || {};
    if (d.topo) mascaras.push(`linear-gradient(to bottom, transparent 0, #000 ${d.topo}px)`);
    if (d.base) mascaras.push(`linear-gradient(to top, transparent 0, #000 ${d.base}px)`);
    if (d.esquerda) mascaras.push(`linear-gradient(to right, transparent 0, #000 ${d.esquerda}px)`);
    if (d.direita) mascaras.push(`linear-gradient(to left, transparent 0, #000 ${d.direita}px)`);
    if (d.raio) mascaras.push(`radial-gradient(ellipse at center, #000 ${d.raio}%, transparent 72%)`);
    if (mascaras.length) { const m = mascaras.join(', '); div.style.webkitMaskImage = m; div.style.maskImage = m; if (mascaras.length > 1) { div.style.webkitMaskComposite = 'source-in'; div.style.maskComposite = 'intersect'; } }
    if (div.classList.contains('cheia')) { div.prepend(img); return; }
    const nw = img.naturalWidth, nh = img.naturalHeight;
    const r = Object.assign({ x0: 0, y0: 0, x1: 1, y1: 1 }, s.recorte || {});
    const k = s.largura / ((r.x1 - r.x0) * nw);
    const bw = s.largura, bh = (r.y1 - r.y0) * nh * k;
    Object.assign(img.style, { width: nw * k + 'px', height: nh * k + 'px', left: -r.x0 * nw * k + 'px', top: -r.y0 * nh * k + 'px' });
    const y = s.base !== undefined ? H - bh - s.base : s.y;
    Object.assign(div.style, { width: bw + 'px', height: bh + 'px', top: y + 'px', left: s.x + 'px', overflow: 'hidden' });
    const tr = [];
    if (s.girar) tr.push(`rotate(${s.girar}deg)`);
    if (s.espelhar) tr.push('scaleX(-1)');
    if (tr.length) div.style.transform = tr.join(' ');
    div.style.setProperty('--k', k); div.style.setProperty('--ox', r.x0 * nw); div.style.setProperty('--oy', r.y0 * nh);
    div.prepend(img);
    // HTML encaixado em perspectiva: <div class="sobre-quad" data-quad='[[x,y]×4]' data-qw="400" data-qh="300">
    div.querySelectorAll('.sobre-quad[data-quad]').forEach((el) => {
      const qw = +(el.dataset.qw || 400), qh = +(el.dataset.qh || 300);
      const quad = JSON.parse(el.dataset.quad).map(([x, yy]) => [(x - r.x0 * nw) * k, (yy - r.y0 * nh) * k]);
      Object.assign(el.style, { position: 'absolute', left: 0, top: 0, width: qw + 'px', height: qh + 'px', transformOrigin: '0 0', transform: matrizQuad(qw, qh, quad) });
    });
    if (s.quad && div.dataset.rotuloQuad) { // texto aplicado em perspectiva sobre a imagem
      const quad = s.quad.map(([x, yy]) => [(x - r.x0 * nw) * k, (yy - r.y0 * nh) * k]);
      const rot = document.createElement('div');
      rot.className = 'rotulo-quad';
      rot.innerHTML = marcar(div.dataset.rotuloQuad).replace(/\n/g, '<br>');
      rot.style.transform = matrizQuad(400, 300, quad);
      div.appendChild(rot);
    }
  }

  /* ---------- títulos que não cabem encolhem (até 70%) ---------- */
  function caber(slide, info) {
    const base = slide.getBoundingClientRect();
    const visivel = (el) => { const r = el.getBoundingClientRect(); return r.right > base.left && r.left < base.right && r.bottom > base.top && r.top < base.bottom; };
    slide.querySelectorAll('.titulo:not(.livre)').forEach((t) => {
      if (!visivel(t)) return; // parte de painel contínuo fora deste slide
      const orig = parseFloat(getComputedStyle(t).fontSize);
      let fs = orig;
      const estoura = () => [...t.querySelectorAll('.tx')].some((x) => {
        const b = x.getBoundingClientRect();
        return b.left - base.left < MARGEM - 1 || base.right - b.right < MARGEM - 1;
      });
      while (estoura() && fs > orig * 0.7) { fs -= 1; t.style.fontSize = fs + 'px'; }
      if (fs !== orig) info.avisos.push(`título reduzido de ${orig}px para ${fs}px: "${t.textContent.slice(0, 40)}"`);
      if (estoura()) info.avisos.push(`título passa da margem: "${t.textContent.slice(0, 40)}"`);
    });
  }

  /* ---------- texto fora da área segura e sobreposição texto × texto ---------- */
  function area(el) {
    if (el.classList.contains('titulo')) {
      const xs = [...el.querySelectorAll('.tx')].map((t) => t.getBoundingClientRect());
      const b = el.getBoundingClientRect();
      return { left: Math.min(...xs.map((r) => r.left)), right: Math.max(...xs.map((r) => r.right)), top: b.top, bottom: b.bottom };
    }
    if (el.matches('.pilula, .cartao, .seta')) return el.getBoundingClientRect();
    const r = document.createRange(); r.selectNodeContents(el);
    return r.getBoundingClientRect();
  }
  function conferir(slide, info) {
    const base = slide.getBoundingClientRect();
    const blocos = [...slide.querySelectorAll('.titulo:not(.decorativo), .texto, .rotulo, .pilula, .numero, [data-texto]')]
      .filter((el) => !el.closest('.pilula, .cartao') || el.matches('.pilula'));
    const caixas = blocos.map((el) => ({ el, b: area(el) }))
      .filter((c) => (c.b.width !== 0 || c.b.right - c.b.left > 0) && c.b.right > base.left && c.b.left < base.right); // ignora o que está fora (painel contínuo)
    let menor = Infinity;
    caixas.forEach(({ el, b }) => {
      const d = Math.min(b.left - base.left, b.top - base.top, base.right - b.right, base.bottom - b.bottom);
      menor = Math.min(menor, d);
      if (d < 44) info.avisos.push(`texto a ${Math.round(d)}px da borda: "${el.textContent.trim().slice(0, 30)}"`);
    });
    info.menor_distancia_borda_px = Math.round(menor);
    for (let i = 0; i < caixas.length; i++) for (let j = i + 1; j < caixas.length; j++) {
      const a = caixas[i], c = caixas[j];
      if (a.el.contains(c.el) || c.el.contains(a.el) || a.el.dataset.sobrepoe || c.el.dataset.sobrepoe) continue;
      const x = Math.min(a.b.right, c.b.right) - Math.max(a.b.left, c.b.left);
      const y = Math.min(a.b.bottom, c.b.bottom) - Math.max(a.b.top, c.b.top);
      if (x > 2 && y > 2) info.avisos.push(`sobreposição: "${a.el.textContent.trim().slice(0, 20)}" × "${c.el.textContent.trim().slice(0, 20)}"`);
    }
  }

  const [textos, imagens] = await Promise.all([
    fetch(BASE + 'conteudo/textos.json').then((r) => r.json()),
    fetch(BASE + 'conteudo/imagens.json').then((r) => r.json()),
  ]);
  const nomes = new Set(['seta']);
  JSON.stringify(textos).replace(/"icone":\s*"([^"]+)"/g, (_, n) => nomes.add(n));
  (window.ICONES_EXTRAS || []).forEach((n) => nomes.add(n));
  await Promise.all([...nomes].map(carregarIcone));

  const so = q.get('slide');
  const lista = so ? textos.slides.filter((s, i) => String(i + 1) === so || s.id === so.padStart(2, '0')) : textos.slides;
  const palco = document.getElementById('palco');
  palco.innerHTML = lista.map((s) => {
    const fn = window.LAYOUTS[s.layout];
    if (!fn) { relatorio.avisos.push(`layout desconhecido: ${s.layout}`); return ''; }
    return fn(s, imagens[s.id] || {}, h, textos, imagens).replace('<section ', `<section data-id="${s.id}" data-layout="${s.layout}" `);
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
    const aj = window.AJUSTES && window.AJUSTES[el.dataset.layout];
    if (aj) aj(el, info);
    conferir(el, info);
    info.imagens = [...el.querySelectorAll('.camada img')].map((i) => ({ arquivo: decodeURI(i.src.split('/carrosseis/')[1] || i.src.split('/assets/')[1] || ''), ok: i.complete && i.naturalWidth > 0, px: `${i.naturalWidth}×${i.naturalHeight}` }));
    relatorio.slides.push(info);
  });
  relatorio.fontes = fontesOk;
  relatorio.pronto = true;
  document.body.dataset.pronto = '1';
})().catch((e) => { window.RELATORIO = { slides: [], avisos: [String(e)], pronto: true }; document.body.dataset.pronto = '1'; console.error(e); });
