#!/usr/bin/env python3
# Escribe index.html y es/index.html completos desde una sola plantilla:  python3 tools/gen_landing.py
# El pie (columnas, enlaces, ©) NO está aquí: es común a toda la web y vive en tools/pie.py.
# Dibujos de las tarjetas: welcome-art.tsx de familia-app (MapArt, SosArt, PlacesArt, PrivacyArt) en SVG.
# Textos: solo los de la web actual, la app (welcome.tsx, family.tsx, circle-setup.tsx, index.tsx)
# y, en las preguntas frecuentes, frases de Privacy y Terms.
import os, re, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pie
ROOT = sys.argv[1] if len(sys.argv) > 1 else pie.ROOT

BLUE, RED, INK, GREEN = '#2F6BFF', '#E5484D', '#0F172A', '#16A34A'
PLAY = 'https://play.google.com/store/apps/details?id=com.getlinwell.app'
TF = 'https://testflight.apple.com/join/4VUbCprF'

def esc(s): return s.replace('&', '&amp;').replace('<', '&lt;').replace('"', '&quot;')
def tw(text, size, k=0.56): return len(text) * size * k

# ---------------------------------------------------------------- textos
T = {
'en': dict(
  lang='en', pre='', other='es/', otherLang='es', otherName='Español',
  title='Linwell — Family location sharing, privacy first',
  desc='Linwell lets family members see each other on a map, get arrival and departure notices, speed and SOS alerts, and talk in a family chat.',
  canon='https://getlinwell.com/', skip='Skip to content', home='Linwell, home', menu='Menu',
  ids=dict(features='features', privacy='privacy', faq='faq', download='download', how='how-it-works'),
  nav=['Features', 'How it works', 'Privacy', 'FAQ'], navDl='Download',
  heroPill='Family location sharing',
  h1=['Your', 'family,'], h1em='close', h1end='by.',
  lead='Linwell lets family members see each other on a map, get arrival and departure notices, speed and SOS alerts, and talk in a family chat.',
  playAlt='Get it on Google Play', beta='Try on iPhone', betaTag='TestFlight beta', betaShort='iPhone · Beta',
  fine='Linwell for iPhone is in beta on TestFlight · For adults 18+ · Free during the launch period', fineShort='For adults 18+ · Free during the launch period',
  scrDriving='Driving', scrArriving='Arrives at Work in ~2 min',
  notifWhen='now', notifBody='📍 Leo arrived at Work', bubbleAt='Leo · At Work', leftB='🚶 Leo left Work', bubbleDrive='Leo · Driving',
  featPill='What Linwell does', featH2=('Map, SOS and ', 'family', ' chat'),
  st=['Leo · on the way', 'SOS active', 'The Rivera Family', 'Leo · at Work'], stWalk='Leo · on the way',
  c1=('Live family map', 'Know where everyone is in real time, without having to call or text.'),
  c2=('SOS and alerts', 'Send an SOS to your family and receive speed, low-battery and weather alerts.'),
  c3=('Family chat', 'Talk with your family, share photos and send your location in a message.'),
  c4=('Places and alerts', 'Create Places like Home or Work and get an alert on arrival or departure.'),
  now='now', leoDriving='Leo · Driving', atHome='At Home', sosActive='SOS active',
  sosN='Manuel sent an SOS', sosS='Tap to see their location on the map',
  work='Work', placeN='Leo arrived at Work', placeS='Just now',
  loc='📍 My location', openMap='Tap to open in maps',
  msgs=['Good morning, family! All good?', 'Going to the park with Toby', 'Perfect, see you this afternoon'],
  times=['9:05 AM', '9:40 AM', '9:41 AM', '9:42 AM'],
  mapAlt='Linwell welcome illustration: Leo driving on the map, Ana and Manuel at home.',
  sosAlt='Linwell welcome illustration: Manuel sent an SOS and the family sees it on the map.',
  placeAlt='Linwell illustration: Leo enters the Work place and the family gets the notice “Leo arrived at Work”.',
  chatAlt='Linwell family chat with messages from Ana, Manuel and Leo.',
  band=[('Your family,', '<em class="serif">always</em> close'), ('Knowing they', 'got there <em class="serif">safe</em>'),
        ('Your location,', '<em class="serif">only</em> for your family'), ('No ads.', 'We <em class="serif">never</em> sell your data'),
        ('SOS,', 'one <em class="serif">tap</em> away')],
  bandAria='Linwell: your family, always close',
  howPill='How it works', howH2=('Ready in ', 'three', ' steps'),
  steps=[('Create your family', 'Download Linwell, create your account and create your family. You’ll be the admin and decide who sees whom.'),
         ('Invite them with a code', 'Share your invite code. Each person downloads Linwell (Android or iPhone), creates their account, chooses “Join with a code” and enters it.'),
         ('Approve and choose who sees whom', 'Only approve people you know. Until approved, they can’t see anyone. Then turn on the people each one will see on the map.')],
  codeLbl='Invite code', joinBtn='Join with a code', approve='Approve',
  famLbl='Family name', famName='The Rivera Family', famBtn='Create family',  # circle-setup.tsx: setup2.familyName, setup.create
  leoPill='Each member', leoH2=('When they ', 'urgently', ' need to reach you'),
  leoP='Your family admin can ring your phone with an alarm when they urgently need to reach you (on Android it rings even on silent).',
  handPill='Driving summary', handH2=('Driving summary for ', 'your ', 'family'),
  handP='Trips, miles and speeding by day, week or month.',
  handP2='People who can see you on the map can also see your driving summary.',
  handStats=['Trips', 'Miles', 'Speeding'], handRange=['Day', 'Week', 'Month'],
  handAlt='A hand holding a phone with the Linwell driving summary for the Rivera Family: 67.7 mi, 12 trips and no speeding this week.',
  fTitle='Driving summary', fSub='No speeding in this period',
  privPill='Only your family', privH2=('Your location is shown ', 'only', ' to family members the admin has allowed'),
  privLead='Enforced on our server, not just in the app.',
  promises=['Routes are deleted automatically after 30 days.', 'We do not use your data for advertising and we never sell it.',
            'Every member can pause or stop sharing their location, leave the family or delete their account at any time.'],
  canSee='Can see', canSeeHint='Turn on the people they will see on the map.', admin='Admin',
  privArtAlt='Illustration: Leo can see Ana on the map; whether he sees Manuel depends on the switch the admin turns on.',
  faqPill='FAQ', faqH2=('Questions, ', 'answered', ''),
  faqSrc='From our', privacyDoc='Privacy Policy', termsDoc='Terms', deleteDoc='Delete account',
  faq=[('Who can see my location?', ['Your family’s admin can see your location and driving details.', 'Other members can see you only if the admin allows it, and see speed and routes only with that permission.', 'Speed alerts go to the admin and to members who have the “Driving details” permission.', 'These rules are enforced on our server, not just in the app.'], 'p'),
       ('Can I pause sharing my location?', ['Every member can pause or stop sharing their location, leave the family or delete their account at any time.'], 't'),
       ('Does it work on iPhone?', ['On iPhone, Linwell asks iOS for location access “Always”, so your family can see you when Linwell is not open.', 'If you choose “While Using the App”, your family may not see you while Linwell is closed.'], 'p'),
       ('How much does it cost?', ['Linwell is free during the launch period. In the future, some features may require a paid plan.', 'If that happens, we will let you know at least 30 days in advance. You will never be charged unless you agree to it first.'], 't'),
       ('How long are routes kept?', ['Routes are kept for up to 30 days and then deleted automatically.', 'Place arrivals and departures and speed alerts are kept for up to 90 days and then deleted automatically.'], 'p'),
       ('Who can use Linwell?', ['You must be at least 18 years old to use Linwell, join a family or create one.'], 'p'),
       ('Does Linwell replace emergency services?', ['Linwell does not replace emergency services. In an emergency, call 911.', 'The SOS button alerts your family, not emergency services (outside the U.S., call your local emergency number).'], 't'),
       ('How do I delete my account?', ['In the app: My settings → Delete account (at the bottom of the screen).', 'If you don’t have the app installed, email hello@getlinwell.com with the subject “Delete my account” from your account’s email address and we will delete it within 30 days.'], 'd')],
  endH2=('Your family, ', 'always', ' close'),
  endP='Download Linwell and invite your family.',
  clusterAlt='Ana, Leo and Manuel at Home on the Linwell map.',
  footTag='Family location sharing, privacy first.',
  footCols=[('Product', [('#features', 'Features'), ('#how-it-works', 'How it works'), ('#privacy', 'Privacy'), ('#faq', 'FAQ')]),
            ('Legal', [('privacy.html', 'Privacy Policy'), ('terms.html', 'Terms'), ('delete-account.html', 'Delete account')]),
            ('Contact', [('mailto:hello@getlinwell.com', 'hello@getlinwell.com'), ('es/', 'Español')])],
  copy='© 2026 Linwell · Google Play and the Google Play logo are trademarks of Google LLC.',
),
'es': dict(
  lang='es', pre='../', other='../', otherLang='en', otherName='English',
  title='Linwell — Ubicación familiar, con la privacidad primero',
  desc='Linwell permite a los miembros de una familia ver su ubicación en un mapa, recibir avisos de llegada y salida, alertas de velocidad y SOS, y hablar en un chat familiar.',
  canon='https://getlinwell.com/es/', skip='Saltar al contenido', home='Linwell, inicio', menu='Menú',
  ids=dict(features='funciones', privacy='privacidad', faq='preguntas', download='descargar', how='como-funciona'),
  nav=['Funciones', 'Cómo funciona', 'Privacidad', 'Preguntas'], navDl='Descargar',
  heroPill='Ubicación familiar',
  h1=['Tu', 'familia,'], h1em='cerca.', h1end='',
  lead='Linwell permite a los miembros de una familia ver su ubicación en un mapa, recibir avisos de llegada y salida, alertas de velocidad y SOS, y hablar en un chat familiar.',
  playAlt='Disponible en Google Play', beta='Probar en iPhone', betaTag='Beta en TestFlight', betaShort='iPhone · Beta',
  fine='Linwell para iPhone está en beta en TestFlight · Para mayores de 18 años · Gratis durante el lanzamiento', fineShort='Para mayores de 18 años · Gratis durante el lanzamiento',
  scrDriving='Manejando', scrArriving='Llega a Trabajo en ~2 min',
  notifWhen='ahora', notifBody='📍 Leo llegó a Trabajo', bubbleAt='Leo · En Trabajo', leftB='🚶 Leo salió de Trabajo', bubbleDrive='Leo · Manejando',
  featPill='Qué hace Linwell', featH2=('Mapa, SOS y chat ', 'familiar', ''),
  st=['Leo · en camino', 'SOS activo', 'Familia Rivera', 'Leo · en Trabajo'], stWalk='Leo · en camino',
  c1=('Mapa familiar en vivo', 'Sabe dónde está cada uno en tiempo real, sin tener que llamar ni escribir.'),
  c2=('SOS y alertas', 'Envía un SOS a tu familia y recibe alertas de velocidad, batería baja y clima.'),
  c3=('Chat familiar', 'Habla con tu familia, comparte fotos y envía tu ubicación en un mensaje.'),
  c4=('Lugares y avisos', 'Crea Lugares como Casa o Trabajo y recibe un aviso al llegar o salir.'),
  now='ahora', leoDriving='Leo · Manejando', atHome='En Casa', sosActive='SOS activo',
  sosN='Manuel envió un SOS', sosS='Toca para ver su ubicación en el mapa',
  work='Trabajo', placeN='Leo llegó a Trabajo', placeS='Hace un momento',
  loc='📍 Mi ubicación', openMap='Toca para abrir en el mapa',
  msgs=['¡Buenos días, familia! ¿Todo bien?', 'Voy con Toby al parque', 'Perfecto, nos vemos en la tarde'],
  times=['9:05 a. m.', '9:40 a. m.', '9:41 a. m.', '9:42 a. m.'],
  mapAlt='Ilustración de bienvenida de Linwell: Leo manejando en el mapa, Ana y Manuel en casa.',
  sosAlt='Ilustración de bienvenida de Linwell: Manuel envió un SOS y la familia lo ve en el mapa.',
  placeAlt='Ilustración de Linwell: Leo entra al lugar Trabajo y la familia recibe el aviso «Leo llegó a Trabajo».',
  chatAlt='Chat familiar de Linwell con mensajes de Ana, Manuel y Leo.',
  band=[('Tu familia,', '<em class="serif">siempre</em> cerca'), ('Saber que', 'llegaron <em class="serif">bien</em>'),
        ('Tu ubicación,', '<em class="serif">solo</em> para tu familia'), ('Sin anuncios.', 'Sin vender tus <em class="serif">datos</em>'),
        ('El SOS,', 'a un <em class="serif">toque</em>')],
  bandAria='Linwell: tu familia, siempre cerca',
  howPill='Cómo funciona', howH2=('Listo en ', 'tres', ' pasos'),
  steps=[('Crea tu familia', 'Descarga Linwell, crea tu cuenta y crea tu familia. Serás el administrador y decidirás quién ve a quién.'),
         ('Invítalos con un código', 'Comparte tu código de invitación. Cada persona descarga Linwell (Android o iPhone), crea su cuenta, elige «Unirme con un código» y lo escribe.'),
         ('Aprueba y elige quién ve a quién', 'Solo aprueba a personas que conoces. Hasta que las apruebes no ven a nadie. Después activa a las personas que cada uno podrá ver en el mapa.')],
  codeLbl='Código de invitación', joinBtn='Unirme con un código', approve='Aprobar',
  famLbl='Nombre de la familia', famName='Familia Rivera', famBtn='Crear familia',  # circle-setup.tsx: setup2.familyName, setup.create
  leoPill='Cada miembro', leoH2=('Cuando necesita localizarte con ', 'urgencia', ''),
  leoP='El administrador puede hacer sonar tu teléfono con una alarma cuando necesita localizarte con urgencia (en Android sonará aunque esté en silencio).',
  handPill='Resumen de manejo', handH2=('Resumen de manejo para ', 'tu ', 'familia'),
  handP='Viajes, millas y excesos de velocidad por día, semana o mes.',
  handP2='Las personas que pueden verte en el mapa también pueden ver tu resumen de manejo.',
  handStats=['Viajes', 'Millas', 'Excesos'], handRange=['Día', 'Semana', 'Mes'],
  handAlt='Una mano sostiene un teléfono con el Resumen de manejo de Linwell de la Familia Rivera: 67.7 mi, 12 viajes y sin excesos esta semana.',
  fTitle='Resumen de manejo', fSub='Sin excesos en este periodo',
  privPill='Solo tu familia', privH2=('Tu ubicación ', 'solo', ' la ven los miembros que el administrador autorice'),
  privLead='Y eso se aplica en nuestro servidor, no solo en la app.',
  promises=['Los recorridos se borran automáticamente a los 30 días.', 'No usamos tus datos para publicidad y nunca los vendemos.',
            'Cada miembro puede pausar o dejar de compartir su ubicación, salir de la familia o borrar su cuenta cuando quiera.'],
  canSee='Puede ver a', canSeeHint='Activa a las personas que podrá ver en el mapa.', admin='Admin',
  privArtAlt='Ilustración: Leo puede ver a Ana en el mapa; que vea a Manuel depende del interruptor que activa el administrador.',
  faqPill='Preguntas', faqH2=('Preguntas ', 'frecuentes', ''),
  faqSrc='De nuestra', privacyDoc='Política de privacidad', termsDoc='Términos', deleteDoc='Borrar cuenta',
  faq=[('¿Quién puede ver mi ubicación?', ['El administrador de tu familia puede ver tu ubicación y tus detalles de manejo.', 'Otros miembros solo te ven si el administrador lo permite, y solo ven velocidad y trayectoria si tienen ese permiso.', 'Las alertas de velocidad les llegan al administrador y a quien tenga el permiso «Detalles de manejo».', 'Estas reglas se aplican en nuestro servidor, no solo en la app.'], 'p'),
       ('¿Puedo pausar mi ubicación?', ['Cada miembro puede pausar o dejar de compartir su ubicación, salir de la familia o borrar su cuenta cuando quiera.'], 't'),
       ('¿Funciona en iPhone?', ['En iPhone, Linwell le pide a iOS el acceso a la ubicación «Siempre», para que tu familia pueda verte cuando Linwell no está abierta.', 'Si eliges «Al usar la app», puede que tu familia no te vea mientras Linwell está cerrada.'], 'p'),
       ('¿Cuánto cuesta?', ['Linwell es gratis durante el lanzamiento. En el futuro, algunas funciones podrían requerir un plan de pago.', 'Si eso pasa, te avisaremos con al menos 30 días de anticipación. Nunca se te cobrará nada sin que lo aceptes antes.'], 't'),
       ('¿Cuánto tiempo se guardan los recorridos?', ['Los recorridos se guardan hasta 30 días y después se borran automáticamente.', 'Las llegadas y salidas de lugares y las alertas de velocidad se guardan hasta 90 días y después se borran automáticamente.'], 'p'),
       ('¿Quién puede usar Linwell?', ['Para usar Linwell, unirte a una familia o crearla debes tener al menos 18 años.'], 'p'),
       ('¿Linwell reemplaza a los servicios de emergencia?', ['Linwell no reemplaza a los servicios de emergencia. En una emergencia llama al 911.', 'El botón SOS avisa a tu familia, no a los servicios de emergencia (fuera de EE. UU., llama al número de emergencias de tu país).'], 't'),
       ('¿Cómo borro mi cuenta?', None, 'd')],
  endH2=('Tu familia, ', 'siempre', ' cerca'),
  endP='Descarga Linwell e invita a tu familia.',
  clusterAlt='Ana, Leo y Manuel en Casa en el mapa de Linwell.',
  footTag='Ubicación familiar, con la privacidad primero.',
  footCols=[('Producto', [('#funciones', 'Funciones'), ('#como-funciona', 'Cómo funciona'), ('#privacidad', 'Privacidad'), ('#preguntas', 'Preguntas')]),
            ('Legal', [('privacy.html', 'Política de privacidad'), ('terms.html', 'Términos'), ('delete-account.html', 'Borrar cuenta')]),
            ('Contacto', [('mailto:hello@getlinwell.com', 'hello@getlinwell.com'), ('../', 'English')])],
  copy='© 2026 Linwell · Google Play y el logotipo de Google Play son marcas de Google LLC.',
),
}

