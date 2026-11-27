#!/usr/bin/env python3
"""
Genera baires-esthetic-demo.html: una copia del sitio en UN SOLO archivo,
con el CSS, el JS y las imágenes (base64) embebidos.

Sirve para mandar la demo por WhatsApp / mail y abrirla desde el teléfono
sin servidor ni carpeta de assets.

Uso:  python3 tools/build-demo.py
"""
import base64
import io
import re
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SALIDA = RAIZ.parent / "baires-esthetic-demo.html"


def leer(rel):
    return io.open(RAIZ / rel, encoding="utf-8").read()


def data_uri(rel):
    crudo = (RAIZ / rel).read_bytes()
    return "data:image/webp;base64," + base64.b64encode(crudo).decode("ascii")


html = leer("index.html")
css = leer("styles.css")
manifest = leer("lib/manifest.js")
main = leer("main.js")

# 1. CSS embebido
html = html.replace(
    '<link rel="stylesheet" href="styles.css?v=20261127" />',
    "<style>\n" + css + "\n</style>",
)

# 2. JS embebido (manifest primero, igual que el orden de los <script defer>)
html = html.replace(
    '<script defer src="lib/manifest.js?v=20261127"></script>\n'
    '<script defer src="main.js?v=20261127"></script>',
    "<script>\n" + manifest + "\n</script>\n<script>\n" + main + "\n</script>",
)

# 3. Imágenes -> data URI (incluye el favicon y el og:image)
for rel in ("assets/img/logo-mark.webp", "assets/img/logo-badge.webp", "assets/img/fachada.webp"):
    html = html.replace(rel, data_uri(rel))

# 4. El preload del logo ya no aplica: la imagen viaja dentro del archivo
html = re.sub(r'<link rel="preload" as="image"[^>]*>\n?', "", html)

io.open(SALIDA, "w", encoding="utf-8").write(html)

pendientes = re.findall(r'(?:src|href)="(?!https?:|#|data:|mailto:|tel:)([^"]+)"', html)
print("escrito:", SALIDA)
print("tamaño: {:.0f} KB".format(SALIDA.stat().st_size / 1024))
print("referencias externas que quedaron:", pendientes or "ninguna")
