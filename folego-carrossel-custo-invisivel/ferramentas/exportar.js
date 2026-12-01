/* Exporta os slides em PNG de alta resolução e gera o relatório de validação.

   Uso (na pasta do projeto):
     node ferramentas/exportar.js            → export/slide-01.png … slide-09.png (2160 × 2700)
     node ferramentas/exportar.js --escala 1 → 1080 × 1350
     node ferramentas/exportar.js --slide 7  → só o slide 7
     node ferramentas/exportar.js --servir   → só abre o servidor: http://localhost:4321/estrutura/carrossel.html

   Precisa de Node 18+ e do Playwright com Chromium (npm i -D playwright && npx playwright install chromium). */
const http = require('http');
const fs = require('fs');
const path = require('path');

const RAIZ = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const escala = Number((args[args.indexOf('--escala') + 1]) || 2) || 2;
const PORTA = 4321;
const TIPOS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2' };

const servidor = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  const arquivo = path.join(RAIZ, url === '/' ? 'estrutura/carrossel.html' : url);
  if (!arquivo.startsWith(RAIZ) || !fs.existsSync(arquivo) || fs.statSync(arquivo).isDirectory()) { res.writeHead(404); return res.end('não encontrado'); }
  res.writeHead(200, { 'Content-Type': TIPOS[path.extname(arquivo).toLowerCase()] || 'application/octet-stream' });
  fs.createReadStream(arquivo).pipe(res);
});

servidor.listen(PORTA, async () => {
  const base = `http://localhost:${PORTA}/estrutura/carrossel.html`;
  if (args.includes('--servir')) { console.log(`Pré-visualização: ${base}  (Ctrl+C para sair)`); return; }
  const { chromium } = require('playwright');
  const navegador = await chromium.launch();
  const pagina = await navegador.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: escala });
  const textos = JSON.parse(fs.readFileSync(path.join(RAIZ, 'conteudo/textos.json'), 'utf8'));
  const saida = path.join(RAIZ, 'export');
  fs.mkdirSync(saida, { recursive: true });
  const relatorio = { gerado_em: new Date().toISOString(), escala, tamanho_px: `${1080 * escala}×${1350 * escala}`, slides: [] };
  const so = args.includes('--slide') ? args[args.indexOf('--slide') + 1].padStart(2, '0') : null;
  for (const s of textos.slides.filter((x) => !so || x.id === so)) {
    await pagina.goto(`${base}?slide=${s.id}&exportar=1`);
    await pagina.waitForFunction(() => document.body.dataset.pronto === '1', null, { timeout: 30000 });
    await pagina.waitForTimeout(150);
    const info = await pagina.evaluate(() => ({ ...window.RELATORIO.slides[0], fontes: window.RELATORIO.fontes, gerais: window.RELATORIO.avisos }));
    const destino = path.join(saida, `slide-${s.id}.png`);
    await pagina.locator('section.slide').screenshot({ path: destino });
    relatorio.slides.push({ arquivo: path.relative(RAIZ, destino), ...info });
    const avisos = [...(info.avisos || []), ...(info.gerais || [])];
    console.log(`slide ${s.id} (${s.layout}) → ${path.relative(RAIZ, destino)}${avisos.length ? '\n   ⚠ ' + avisos.join('\n   ⚠ ') : '  ✓'}`);
  }
  if (so) { await navegador.close(); servidor.close(); return; }
  // prancha 3 × 3 no formato da referência
  const prancha = await navegador.newPage({ viewport: { width: 736, height: 920 }, deviceScaleFactor: 2 });
  await prancha.goto(`http://localhost:${PORTA}/estrutura/grade.html`);
  await prancha.waitForFunction(() => document.body.dataset.pronto === '1', null, { timeout: 30000 });
  await prancha.locator('.prancha').screenshot({ path: path.join(saida, 'grade-3x3.png') });
  console.log('prancha → export/grade-3x3.png');
  fs.mkdirSync(path.join(RAIZ, 'validacao'), { recursive: true });
  fs.writeFileSync(path.join(RAIZ, 'validacao/relatorio.json'), JSON.stringify(relatorio, null, 2));
  await navegador.close();
  servidor.close();
});
