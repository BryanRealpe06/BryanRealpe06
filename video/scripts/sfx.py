"""Efectos de sonido sintetizados (sin derechos de autor) para los reels: pop, click, ding, success, error."""
import os, wave
import numpy as np

SR = 44100
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'public', 'sfx')
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(7)

def t(sec):
    return np.arange(int(sec * SR)) / SR

def save(name, x, gain=0.8):
    x = x / (np.abs(x).max() + 1e-9) * gain
    x = (np.clip(np.stack([x, x], 1), -1, 1) * 32767).astype(np.int16)
    w = wave.open(os.path.join(OUT, name), 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(x.tobytes()); w.close()

def tone(f, sec, decay):
    tt = t(sec)
    return np.sin(2 * np.pi * f * tt) * np.exp(-tt * decay) * np.minimum(tt / 0.003, 1)

# pop: barrido rápido hacia arriba
tt = t(0.12); f = 300 + 1400 * tt / 0.12
save('pop.wav', np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 30), 0.7)
# click de teclado
n = rng.standard_normal(int(0.03 * SR)); n = np.diff(n, prepend=0) * np.exp(-t(0.03) * 220)
save('click.wav', n + 0.4 * tone(2200, 0.03, 200), 0.55)
# ding de notificación
save('ding.wav', tone(1318.5, 0.9, 5) + 0.6 * tone(1975.5, 0.9, 6), 0.6)
# éxito: arpegio ascendente
x = np.zeros(int(0.7 * SR))
for i, fr in enumerate([784, 988, 1175, 1568]):
    s = tone(fr, 0.4, 9); a = int(i * 0.07 * SR); x[a:a + len(s)] += s[: len(x) - a]
save('success.wav', x, 0.6)
# error: zumbido grave
tt = t(0.45)
save('error.wav', np.sign(np.sin(2 * np.pi * 110 * tt)) * 0.5 * np.exp(-tt * 4) + 0.5 * np.sin(2 * np.pi * 116 * tt) * np.exp(-tt * 4), 0.5)
print(sorted(os.listdir(OUT)))
