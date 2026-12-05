"""Genera la narración con Kokoro (TTS gratuito, offline) y la línea de tiempo sincronizada.

Uso: python3 scripts/voice.py <ruta_modelos> [conintesm|bryan|ciber]   (carpeta con kokoro.onnx y voices.bin)
Salida: public/<carpeta_voz>/<escena>.wav y src/<timeline>.json (frames de inicio de cada frase).
"""
import json, os, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

FPS = 30
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# (escena, [(id, texto hablado, pausa_despues_seg)], silencio_inicial_seg, cola_seg)
SCRIPT_CONINTESM = [
    ('hook', [
        ('title', '¿Estás cometiendo errores hoy, que podrían costarte...', 0.15),
        ('banner', 'una glosa mañana?', 0.0),
    ], 0.5, 1.0),
    ('problem', [
        ('title', 'Los errores pueden comenzar con pequeñas omisiones.', 0.45),
        ('i1', 'Firmar documentos sin verificar la información.', 0.3),
        ('i2', 'Autorizar trámites sin revisar los respaldos.', 0.3),
        ('i3', 'Desconocer las responsabilidades del cargo.', 0.3),
        ('i4', 'No documentar las decisiones y actuaciones.', 0.5),
        ('banner', 'Lo preocupante, es que muchas veces estos riesgos pasan inadvertidos durante la gestión diaria.', 0.0),
    ], 0.45, 1.1),
    ('conseq', [
        ('tag', 'Las posibles consecuencias.', 0.3),
        ('title', 'El problema puede aparecer meses, o años después.', 0.4),
        ('sub', 'Cuando Contraloría examina una gestión, puede identificar:', 0.3),
        ('i1', 'Falta de respaldo documental.', 0.25),
        ('i2', 'Incumplimientos de procedimientos.', 0.25),
        ('i3', 'Deficiencias en los controles.', 0.25),
        ('i4', 'Actuaciones que requieren justificación.', 0.5),
        ('banner', 'Dependiendo de los hechos, las competencias y el perjuicio acreditado, podrían establecerse responsabilidades administrativas o civiles.', 0.0),
    ], 0.45, 1.1),
    ('solution', [
        ('tag', 'La solución.', 0.25),
        ('title', 'La prevención comienza antes de firmar.', 0.4),
        ('sub', 'Protege tu gestión:', 0.25),
        ('i1', 'Conoce tus funciones y competencias.', 0.25),
        ('i2', 'Verifica antes de autorizar.', 0.25),
        ('i3', 'Revisa los documentos de respaldo.', 0.25),
        ('i4', 'Aplica controles internos.', 0.25),
        ('i5', 'Conserva evidencias de tus actuaciones.', 0.5),
        ('banner', 'No esperes una auditoría, para descubrir los riesgos.', 0.0),
    ], 0.45, 1.1),
    ('pillars', [
        ('title', '¿Cómo te ayudamos?', 0.3),
        ('p1', 'Prevención.', 0.2),
        ('p2', 'Corrección.', 0.2),
        ('p3', 'Defensa.', 0.0),
    ], 0.45, 1.0),
    ('cta', [
        ('title', 'Prevenir hoy, puede evitarte problemas mañana.', 0.35),
        ('sub', 'No dejes tu gestión al azar.', 0.3),
        ('button', '¡Solicita asesoría!', 0.45),
        ('w1', 'Prevenimos.', 0.15),
        ('w2', 'Corregimos.', 0.15),
        ('w3', 'Defendemos.', 0.0),
    ], 0.45, 3.4),
]

