"""Comparativo visual: prancha da referência ao lado da prancha da Fôlego, para cada carrossel.

Uso: python3 ferramentas/comparar.py ref-c01.jpg ref-c02.jpg ... ref-c10.jpg
     (uma referência por carrossel, na ordem dos carrosséis; rode antes `node motor/exportar.js`)
Saída: validacao/comparativos/comparativo-NN.jpg (pasta fora do git: as referências são de terceiros)

Mapeamento usado neste projeto (ver docs/01-analise-referencias.md):
  01←R9 agyweb · 02←R1 Nexora · 03←R3 Design que vende · 04←R5 Comunico · 05←R8 wejustclick
  06←R4 Canlar laranja · 07←R2 lucknmore · 08←R7 Canlar amarelo · 09←R6 geansone · 10←R10 Elite Rankers
"""
import sys, json, pathlib
from PIL import Image, ImageDraw, ImageFont

RAIZ = pathlib.Path(__file__).resolve().parent.parent
pastas = sorted(p for p in (RAIZ / 'carrosseis').iterdir() if p.name[:2].isdigit())
refs = sys.argv[1:]
if len(refs) != len(pastas): raise SystemExit(__doc__)
saida = RAIZ / 'validacao' / 'comparativos'; saida.mkdir(parents=True, exist_ok=True)

def fonte(t):
    for f in ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf']:
        if pathlib.Path(f).exists(): return ImageFont.truetype(f, t)
    return ImageFont.load_default()

H = 1300
for pasta, ref in zip(pastas, refs):
    n = pasta.name[:2]
    a = Image.open(ref).convert('RGB'); b = Image.open(RAIZ / 'entrega' / '_pranchas' / f'carrossel-{n}_prancha.jpg').convert('RGB')
    a = a.resize((int(a.width * H / a.height), H)); b = b.resize((int(b.width * H / b.height), H))
    q = Image.new('RGB', (a.width + b.width + 120, H + 110), (28, 28, 28))
    q.paste(a, (40, 80)); q.paste(b, (a.width + 80, 80))
    d = ImageDraw.Draw(q)
    titulo = json.loads((pasta / 'conteudo' / 'textos.json').read_text()).get('titulo_prancha', pasta.name)
    d.text((40, 26), 'REFERÊNCIA', fill=(229, 229, 218), font=fonte(26))
    d.text((a.width + 80, 26), f'FÔLEGO · {n} · {titulo}', fill=(255, 89, 17), font=fonte(26))
    q.save(saida / f'comparativo-{n}.jpg', quality=88)
    print(saida / f'comparativo-{n}.jpg')
