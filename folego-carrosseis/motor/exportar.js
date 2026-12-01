/* Exporta os carrosséis em JPG de alta resolução (2160 × 2700) e gera prancha e relatório.

   Uso (na pasta folego-carrosseis):
     node motor/exportar.js                 → todos os carrosséis
     node motor/exportar.js --c 03          → só o carrossel 03
     node motor/exportar.js --c 03 --slide 4 --escala 1   → um slide, 1080 × 1350 (rascunho)
     node motor/exportar.js --servir        → pré-visualizar: http://localhost:4322/motor/carrossel.html?c=01-ia-concorrente

   Saída: entrega/<carrossel>/carrossel-NN_slide-NN.jpg, entrega/_pranchas/<carrossel>.jpg, entrega/relatorio.json
   Precisa de Node 18+ e Playwright com Chromium. */
const http = require('http');
const fs = require('fs');
const path = require('path');

const RAIZ = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const arg = (n, d) => (args.includes(n) ? args[args.indexOf(n) + 1] : d);
const escala = Number(arg('--escala', 2));
const PORTA = 4322;
const TIPOS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2' };

const servidor = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  const arquivo = path.join(RAIZ, url);
  if (!arquivo.startsWith(RAIZ) || !fs.existsSync(arquivo) || fs.statSync(arquivo).isDirectory()) { res.writeHead(404); return res.end('não encontrado'); }
  res.writeHead(200, { 'Content-Type': TIPOS[path.extname(arquivo).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  fs.createReadStream(arquivo).pipe(res);
});

servidor.listen(PORTA, async () => {
  const base = `http://localhost:${PORTA}/motor`;
  if (args.includes('--servir')) { console.log(`Pré-visualização: ${base}/carrossel.html?c=<pasta do carrossel>  (Ctrl+C para sair)`); return; }
  const { chromium } = require('playwright');
  const nav = await chromium.launch();
  const pagina = await nav.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: escala });
  const filtro = arg('--c', null);
  const pastas = fs.readdirSync(path.join(RAIZ, 'carrosseis')).filter((p) => /^\d\d-/.test(p) && (!filtro || p.startsWith(filtro.padStart(2, '0')))).sort();
  const so = arg('--slide', null);
  const relPath = path.join(RAIZ, 'entrega', 'relatorio.json');
  const rel = fs.existsSync(relPath) ? JSON.parse(fs.readFileSync(relPath, 'utf8')) : {};
  for (const c of pastas) {
    const tx = JSON.parse(fs.readFileSync(path.join(RAIZ, 'carrosseis', c, 'conteudo/textos.json'), 'utf8'));
    const saida = path.join(RAIZ, 'entrega', c);
    fs.mkdirSync(saida, { recursive: true });
    const slides = [];
    for (const s of tx.slides.filter((x) => !so || x.id === so.padStart(2, '0'))) {
      await pagina.goto(`${base}/carrossel.html?c=${c}&slide=${s.id}&exportar=1`);
      await pagina.waitForFunction(() => document.body.dataset.pronto === '1', null, { timeout: 30000 });
      await pagina.waitForTimeout(120);
      const info = await pagina.evaluate(() => ({ ...(window.RELATORIO.slides[0] || {}), fontes: window.RELATORIO.fontes, gerais: window.RELATORIO.avisos }));
      const destino = path.join(saida, `carrossel-${c.slice(0, 2)}_slide-${s.id}.jpg`);
      const alvo = pagina.locator('section.slide');
      if (await alvo.count()) await alvo.screenshot({ path: destino, type: 'jpeg', quality: 93 });
      slides.push({ arquivo: path.relative(RAIZ, destino), ...info });
      const av = [...(info.avisos || []), ...(info.gerais || [])];
      console.log(`${c} · ${s.id} (${s.layout})${av.length ? '\n   ⚠ ' + av.join('\n   ⚠ ') : '  ✓'}`);
    }
    if (!so) {
      rel[c] = { gerado_em: new Date().toISOString(), tamanho_px: `${1080 * escala}×${1350 * escala}`, slides };
      const pr = await nav.newPage({ viewport: { width: 736, height: 1200 }, deviceScaleFactor: 2 });
      await pr.goto(`${base}/prancha.html?c=${c}`);
      await pr.waitForFunction(() => document.body.dataset.pronto === '1', null, { timeout: 30000 });
      fs.mkdirSync(path.join(RAIZ, 'entrega', '_pranchas'), { recursive: true });
      await pr.locator('.prancha').screenshot({ path: path.join(RAIZ, 'entrega', '_pranchas', `carrossel-${c.slice(0, 2)}_prancha.jpg`), type: 'jpeg', quality: 90 });
      await pr.close();
    }
  }
  if (!so) fs.writeFileSync(relPath, JSON.stringify(rel, null, 2));
  await nav.close();
  servidor.close();
});