# Reel de perfil: Ing. Bryan Realpe (voz masculina). "n8n" se escribe como se pronuncia.
SCRIPT_BRYAN = [
    ('hook', [
        ('title', '¿Tu equipo sigue perdiendo horas en tareas repetitivas?', 0.2),
        ('banner', 'Es momento de automatizar.', 0.0),
    ], 0.35, 0.6),
    ('intro', [
        ('tag', 'Soy el ingeniero Bryan Realpe,', 0.1),
        ('title', 'especialista en automatización de procesos con inteligencia artificial.', 0.0),
    ], 0.35, 0.6),
    ('auto', [
        ('tag', 'Mi especialidad:', 0.1),
        ('title', 'automatizar con inteligencia artificial y ene ocho ene.', 0.25),
        ('i1', 'Flujos que trabajan por ti, veinticuatro siete.', 0.2),
        ('i2', 'Tus sistemas, conectados entre sí.', 0.2),
        ('i3', 'Menos errores, más productividad.', 0.0),
    ], 0.35, 0.6),
    ('audit', [
        ('tag', 'Y también,', 0.1),
        ('title', 'audito tus procesos de automatización.', 0.25),
        ('i1', 'Reviso flujos, permisos y datos.', 0.2),
        ('i2', 'Detecto fallas y riesgos.', 0.2),
        ('i3', 'Optimizo costos y rendimiento.', 0.3),
        ('banner', 'Automatiza con control, y con seguridad.', 0.0),
    ], 0.35, 0.6),
    ('more', [
        ('title', 'Además:', 0.1),
        ('p1', 'ciberseguridad,', 0.05),
        ('p2', 'análisis de datos,', 0.05),
        ('p3', 'y transformación digital.', 0.0),
    ], 0.35, 0.5),
    ('cta', [
        ('title', 'Innovación, seguridad y eficiencia,', 0.05),
        ('sub', 'para un futuro digital.', 0.3),
        ('button', '¡Agenda tu asesoría!', 0.35),
        ('w1', 'Automatiza.', 0.1),
        ('w2', 'Audita.', 0.1),
        ('w3', 'Protege.', 0.0),
    ], 0.35, 3.0),
]

# Reel creador de contenido: buenas prácticas de ciberseguridad (4º elemento = subtítulo si difiere de lo hablado)
SCRIPT_CIBER = [
    ('hook', [
        ('h1', 'Si tu contraseña es: uno, dos, tres, cuatro, cinco, seis...', 0.25, 'Si tu contraseña es 123456...|45'),
        ('h2', 'tenemos que hablar.', 0.0),
    ], 0.25, 0.35),
    ('intro', [
        ('a1', 'Cinco hábitos de ciberseguridad que te pueden salvar.', 0.15),
        ('a2', 'Guarda este video.', 0.0),
    ], 0.2, 0.35),
    ('t1', [
        ('s1', 'Uno: usa contraseñas largas, y únicas.', 0.15, 'Uno: usa contraseñas largas y únicas.'),
        ('s2', 'Mejor aún, usa un gestor de contraseñas.', 0.0),
    ], 0.2, 0.35),
    ('t2', [
        ('s1', 'Dos: activa la verificación en dos pasos.', 0.15),
        ('s2', 'Aunque roben tu clave, no podrán entrar.', 0.0),
    ], 0.2, 0.35),
    ('t3', [
        ('s1', 'Tres: desconfía de los correos urgentes.', 0.15),
        ('s2', 'Revisa el remitente antes de dar clic.', 0.0),
    ], 0.2, 0.35),
    ('t4', [
        ('s1', 'Cuatro: actualiza tus equipos.', 0.15),
        ('s2', 'Cada actualización cierra una puerta a los atacantes.', 0.0),
    ], 0.2, 0.35),
    ('t5', [
        ('s1', 'Cinco: haz copias de seguridad.', 0.15),
        ('s2', 'Si algo falla, tu información sigue a salvo.', 0.0),
    ], 0.2, 0.35),
    ('cta', [
        ('c1', '¿Cuál de estas ya aplicas? Te leo en comentarios.', 0.25),
        ('c2', 'Y si tu empresa necesita reforzar su seguridad, escríbeme.', 0.2),
        ('c3', 'Sígueme para más.', 0.0),
    ], 0.2, 2.2),
]

