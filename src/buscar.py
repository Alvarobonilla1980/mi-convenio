"""Busca en el texto del convenio (arts.json). Uso: python3 src/buscar.py "turno|horario"   (expresión regular, sin distinguir mayúsculas)"""
import json,re,sys,os
A=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'arts.json'),encoding='utf-8'))
r=re.compile(sys.argv[1],re.I)
for a in A:
    for p in a['p']:
        if r.search(p) or r.search(a['t']): print(f"Art. {a['n'] or '-'} · {a['t'][:50]}\n   {p[:400]}\n")
