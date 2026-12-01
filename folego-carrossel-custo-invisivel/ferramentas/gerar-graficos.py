"""Gera os gráficos vetoriais do carrossel (digital, grades e malha).

Uso:  python3 ferramentas/gerar-graficos.py
Saída: assets/graficos/*.svg  (a semente fixa garante o mesmo desenho sempre)
"""
import math, random, re, pathlib

RAIZ = pathlib.Path(__file__).resolve().parent.parent
SAIDA = RAIZ / 'assets' / 'graficos'
LARANJA, LINHA = '#FF5911', '#1C1C1C'  # linhas quase apagadas sobre o preto, como na referência


def caminho(pts):
    return 'M' + ' L'.join(f'{x:.1f} {y:.1f}' for x, y in pts)


def asterisco_path():
    svg = (RAIZ / 'assets' / 'brand' / 'folego-asterisco-laranja.svg').read_text()
    vb = [float(v) for v in re.search(r'viewBox="([^"]+)"', svg).group(1).split()]
    return re.findall(r' d="([^"]+)"', svg), vb


def digital():
    """Digital em espiral (verticilo) com o asterisco da Fôlego vazado no centro."""
    rnd = random.Random(7)
    W, H, cx, cy = 600, 820, 300, 372
    linhas = []
    for k in range(1, 50):
        r0 = 3 + k * 9.1
        fase, fase2 = k * 0.11, k * 0.07
        pts, seg = [], []
        n = max(60, int(r0 * 1.6))
        gap = 0
        inicio = rnd.uniform(0, math.tau)
        for i in range(n + 1):
            t = inicio + math.tau * i / n
            dr = 1 + 0.035 * math.sin(3 * t + fase) + 0.025 * math.sin(5 * t + fase2) + 0.015 * math.sin(2 * t + k * 0.3)
            sy = (1.30 if math.sin(t) < 0 else 1.16) + 0.55 * math.exp(-k / 5)  # núcleo alongado; topo mais alto que a base
            x = cx + r0 * dr * math.cos(t)
            y = cy + r0 * dr * sy * math.sin(t) + (0.0009 * r0 * r0 if math.sin(t) > 0 else 0)
            if gap > 0:
                gap -= 1
                if len(seg) > 1: linhas.append(seg)
                seg = []
                continue
            seg.append((x, y))
            if rnd.random() < 0.016 + 0.03 / k:  # fins de crista e bifurcações
                gap = rnd.randint(2, 5)
        if len(seg) > 1: linhas.append(seg)
    paths, vb = asterisco_path()
    s = 230 / vb[3]
    ax, ay = cx - (vb[0] + vb[2] / 2) * s, cy + 18 - (vb[1] + vb[3] / 2) * s
    ast = ''.join(f'<path d="{d}"/>' for d in paths)
    corpo = ''.join(f'<path d="{caminho(p)}"/>' for p in linhas)
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">
<title>Digital com o asterisco da Fôlego</title>
<defs>
 <clipPath id="silhueta"><path d="M300 22 C468 22 584 176 584 382 C584 590 480 800 300 800 C120 800 16 590 16 382 C16 176 132 22 300 22 Z"/></clipPath>
 <mask id="vazado" maskUnits="userSpaceOnUse" x="0" y="0" width="{W}" height="{H}">
  <rect width="{W}" height="{H}" fill="#fff"/>
  <g transform="translate({ax:.1f} {ay:.1f}) scale({s:.4f})" fill="#000" stroke="#000" stroke-width="{18 / s:.2f}" stroke-linejoin="round">{ast}</g>
 </mask>
</defs>
<g clip-path="url(#silhueta)" mask="url(#vazado)"><g transform="rotate(-7 300 400)" fill="none" stroke="{LARANJA}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">{corpo}</g></g>
</svg>'''


def grade(W, H, passo, amp, ondas, cor, largura, semente, titulo):
    """Grade quadrada levemente torcida (fundos escuros dos slides 1 e 8)."""
    rnd = random.Random(semente)
    fx = [(rnd.uniform(0, math.tau), rnd.uniform(0.6, 1.4)) for _ in range(4)]

    def desloca(x, y):
        dx = sum(amp * math.sin(ondas * math.tau * (y / H) * m + f + x / W * 2.1) for f, m in fx[:2]) / 2
        dy = sum(amp * math.cos(ondas * math.tau * (x / W) * m + f + y / H * 1.7) for f, m in fx[2:]) / 2
        return x + dx, y + dy

    linhas = []
    for gx in range(-1, int(W / passo) + 2):
        linhas.append([desloca(gx * passo, y) for y in range(-40, H + 41, 12)])
    for gy in range(-1, int(H / passo) + 2):
        linhas.append([desloca(x, gy * passo) for x in range(-40, W + 41, 12)])
    corpo = ''.join(f'<path d="{caminho(p)}"/>' for p in linhas)
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" preserveAspectRatio="xMidYMid slice">
<title>{titulo}</title>
<g fill="none" stroke="{cor}" stroke-width="{largura}" stroke-linecap="round" stroke-linejoin="round">{corpo}</g>
</svg>'''


SAIDA.mkdir(parents=True, exist_ok=True)
(SAIDA / 's01-digital-asterisco.svg').write_text(digital())
(SAIDA / 's01-grade-escura.svg').write_text(grade(1080, 1350, 90, 9, 1.2, LINHA, 1.6, 3, 'Grade escura levemente torcida'))
(SAIDA / 's08-malha-ondulada.svg').write_text(grade(1080, 1350, 76, 44, 1.3, '#232323', 2, 11, 'Malha ondulada'))
print('ok:', ', '.join(p.name for p in sorted(SAIDA.glob('*.svg'))))
