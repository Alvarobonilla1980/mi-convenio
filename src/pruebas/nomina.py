# Prueba «Mi nómina fácil» dentro de Mi Convenio. Uso: python3 src/pruebas/nomina.py <carpeta de propuestas-mejora> [carpeta de capturas]
import http.server, os, sys, threading
from functools import partial
from playwright.sync_api import sync_playwright
AQUI = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); OTRA = os.path.abspath(sys.argv[1]); CAP = sys.argv[2] if len(sys.argv) > 2 else None
class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, p):
        p = p.split('?')[0].split('#')[0]
        for a, b in (('/mi-convenio/', AQUI), ('/propuestas-mejora/', OTRA)):
            if p.startswith(a): p = os.path.join(b, p[len(a):]); return os.path.join(p, 'index.html') if p.endswith('/') else p
        return '/nada'
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=s.serve_forever, daemon=True).start(); U = f'http://127.0.0.1:{s.server_port}'
mal = 0
def ok(c, t):
    global mal; mal += not c; print('  bien ' if c else '  MAL  ', t)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium' if os.path.exists('/opt/pw-browsers/chromium') else None)
    c = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, service_workers='block'); g = c.new_page(); g.set_default_timeout(8000); err = []; g.on('pageerror', lambda e: err.append(str(e)))
    g.goto(U + '/mi-convenio/'); g.evaluate("localStorage.setItem('miconvenio', JSON.stringify({tipo:'cem',pto:'Oficial/a especialista',anos:12,meses:2,ing:'2014-10-06',px:[{n:'Elevadora',v:100}]}))"); g.reload(); g.wait_for_timeout(600)
    foto = lambda n: (g.wait_for_timeout(500), g.screenshot(path=f'{CAP}/{n}.png')) if CAP else None
    g.locator('.credit.mlv').scroll_into_view_if_needed(); foto('c1-tarjeta'); g.click('.credit.mlv [data-nom]')
    f = g.frame_locator('#nomv iframe'); t = f.locator('#yoTxt'); t.wait_for(); ok(t.inner_text() == 'Elevadora · 4 trienios · Oficial/a especialista u oficial de 1ª', 'trae puesto, antigüedad y elevadora: ' + t.inner_text())
    f.locator('nav [data-p=calc]').click(); f.locator('.dia').first.wait_for(); foto('c2-calcular'); f.locator('#bYo').click(); foto('c3-datos')
    f.locator('#bVolver').click(); g.wait_for_selector('#nomv', state='hidden'); ok('mi-convenio' in g.url and g.is_visible('.credit.mlv'), 'la flecha vuelve a Mi Convenio, donde estaba')
    g.click('.credit.mlv [data-nom]'); f.locator('#yoTxt').wait_for(); g.go_back(); g.wait_for_selector('#nomv', state='hidden'); ok(True, 'el «atrás» del móvil también')
    g.goto(U + '/mi-convenio/#chat'); g.fill('#q', 'explícame mi nómina'); g.press('#q', 'Enter'); g.locator('#log [data-nom]').click(); f.locator('#yoTxt').wait_for(); ok(True, 'se abre desde el asistente')
    g2 = c.new_page(); g2.goto(U + '/propuestas-mejora/nominas/'); g2.wait_for_selector('#yoTxt'); ok(not g2.is_visible('#bVolver'), 'abierta sola, sin flecha de volver')
    ok(not err, 'sin errores de JavaScript ' + '; '.join(err)); b.close()
print('TODO BIEN' if not mal else f'{mal} FALLOS'); sys.exit(mal > 0)