# ---------------------------------------------------------------- piezas SVG (welcome-art.tsx)
def defs(px):
    return ('<defs>'
            f'<filter id="{px}pin" x="-40%" y="-30%" width="180%" height="190%"><feDropShadow dx="0" dy="8" stdDeviation="8" flood-color="#0F172A" flood-opacity=".28"/></filter>'
            f'<filter id="{px}pill" x="-30%" y="-60%" width="160%" height="260%"><feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#0F172A" flood-opacity=".18"/></filter>'
            f'<filter id="{px}card" x="-10%" y="-40%" width="120%" height="200%"><feDropShadow dx="0" dy="14" stdDeviation="13" flood-color="#0F172A" flood-opacity=".22"/></filter>'
            '</defs>')

def mapbase(px, extra=''):
    g = (f'<g id="{px}mb"><rect width="342" height="440" fill="#EEF1F5"/>'
         '<rect x="14" y="14" width="120" height="96" rx="10" fill="#E2E7EE"/><rect x="160" y="14" width="168" height="96" rx="10" fill="#E2E7EE"/>'
         '<rect x="14" y="136" width="96" height="140" rx="10" fill="#D9EBDF"/><rect x="136" y="136" width="192" height="64" rx="10" fill="#E2E7EE"/>'
         '<rect x="136" y="226" width="90" height="50" rx="10" fill="#E2E7EE"/><rect x="252" y="226" width="76" height="120" rx="10" fill="#E2E7EE"/>'
         '<rect x="14" y="302" width="212" height="44" rx="10" fill="#E2E7EE"/><rect x="14" y="372" width="140" height="56" rx="10" fill="#E2E7EE"/>'
         '<rect x="180" y="372" width="148" height="56" rx="10" fill="#DCE6F3"/>'
         '<path d="M0 123H342M0 289H342M0 359H342M147 0V440M123 123V359M239 213V440M123 213H342" stroke="#fff" stroke-width="12" fill="none"/>'
         '<path d="M0 123H342M147 0V440" stroke="#F6D88B" stroke-width="3" fill="none" opacity=".8"/></g>')
    return g + f'<use href="#{px}mb" transform="translate(0 0) scale(-1 1)"/><use href="#{px}mb" transform="translate(684 0) scale(-1 1)"/>' + extra

