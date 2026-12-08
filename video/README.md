# Video animado CONINTESM (Remotion)

Video vertical 1080×1920 (Reels / TikTok / Shorts), ~59 s, 30 fps.

Escenas: 1) Gancho "¿Estás cometiendo errores…? Una glosa mañana" · 2) Pequeñas omisiones ·
3) Posibles consecuencias · 4) La solución · 5) Prevención / Corrección / Defensa · 6) Llamado a la acción + logo.

```bash
npm install
npm run studio        # editor visual en el navegador (cambiar textos, tiempos, colores)
npm run render        # genera out/conintesm-con-voz.mp4
```

- Textos y tiempos: `src/Main.tsx` (objeto `S` = duración de cada escena en frames).
- Recursos: `public/` (persona recortada, logo, fuentes Inter, música y efectos generados).
- Si Remotion no puede descargar Chrome, usar uno local: `REMOTION_CHROME=/ruta/a/chrome npm run render`.

## Narración (voz)

Voz generada con **Kokoro** (TTS neuronal gratuito y offline, voz `ef_dora`, español).
El guion está en `scripts/voice.py`; al ejecutarlo se regeneran los audios de `public/voice/`
y `src/timeline.json`, que sincroniza cada animación con la frase hablada.

```bash
pip install kokoro-onnx soundfile
# descargar kokoro-v1.0.onnx y voices-v1.0.bin desde
# https://github.com/thewh1teagle/kokoro-onnx/releases (model-files-v1.0) a una carpeta, p.ej. models/
python3 scripts/voice.py models/      # narración + línea de tiempo
python3 scripts/music.py              # música ajustada a la nueva duración
npm run render
ffmpeg -i out/conintesm-con-voz.mp4 -c:v copy -af loudnorm=I=-14:TP=-1.5 -c:a aac final.mp4   # volumen para redes
```

## Reel de perfil: Ing. Bryan Realpe

Composición `BryanRealpe` (`src/Bryan.tsx`): ~52 s, paleta azul/verde del flyer, voz masculina (`em_alex`).
Guion completo en `GUION-bryan-realpe.md`.

```bash
python3 scripts/voice.py models/ bryan                       # voz + src/timeline-bryan.json
python3 scripts/music.py 53 music-bryan.wav 112 tech         # música (duración en segundos)
npm run render:bryan
```

## Reel creador de contenido: 5 hábitos de ciberseguridad

Composición `CiberseguridadReel` (`src/Ciber.tsx`): ~42 s, subtítulos palabra por palabra, pantallas simuladas, SFX.
Guion en `GUION-ciberseguridad.md`.

```bash
python3 scripts/voice.py models/ ciber                       # voz + tiempos por palabra + envolvente
python3 scripts/music.py 43 music-ciber.wav 124 tech
python3 scripts/sfx.py                                       # efectos (pop, click, ding, success, error)
npm run render:ciber
```

## Video explicativo SRI: consulta de estado tributario

Composición `SriEstadoTributario` (`src/Sri.tsx`), ~71 s. Voz: locución de ElevenLabs (`public/sri/locucion.mp3`).
La grabación del portal (`public/sri/grabacion.mp4`) tiene cubiertos el RUC y el nombre del contribuyente.
Frases y tiempos en `scripts/sri_timeline.py` (transcritas con Whisper y corregidas a mano).

```bash
python3 scripts/sri_timeline.py                              # src/timeline-sri.json
python3 scripts/music.py 72 music-sri.wav 100 calma
npm run render:sri
```
