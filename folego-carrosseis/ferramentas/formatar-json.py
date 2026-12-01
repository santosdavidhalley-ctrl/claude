"""Reformata os JSON de conteudo/ de forma compacta (listas e objetos curtos numa linha só).
Uso: python3 ferramentas/formatar-json.py [arquivos...]   (sem argumentos: todos os carrosséis)"""
import json, sys, pathlib

def fmt(o, nivel=0):
    linha = json.dumps(o, ensure_ascii=False)
    if not isinstance(o, (dict, list)) or (nivel > 0 and len(linha) + nivel * 2 <= 110):
        return linha
    pad, pad1 = '  ' * nivel, '  ' * (nivel + 1)
    if isinstance(o, list):
        return '[\n' + ',\n'.join(pad1 + fmt(v, nivel + 1) for v in o) + '\n' + pad + ']'
    return '{\n' + ',\n'.join(pad1 + json.dumps(k, ensure_ascii=False) + ': ' + fmt(v, nivel + 1) for k, v in o.items()) + '\n' + pad + '}'

raiz = pathlib.Path(__file__).resolve().parent.parent
arqs = [pathlib.Path(a) for a in sys.argv[1:]] or sorted(raiz.glob('carrosseis/*/conteudo/*.json'))
for p in arqs:
    p.write_text(fmt(json.loads(p.read_text())) + '\n')
print(len(arqs), 'arquivos formatados')