def pin(px, n, cx, top, size, border, color, img, cls=''):
    r = size / 2; cy = top + r; t0, t1 = (9, 11) if size >= 60 else (7, 9)
    yb = top + size - 3
    return (f'<g class="pin {cls}" filter="url(#{px}pin)">'
            f'<path d="M{cx - t0} {yb}L{cx + t0} {yb}L{cx} {yb + t1}Z" fill="{color}"/>'
            f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{color}"/>'
            f'<clipPath id="{px}c{n}"><circle cx="{cx}" cy="{cy}" r="{r - border}"/></clipPath>'
            f'<image href="{img}" x="{cx - r + border}" y="{top + border}" width="{size - 2 * border}" height="{size - 2 * border}" clip-path="url(#{px}c{n})" preserveAspectRatio="xMidYMid slice"/></g>')

def pill(px, cx, top, text, dot, pad, size=12, weight=600, fill='#fff', color=INK, shadow=True):
    h = size * 1.25 + 2 * pad[0]; w = pad[1] * 2 + (14 if dot else 0) + tw(text, size)
    x = cx - w / 2
    flt = ' filter="url(#' + px + 'pill)"' if shadow else ''
    s = f'<g{flt}><rect x="{x:.1f}" y="{top}" width="{w:.1f}" height="{h:.1f}" rx="{h / 2:.1f}" fill="{fill}"/>'
    tx = x + pad[1]
    if dot:
        s += f'<circle cx="{tx + 4:.1f}" cy="{top + h / 2:.1f}" r="4" fill="{dot}"/>'; tx += 14
    s += f'<text x="{tx:.1f}" y="{top + h / 2 + size * 0.36:.1f}" font-size="{size}" font-weight="{weight}" fill="{color}">{esc(text)}</text></g>'
    return s, h

def svg_open(px, alt, cls=''):
    return f'<svg class="art-svg {cls}" viewBox="0 0 342 280" preserveAspectRatio="xMidYMid meet" role="img" aria-label="{esc(alt)}">' + defs(px)

def notice(px, t, icon_bg, icon, title, body, cls=''):
    s = f'<g class="notice {cls}"><g filter="url(#{px}card)"><rect x="14" y="22" width="314" height="73" rx="18" fill="#fff" fill-opacity=".97"/></g>'
    s += f'<rect x="28" y="40.5" width="36" height="36" rx="10" fill="{icon_bg}"/>' + icon
    s += f'<text x="76" y="45" font-size="12" font-weight="500" fill="#64748B">Linwell</text><text x="314" y="45" font-size="12" font-weight="500" fill="#64748B" text-anchor="end">{t["now"]}</text>'
    s += f'<text x="76" y="64" font-size="15" font-weight="700" fill="{INK}">{esc(title)}</text>'
    s += f'<text x="76" y="81" font-size="12.5" fill="#475569">{esc(body)}</text></g>'
    return s

