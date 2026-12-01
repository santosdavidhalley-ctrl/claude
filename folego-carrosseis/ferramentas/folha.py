"""Folha de contato rápida de um carrossel exportado: python3 ferramentas/folha.py 01 saida.png [largura_slide]"""
import sys, pathlib
from PIL import Image
RAIZ = pathlib.Path(__file__).resolve().parent.parent
c = next(p for p in sorted((RAIZ / 'entrega').iterdir()) if p.name.startswith(sys.argv[1].zfill(2)))
fs = sorted(c.glob('carrossel-*_slide-*.jpg'))
W = int(sys.argv[3]) if len(sys.argv) > 3 else 360; H = W * 5 // 4; cols = 3
folha = Image.new('RGB', (cols * W + (cols - 1) * 12, ((len(fs) + cols - 1) // cols) * (H + 12) - 12), (40, 40, 40))
for i, f in enumerate(fs):
    folha.paste(Image.open(f).convert('RGB').resize((W, H), Image.LANCZOS), ((i % cols) * (W + 12), (i // cols) * (H + 12)))
folha.save(sys.argv[2]); print(sys.argv[2], len(fs), 'slides')
