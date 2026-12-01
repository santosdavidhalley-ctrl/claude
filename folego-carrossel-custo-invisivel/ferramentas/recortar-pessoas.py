"""Recorta as pessoas da foto do slide 07 para a frase de cima ficar ATRÁS delas.

Uso:  python3 ferramentas/recortar-pessoas.py [foto.png] [saida.png]
Padrão: assets/images/s07-equipe-movimento.png → assets/images/s07-equipe-movimento-frente.png

Como funciona: o fundo da foto é laranja muito saturado (saturação ≥ 0,9). Tudo o que é escuro
(cabelo, ternos) ou pouco saturado (terno creme, papéis, pele) vira pessoa. A borda fica macia,
acompanhando o borrão de movimento. O PNG gerado tem o mesmo tamanho da foto e só as pessoas
opacas; no slide, ele vai por cima da frase de cima e por baixo da frase de baixo.
Se trocar a foto, rode de novo (funciona bem com fundo de cor única e saturada).
"""
import sys, pathlib
import numpy as np
from PIL import Image, ImageFilter

RAIZ = pathlib.Path(__file__).resolve().parent.parent
foto = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else RAIZ / 'assets/images/s07-equipe-movimento.png'
saida = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else RAIZ / 'assets/images/s07-equipe-movimento-frente.png'


def suave(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


im = Image.open(foto).convert('RGB')
hsv = np.asarray(im.convert('HSV')).astype(float) / 255
S, V = hsv[..., 1], hsv[..., 2]
H, W = S.shape
y = np.arange(H)[:, None] * np.ones((1, W))

# Na metade de cima o fundo é ~0,97 de saturação: dá para ser sensível e pegar a pele.
# Embaixo há vinheta escura, então o limite fica mais conservador.
alto = np.where(y < H * 0.55, 0.935, 0.86)
pouco_saturado = suave(alto, alto - 0.13, S)
escuro = suave(0.40, 0.22, V)
alfa = np.maximum(pouco_saturado, escuro)

# Rostos têm a saturação do fundo, mas são bem mais escuros que o fundo em volta.
# Estima o brilho do fundo em cada ponto (média só dos pixels de fundo, com raio grande)
# e marca como pessoa o que fica 0,08 a 0,2 abaixo dele. A vinheta das bordas entra na média.
fundo = (alfa < 0.1).astype(float)
borrar = lambda arr: np.asarray(Image.fromarray((arr * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(60))).astype(float) / 255
v_fundo = borrar(V * fundo) / np.maximum(borrar(fundo), 1e-3)
mais_escuro = suave(0.08, 0.20, v_fundo - V) * suave(H * 0.62, H * 0.5, y)  # só na faixa das cabeças
alfa = np.maximum(alfa, mais_escuro)
alfa *= 1 - suave(H * 0.845, H * 0.885, y)          # o chão não entra

m = Image.fromarray((alfa * 255).astype('uint8'))
m = m.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(5))       # furinhos
# fecha pescoço e rosto (pele que sobrou transparente) na faixa das cabeças
cabecas = m.filter(ImageFilter.MaxFilter(17)).filter(ImageFilter.MinFilter(17))
faixa = Image.fromarray((suave(H * 0.62, H * 0.5, y) * 255).astype('uint8'))
m = Image.composite(cabecas, m, faixa)
m = m.filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.GaussianBlur(1.2))

out = im.convert('RGBA')
out.putalpha(m)
out.save(saida, optimize=True)
print(f'ok: {saida.relative_to(RAIZ) if saida.is_relative_to(RAIZ) else saida}  ({W}×{H})')
