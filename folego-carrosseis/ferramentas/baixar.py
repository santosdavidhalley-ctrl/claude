"""Baixa uma imagem gerada (URL) e salva em JPG; com --dividir, separa um painel duplo em dois.

Uso: python3 ferramentas/baixar.py URL destino.jpg [--dividir destino-direita.jpg] [--png]
"""
import sys, io, subprocess, pathlib
from PIL import Image

url, destino = sys.argv[1], pathlib.Path(sys.argv[2])
dados = subprocess.run(['curl', '-sf', '-L', url], capture_output=True, check=True).stdout
im = Image.open(io.BytesIO(dados))
destino.parent.mkdir(parents=True, exist_ok=True)

def salvar(img, p):
    p = pathlib.Path(p)
    if '--png' in sys.argv or p.suffix == '.png': img.save(p, optimize=True)
    else: img.convert('RGB').save(p, quality=93, optimize=True)
    print(p, img.size)

if '--dividir' in sys.argv:
    w, h = im.size; meio = w // 2; folga = max(6, w // 160)
    salvar(im.crop((0, 0, meio - folga, h)), destino)
    salvar(im.crop((meio + folga, 0, w, h)), sys.argv[sys.argv.index('--dividir') + 1])
else:
    salvar(im, destino)