def map_art(t, pre):
    px = 'ma' + t['lang']
    s = svg_open(px, t['mapAlt']) + mapbase(px)
    # escritorio (≥1024, tarjeta ancha y baja): Ana y Manuel se separan a los lados y Leo baja un poco (clases dk-*)
    s += f'<path class="mb-only" d="M84 168C104 146 130 132 156 126S204 116 226 112" stroke="{BLUE}" stroke-width="4" stroke-dasharray="2 8" stroke-linecap="round" fill="none"/>'
    s += f'<path class="dk-only" d="M44 168C74 144 112 132 146 127S204 122 226 120" stroke="{BLUE}" stroke-width="4" stroke-dasharray="2 8" stroke-linecap="round" fill="none"/>'
    s += f'<path class="mo-only" d="M64 158C88 140 118 134 150 132S204 132 226 132" stroke="{BLUE}" stroke-width="4" stroke-dasharray="2 8" stroke-linecap="round" fill="none"/>'
    s += '<g class="dk-l"><g class="hop">' + pin(px, 1, 78, 134, 60, 4, '#FFFFFF', pre + 'assets/img/av-ana-160.webp') + '</g></g>'
    p, h = pill(px, 268, 238, t['atHome'], GREEN, (5, 9))
    s += '<g class="dk-r"><g class="hop h2">' + pin(px, 2, 268, 166, 60, 4, '#FFFFFF', pre + 'assets/img/av-manuel-160.webp') + p + '</g></g>'
    lp, lh = pill(px, 196, 10, t['leoDriving'], BLUE, (6, 10))
    top = 10 + lh + 6
    s += '<g class="dk-leo"><g class="leo-go">' + lp
    s += f'<circle class="ring" cx="196" cy="{top + 22}" r="22" fill="none" stroke="{BLUE}" stroke-width="2.5"/>'
    s += pin(px, 3, 196, top, 44, 3, BLUE, pre + 'assets/img/av-leo-160.webp')
    cy = top + 44 - 2 + 9 + 2 + 16
    s += f'<svg x="{196 - 32}" y="{cy - 32}" width="64" height="64" viewBox="768 128 128 128"><image href="{pre}assets/img/car-sprites.webp" width="1536" height="768"/></svg>'
    s += '</g></g></svg>'
    return s

SOS_ICON = '<text x="46" y="62.4" font-size="11" font-weight="800" fill="#fff" text-anchor="middle" letter-spacing=".3">SOS</text>'
PIN_ICON = ('<g transform="translate(37 49.5) scale(.75)" fill="none" stroke="#fff" stroke-width="2.4">'
            '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.4"/></g>')

def sos_art(t, pre):
    px = 'sa' + t['lang']
    s = svg_open(px, t['sosAlt']) + mapbase(px)
    CX, CY = 171, 170   # centro de la foto de Manuel: las ondas salen de ahí
    s += f'<circle cx="{CX}" cy="{CY}" r="104" fill="{RED}" fill-opacity=".07"/><circle cx="{CX}" cy="{CY}" r="74" fill="{RED}" fill-opacity=".1"/><circle cx="{CX}" cy="{CY}" r="47" fill="{RED}" fill-opacity=".16"/>'
    s += f'<circle class="wave" cx="{CX}" cy="{CY}" r="104" fill="{RED}"/><circle class="wave w2" cx="{CX}" cy="{CY}" r="104" fill="{RED}"/>'
    s += '<g class="mo-pin"><g class="hop">' + pin(px, 1, CX, CY - 30, 60, 4, RED, pre + 'assets/img/av-manuel-160.webp') + '</g></g>'
    w = 14 * 2 + 14 + tw(t['sosActive'], 13, 0.6)
    s += (f'<g class="mo-pill"><g filter="url(#{px}pill)"><rect x="{CX - w / 2:.1f}" y="236" width="{w:.1f}" height="30" rx="15" fill="{RED}"/></g>'
          f'<circle cx="{CX - w / 2 + 18:.1f}" cy="251" r="4" fill="#fff"/><text x="{CX - w / 2 + 28:.1f}" y="255.6" font-size="13" font-weight="700" fill="#fff">{esc(t["sosActive"])}</text></g>')
    s += notice(px, t, RED, SOS_ICON, t['sosN'], t['sosS']) + '</svg>'
    return s

def bez(u, a, b, c, d): return (1 - u) ** 3 * a + 3 * (1 - u) ** 2 * u * b + 3 * (1 - u) * u ** 2 * c + u ** 3 * d
def route_point(p):  # PlacesArt.routePoint: «M40 400 C 80 380, 120 360, 147 330 S 172 298, 185 288»
    if p < 0.82:
        u = p / 0.82; return bez(u, 40, 80, 120, 147), bez(u, 400, 380, 360, 330)
    u = (p - 0.82) / 0.18; return bez(u, 147, 174, 172, 185), bez(u, 330, 300, 298, 288)

def places_keyframes():
    # Ciclo de 6,55 s como la app: aparece (0,3 s), camina 2,6 s desde 0,4 s (inOut quad), aviso a los 3 s
    D = 6.55; out = []
    for k in range(0, 21):
        tt = 0.4 + 2.6 * k / 20
        u = k / 20; e = 2 * u * u if u < .5 else 1 - (-2 * u + 2) ** 2 / 2
        x, y = route_point(e)
        out.append(f'{tt / D * 100:.2f}% {{ transform: translate({x - 185:.1f}px, {y - 288:.1f}px); }}')
    x0, y0 = route_point(0)
    return ('@keyframes leoWalk { 0% { transform: translate(' + f'{x0 - 185:.1f}px, {y0 - 288:.1f}px); opacity: 0; }} '
            + f'{0.3 / D * 100:.2f}% {{ opacity: 1; }} ' + ' '.join(out) + f' {5.95 / D * 100:.2f}% {{ opacity: 1; }} 100% {{ transform: none; opacity: 0; }} }}')

BRIEFCASE = ('<g transform="translate(221 289)" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">'
             '<rect x="1.5" y="6" width="19" height="14" rx="2.6"/><path d="M7.5 6V4.2A1.7 1.7 0 0 1 9.2 2.5h3.6a1.7 1.7 0 0 1 1.7 1.7V6M1.5 12h19"/></g>')

def places_art(t, pre):
    px = 'la' + t['lang']
    extra = ('<g class="mo-grp">' + f'<circle class="geo" cx="236" cy="186" r="62" fill="{BLUE}" fill-opacity=".14" stroke="{BLUE}" stroke-width="2.5" stroke-dasharray="6 6"/>'
             f'<path d="M40 290 C 80 270, 120 250, 147 220 S 172 188, 185 178" stroke="{BLUE}" stroke-width="4" stroke-dasharray="2 8" stroke-linecap="round" fill="none"/>' + '</g>')
    s = svg_open(px, t['placeAlt']) + mapbase(px, extra) + '<g class="mo-grp">'
    # icono de Trabajo en el centro del círculo (y la etiqueta debajo, fuera del círculo)
    s += f'<g filter="url(#{px}pill)"><rect x="218" y="168" width="36" height="36" rx="12" fill="{BLUE}"/></g>' + BRIEFCASE.replace('translate(221 289)', 'translate(227.2 177) scale(.8)')
    p, h = pill(px, 236, 251, t['work'], None, (4, 10), weight=700)
    s += p
    s += '<g class="walk"><g class="hop">' + pin(px, 1, 181, 106, 52, 4, BLUE, pre + 'assets/img/av-leo-160.webp') + '</g></g></g>'
    s += notice(px, t, BLUE, PIN_ICON, t['placeN'], t['placeS'], 'arrive')
    s += '</svg>'
    return s

TICKS = ('<svg class="tk" viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 13.2 7 17.5 16.5 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'
         '<path d="M11.2 16.4 12.3 17.5 21.8 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>')

