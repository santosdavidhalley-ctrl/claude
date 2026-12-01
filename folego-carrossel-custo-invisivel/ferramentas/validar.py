"""Validação visual: compara cada slide exportado com o post correspondente da referência.

Uso:  python3 ferramentas/validar.py caminho/da/referencia.jpg
      (rode antes `node ferramentas/exportar.js`)

Gera:
  validacao/comparativos/comparativo-NN.png  referência × Fôlego, lado a lado (pasta fora do git:
                                             a referência é de terceiros)
  validacao/metricas.json                    números da comparação

Métricas (0 a 1, quanto maior, mais parecido):
  massas  correlação do mapa de claros e escuros (grade 24 × 30): mostra se peso e vazios
          estão nos mesmos lugares
  laranja sobreposição do mapa de áreas laranja: mostra se o destaque cai nas mesmas regiões
  tema    1 se os dois slides são do mesmo tipo de fundo (escuro, claro ou foto laranja)
"""
import json, sys, pathlib
import numpy as np
from PIL import Image, ImageDraw, ImageFont

RAIZ = pathlib.Path(__file__).resolve().parent.parent
GX, GY = 24, 30


def detectar_quadros(im):
    """Acha os 9 posts na prancha procurando colunas e linhas que não são fundo."""
    a = np.asarray(im.convert('RGB')).astype(int)
    fundo = a[5, 5]
    nao_fundo = np.abs(a - fundo).sum(2) > 18
    H, W = nao_fundo.shape

    def faixas(perfil, minimo):
        r, ini = [], None
        for i, v in enumerate(perfil):
            if v and ini is None: ini = i
            if not v and ini is not None: r.append((ini, i)); ini = None
        if ini is not None: r.append((ini, len(perfil)))
        return [x for x in r if x[1] - x[0] > minimo]

    cols = faixas(nao_fundo[int(H * .1):int(H * .9)].mean(0) > .25, W * .15)
    rows = faixas(nao_fundo[:, int(W * .1):int(W * .9)].mean(1) > .25, H * .15)
    if len(cols) != 3 or len(rows) != 3:
        raise SystemExit(f'não encontrei a grade 3 × 3 (colunas {cols}, linhas {rows})')
    return [(c[0], r[0], c[1], r[1]) for r in rows for c in cols]


def mapa_massas(im):
    g = np.asarray(im.convert('L').resize((GX, GY), Image.BOX)).astype(float)
    return (g - g.mean()) / (g.std() + 1e-6), g.mean() / 255


def mapa_laranja(im):
    hsv = np.asarray(im.convert('RGB').resize((GX * 4, GY * 4), Image.BOX).convert('HSV')).astype(float)
    h, s, v = hsv[..., 0] * 360 / 255, hsv[..., 1] / 255, hsv[..., 2] / 255
    m = ((h > 8) & (h < 40) & (s > .55) & (v > .55)).astype(float)
    return np.asarray(Image.fromarray((m * 255).astype('uint8')).resize((GX, GY), Image.BOX)) > 60


def tema(im):
    a = np.asarray(im.convert('RGB').resize((54, 68))).astype(float) / 255
    lum = a.mean()
    laranja = ((a[..., 0] > .55) & (a[..., 0] > a[..., 1] * 1.6) & (a[..., 1] > a[..., 2])).mean()
    if lum > .6: return 'claro'           # fundo claro continua claro, mesmo com muito laranja
    if laranja > .2: return 'foto laranja'  # na referência, posts de foto laranja passam de 30%; os demais ficam abaixo de 10%
    return 'escuro'


def fonte(tam):
    for f in ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/TTF/DejaVuSans-Bold.ttf']:
        if pathlib.Path(f).exists(): return ImageFont.truetype(f, tam)
    return ImageFont.load_default()


def main():
    if len(sys.argv) < 2: raise SystemExit(__doc__)
    ref = Image.open(sys.argv[1]).convert('RGB')
    quadros = detectar_quadros(ref)
    textos = json.loads((RAIZ / 'conteudo/textos.json').read_text())
    saida = RAIZ / 'validacao' / 'comparativos'
    saida.mkdir(parents=True, exist_ok=True)
    W, H, M = 540, 675, 40
    resultado = []
    for i, (q, s) in enumerate(zip(quadros, textos['slides'])):
        r = ref.crop(q)
        n = Image.open(RAIZ / f'export/slide-{s["id"]}.png').convert('RGB')
        mr, _ = mapa_massas(r); mn, _ = mapa_massas(n)
        massas = float(np.clip(np.corrcoef(mr.ravel(), mn.ravel())[0, 1], 0, 1))
        lr, ln = mapa_laranja(r), mapa_laranja(n)
        uniao = (lr | ln).sum()
        laranja = float((lr & ln).sum() / uniao) if uniao else 1.0
        tr, tn = tema(r), tema(n)
        resultado.append({'slide': s['id'], 'layout': s['layout'], 'massas': round(massas, 2), 'laranja': round(laranja, 2),
                          'tema_referencia': tr, 'tema_folego': tn, 'tema': int(tr == tn)})
        quadro = Image.new('RGB', (W * 2 + M * 3, H + 110), (30, 30, 30))
        quadro.paste(r.resize((W, H), Image.LANCZOS), (M, 70))
        quadro.paste(n.resize((W, H), Image.LANCZOS), (W + M * 2, 70))
        d = ImageDraw.Draw(quadro)
        d.text((M, 24), f'REFERÊNCIA · post {i + 1}', fill=(229, 229, 218), font=fonte(20))
        d.text((W + M * 2, 24), f'FÔLEGO · slide {s["id"]} ({s["layout"]})', fill=(255, 89, 17), font=fonte(20))
        d.text((M, H + 80), f'massas {massas:.2f}   laranja {laranja:.2f}   tema: {tr} → {tn}', fill=(180, 180, 172), font=fonte(18))
        quadro.save(saida / f'comparativo-{s["id"]}.png')
        print(f'slide {s["id"]}  massas {massas:.2f}  laranja {laranja:.2f}  tema {tr:>12} → {tn}')
    (RAIZ / 'validacao' / 'metricas.json').write_text(json.dumps(resultado, ensure_ascii=False, indent=2) + '\n')
    print('comparativos em validacao/comparativos/, números em validacao/metricas.json')


main()
