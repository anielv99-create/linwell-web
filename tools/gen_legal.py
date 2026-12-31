#!/usr/bin/env python3
# v13 · Páginas legales (privacy, terms, delete-account; EN y ES) con el diseño de la principal.
# REGLA: el texto legal no se toca. Se copia el <article class="doc"> de la página actual tal cual y
# solo se cambia la estructura alrededor (envolturas, clases, ids, un <span> en el número de Terms).
# El índice (nav con data-nav) es navegación y se deja fuera de la comparación de texto.
import os, re, sys, html, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pie
# --desde <rama>: de qué rama se lee el texto (por defecto main). Mientras el arreglo de los pasos de
# Borrar cuenta no esté en main: python3 tools/gen_legal.py --desde arreglo-pasos-eliminar-cuenta
DESDE = 'main'
if '--desde' in sys.argv:
    i = sys.argv.index('--desde'); DESDE = sys.argv[i + 1]; del sys.argv[i:i + 2]
ROOT = sys.argv[1] if len(sys.argv) > 1 else pie.ROOT
# Uso: python3 tools/gen_legal.py   (lee siempre el texto legal de la rama main, nunca de la copia ya rediseñada)

NAV = {
  'en': dict(items=[('features', 'Features'), ('how-it-works', 'How it works'), ('privacy', 'Privacy'), ('faq', 'FAQ')],
             home='Linwell, home', menu='Menu', other='Español', otherLang='es', onPage='On this page', toTop='Back to top',
             cols=[('Product', [('./#features', 'Features'), ('./#how-it-works', 'How it works'), ('./#privacy', 'Privacy'), ('./#faq', 'FAQ')]),
                   ('Legal', [('privacy.html', 'Privacy Policy'), ('terms.html', 'Terms'), ('delete-account.html', 'Delete account')]),
                   ('Contact', [('mailto:hello@getlinwell.com', 'hello@getlinwell.com'), (None, 'Español')])],
             tag='Family location sharing, privacy first.',
             copy='© 2026 Linwell · Google Play and the Google Play logo are trademarks of Google LLC.', skip='Skip to content'),
  'es': dict(items=[('funciones', 'Funciones'), ('como-funciona', 'Cómo funciona'), ('privacidad', 'Privacidad'), ('preguntas', 'Preguntas')],
             home='Linwell, inicio', menu='Menú', other='English', otherLang='en', onPage='En esta página', toTop='Volver arriba',
             cols=[('Producto', [('./#funciones', 'Funciones'), ('./#como-funciona', 'Cómo funciona'), ('./#privacidad', 'Privacidad'), ('./#preguntas', 'Preguntas')]),
                   ('Legal', [('privacy.html', 'Política de privacidad'), ('terms.html', 'Términos'), ('delete-account.html', 'Borrar cuenta')]),
                   ('Contacto', [('mailto:hello@getlinwell.com', 'hello@getlinwell.com'), (None, 'English')])],
             tag='Ubicación familiar, con la privacidad primero.',
             copy='© 2026 Linwell · Google Play y el logotipo de Google Play son marcas de Google LLC.', skip='Saltar al contenido'),
}

def strip_tags(s): return html.unescape(re.sub(r'<[^>]+>', '', s)).strip()

def header(L, pre, other_href, current):
    n = NAV[L]
    links = ''.join(f'\n      <a href="./#{i}">{t}</a>' for i, t in n['items'])
    return f'''<header class="top is-scrolled legal-top">
  <div class="wrap top-in">
    <a class="brand" href="./" aria-label="{n['home']}"><img src="{pre}assets/img/logo-64.webp" alt="" width="30" height="30">Linwell</a>
    <nav class="nav" id="nav" aria-label="Linwell">{links}
      <a class="nav-lang" href="{other_href}" hreflang="{n['otherLang']}" lang="{n['otherLang']}">{n['other']}</a>
    </nav>
    <a class="lang" href="{other_href}" hreflang="{n['otherLang']}" lang="{n['otherLang']}">{n['other']}</a>
    <button class="menu-btn" type="button" aria-controls="nav" aria-expanded="false"><span></span><b class="sr-only">{n['menu']}</b></button>
  </div>
  <div class="read-bar" aria-hidden="true"><i></i></div>
</header>'''


def toc(L, secs, cls, opened=False):
    n = NAV[L]
    items = ''.join(f'<li><a href="#{sid}">{html.escape(t, quote=False)}</a></li>' for sid, t in secs)
    return (f'<nav class="toc {cls}" data-nav aria-label="{n["onPage"]}">'
            f'<details class="toc-d"{" open" if opened else ""}><summary>{n["onPage"]}</summary>'
            f'<div class="toc-track"><span class="toc-dot" aria-hidden="true"></span><ol class="toc-list">{items}</ol></div></details></nav>')

def italic_last(h1):
    # cursiva solo como detalle: la última palabra del título (el texto no cambia)
    m = re.match(r'<h1>(.*?)</h1>', h1, re.S)
    words = m.group(1).rsplit(' ', 1)
    if len(words) < 2: return h1
    return f'<h1>{words[0]} <em class="serif">{words[1]}</em></h1>'

def slug(t, k):
    return 's' + str(k + 1)