def chat(t, pre):
    m = t['msgs']; tm = t['times']
    av = lambda n: f'<img class="av" src="{pre}assets/img/av-{n}-160.webp" alt="" width="30" height="30" loading="lazy">'
    rows = [
      f'<div class="m o">{av("ana")}<div class="b"><b class="nm ana">Ana</b><span>{esc(m[0])}</span><time>{tm[0]}</time></div></div>',
      f'<div class="m o">{av("manuel")}<div class="b"><b class="nm manuel">Manuel</b><span>{esc(m[1])}</span><time>{tm[1]}</time></div></div>',
      f'<div class="m o"><span class="av"></span><div class="b ph"><img src="{pre}assets/img/toby-360.webp" alt="" width="360" height="360" loading="lazy"><time>{tm[1]}</time></div></div>',
      f'<div class="m me"><div class="b"><span>{esc(t["loc"])}</span><small>{esc(t["openMap"])}</small><time>{tm[2]} {TICKS}</time></div></div>',
      f'<div class="m o last">{av("ana")}<div class="b"><b class="nm ana">Ana</b><span>{esc(m[2])}</span><time>{tm[3]}</time></div></div>',
    ]
    return f'<div class="chat" role="img" aria-label="{esc(t["chatAlt"])}">' + ''.join(rows) + '</div>'

# ---------------------------------------------------------------- secciones
def em3(a, w, b): return f'{a}<em class="serif">{w}</em>{b}'
def stchip(text, color): return f'<span class="state" style="--c:{color}"><span class="dot"></span>{esc(text)}</span>'

PHONE_ICO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6.5" y="2.5" width="11" height="19" rx="2.6"/><path d="M10.5 18.5h3"/></svg>'

BW = {'en': (564, 168), 'es': (646, 192)}

def cta(t, cls=''):
    pre = t['pre']
    return (f'<div class="cta {cls}">\n'
            f'          <a class="play" href="{PLAY}"><img src="{pre}assets/img/play-badge-{t["lang"]}.png" alt="{t["playAlt"]}" width="{BW[t["lang"]][0]}" height="{BW[t["lang"]][1]}"></a>\n'
            f'          <a class="beta" href="{TF}">\n            {PHONE_ICO}\n            <span class="b-long">{t["beta"]}<small>{t["betaTag"]}</small></span><span class="b-short">{t["betaShort"]}</span>\n          </a>\n'
            f'        </div>')

def header(t):
    i = t['ids']; pre = t['pre']
    return f'''<header class="top">
  <div class="wrap top-in">
    <a class="brand" href="./" aria-label="{t['home']}"><img src="{pre}assets/img/logo-64.webp" alt="" width="30" height="30">Linwell</a>
    <nav class="nav" id="nav" aria-label="Linwell">
      <a href="#{i['features']}">{t['nav'][0]}</a>
      <a href="#{i['how']}">{t['nav'][1]}</a>
      <a href="#{i['privacy']}">{t['nav'][2]}</a>
      <a href="#{i['faq']}">{t['nav'][3]}</a>
      <a class="nav-lang" href="{t['other']}" hreflang="{t['otherLang']}" lang="{t['otherLang']}">{t['otherName']}</a>
    </nav>
    <a class="lang" href="{t['other']}" hreflang="{t['otherLang']}" lang="{t['otherLang']}">{t['otherName']}</a>
    <button class="menu-btn" type="button" aria-controls="nav" aria-expanded="false"><span></span><b class="sr-only">{t['menu']}</b></button>
  </div>
</header>'''

def sysnotif(pre, when, head, body, cls=''):
    return (f'<div class="sys-notif {cls}" aria-hidden="true"><img class="notif-ico" src="{pre}assets/img/logo-64.webp" alt="" width="34" height="34">'
            f'<div class="notif-txt"><p class="notif-head">{head}<span class="when">{when}</span></p><p class="notif-body">{body}</p></div></div>')

# Leo en la captura del mapa (px de la imagen de 800): desde dónde sale y dónde estaba en la captura
SCR = {'en': ('420,700', '250,882'), 'es': ('380,730', '202,902')}

def scr_t(xy):
    x, y = (float(v) for v in xy.split(','))
    return f'{x / 8 - 6.3:.2f}cqw, {y / 8 - 6.3:.2f}cqw'

def hero(t, mapAlt):
    pre = t['pre']; L = t['lang']
    words = f'<span class="w" style="--i:1">{t["h1"][0]}</span> <span class="w" style="--i:2">{t["h1"][1]}</span> '
    if t['h1end']:
        words += f'<span class="nw"><em class="w serif" style="--i:3">{t["h1em"]}</em> <span class="w" style="--i:4">{t["h1end"]}</span></span>'
    else:
        words += f'<em class="w serif" style="--i:3">{t["h1em"]}</em>'
    return f'''<!-- Hero: Leo va en camino, llega a Trabajo, llega el aviso y la lista cambia (landing.js) -->
<section class="hero" data-pause>
  <div class="hero-bg" aria-hidden="true">
    <div class="light l1"></div><div class="light l2"></div>
    <div class="hero-map">
      <div class="hero-map-move">
        <svg id="hero-map-svg" viewBox="0 0 600 400">
          <g id="streets"></g>
          <path id="route" fill="none" stroke="rgba(13,95,230,.22)" stroke-width="4" stroke-dasharray="2 10" stroke-linecap="round"/>
          <g id="work" transform="translate(-100 -100)">
            <circle class="work-geo" r="40" fill="rgba(13,95,230,.1)" stroke="#0D5FE6" stroke-width="1.6" stroke-dasharray="5 5"/>
            <circle class="work-ring" r="40" fill="none" stroke="#0D5FE6" stroke-width="2"/>
            <rect x="-17" y="-17" width="34" height="34" rx="11" fill="#2F6BFF"/><g transform="translate(-9 -9) scale(.82)" fill="none" stroke="#fff" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><rect x="1.5" y="6" width="19" height="14" rx="2.6"/><path d="M7.5 6V4.2A1.7 1.7 0 0 1 9.2 2.5h3.6a1.7 1.7 0 0 1 1.7 1.7V6M1.5 12h19"/></g>
          </g>
          <g id="story">
            <path id="trail" fill="none" stroke="#0D5FE6" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="0 9999"/>
            <g id="car" transform="translate(-100 -100)">
              <svg id="car-sprite" x="-28" y="-28" width="56" height="56" viewBox="0 0 128 128"><image href="{pre}assets/img/car-sprites.webp" width="1536" height="768"/></svg>
            </g>
          </g>
        </svg>
      </div>
    </div>
  </div>
  <!-- la burbuja de Leo va delante del teléfono, para que siempre se vea completa -->
  <div class="hero-fg" aria-hidden="true">
    <div class="hero-fg-move">
      <svg id="hero-fg-svg" viewBox="0 0 600 400">
        <defs>
          <clipPath id="av-clip"><circle cx="17" cy="17" r="13"/></clipPath>
          <filter id="bub-shadow" x="-30%" y="-40%" width="160%" height="200%"><feDropShadow dx="0" dy="6" stdDeviation="7" flood-color="#0D2F8C" flood-opacity=".2"/></filter>
        </defs>
        <g id="bubble" transform="translate(-200 -200)">
          <g id="bubble-in" transform="translate(-64 -24)" filter="url(#bub-shadow)">
            <rect id="bub-bg" width="128" height="34" rx="17" fill="#fff" stroke="#E3E9F5"/>
            <path id="bub-tip" d="M58 33.5l6 6 6-6z" fill="#fff"/>
            <image href="{pre}assets/img/leo-avatar.webp" x="4" y="4" width="26" height="26" clip-path="url(#av-clip)"/>
            <text id="mph" class="mph" x="38" y="21.5" data-name="Leo" data-at="{esc(t['bubbleAt'])}" data-drive="{esc(t['bubbleDrive'])}">{esc(t['bubbleDrive'])}</text>
          </g>
        </g>
      </svg>
    </div>
  </div>
  <div class="wrap">
    <div class="hero-grid">
      <div class="hero-copy">
        <span class="pill">{t['heroPill']}</span>
        <h1 class="h1">
          <span class="w name" style="--i:0">Linwell</span><span class="br"></span>
          {words}
        </h1>
        <p class="lead">{t['lead']}</p>
        {cta(t)}
        <p class="fine">{t['fine']}</p>
      </div>
      <div class="hero-visual">
        <div class="phone-stage">
          <div class="phone-floor" aria-hidden="true"></div>
          <div class="phone-3d">
          <div class="phone-body" aria-hidden="true"><i style="--z:1"></i><i style="--z:2"></i><i style="--z:3"></i><i style="--z:4"></i><i style="--z:5"></i><i style="--z:6"></i><i style="--z:7"></i><i style="--z:8"></i><i style="--z:9"></i><i style="--z:10"></i><i style="--z:11"></i><i style="--z:12"></i><i style="--z:13"></i><i style="--z:14"></i></div>
          <div class="phone">
            <div class="screen">
              <img src="{pre}assets/img/map3-{L}-800.webp" srcset="{pre}assets/img/map3-{L}-400.webp 400w, {pre}assets/img/map3-{L}-800.webp 800w" sizes="(min-width: 761px) 300px, 70vw" width="800" height="1778" alt="{esc(mapAlt)}" fetchpriority="high">
              <div class="scr-status" aria-hidden="true"><span class="st-time">9:41</span><span class="st-ico"><svg class="st-wifi" viewBox="0 0 20 15"><path d="M10 14.2 6.6 10.1a5.4 5.4 0 0 1 6.8 0Z"/><path d="M3.6 7.2a9.6 9.6 0 0 1 12.8 0M.9 4.1a13.8 13.8 0 0 1 18.2 0" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg><svg class="st-bat" viewBox="0 0 27 13"><rect x=".8" y=".8" width="22.4" height="11.4" rx="3.2" fill="none" stroke="currentColor" stroke-opacity=".45" stroke-width="1.4"/><rect x="2.6" y="2.6" width="15.6" height="7.8" rx="1.8"/><rect x="24.4" y="4.2" width="2" height="4.6" rx="1" fill-opacity=".45"/></svg></span></div>
              <div class="scr-leo" aria-hidden="true" data-from="{SCR[L][0]}" data-to="{SCR[L][1]}" style="transform: translate({scr_t(SCR[L][1])})"><img src="{pre}assets/img/av-leo-160.webp" alt="" width="80" height="80"><span>Leo</span></div>
              <div class="scr-live" aria-hidden="true"><span class="scr-a"><span class="scr-chip">{t['scrDriving']}</span></span><span class="scr-b">{t['scrArriving']}</span></div>
              {sysnotif(pre, t['notifWhen'], '<b>Linwell</b>', t['notifBody'])}
              <div class="screen-shine"></div>
            </div>
          </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>'''

