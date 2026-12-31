# hand-summary-520.webp / hand-summary-800.webp

Imagen generada con Gemini para Linwell: una mano sostiene un teléfono con el Resumen de
manejo de «The Rivera Family» (familia de demostración, personas ficticias). Original: PNG
800×1250 con fondo transparente, sin recortar ni retocar la pantalla; aquí solo convertido a WebP.

# hand-summary-es-520.webp / hand-summary-es-800.webp (solo /es/)

La misma foto con la pantalla en español: encima de la pantalla en inglés se puso la captura real de la
app en español (familia-app docs/play-store/capturas-originales/es/4-drive.png, Familia Rivera),
sin su barra de estado, escalada a 403×860 px con las esquinas de abajo redondeadas (radio 43) y
colocada en x 299, y 97 (se conservan la barra de estado y la isla de la foto). No se dibujó ni
se cambió ningún dato de la captura.

# car-sprites.webp

Hoja de 72 rumbos (cada 5°, 12×6, 128 px por cuadro) del carro 3D que usa la app en la
reproducción de viajes (familia-app assets/carro/carro-b-*.png), reducida para la web.

# av-ana-160 / av-leo-160 / av-manuel-160 / toby-360

Fotos ficticias del onboarding de la app (familia-app assets/onboarding/), reducidas.
Las tarjetas de funciones redibujan en SVG las ilustraciones de bienvenida de la app
(familia-app src/components/onboarding/welcome-art.tsx: MapArt, SosArt, PlacesArt y PrivacyArt).

# v13 (31-dic-2026)

## hand-summary-en-520.webp / hand-summary-en-800.webp
La misma foto con la pantalla en inglés hecha igual que la española: encima se puso la captura real
de la app en inglés (familia-app docs/play-store/capturas-originales/en/4-drive.png, Familia Rivera),
sin su barra de estado, escalada a 403×860 px con las esquinas de abajo redondeadas (radio 43), en x 299,
y 97. Así EN y ES muestran la misma pestaña (Admin), la de la pantalla real del Resumen de manejo.
hand-summary-520/800.webp (la de Gemini con la pantalla en inglés) ya no se usa en la web.

## map2-en / map2-es (400 y 800)
Las capturas del mapa del hero (map-en / map-es) sin el pin fijo de Leo: encima del pin se copió un trozo
de calles de la misma captura (con los bordes suavizados) y se reconstruyó el borde del maletín con su
propia mitad izquierda. En la web, un Leo dibujado con código maneja por esa pantalla y llega junto al
maletín cuando la lista cambia a «En Trabajo». No se cambió ningún otro dato de la captura.

## leo-card-es (560 y 1080)
El clima decía 39° y en inglés 38°: se copió el «38°» de la tarjeta en inglés encima (misma posición y
letra), para que las dos digan lo mismo.

## play-badge-en.png / play-badge-es.png
Las insignias oficiales de Google Play (google-play-badge-en/es.png) recortadas a su borde, sin el margen
transparente, para que en EN y ES midan lo mismo y queden alineadas con el texto.

## mano-en / mano-es (440, 700, 880 y 1320) — v14, la foto que usa ahora la web
Base: mano-generico.png (800×1250, fondo transparente), una mano con un teléfono Android genérico (cámara
perforada, sin marca) con la tira de 3 botones de Android (☰ ○ ‹). Recortada a x 215–795, y 20–1150 (se quita
mano y muñeca, no el teléfono) y ampliada a 1320 px (3x de los 440 px de escritorio).
Encima de su pantalla va la captura REAL de la app, entera y sin cambios (familia-app
docs/play-store/capturas-originales/{en,es}/4-drive.png, 1080×2400, Familia Rivera): filas 75–2345 (solo se
quitan su barra de estado y su barrita de gestos), escalada a 402 px de la foto y colocada de y 72 a y 917,
recortada con la forma de la pantalla. No se redibujó, quitó ni movió nada de la app.
En la barra de estado de la foto (no es de la app) la hora pasa de 9:41 a 5:30, para que «Leo left Work» encaje
con la historia del hero (llega a las 9:41). La notificación es HTML encima (tools/gen_landing.py, sysnotif).
hand-summary-* (aspecto de iPhone) ya no se usa en la web.
