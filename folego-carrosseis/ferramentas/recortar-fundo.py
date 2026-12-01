"""Recorta um objeto de um fundo de cor lisa (gera PNG com transparência).

Uso: python3 ferramentas/recortar-fundo.py entrada.jpg saida.png [tolerancia=60] [suavidade=40]
A cor do fundo é a média dos quatro cantos. Pixels parecidos com ela ficam transparentes,
com borda macia; manchas pequenas soltas são removidas.
"""
import sys
import numpy as np
from PIL import Image, ImageFilter

ent, sai = sys.argv[1], sys.argv[2]
tol = float(sys.argv[3]) if len(sys.argv) > 3 else 60
suave = float(sys.argv[4]) if len(sys.argv) > 4 else 40
im = Image.open(ent).convert('RGB')
a = np.asarray(im).astype(float)
h, w, _ = a.shape
cantos = np.concatenate([a[:12, :12].reshape(-1, 3), a[:12, -12:].reshape(-1, 3), a[-12:, :12].reshape(-1, 3), a[-12:, -12:].reshape(-1, 3)])
fundo = np.median(cantos, axis=0)
# distância perceptual simples (pesos de luminância)
d = np.sqrt(((a - fundo) ** 2 * np.array([0.3, 0.59, 0.11]) * 3).sum(2))
alfa = np.clip((d - tol) / suave, 0, 1)
# só é fundo o que está ligado à borda da imagem: buracos dentro do objeto (língua, penas) ficam opacos
from PIL import ImageDraw
binario = Image.fromarray(((alfa < 0.5) * 255).astype('uint8')).copy()  # cópia: o preenchimento precisa de imagem gravável
for x in range(0, w, 4):
    for y in (0, h - 1):
        if binario.getpixel((x, y)) == 255: ImageDraw.floodfill(binario, (x, y), 128)
for y in range(0, h, 4):
    for x in (0, w - 1):
        if binario.getpixel((x, y)) == 255: ImageDraw.floodfill(binario, (x, y), 128)
fundo_ligado = np.asarray(binario) == 128
perto = np.asarray(Image.fromarray((fundo_ligado * 255).astype('uint8')).filter(ImageFilter.MaxFilter(7))) > 0
alfa = np.where(perto, alfa, 1.0)          # longe do fundo ligado à borda: opaco
alfa = np.where(fundo_ligado & (alfa < 0.5), 0.0, alfa)
m = Image.fromarray((alfa * 255).astype('uint8'))
m = m.filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
out = im.convert('RGBA'); out.putalpha(m)
out.save(sai, optimize=True)
print(sai, 'fundo', fundo.round().astype(int).tolist())