def features(t):
    pre = t['pre']; i = t['ids']
    def card(n, cls, extra_cls, color, viz, h3p):
        chip = stchip(t['st'][n], color)
        if n == 3:
            chip = (f'<span class="state st-place" style="--c:{color}"><span class="dot"></span>'
                    f'<span class="st-a">{esc(t["stWalk"])}</span><span class="st-b">{esc(t["st"][3])}</span></span>')
        return f'''      <div class="tilt reveal {cls}" data-tilt="{n}">
        <article class="card {extra_cls}">
          {chip}
          {viz}
          <h3>{h3p[0]}</h3>
          <p>{h3p[1]}</p>
        </article>
      </div>'''
    return f'''<!-- Funciones: cuatro tarjetas con los dibujos de bienvenida de la app y un estado real pequeño -->
<section class="section features tint" id="{i['features']}" data-pause>
  <div class="wrap">
    <div class="head">
      <span class="pill reveal">{t['featPill']}</span>
      <h2 class="h2" data-lines>{em3(*t['featH2'])}</h2>
    </div>
    <div class="bento">
{card(0, 'c-map', 'card--blue', '#7CF0B5', '<div class="viz art art-map">' + map_art(t, pre) + '</div>', t['c1'])}
{card(1, 'c-sos', '', RED, '<div class="viz art">' + sos_art(t, pre) + '</div>', t['c2'])}
{card(2, 'c-chat', 'card--glass', '#2563EB', '<div class="viz chat-viz">' + chat(t, pre) + '</div>', t['c3'])}
{card(3, 'c-place', '', GREEN, '<div class="viz art">' + places_art(t, pre) + '</div>', t['c4'])}
    </div>
  </div>
</section>'''

def band(t):
    pre = t['pre']
    items = ''.join(f'<span class="bp"><span class="bp-t">{a} <span class="blue">{b}</span></span><img src="{pre}assets/img/logo-64.webp" alt="" width="48" height="48" loading="lazy"></span>' for a, b in t['band'])
    return (f'<!-- Franja: frases de marca en una sola línea -->\n<section class="band" data-pause aria-label="{t["bandAria"]}">\n'
            f'  <div class="marquee m1">\n    <div class="marquee-track">{items}</div>\n    <div class="marquee-track" aria-hidden="true">{items}</div>\n  </div>\n</section>')

def how(t):
    pre = t['pre']; i = t['ids']
    # paso 1: mini pantalla de «crear familia» (antes, el icono de Linwell); el nombre se escribe letra a letra
    letters = ''.join(f'<i style="--k:{k}">{esc(ch)}</i>' for k, ch in enumerate(t['famName']))
    v1 = (f'<div class="step-viz v1" aria-hidden="true"><span class="code-l">{esc(t["famLbl"])}</span>'
          f'<span class="fam-in"><span class="fam-t">{letters}</span><span class="fam-c"></span></span>'
          f'<span class="join fam-b">{esc(t["famBtn"])}</span></div>')
    v2 = (f'<div class="step-viz v2" aria-hidden="true"><span class="code-l">{esc(t["codeLbl"])}</span>'
          '<span class="code">' + ''.join('<i></i>' for _ in range(8)) + f'</span><span class="join">{esc(t["joinBtn"])}</span></div>')
    v3 = (f'<div class="step-viz v3" aria-hidden="true"><img src="{pre}assets/img/av-manuel-160.webp" alt="" width="40" height="40" loading="lazy">'
          f'<span class="who"><b>Manuel</b><span class="sw-h"><i></i></span></span><span class="ok">{esc(t["approve"])}</span></div>')
    vs = [v1, v2, v3]
    steps = ''.join(f'''
      <li class="step reveal" style="--d:{k * 110}ms">
        {vs[k]}
        <span class="step-n">{k + 1}</span>
        <h3>{esc(a)}</h3>
        <p>{esc(b)}</p>
      </li>''' for k, (a, b) in enumerate(t['steps']))
    return f'''<!-- Cómo funciona: tres pasos (textos de la app: circle-setup.tsx y family.tsx) -->
<section class="section how" id="{i['how']}">
  <div class="wrap">
    <div class="head">
      <span class="pill reveal">{t['howPill']}</span>
      <h2 class="h2" data-lines>{em3(*t['howH2'])}</h2>
    </div>
    <ol class="steps">{steps}
    </ol>
  </div>
</section>'''

def leo(t, leoAlt):
    pre = t['pre']; L = t['lang']
    return f'''<!-- Cada miembro: la ficha de Leo -->
<section class="section leo tint">
  <div class="wrap">
    <div class="leo-box reveal">
      <div class="leo-copy copy">
        <span class="pill">{t['leoPill']}</span>
        <h2 class="h2" data-lines>{em3(*t['leoH2'])}</h2>
        <p>{t['leoP']}</p>
      </div>
      <div class="leo-visual" data-parallax>
        <div class="leo-card"><img src="{pre}assets/img/leo-card-{L}-1080.webp" srcset="{pre}assets/img/leo-card-{L}-560.webp 560w, {pre}assets/img/leo-card-{L}-1080.webp 1080w" sizes="(min-width: 900px) 640px, 92vw" width="1080" height="692" alt="{esc(leoAlt)}" loading="lazy" decoding="async"></div>
      </div>
    </div>
  </div>
</section>'''

