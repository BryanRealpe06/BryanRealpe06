# Baires Esthetic Studio — sitio web

Sitio estático (HTML + CSS + JS vanilla). **Sin build, sin npm, sin dependencias externas.**
Se sube tal cual por FTP a Hostinger, Netlify, Vercel o cualquier hosting.

## Qué incluye

- Landing de una página con: hero, tratamientos, el estudio, línea de cosmética, reserva de turnos, preguntas frecuentes y pie.
- **Reservador de turnos en 3 pasos** que arma un mensaje de WhatsApp ya escrito
  y lo abre en el chat del estudio (+54 9 11 5771-0124). No necesita backend ni base de datos.
- Identidad tomada de la marca real: negro + oro, logo extraído del perfil de WhatsApp Business.
- Responsive de verdad (composición distinta en mobile, con barra fija de "Reservar turno").
- Accesible: skip-link, foco visible, textos alternativos, funciona sin JavaScript.

## Archivos

```
index.html          página
styles.css          estilos
main.js             interacciones (reservador, reveals, cursor, parallax)
lib/manifest.js     DATOS EDITABLES: teléfono, servicios, horarios, días
assets/img/         logo e imagen de fachada (WebP)
.htaccess           cabeceras de caché y MIME para Hostinger/Apache
```

## Cómo editar lo que más se toca

Abrí **`lib/manifest.js`**. Ahí están, en texto plano:

- `wa` — número de WhatsApp al que llegan los turnos (sin + ni espacios).
- `services` — la lista de tratamientos que aparece en el paso 1.
- `times` — los horarios ofrecidos.
- `daysAhead` — cuántos días hacia adelante se muestran.
- `closedWeekdays` — días cerrados (`0` = domingo, `6` = sábado...).

Los textos largos (tratamientos, FAQ, dirección) están en `index.html`, bien señalizados
con comentarios tipo `<!-- ===== TRATAMIENTOS ===== -->`.

## Reemplazar las fotos

El sitio está armado con dirección de arte tipográfica porque no había banco de fotos
disponible. Si el estudio pasa fotos propias (box, manicuría, antes/después):

1. Guardalas en `assets/img/` en formato `.webp`.
2. Reemplazá la referencia en `index.html`.

La sección "El estudio" ya usa una foto real de la fachada y está preparada
para cualquier imagen panorámica (se recorta sola con `object-fit: cover`).

## Al subir a producción

1. Subí **todo** el contenido de esta carpeta a `public_html/`.
2. Verificá que se haya subido el `.htaccess` (los FTP suelen ocultar los archivos que empiezan con punto).
3. Si cambiás `styles.css` o `main.js`, actualizá el `?v=20261127` en `index.html`
   a la fecha del día. Sin eso, el navegador puede seguir mostrando la versión vieja.

## Probar en local

```bash
python3 -m http.server 8765
# abrir http://localhost:8765
```

También funciona haciendo doble clic en `index.html` (no usa módulos ES).

---

## Quitar la marca de "propuesta de diseño"

Esta copia lleva una marca que aclara que todavía no es el sitio oficial.
Al pasar a producción, buscá los comentarios `DEMO` y borrá lo que indican:

1. `index.html` — los dos `<meta property="og:...">` marcados, restaurándolos a los textos del negocio.
2. `index.html` — el `<p class="demo-bar">` dentro del `<header>`.
3. `index.html` — el `<span class="foot__demo">` del pie.
4. `styles.css` — el bloque `/* --- DEMO: marca de propuesta --- */` (opcional, no molesta si queda).

Son tres borrados en `index.html`. Nada más depende de eso.

---

## Demo en un solo archivo (para abrir desde el teléfono)

```bash
python3 tools/build-demo.py
```

Genera `baires-esthetic-demo.html` en la carpeta de arriba: el sitio entero
—CSS, JavaScript e imágenes en base64— dentro de un único archivo de ~450 KB.
Se manda por WhatsApp o mail como documento y se abre tocándolo, sin servidor
ni carpeta de assets. Funciona incluso sin conexión (ahí cambian las
tipografías, porque las de Google no se pueden descargar).

Hay que volver a correrlo cada vez que se cambie `index.html`, `styles.css`,
`main.js` o `lib/manifest.js`.
