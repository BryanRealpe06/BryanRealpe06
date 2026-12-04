# Video animado CONINTESM (Remotion)

Video vertical 1080×1920 (Reels / TikTok / Shorts), ~59 s, 30 fps.

Escenas: 1) Gancho "¿Estás cometiendo errores…? Una glosa mañana" · 2) Pequeñas omisiones ·
3) Posibles consecuencias · 4) La solución · 5) Prevención / Corrección / Defensa · 6) Llamado a la acción + logo.

```bash
npm install
npm run studio        # editor visual en el navegador (cambiar textos, tiempos, colores)
npm run render        # genera out/conintesm.mp4
```

- Textos y tiempos: `src/Main.tsx` (objeto `S` = duración de cada escena en frames).
- Recursos: `public/` (persona recortada, logo, fuentes Inter, música y efectos generados).
- Si Remotion no puede descargar Chrome, usar uno local: `REMOTION_CHROME=/ruta/a/chrome npm run render`.