STAT_ICONS = [
  '<path d="M5 17.5h14M7 17.5V13l2-4.5h6l2 4.5v4.5M7 13h10" /><circle cx="8.5" cy="17.5" r="1.6"/><circle cx="15.5" cy="17.5" r="1.6"/>',
  '<path d="M4 18c3-8 13-8 16 0"/><path d="M12 18l4-5"/>',
  '<path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/>',
]

def hand(t):
    pre = t['pre']; a, b, c = t['handH2']
    img = 'hand-summary-' + t['lang']
    stats = ''.join(f'<li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{STAT_ICONS[k]}</svg>{esc(s)}</li>' for k, s in enumerate(t['handStats']))
    rng = ''.join(f'<span{" class=on" if k == 1 else ""}>{r}</span>' for k, r in enumerate(t['handRange']))
    return f'''<!-- La mano con el Resumen de manejo (imagen generada con Gemini para Linwell, ver assets/img/hand-phone-NOTA.md) -->
<section class="section hand" data-pause>
  <div class="wrap">
    <div class="hand-grid">
      <div class="hand-visual">
        <div class="hand-light" aria-hidden="true"></div>
        <div class="hand-contact" aria-hidden="true"></div>
        <div class="hand-move" data-parallax>
          <img src="{pre}assets/img/{img}-800.webp" srcset="{pre}assets/img/{img}-520.webp 520w, {pre}assets/img/{img}-800.webp 800w" sizes="(min-width: 900px) 440px, 78vw" width="800" height="1250" alt="{esc(t['handAlt'])}" loading="lazy" decoding="async">
          <div class="hand-scr" aria-hidden="true">{sysnotif(pre, t['notifWhen'], '<b>Linwell</b>', esc(t['leftB']), 'left')}</div>
        </div>
      </div>
      <div class="hand-copy copy">
        <span class="pill reveal">{t['handPill']}</span>
        <h2 class="h2" data-lines>{a}<span class="nw">{b}<em class="serif">{c}</em></span></h2>
        <p class="reveal">{t['handP']}</p>
        <div class="range reveal" aria-hidden="true">{rng}</div>
        <ul class="stats reveal">{stats}</ul>
        <p class="reveal small-p">{t['handP2']}</p>
      </div>
    </div>
  </div>
</section>'''

def priv_art(t, pre):
    px = 'pv' + t['lang']
    s = (f'<svg class="who-svg" viewBox="0 0 520 440" role="img" aria-label="{esc(t["privArtAlt"])}">' + defs(px))
    # mapa suave de fondo
    s += '<rect width="520" height="440" rx="28" fill="#EEF1F5"/>'
    s += ('<g fill="#E2E7EE"><rect x="18" y="18" width="150" height="110" rx="12"/><rect x="196" y="18" width="130" height="110" rx="12"/><rect x="354" y="18" width="148" height="110" rx="12"/>'
          '<rect x="18" y="156" width="110" height="130" rx="12"/><rect x="354" y="156" width="148" height="70" rx="12"/><rect x="18" y="314" width="160" height="108" rx="12"/><rect x="354" y="254" width="148" height="168" rx="12"/></g>'
          '<rect x="156" y="156" width="170" height="130" rx="12" fill="#D9EBDF"/>'
          '<path d="M0 142H520M0 300H520M182 0V440M340 0V440" stroke="#fff" stroke-width="14" fill="none"/>')
    # líneas: Leo → Ana (puede ver), Leo → Manuel (según el interruptor)
    s += f'<path d="M170 250 L300 112" stroke="{BLUE}" stroke-width="4" stroke-linecap="round" fill="none"/>'
    s += f'<path class="link-off" d="M190 262 L392 262" stroke="#94A3B8" stroke-width="4" stroke-linecap="round" stroke-dasharray="3 10" fill="none"/>'
    s += f'<path class="link-on" d="M190 262 L392 262" stroke="{BLUE}" stroke-width="4" stroke-linecap="round" fill="none"/>'
    # ojos sobre las líneas
    s += (f'<g transform="translate(235 181)"><circle r="17" fill="#fff" stroke="#DCE6F8"/><path d="M-9 0c2.5-4.5 6-6.5 9-6.5s6.5 2 9 6.5c-2.5 4.5-6 6.5-9 6.5s-6.5-2-9-6.5z" fill="none" stroke="{BLUE}" stroke-width="2"/><circle r="2.6" fill="{BLUE}"/></g>')
    s += (f'<g transform="translate(291 262)"><circle r="17" fill="#fff" stroke="#DCE6F8"/>'
          f'<g class="eye-on"><path d="M-9 0c2.5-4.5 6-6.5 9-6.5s6.5 2 9 6.5c-2.5 4.5-6 6.5-9 6.5s-6.5-2-9-6.5z" fill="none" stroke="{BLUE}" stroke-width="2"/><circle r="2.6" fill="{BLUE}"/></g>'
          f'<g class="eye-off"><path d="M-9 0c2.5-4.5 6-6.5 9-6.5s6.5 2 9 6.5c-2.5 4.5-6 6.5-9 6.5s-6.5-2-9-6.5z" fill="none" stroke="#94A3B8" stroke-width="2"/><path d="M-8 -8L8 8" stroke="#94A3B8" stroke-width="2" stroke-linecap="round"/></g></g>')
    # pines
    s += pin(px, 1, 312, 30, 64, 4, '#FFFFFF', pre + 'assets/img/av-ana-160.webp', 'hop')
    ap, _ = pill(px, 312, 102, t['admin'], BLUE, (4, 9), size=11.5, weight=700)
    s += ap
    s += pin(px, 2, 150, 214, 72, 4, BLUE, pre + 'assets/img/av-leo-160.webp')
    s += pin(px, 3, 420, 226, 64, 4, '#FFFFFF', pre + 'assets/img/av-manuel-160.webp', 'mn')
    # tarjeta «Puede ver a» de la app (family.tsx)
    s += f'<g filter="url(#{px}card)"><rect x="40" y="318" width="440" height="104" rx="20" fill="#fff"/></g>'
    s += f'<text x="62" y="346" font-size="15" font-weight="700" fill="{INK}">Leo · {esc(t["canSee"])}</text>'
    s += f'<text x="62" y="364" font-size="12" fill="#64748B">{esc(t["canSeeHint"])}</text>'
    rows = [('Ana', 'av-ana-160', True), ('Manuel', 'av-manuel-160', False)]
    for k, (nm, av, on) in enumerate(rows):
        x0 = 62 + k * 212
        s += f'<clipPath id="{px}r{k}"><circle cx="{x0 + 14}" cy="394" r="14"/></clipPath><image href="{pre}assets/img/{av}.webp" x="{x0}" y="380" width="28" height="28" clip-path="url(#{px}r{k})"/>'
        s += f'<text x="{x0 + 38}" y="399" font-size="13.5" font-weight="600" fill="{INK}">{nm}</text>'
        cls = 'sw-on' if on else 'sw-tg'
        s += f'<g class="{cls}"><rect class="trk" x="{x0 + 128}" y="381" width="46" height="26" rx="13" fill="{GREEN}"/><circle class="knb" cx="{x0 + 161}" cy="394" r="10" fill="#fff"/></g>'
    s += '</svg>'
    return s

def privacy(t):
    pre = t['pre']; i = t['ids']
    check = '<span class="check" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></span>'
    pr = ''.join(f'\n        <p class="promise reveal" style="--d:{k * 90}ms">{check}{esc(p)}</p>' for k, p in enumerate(t['promises']))
    return f'''<!-- Solo tu familia: privacidad a ancho completo, con quién ve a quién -->
<section class="section privacy tint" id="{i['privacy']}" data-pause>
  <div class="wrap">
    <div class="priv-grid">
      <div class="priv-copy">
        <span class="pill reveal">{t['privPill']}</span>
        <h2 class="h2" data-lines>{em3(*t['privH2'])}</h2>
        <p class="lead reveal">{t['privLead']}</p>
        <div class="promises">{pr}
        </div>
      </div>
      <div class="priv-art reveal">{priv_art(t, pre)}</div>
    </div>
  </div>
</section>'''

