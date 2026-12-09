"""Monta ../index.html a partir de app.html (código de la app) y arts.json (texto del convenio).
Uso: python3 src/build.py            (desde la raíz del repo)"""
import json,re,os
D=os.path.dirname(os.path.abspath(__file__))
a=json.load(open(os.path.join(D,'arts.json'),encoding='utf-8'))
# Arreglos de la extracción del PDF: títulos partidos en dos líneas y apartados a) b) c) pegados
fixes={21:'trabajadoras',59:'en situaciones especiales',61:'por cáncer u otra enfermedad grave',80:'usuarias',102:'acoso por razón de sexo'}
for x in a:
    if x['n'] in fixes:
        f=fixes[x['n']]; assert x['p'][0].startswith(f+' '),x['n']
        x['t']+=' '+f; x['p'][0]=x['p'][0][len(f)+1:]
    if x['n']==79: x['t']=x['t'].rstrip('í')
    np=[]
    for p in x['p']:
        np+= re.split(r' (?=[a-k]\) [A-ZÁÉÍÓÚ])',p)
    x['p']=np
s=json.dumps(a,ensure_ascii=False).replace('</','<\\/')
html=open(os.path.join(D,'app.html'),encoding='utf-8').read()
assert html.count('__ARTS__')==1
# número de versión = el de la caché de sw.js (miconvenio-vNN), con la fecha del día
import datetime
v=re.search(r"miconvenio-v(\d+)",open(os.path.join(D,'..','sw.js'),encoding='utf-8').read()).group(1)
ver=f"{v} · {datetime.date.today().strftime('%d/%m/%Y')}"
out=os.path.join(D,'..','index.html')
open(out,'w',encoding='utf-8').write(html.replace('__ARTS__',s).replace('__VER__',ver))
print('index.html montado:',os.path.getsize(out),'bytes')
