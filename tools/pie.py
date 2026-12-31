#!/usr/bin/env python3
"""Linwell · el pie de página de TODA la web, en un solo sitio.

Para cambiar el pie (textos, enlaces, orden): edita este archivo y ejecuta

    python3 tools/pie.py

Reescribe el <footer> de las 11 páginas (EN y ES) y se asegura de que todas cargan assets/pie.css
(el aspecto del pie también vive en un solo archivo: assets/pie.css).

- En la principal (index.html, es/index.html), arriba del pie va el bloque de descarga (fotos,
  título y botones). Lo escribe tools/gen_landing.py entre <!-- descarga --> y <!-- /descarga -->;
  este script lo conserva tal cual.
- En las demás páginas, el mismo pie sin ese bloque.
- El idioma del pie lleva a la MISMA página en el otro idioma.
- La 404 es también la página de las placas QR (/f/<token>) y se sirve en cualquier dirección:
  por eso usa rutas absolutas. Su CSP no permite estilos en línea: el pie no usa atributos style.
"""
import os, re, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))

TXT = {
  'en': dict(product='Product', legal='Legal', contact='Contact',
             prod=[('#features', 'Features'), ('#how-it-works', 'How it works'), ('#privacy', 'Privacy'), ('#faq', 'FAQ')],
             docs=[('privacy.html', 'Privacy Policy'), ('terms.html', 'Terms'), ('delete-account.html', 'Delete account')],
             other='Español', otherLang='es', tag='Family location sharing, privacy first.',
             copy='© 2026 Linwell · Google Play and the Google Play logo are trademarks of Google LLC.'),
  'es': dict(product='Producto', legal='Legal', contact='Contacto',
             prod=[('#funciones', 'Funciones'), ('#como-funciona', 'Cómo funciona'), ('#privacidad', 'Privacidad'), ('#preguntas', 'Preguntas')],
             docs=[('privacy.html', 'Política de privacidad'), ('terms.html', 'Términos'), ('delete-account.html', 'Borrar cuenta')],
             other='English', otherLang='en', tag='Ubicación familiar, con la privacidad primero.',
             copy='© 2026 Linwell · Google Play y el logotipo de Google Play son marcas de Google LLC.'),
}
MAIL = 'hello@getlinwell.com'

# página → idioma, ruta a /assets, ruta a la principal de su idioma, la misma página en el otro idioma
PAGES = {
  'index.html':             dict(L='en', assets='',       home='',    other='es/',  main=True),
  'es/index.html':          dict(L='es', assets='../',    home='',    other='../',  main=True),
  'privacy.html':           dict(L='en', assets='',       home='./',  other='es/privacy.html'),
  'terms.html':             dict(L='en', assets='',       home='./',  other='es/terms.html'),
  'delete-account.html':    dict(L='en', assets='',       home='./',  other='es/delete-account.html'),
  'es/privacy.html':        dict(L='es', assets='../',    home='./',  other='../privacy.html'),
  'es/terms.html':          dict(L='es', assets='../',    home='./',  other='../terms.html'),
  'es/delete-account.html': dict(L='es', assets='../',    home='./',  other='../delete-account.html'),
  'get/index.html':         dict(L='en', assets='../',    home='../', other='../es/get/'),
  'es/get/index.html':      dict(L='es', assets='../../', home='../', other='../../get/'),
  '404.html':               dict(L='en', assets='/',      home='/',   other='/es/', es_alt='pie-es'),
}
# La 404 no sabe el idioma hasta que f.js mira el navegador: lleva también el pie en español en un
# <template id="pie-es"> (HTML inerte, válido con su CSP) y f.js lo pone en lugar del inglés.
ALT = {'pie-es': dict(L='es', assets='/', home='/es/', other='/')}

def footer(page, top=''):
    """El <footer> completo de una página. `top` = bloque de descarga (solo en la principal)."""
    p = PAGES[page]
    html = _footer(p, top)
    if p.get('es_alt'):
        alt = _footer(ALT[p['es_alt']]).split('\n', 1)[1]   # sin el comentario de la primera línea
        html += f'\n<template id="{p["es_alt"]}">\n{alt}\n</template>'
    return html

def _footer(p, top=''):
    t = TXT[p['L']]; home = p['home']; ol = t['otherLang']
    def a(href, text, other=False):
        extra = f' hreflang="{ol}" lang="{ol}"' if other else ''
        return f'<a href="{href}"{extra}>{text}</a>'
    prod = [a(home + h, n) for h, n in t['prod']]
    docs = [a(home + h, n) for h, n in t['docs']]
    other = a(p['other'], t['other'], other=True)
    def col(title, items):
        return f'<nav class="pie-col" aria-label="{title}"><h3>{title}</h3><ul>' + ''.join(f'<li>{x}</li>' for x in items) + '</ul></nav>'
    def line(title, items):
        return f'<ul class="pie-line" aria-label="{title}">' + ''.join(f'<li>{x}</li>' for x in items) + '</ul>'
    if p.get('main'):
        opening = '<footer class="pie pie--main end" id="{}" data-pause>'.format('descargar' if p['L'] == 'es' else 'download')
        head = f'\n<!-- descarga -->\n{top}\n<!-- /descarga -->'
    else:
        opening = '<footer class="pie">'
        head = '\n  <div class="pie-glow" aria-hidden="true"></div>'
    return f'''<!-- Pie común a toda la web: lo escribe tools/pie.py (no editar a mano) -->
{opening}{head}
  <div class="pie-wrap">
    <div class="pie-cols">
      <div class="pie-brand"><a href="{home or './'}"><img src="{p['assets']}assets/img/logo-64.webp" alt="" width="30" height="30" loading="lazy">Linwell</a><p>{t['tag']}</p></div>
      {col(t['product'], prod)}
      {col(t['legal'], docs)}
      {col(t['contact'], [a('mailto:' + MAIL, MAIL.replace('@', '<wbr>@')), other])}
    </div>
    <nav class="pie-mini" aria-label="{t['legal']}">
      {line(t['legal'], docs)}
      {line(t['contact'], [a('mailto:' + MAIL, MAIL), other])}
    </nav>
    <p class="pie-copy">{t['copy']}</p>
  </div>
</footer>'''

FOOT_RE = re.compile(r'(?:<!-- Pie común[^\n]*-->\n)?<footer\b.*?</footer>(?:\n<template id="pie-es">.*?</template>)?', re.S)
TOP_RE = re.compile(r'<!-- descarga -->\n(.*?)\n<!-- /descarga -->', re.S)

def css_link(page):
    return f'<link rel="stylesheet" href="{PAGES[page]["assets"]}assets/pie.css">'

def apply(page, html):
    m = list(FOOT_RE.finditer(html))
    assert len(m) == 1, f'{page}: {len(m)} <footer>'
    top = ''
    if PAGES[page].get('main'):
        tm = TOP_RE.search(m[0].group(0))
        assert tm, f'{page}: falta el bloque de descarga (ejecuta tools/gen_landing.py)'
        top = tm.group(1)
    html = html[:m[0].start()] + footer(page, top) + html[m[0].end():]
    if css_link(page) not in html:
        html = html.replace('</head>', css_link(page) + '\n</head>', 1)
    return html

if __name__ == '__main__':
    root = sys.argv[1] if len(sys.argv) > 1 else ROOT
    for page in PAGES:
        f = os.path.join(root, page)
        s = open(f).read()
        n = apply(page, s)
        if n != s:
            open(f, 'w').write(n)
        print(f'{page:24s} {"pie actualizado" if n != s else "sin cambios"}')