def faq(t, es_delete):
    i = t['ids']
    docs = {'p': ('privacy.html', t['privacyDoc']), 't': ('terms.html', t['termsDoc']), 'd': ('delete-account.html', t['deleteDoc'])}
    items = ''
    for k, (q, ans, src) in enumerate(t['faq']):
        if ans is None: ans = es_delete
        href, name = docs[src]
        body = ' '.join(esc(a) for a in ans)
        body = body.replace('hello@getlinwell.com', '<a href="mailto:hello@getlinwell.com">hello@getlinwell.com</a>')
        items += f'''
      <details class="qa reveal" style="--d:{min(k, 4) * 60}ms">
        <summary><span>{esc(q)}</span><i aria-hidden="true"></i></summary>
        <div class="qa-a"><p>{body}</p><p class="src">{t['faqSrc']} <a href="{href}">{name}</a></p></div>
      </details>'''
    return f'''<!-- Preguntas frecuentes: respuestas tomadas de Privacy y Terms -->
<section class="section faq" id="{i['faq']}">
  <div class="wrap faq-grid">
    <div class="head">
      <span class="pill reveal">{t['faqPill']}</span>
      <h2 class="h2" data-lines>{em3(*t['faqH2'])}</h2>
    </div>
    <div class="qas">{items}
    </div>
  </div>
</section>'''

def night_map():
    # mapa propio en azul noche (calles y manzanas inventadas)
    s = '<svg class="end-map" viewBox="0 0 1440 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="1440" height="640" fill="#0B1638"/>'
    xs = [0, 120, 230, 380, 470, 610, 760, 850, 990, 1110, 1250, 1360, 1480]
    ys = [0, 90, 210, 300, 420, 520, 660]
    import random
    r = random.Random(11)
    for a in range(len(xs) - 1):
        for b in range(len(ys) - 1):
            if r.random() < .18: continue
            x1, x2, y1, y2 = xs[a] + 9, xs[a + 1] - 9, ys[b] + 9, ys[b + 1] - 9
            fill = r.choice(['#11204A', '#12224F', '#102047'])
            s += f'<rect x="{x1}" y="{y1}" width="{x2 - x1}" height="{y2 - y1}" rx="6" fill="{fill}"/>'
    s += '<path d="M760 300 Q980 260 1110 420 T1440 470" stroke="#1A2C63" stroke-width="22" fill="none"/>'
    s += '<path d="M0 520 L520 0" stroke="#17295C" stroke-width="18" fill="none"/>'
    s += '<ellipse cx="300" cy="380" rx="120" ry="70" fill="#0F2A4A"/>'
    s += '</svg>'
    return s

def cluster(t):
    pre = t['pre']; px = 'cl' + t['lang']
    s = f'<svg class="cluster" viewBox="0 0 380 330" role="img" aria-label="{esc(t["clusterAlt"])}">' + defs(px)
    s += f'<circle cx="190" cy="196" r="118" fill="{BLUE}" fill-opacity=".2" stroke="#7FA6FF" stroke-width="2.5" stroke-dasharray="7 7"/>'
    s += f'<circle class="c-ring" cx="190" cy="196" r="118" fill="none" stroke="#9DBBFF" stroke-width="2"/>'
    s += f'<g filter="url(#{px}pill)"><rect x="164" y="170" width="52" height="52" rx="16" fill="{BLUE}"/></g>'
    s += '<g transform="translate(177 183)" fill="none" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" transform="scale(1.08)"/></g>'
    s += '<g class="cp p1">' + pin(px, 1, 96, 112, 64, 4, '#FFFFFF', pre + 'assets/img/av-ana-160.webp') + '</g>'
    s += '<g class="cp p2">' + pin(px, 2, 190, 56, 64, 4, '#FFFFFF', pre + 'assets/img/av-leo-160.webp') + '</g>'
    s += '<g class="cp p3">' + pin(px, 3, 284, 112, 64, 4, '#FFFFFF', pre + 'assets/img/av-manuel-160.webp') + '</g>'
    p, _ = pill(px, 190, 238, t['atHome'], GREEN, (6, 11), size=13, weight=700)
    s += p + '</svg>'
    return s

def ending(t):
    """Bloque de descarga de la principal (va arriba del pie común de tools/pie.py)."""
    i = t['ids']; pre = t['pre']
    faces = ''.join(f'<img src="{pre}assets/img/av-{n}-160.webp" alt="" width="52" height="52" loading="lazy">' for n in ('ana', 'leo', 'manuel'))
    top = f'''  {night_map()}
  <div class="end-glow" aria-hidden="true"></div>
  <div class="wrap">
    <div class="end-grid">
      <div class="end-copy">
        <div class="end-faces" aria-hidden="true">{faces}</div>
        <img class="end-logo reveal" src="{pre}assets/img/logo-64.webp" alt="" width="56" height="56" loading="lazy">
        <h2 class="h2" data-lines>{em3(*t['endH2'])}</h2>
        <p class="end-p reveal">{t['endP']}</p>
        {cta(t, 'reveal')}
        <p class="fine reveal"><span class="f-long">{t['fine']}</span><span class="f-short">{t['fineShort']}</span></p>
      </div>
      <div class="end-art reveal">{cluster(t)}</div>
    </div>
  </div>'''
    return pie.footer('index.html' if t['lang'] == 'en' else 'es/index.html', top)

def page(t, mapAlt, leoAlt, es_delete):
    pre = t['pre']; L = t['lang']
    return f'''<!doctype html>
<html lang="{L}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{t['title']}</title>
<meta name="description" content="{t['desc']}">
<meta name="theme-color" content="#FFFFFF">
<link rel="canonical" href="{t['canon']}">
<link rel="alternate" hreflang="en" href="https://getlinwell.com/">
<link rel="alternate" hreflang="es" href="https://getlinwell.com/es/">
<link rel="icon" type="image/png" href="{pre}logo.png">
<link rel="preload" href="{pre}assets/fonts/geist-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="{pre}assets/fonts/fraunces-italic-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="{pre}assets/img/map3-{L}-800.webp" as="image" type="image/webp" imagesrcset="{pre}assets/img/map3-{L}-400.webp 400w, {pre}assets/img/map3-{L}-800.webp 800w" imagesizes="(min-width: 761px) 300px, 70vw" fetchpriority="high">
<link rel="stylesheet" href="{pre}assets/landing.css">
<link rel="stylesheet" href="{pre}assets/pie.css">
<script>document.documentElement.className += ' js';</script>
<script src="{pre}assets/landing.js" defer></script>
</head>
<body>
<a class="skip" href="#main">{t['skip']}</a>

{header(t)}

<main id="main">

{hero(t, mapAlt)}

{features(t)}

{band(t)}

{how(t)}

{leo(t, leoAlt)}

{hand(t)}

{privacy(t)}

{faq(t, es_delete)}

</main>

{ending(t)}
</body>
</html>
'''

ES_DELETE = ['Desde la app: Mis ajustes → Eliminar cuenta (al final de la pantalla).',
             'Si no tienes la app instalada, escribe a hello@getlinwell.com con el asunto «Borrar mi cuenta» desde el correo de tu cuenta y la borraremos en un máximo de 30 días.']

for L, path in (('en', 'index.html'), ('es', 'es/index.html')):
    f = ROOT + '/' + path
    old = open(f).read()
    mapAlt = re.search(r'<img src="[^"]*map[23]?-' + L + r'-800\.webp"[^>]*alt="([^"]*)"', old).group(1)
    leoAlt = re.search(r'leo-card-' + L + r'-1080\.webp"[^>]*alt="([^"]*)"', old).group(1)
    html = page(T[L], mapAlt.replace('&amp;', '&'), leoAlt.replace('&amp;', '&'), ES_DELETE)
    open(f, 'w').write(html)
    print(path, len(html))

