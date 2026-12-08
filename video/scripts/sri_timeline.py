"""Línea de tiempo del reel SRI a partir de la locución de ElevenLabs (public/sri/locucion.mp3).

Las frases y sus tiempos salieron de transcribir la locución con Whisper (sherpa-onnx), corregidas a mano.
Genera src/timeline-sri.json: frases, tiempo aproximado por palabra (subtítulos) y envolvente de la voz por frame.
Uso: python3 scripts/sri_timeline.py
"""
import json, os, subprocess
import numpy as np

FPS = 30
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
END_CARD = 2.6  # segundos extra al final para el logo

# (inicio, fin, texto)  — tiempos en segundos dentro de la locución
PHRASES = [
    (0.05, 2.46, '¿Sabías que puedes tener declaraciones pendientes,'),
    (2.53, 5.74, 'multas e incluso deudas tributarias con el SRI'),
    (5.85, 7.39, 'y sin darte cuenta?'),
    (7.39, 11.08, 'Y lo más preocupante es que estas obligaciones pueden acumular intereses,'),
    (11.15, 12.30, 'generar sanciones'),
    (12.32, 15.88, 'y, cuando corresponda, dar lugar a procedimientos de cobro coactivo.'),
    (16.27, 20.06, 'Pero existe una manera sencilla de consultar tu situación tributaria'),
    (20.09, 22.47, 'y conocer si tienes obligaciones pendientes.'),
    (22.49, 25.47, 'Primero, ingresa a sri.gob.ec'),
    (25.48, 28.26, 'Luego, selecciona SRI en línea.'),
    (28.29, 33.32, 'En el menú de la izquierda, busca la opción Facturación física y selecciona Estado tributario.'),
    (33.38, 34.14, 'Después,'),
    (34.23, 37.97, 'ingresa a la consulta de estado tributario con tu número de cédula o RUC'),
    (38.02, 39.24, 'y pulsa Consultar.'),
    (39.65, 44.08, 'De esta manera podrás revisar tu estado tributario, identificar obligaciones pendientes'),
    (44.11, 46.39, 'y conocer si registras deudas firmes.'),
    (46.41, 47.18, 'Recuerda'),
    (47.29, 51.55, 'que tener un RUC activo implica responsabilidades tributarias que debes controlar.'),
    (51.97, 56.21, 'No esperes a que las multas y los intereses se acumulen para revisar tu situación.'),
    (56.22, 57.50, 'En CONINTESM'),
    (57.65, 58.72, 'S.A.S.'),
    (58.74, 62.04, 'te orientamos en el diagnóstico de tus obligaciones tributarias,'),
    (62.16, 63.31, 'revisión de deudas'),
    (63.32, 65.83, 'y alternativas para regularizar tu situación.'),
    (66.00, 68.64, 'Déjanos tu consulta y recibe asesoría especializada.'),
]

# escenas: (id, inicio en segundos)
SCENES = [('hook', 0), ('riesgos', 7.39), ('solucion', 16.1), ('paso1', 22.48), ('paso2', 25.47),
          ('paso3', 28.27), ('paso4', 34.2), ('resultado', 39.45), ('recuerda', 46.4), ('cta', 56.21)]

def main():
    mp3 = os.path.join(ROOT, 'public', 'sri', 'locucion.mp3')
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', mp3, '-ac', '1', '-ar', '24000', '-f', 'f32le', '-'], capture_output=True).stdout
    wav = np.frombuffer(raw, np.float32)
    audio_dur = len(wav) / 24000
    total = int(np.ceil((audio_dur + END_CARD) * FPS))
    hop = 24000 // FPS
    rms = np.array([np.sqrt(np.mean(wav[i * hop:(i + 1) * hop] ** 2)) if i * hop < len(wav) else 0 for i in range(total)])
    env = np.clip(rms / (np.percentile(rms[rms > 0], 98) or 1), 0, 1)

    words = []
    for p, (a, b, text) in enumerate(PHRASES):
        ws = text.split()
        wts = [len(w) + 2 + (4 if w[-1] in ',.:;?!' else 0) for w in ws]
        acc = 0
        for w, wt in zip(ws, wts):
            words.append({'w': w, 'f': round((a + (b - a) * acc / sum(wts)) * FPS), 'p': p})
            acc += wt
    scenes = []
    for i, (sid, s) in enumerate(SCENES):
        e = SCENES[i + 1][1] if i + 1 < len(SCENES) else total / FPS
        scenes.append({'id': sid, 'from': round(s * FPS), 'dur': round(e * FPS) - round(s * FPS)})
    out = {'total': total, 'audio': round(audio_dur * FPS),
           'phrases': [{'from': round(a * FPS), 'to': round(b * FPS), 'text': t} for a, b, t in PHRASES],
           'words': words, 'scenes': scenes, 'env': [round(float(x), 2) for x in env]}
    with open(os.path.join(ROOT, 'src', 'timeline-sri.json'), 'w') as f:
        json.dump(out, f, ensure_ascii=False)
    print('total', total / FPS, 's;', len(words), 'palabras')

if __name__ == '__main__':
    main()
