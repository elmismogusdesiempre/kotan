# KOTAN · Objetos de autor

Landing comercial estática en HTML, CSS y JavaScript. Vercel sirve la raíz del repositorio con el preset **Other**, sin comandos de construcción.

## Vista local

Ejecuta `python3 -m http.server 3000` desde la raíz y abre `http://localhost:3000`.

## Actualizar el sitio

- En `assets/catalog.js`, `collections.movimiento` reúne portada, colección, movimiento, interiores y referencias comerciales. `order` controla el orden de presentación. Con `available: false` se oculta una referencia de la lista. `price.from` es el precio inicial y `price.to` es opcional. Los importes se escriben en pesos colombianos como números.
- Una referencia puede contener `reference`, `name`, `diameter`, `finish`, `note`, `image` y, si se confirma el recurso, `gif` o `video`. También se pueden asociar grabaciones a las figuras de la colección o asignar una figura a `movement`. Una imagen o GIF lleva `src`, `alt`, `width` y `height`, con `srcset` opcional. Un video silencioso lleva `src` y utiliza `image` como portada. Las grabaciones se cargan al activar «Ver en movimiento».
- En `assets/config.js`, agrega los datos oficiales de WhatsApp, Instagram y correo si se dispone de ellos. Los campos vacíos no generan enlaces. Sin un canal de envío, el formulario permite copiar la consulta.
- Los medios originales están en `media/`. Contiene dos visualizaciones de ambiente, un acercamiento de la pieza en marfil y el archivo `t.txt`. Las variantes WebP en `assets/img/` conservan la proporción de las imágenes originales. El JPEG de esa carpeta se utiliza al compartir la página.
- Para incorporar otra colección añade una entrada en `catalog.collections` y reutiliza sus grupos de medios y referencias. `catalog.featured` identifica los datos que consume la portada. Si cambia la colección de la portada, actualiza la redacción editorial, su primera imagen y los metadatos en `index.html`.

Las fuentes locales Instrument Serif y DM Sans se distribuyen bajo las licencias incluidas en `assets/fonts/`.