def build(L, kind, src):
    pre = '../' if L == 'es' else ''
    other_href = ('../' if L == 'es' else 'es/') + kind + '.html'
    head = src[:src.index('</head>')]
    title = re.search(r'<title>.*?</title>', head).group(0)
    metas = '\n'.join(re.findall(r'<meta name="description"[^>]*>|<link rel="canonical"[^>]*>|<link rel="alternate"[^>]*>', head))
    art = re.search(r'<article class="doc">(.*?)</article>', src, re.S).group(1)
    # piezas: cabecera del documento (h1, fecha, entrada) y secciones, en su orden
    first_sec = art.index('<section')
    top, body = art[:first_sec], art[first_sec:]
    top = re.sub(r'<h1>.*?</h1>', lambda m: italic_last(m.group(0)), top, count=1, flags=re.S)
    secs = re.findall(r'<section[^>]*>.*?</section>', body, re.S)
    # nada de texto fuera de las secciones (si lo hubiera, se perdería)
    assert re.sub(r'<section[^>]*>.*?</section>', '', body, flags=re.S).strip() == '', kind
    # ids para el índice (se conservan los que ya existen)
    out_secs, toc_items = [], []
    for k, s in enumerate(secs):
        h2 = re.search(r'<h2>(.*?)</h2>', s, re.S).group(1)
        m = re.match(r'<section id="([^"]+)"', s)
        sid = m.group(1) if m else slug(h2, k)
        if not m: s = s.replace('<section>', f'<section id="{sid}">', 1)
        toc_items.append((sid, strip_tags(h2)))
        out_secs.append(s)
    if kind == 'privacy':
        text = '\n'.join(out_secs)
        content = (f'<header class="doc-head">\n{top.strip()}\n</header>\n'
                   f'<div class="doc-body">\n{toc(L, toc_items, "toc-route")}\n<div class="doc-text">\n{text}\n</div>\n</div>')
        bg = privacy_map()
    elif kind == 'terms':
        nums = []
        for s in out_secs:
            # número grande junto al título: el número va en un <span>, el texto queda igual
            s = re.sub(r'<h2>(\d+\.)\s', r'<h2><span class="num">\1</span> ', s, count=1)
            if re.search(r'<h2><span class="num">4\.</span>', s):
                s = s.replace('<section ', '<section class="callout" ', 1)
            nums.append(s)
        text = '\n'.join(nums)
        content = (f'<header class="doc-head">\n{top.strip()}\n</header>\n'
                   f'<div class="doc-body">\n<div class="doc-text">\n{text}\n</div>\n{toc(L, toc_items, "toc-simple")}\n</div>')
        bg = ''
    else:  # delete-account
        s0, s1, s2, s3, s4 = out_secs
        s0 = s0.replace('<section ', '<section class="steps-sec" ', 1)
        s1 = s1.replace('<section ', '<section class="mail-card" ', 1)
        s2 = s2.replace('<section ', '<section class="col-del" ', 1)
        s3 = s3.replace('<section ', '<section class="col-kept" ', 1)
        text = f'{s0}\n{s1}\n<div class="two-cols">\n{s2}\n{s3}\n</div>\n{s4}'
        content = f'<header class="doc-head">\n{top.strip()}\n</header>\n<div class="doc-body">\n<div class="doc-text">\n{text}\n</div>\n</div>'
        bg = ''
    page = f'''<!doctype html>
<html lang="{L}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
{title}
{metas}
<meta name="theme-color" content="#FFFFFF">
<link rel="icon" type="image/png" href="{pre}logo.png">
<link rel="preload" href="{pre}assets/fonts/geist-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{pre}assets/landing.css">
<link rel="stylesheet" href="{pre}assets/pie.css">
<link rel="stylesheet" href="{pre}assets/legal.css">
<script>document.documentElement.className += ' js';</script>
<script src="{pre}assets/legal.js" defer></script>
</head>
<body class="legal legal-{kind}">
<a class="skip" href="#main">{NAV[L]['skip']}</a>

{header(L, pre, other_href, kind)}

<main id="main" class="legal-main">
{bg}<div class="wrap">
<article class="doc">
{content}
</article>
</div>
</main>

{pie.footer((pre and 'es/') + kind + '.html')}
</body>
</html>
'''
    return page

def privacy_map():
    # trozo de mapa muy tenue bajo el título (calles y manzanas inventadas, como en la principal)
    s = '<svg class="doc-map" viewBox="0 0 1440 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'
    xs = [0, 110, 230, 350, 450, 590, 720, 830, 960, 1080, 1210, 1330, 1450]
    ys = [0, 80, 190, 290, 430]
    import random
    r = random.Random(5)
    for a in range(len(xs) - 1):
        for b in range(len(ys) - 1):
            if r.random() < .2: continue
            x1, x2, y1, y2 = xs[a] + 8, xs[a + 1] - 8, ys[b] + 8, ys[b + 1] - 8
            s += f'<rect x="{x1}" y="{y1}" width="{x2 - x1}" height="{y2 - y1}" rx="6" fill="{r.choice(["#E7ECF4", "#E3E9F2", "#EAEFF6"])}"/>'
    s += '<rect x="598" y="198" width="114" height="84" rx="10" fill="#DCEEDF"/>'
    s += '<path d="M980 430 C 1010 330, 1110 300, 1150 190 S 1260 80, 1330 40" stroke="#0D5FE6" stroke-width="5" stroke-linecap="round" fill="none" stroke-dasharray="1 12" opacity=".5"/>'
    s += '</svg>'
    return s

if __name__ == '__main__':
    for L, d in (('en', ''), ('es', 'es/')):
        for kind in ('privacy', 'terms', 'delete-account'):
            f = f'{ROOT}/{d}{kind}.html'
            src = subprocess.run(['git', '-C', ROOT, 'show', f'{DESDE}:{d}{kind}.html'], check=True, capture_output=True, text=True).stdout  # siempre el original de main
            out = build(L, kind, src)
            open(f, 'w').write(out)
            print(d + kind + '.html', len(out))