CONFIGS = {
    'conintesm': dict(script=SCRIPT_CONINTESM, voice='ef_dora', speed=1.15, out='voice', timeline='timeline.json'),
    'ciber': dict(script=SCRIPT_CIBER, voice='em_alex', speed=1.22, out='voice/ciber', timeline='timeline-ciber.json', captions=True),
    'bryan': dict(script=SCRIPT_BRYAN, voice='em_alex', speed=1.2, out='voice/bryan', timeline='timeline-bryan.json'),
}

def main(models, name='conintesm'):
    cfg = CONFIGS[name]
    SCRIPT, VOICE, SPEED = cfg['script'], cfg['voice'], cfg['speed']
    k = Kokoro(os.path.join(models, 'kokoro.onnx'), os.path.join(models, 'voices.bin'))
    os.makedirs(os.path.join(ROOT, 'public', cfg['out']), exist_ok=True)
    timeline, start, env_all = {}, 0, []
    for scene, lines, lead, tail in SCRIPT:
        sr = 24000
        parts = [np.zeros(int(lead * sr), dtype=np.float32)]
        t = lead
        segs = {}
        for line in lines:
            sid, text, pause = line[:3]
            caption = line[3] if len(line) > 3 else text  # texto a mostrar si difiere de lo hablado
            audio, sr = k.create(text, voice=VOICE, speed=SPEED, lang='es')
            audio = np.asarray(audio, dtype=np.float32)
            # recortar silencios del modelo al inicio/fin
            nz = np.where(np.abs(audio) > 0.01)[0]
            if len(nz):
                audio = audio[max(0, nz[0] - 240): nz[-1] + 1200]
            segs[sid] = {'from': round(t * FPS), 'dur': round(len(audio) / sr * FPS), 'words': len(text.split())}
            if cfg.get('captions'):
                # tiempos aproximados por palabra (proporcionales a la longitud, con peso extra en comas/puntos)
                # "palabra|peso" fuerza el peso de una palabra (p.ej. números que se leen largos)
                ws = [w.split('|')[0] for w in caption.split()]
                wts = [float(w.split('|')[1]) if '|' in w else len(w) + 2 + (4 if w[-1] in ',.:;?!' else 0) for w in caption.split()]
                acc, seg_t = 0.0, len(audio) / sr
                out = []
                for w, wt in zip(ws, wts):
                    a0 = t + seg_t * acc / sum(wts)
                    acc += wt
                    out.append([w, round(a0 * FPS)])
                segs[sid]['caption'] = out
            parts += [audio, np.zeros(int(pause * sr), dtype=np.float32)]
            t += len(audio) / sr + pause
        parts.append(np.zeros(int(tail * sr), dtype=np.float32))
        wav = np.concatenate(parts)
        wav = wav / max(1e-6, np.abs(wav).max()) * 0.89
        sf.write(os.path.join(ROOT, 'public', cfg['out'], f'{scene}.wav'), wav, sr)
        dur = int(np.ceil(len(wav) / sr * FPS))
        timeline[scene] = {'from': start, 'dur': dur, 'segs': segs}
        if cfg.get('captions'):
            # envolvente de la voz por frame (0-1) para animar el avatar al hablar
            hop = sr // FPS
            rms = [float(np.sqrt(np.mean(wav[i * hop:(i + 1) * hop] ** 2))) if i * hop < len(wav) else 0.0 for i in range(dur)]
            m = max(rms) or 1
            env_all.extend(round(min(1.0, r / m * 1.3), 2) for r in rms)
        print(f'{scene:9s} {dur / FPS:5.1f}s')
        start += dur
    timeline['total'] = start
    if cfg.get('captions'):
        timeline['env'] = env_all
    with open(os.path.join(ROOT, 'src', cfg['timeline']), 'w') as f:
        json.dump(timeline, f, indent=1, ensure_ascii=False)
    print(f'TOTAL {start / FPS:.1f}s')

if __name__ == '__main__':
    main(*sys.argv[1:3])
