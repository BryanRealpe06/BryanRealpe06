import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import {emojiFamily, fontFamily} from './fonts';
import {Icon, IconName} from './Icons';
import TL from './timeline-ciber.json';

/*
 * Reel estilo creador de contenido: 5 buenas prácticas de ciberseguridad — Ing. Bryan Realpe / CONINTESM.
 * Paleta de marca (azul + verde). Subtítulos palabra por palabra, zooms, pantallas simuladas y efectos.
 * La línea de tiempo (src/timeline-ciber.json) la genera: python3 scripts/voice.py <modelos> ciber
 */

export const BLUE = '#0B3F95';
export const DEEP = '#061A47';
export const MID = '#2C6FD6';
export const GREEN = '#3BAA35';
export const LIME = '#86E04F';
export const RED = '#E5484D';
export const FONT = `${fontFamily}, "${emojiFamily}"`;
export const EMOJI: React.CSSProperties = {fontFamily: `"${emojiFamily}"`};

type Seg = {from: number; dur: number; words: number; caption: [string, number][]};
type SceneKey = 'hook' | 'intro' | 't1' | 't2' | 't3' | 't4' | 't5' | 'cta';
const T = TL as unknown as Record<SceneKey, {from: number; dur: number; segs: Record<string, Seg>}> & {total: number; env: number[]};
export const CIBER_TOTAL = T.total;
const SCENES: SceneKey[] = ['hook', 'intro', 't1', 't2', 't3', 't4', 't5', 'cta'];

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const sp = (f: number, cfg: Partial<{damping: number; stiffness: number; mass: number}> = {}) =>
  spring({frame: f, fps: 30, config: {damping: 12, stiffness: 140, mass: 0.6, ...cfg}});
export const lin = (f: number, a: number, b: number, from = 0, to = 1, ease?: (t: number) => number) =>
  interpolate(f, [a, b], [from, to], {...clamp, easing: ease});
const S = (scene: SceneKey, id: string) => T[scene].segs[id];
// frame (local) en que se dice una palabra del subtítulo
const wordAt = (scene: SceneKey, id: string, index: number) => S(scene, id).caption[Math.min(index, S(scene, id).caption.length - 1)][1];

export const Sfx: React.FC<{at: number; src: string; volume?: number}> = ({at, src, volume = 0.6}) => (
  <Sequence from={Math.max(0, Math.round(at))} layout="none">
    <Audio src={staticFile(src)} volume={volume} />
  </Sequence>
);

/* ---------- fondo y capas persistentes ---------- */

export const Background: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: `linear-gradient(165deg, ${DEEP} 0%, #0A2E73 55%, ${BLUE} 100%)`}}>
      <div style={{position: 'absolute', width: 900, height: 900, borderRadius: '50%', left: -300 + Math.sin(f / 60) * 60, top: 200, background: 'radial-gradient(circle, rgba(61,139,255,0.35), transparent 65%)'}} />
      <div style={{position: 'absolute', width: 800, height: 800, borderRadius: '50%', right: -320, top: 1000 + Math.cos(f / 70) * 60, background: 'radial-gradient(circle, rgba(59,170,53,0.28), transparent 65%)'}} />
      <svg width="1080" height="1920" style={{position: 'absolute'}}>
        <defs>
          <pattern id="g" width="60" height="60" patternUnits="userSpaceOnUse" patternTransform={`translate(0 ${(f * 0.8) % 60})`}>
            <path d="M60 0H0V60" fill="none" stroke="white" strokeOpacity="0.06" strokeWidth="1.5" />
          </pattern>
        </defs>
        <rect width="1080" height="1920" fill="url(#g)" />
        {Array.from({length: 26}).map((_, i) => {
          const x = (i * 211) % 1080;
          const y = (1920 - ((f * (1 + (i % 4) * 0.5) + i * 137) % 2100)) + 100;
          return <circle key={i} cx={x} cy={y} r={2 + (i % 3)} fill={i % 3 === 0 ? LIME : '#8EC2FF'} opacity={0.35} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

const TopBar: React.FC = () => {
  const f = useCurrentFrame();
  const tipIdx = SCENES.slice(2, 7).findIndex((k) => f >= T[k].from && f < T[k].from + T[k].dur);
  const showTip = tipIdx >= 0;
  const tipS = showTip ? sp(f - T[SCENES[2 + tipIdx]].from - 4) : 0;
  return (
    <>
      <div style={{position: 'absolute', left: 50, top: 60, background: 'white', borderRadius: 26, padding: '12px 20px', boxShadow: '0 10px 30px rgba(0,0,0,0.25)'}}>
        <Img src={staticFile('logo.png')} style={{width: 330, display: 'block'}} />
      </div>
      {showTip && (
        <div style={{position: 'absolute', right: 50, top: 74, transform: `scale(${tipS})`, transformOrigin: 'right center', textAlign: 'right'}}>
          <div style={{display: 'inline-block', background: `linear-gradient(90deg, ${GREEN}, ${LIME})`, color: 'white', fontWeight: 900, fontSize: 40, padding: '10px 26px', borderRadius: 40, fontStyle: 'italic'}}>
            TIP {tipIdx + 1}/5
          </div>
          <div style={{display: 'flex', gap: 8, marginTop: 14, justifyContent: 'flex-end'}}>
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} style={{width: 46, height: 10, borderRadius: 5, background: i <= tipIdx ? LIME : 'rgba(255,255,255,0.25)'}} />
            ))}
          </div>
        </div>
      )}
    </>
  );
};

// Subtítulos estilo creador: grupos de hasta 3 palabras, palabra activa en verde lima
const Captions: React.FC<{scene: SceneKey; top: number}> = ({scene, top}) => {
  const f = useCurrentFrame();
  const words: {w: string; at: number; seg: string}[] = [];
  Object.entries(T[scene].segs).forEach(([id, s]) => s.caption.forEach(([w, at]) => words.push({w, at, seg: id})));
  let cur = -1;
  words.forEach((w, i) => {
    if (f >= w.at - 1) cur = i;
  });
  if (cur < 0) return null;
  // agrupar en bloques de 3 dentro de cada frase
  const groups: number[][] = [];
  let g: number[] = [];
  words.forEach((w, i) => {
    if (g.length && (g.length === 3 || words[g[0]].seg !== w.seg)) {
      groups.push(g);
      g = [];
    }
    g.push(i);
  });
  if (g.length) groups.push(g);
  const grp = groups.find((x) => x.includes(cur))!;
  const seg = S(scene, words[cur].seg);
  if (f > seg.from + seg.dur + 12) return null; // ocultar en silencios largos
  const gIn = sp(f - words[grp[0]].at + 1, {damping: 11, stiffness: 220, mass: 0.5});
  return (
    <div style={{position: 'absolute', top, left: 40, right: 40, textAlign: 'center', transform: `scale(${0.7 + 0.3 * gIn})`}}>
      {grp.map((i) => {
        const active = i === cur;
        const pop = active ? sp(f - words[i].at + 1, {damping: 9, stiffness: 260, mass: 0.4}) : 1;
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              margin: '0 22px',
              fontSize: 78,
              fontWeight: 900,
              textTransform: 'uppercase',
              color: active ? LIME : 'white',
              opacity: i <= cur ? 1 : 0.0,
              transform: `scale(${active ? 1 + 0.12 * pop : 1}) rotate(${active ? -2 : 0}deg)`,
              WebkitTextStroke: `10px ${DEEP}`,
              paintOrder: 'stroke fill',
              textShadow: '0 8px 20px rgba(0,0,0,0.45)',
              letterSpacing: -1,
            }}
          >
            {words[i].w}
          </span>
        );
      })}
    </div>
  );
};

// Avatar circular que "habla": el aro reacciona al volumen de la voz
const Avatar: React.FC<{size?: number}> = ({size = 170}) => {
  const f = useCurrentFrame();
  const e = T.env[f] ?? 0;
  return (
    <div style={{position: 'absolute', left: 50, top: 1610, display: 'flex', alignItems: 'center', gap: 24}}>
      <div style={{position: 'relative', width: size, height: size}}>
        <div style={{position: 'absolute', inset: -10 - e * 16, borderRadius: '50%', border: `${4 + e * 6}px solid ${LIME}`, opacity: 0.5 + e * 0.5}} />
        <div style={{position: 'absolute', inset: 0, borderRadius: '50%', overflow: 'hidden', background: `radial-gradient(circle at 50% 40%, ${MID}, ${BLUE})`, border: '5px solid white', transform: `scale(${1 + e * 0.04})`}}>
          <Img src={staticFile('bryan-face.png')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </div>
      </div>
      <div>
        <div style={{color: 'white', fontWeight: 900, fontSize: 44, fontStyle: 'italic'}}>Ing. Bryan Realpe</div>
        <div style={{display: 'flex', alignItems: 'flex-end', gap: 6, height: 40, marginTop: 8}}>
          {Array.from({length: 14}).map((_, i) => {
            const v = T.env[Math.max(0, f - (i % 5))] ?? 0;
            const h = 6 + v * 34 * (0.5 + 0.5 * Math.abs(Math.sin(i * 1.7 + f / 3)));
            return <div key={i} style={{width: 7, height: h, borderRadius: 4, background: i % 2 ? LIME : '#8EC2FF'}} />;
          })}
        </div>
      </div>
    </div>
  );
};

// Persona grande (escenas con presentador)
const Host: React.FC<{scene: SceneKey; width?: number}> = ({scene, width = 980}) => {
  const f = useCurrentFrame();
  const local = f - T[scene].from;
  const enter = sp(local - 2, {damping: 15, stiffness: 90, mass: 1});
  const e = T.env[f] ?? 0;
  const H = width * (1027 / 1080);
  return (
    <>
      <div style={{position: 'absolute', left: 540 - width * 0.42, top: 1920 - H * 0.98, width: width * 0.84, height: width * 0.84, borderRadius: '50%', background: `radial-gradient(circle, rgba(61,139,255,0.7), rgba(11,63,149,0.2) 60%, transparent 70%)`, transform: `scale(${enter * (1 + e * 0.05)})`}} />
      <Img
        src={staticFile('bryan.png')}
        style={{
          position: 'absolute',
          width,
          left: 540 - width / 2 + 40,
          top: 1920 - H + 30 + (1 - enter) * 400,
          transform: `scale(${1 + e * 0.012})`,
          transformOrigin: '50% 100%',
          filter: 'drop-shadow(0 0 40px rgba(61,139,255,0.5))',
          WebkitMaskImage: 'linear-gradient(to bottom, black 85%, transparent 100%)',
        }}
      />
    </>
  );
};

/* ---------- utilidades visuales ---------- */

export const Card: React.FC<{top: number; delay?: number; width?: number; children: React.ReactNode; style?: React.CSSProperties; from?: 'left' | 'right' | 'up'}> = ({
  top,
  delay = 0,
  width = 880,
  children,
  style,
  from = 'up',
}) => {
  const f = useCurrentFrame();
  const s = sp(f - delay, {damping: 14, stiffness: 150, mass: 0.7});
  const tr = from === 'up' ? `translateY(${(1 - s) * 220}px)` : `translateX(${(1 - s) * (from === 'left' ? -1100 : 1100)}px)`;
  return (
    <div
      style={{
        position: 'absolute',
        left: (1080 - width) / 2,
        top,
        width,
        background: 'white',
        borderRadius: 40,
        padding: 40,
        boxShadow: '0 30px 60px rgba(0,0,0,0.35)',
        opacity: Math.min(1, s * 1.5),
        transform: `${tr} rotate(${(1 - s) * -4}deg)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export const Stamp: React.FC<{text: string; at: number; color?: string; top: number; left?: number; rotate?: number; size?: number}> = ({text, at, color = RED, top, left = 140, rotate = -10, size = 84}) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const s = sp(f - at, {damping: 10, stiffness: 200, mass: 0.5});
  return (
    <div
      style={{
        position: 'absolute',
        top,
        left,
        border: `10px solid ${color}`,
        color,
        background: 'rgba(255,255,255,0.94)',
        borderRadius: 24,
        padding: '10px 34px',
        fontSize: size,
        fontWeight: 900,
        transform: `rotate(${rotate}deg) scale(${2.4 - 1.4 * s})`,
        opacity: Math.min(1, s * 2),
        boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
        whiteSpace: 'nowrap',
      }}
    >
      {text}
    </div>
  );
};

export const Sticker: React.FC<{text: string; at: number; top: number; left: number; rotate?: number; size?: number; bg?: string}> = ({text, at, top, left, rotate = -6, size = 50, bg = LIME}) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const s = sp(f - at, {damping: 8, stiffness: 220, mass: 0.5});
  return (
    <div
      style={{
        position: 'absolute',
        top,
        left,
        background: bg,
        color: DEEP,
        fontWeight: 900,
        fontSize: size,
        padding: '14px 30px',
        borderRadius: 22,
        border: '5px solid white',
        transform: `rotate(${rotate + Math.sin((f - at) / 8) * 2}deg) scale(${s})`,
        boxShadow: '0 16px 30px rgba(0,0,0,0.35)',
        whiteSpace: 'nowrap',
      }}
    >
      {text}
    </div>
  );
};

export const Cursor: React.FC<{path: [number, number, number][]; tapAt?: number}> = ({path, tapAt}) => {
  const f = useCurrentFrame();
  if (f < path[0][0]) return null;
  const x = interpolate(f, path.map((p) => p[0]), path.map((p) => p[1]), {...clamp, easing: Easing.inOut(Easing.cubic)});
  const y = interpolate(f, path.map((p) => p[0]), path.map((p) => p[2]), {...clamp, easing: Easing.inOut(Easing.cubic)});
  const tap = tapAt !== undefined && f >= tapAt ? lin(f, tapAt, tapAt + 14) : 0;
  return (
    <div style={{position: 'absolute', left: x, top: y}}>
      {tap > 0 && tap < 1 && <div style={{position: 'absolute', left: -40 * tap, top: -40 * tap, width: 80 * tap, height: 80 * tap, borderRadius: '50%', border: `6px solid ${LIME}`, opacity: 1 - tap}} />}
      <svg width="70" height="86" viewBox="0 0 24 30" style={{transform: `scale(${tap > 0 && tap < 0.4 ? 0.85 : 1})`, filter: 'drop-shadow(0 6px 8px rgba(0,0,0,0.4))'}}>
        <path d="M2 2l18 12-8 1.5L16 25l-3.5 1.5-4-9.5L2 22z" fill="white" stroke={DEEP} strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    </div>
  );
};

const typed = (text: string, f: number, start: number, perChar: number) => text.slice(0, Math.max(0, Math.min(text.length, Math.floor((f - start) / perChar) + 1)));
const typeClicks = (text: string, start: number, perChar: number) => text.split('').map((_, i) => <Sfx key={`${start}-${i}`} at={start + i * perChar} src="sfx/click.wav" volume={0.35} />);

const TipTitle: React.FC<{n: number; text: string; icon: IconName}> = ({n, text, icon}) => {
  const f = useCurrentFrame();
  const s = sp(f - 3, {damping: 10, stiffness: 180, mass: 0.6});
  const t = sp(f - 8, {damping: 16, stiffness: 140});
  return (
    <div style={{position: 'absolute', left: 50, top: 250, display: 'flex', alignItems: 'center', gap: 26}}>
      <div style={{width: 120, height: 120, borderRadius: 34, background: `linear-gradient(135deg, ${GREEN}, ${LIME})`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s}) rotate(${(1 - s) * -90}deg)`, boxShadow: '0 14px 30px rgba(59,170,53,0.45)', position: 'relative'}}>
        <Icon name={icon} size={70} draw={lin(f, 6, 26)} color="white" />
        <div style={{position: 'absolute', right: -14, top: -14, width: 52, height: 52, borderRadius: '50%', background: 'white', color: BLUE, fontWeight: 900, fontSize: 32, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{n}</div>
      </div>
      <div style={{color: 'white', fontWeight: 900, fontSize: 64, lineHeight: 1.02, width: 800, letterSpacing: -1, clipPath: `inset(0 ${(1 - t) * 100}% 0 0)`}}>{text}</div>
    </div>
  );
};

/* ---------- escenas ---------- */

const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const sc: SceneKey = 'hook';
  const typeStart = wordAt(sc, 'h1', 4);
  const per = Math.max(3, (S(sc, 'h1').from + S(sc, 'h1').dur - typeStart) / 6.5);
  const bad = S(sc, 'h2').from;
  const shake = f > bad && f < bad + 16 ? Math.sin((f - bad) * 2.8) * (16 - (f - bad)) * 1.6 : 0;
  const pwd = typed('123456', f, typeStart, per);
  return (
    <AbsoluteFill style={{transform: `translateX(${shake}px)`}}>
      <Card top={330} delay={2} width={860}>
        <div style={{display: 'flex', alignItems: 'center', gap: 16, color: BLUE, fontWeight: 800, fontSize: 38}}>
          <Icon name="shieldLock" size={46} draw={1} color={BLUE} /> Iniciar sesión
        </div>
        <div style={{marginTop: 22, fontSize: 30, color: '#6B7A99', fontWeight: 600}}>Contraseña</div>
        <div
          style={{
            marginTop: 10,
            height: 120,
            borderRadius: 22,
            border: `5px solid ${f >= bad ? RED : MID}`,
            background: f >= bad ? '#FFF1F1' : '#F3F7FE',
            display: 'flex',
            alignItems: 'center',
            padding: '0 30px',
            fontSize: 84,
            fontWeight: 900,
            color: DEEP,
            letterSpacing: 10,
          }}
        >
          {pwd}
          <span style={{opacity: Math.floor(f / 8) % 2 ? 1 : 0, color: MID, fontWeight: 400}}>|</span>
        </div>
      </Card>
      <Stamp text="¡INSEGURA!" at={bad} top={560} left={230} />
      <Sticker text="😬" at={bad + 8} top={250} left={850} size={90} bg="white" rotate={10} />
      {typeClicks('123456', typeStart, per)}
      <Sfx at={bad} src="sfx/error.wav" volume={0.6} />
      <Sfx at={bad} src="impact.wav" volume={0.6} />
    </AbsoluteFill>
  );
};

const Intro: React.FC = () => {
  const f = useCurrentFrame();
  const sc: SceneKey = 'intro';
  const five = sp(f - 2, {damping: 9, stiffness: 160, mass: 0.8});
  const words = ['HÁBITOS', 'DE', 'CIBERSEGURIDAD'];
  const save = S(sc, 'a2').from;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 230, width: '100%', textAlign: 'center', fontSize: 430, fontWeight: 900, lineHeight: 1, transform: `scale(${3 - 2 * five}) rotate(${(1 - five) * 20}deg)`, opacity: Math.min(1, five * 2)}}>
        <span style={{background: `linear-gradient(180deg, ${LIME}, ${GREEN})`, WebkitBackgroundClip: 'text', color: 'transparent', filter: 'drop-shadow(0 20px 40px rgba(59,170,53,0.5))'}}>5</span>
      </div>
      <div style={{position: 'absolute', top: 690, width: '100%', textAlign: 'center'}}>
        {words.map((w, i) => {
          const s = sp(f - wordAt(sc, 'a1', [1, 2, 3][i]) + 2, {damping: 11, stiffness: 200, mass: 0.5});
          return (
            <span key={w} style={{display: 'inline-block', margin: '0 14px', fontSize: i === 2 ? 96 : 72, fontWeight: 900, color: i === 2 ? LIME : 'white', transform: `translateY(${(1 - s) * 80}px) scale(${s})`, letterSpacing: -1}}>
              {w}
            </span>
          );
        })}
      </div>
      <Sticker text="📌 GUARDA ESTE VIDEO" at={save} top={900} left={200} size={54} />
      <Sfx at={2} src="impact.wav" volume={0.6} />
      <Sfx at={save} src="sfx/pop.wav" volume={0.7} />
    </AbsoluteFill>
  );
};

const Meter: React.FC<{value: number; label: string; color: string}> = ({value, label, color}) => (
  <div style={{marginTop: 26}}>
    <div style={{height: 26, borderRadius: 13, background: '#E4EAF5', overflow: 'hidden'}}>
      <div style={{width: `${value * 100}%`, height: '100%', background: color, borderRadius: 13}} />
    </div>
    <div style={{marginTop: 14, fontSize: 40, fontWeight: 900, color}}>{label}</div>
  </div>
);

const Tip1: React.FC = () => {
  const f = useCurrentFrame();
  const sc: SceneKey = 't1';
  const weakAt = S(sc, 's1').from + 4;
  const strongAt = wordAt(sc, 's1', 3);
  const weak = 'maria1990';
  const strong = 'T9#vq!2Lm$8pZ&4';
  const isStrong = f >= strongAt;
  const val = isStrong ? lin(f, strongAt, strongAt + 18, 0.25, 1) : lin(f, weakAt, weakAt + 15, 0, 0.25);
  const mgr = S(sc, 's2').from;
  const rows = ['📧 Correo', '🏦 Banco', '💼 Trabajo'];
  return (
    <AbsoluteFill>
      <TipTitle n={1} text="CONTRASEÑAS FUERTES" icon="shieldLock" />
      <Card top={430} delay={4}>
        <div style={{fontSize: 30, color: '#6B7A99', fontWeight: 700}}>Nueva contraseña</div>
        <div style={{marginTop: 10, height: 110, borderRadius: 22, border: `5px solid ${isStrong ? GREEN : RED}`, display: 'flex', alignItems: 'center', padding: '0 28px', fontSize: 58, fontWeight: 800, color: DEEP, fontFamily: 'monospace'}}>
          {isStrong ? typed(strong, f, strongAt, 1) : typed(weak, f, weakAt, 2)}
        </div>
        <Meter value={val} label={isStrong ? '✅ FUERTE' : '❌ DÉBIL'} color={isStrong ? GREEN : RED} />
      </Card>
      <Card top={900} delay={mgr} from="right" width={820}>
        <div style={{display: 'flex', alignItems: 'center', gap: 16, fontSize: 40, fontWeight: 900, color: BLUE}}>
          <span style={EMOJI}>🔐</span> Gestor de contraseñas
        </div>
        {rows.map((r, i) => {
          const s = sp(f - mgr - 10 - i * 7, {damping: 10, stiffness: 200, mass: 0.5});
          return (
            <div key={r} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 18, fontSize: 36, fontWeight: 700, color: DEEP, opacity: s, transform: `translateX(${(1 - s) * 60}px)`}}>
              <span>{r}</span>
              <span style={{color: '#8A96B0', letterSpacing: 4}}>••••••••••</span>
              <span style={{color: GREEN, fontWeight: 900}}>✓</span>
            </div>
          );
        })}
      </Card>
      {typeClicks(weak, weakAt, 2)}
      <Sfx at={weakAt + 18} src="sfx/error.wav" volume={0.3} />
      <Sfx at={strongAt + 16} src="sfx/success.wav" volume={0.55} />
      {rows.map((_, i) => <Sfx key={i} at={mgr + 10 + i * 7} src="sfx/pop.wav" volume={0.5} />)}
    </AbsoluteFill>
  );
};

const Tip2: React.FC = () => {
  const f = useCurrentFrame();
  const sc: SceneKey = 't2';
  const notif = wordAt(sc, 's1', 3);
  const code = '482913';
  const blocked = wordAt(sc, 's2', 4);
  const n = sp(f - notif, {damping: 13, stiffness: 160});
  return (
    <AbsoluteFill>
      <TipTitle n={2} text="VERIFICACIÓN EN 2 PASOS" icon="checkCircle" />
      <Card top={430} delay={4} width={500} style={{background: '#0B1530', border: '14px solid #1E2A4A', borderRadius: 70, height: 720, padding: 30, left: 290}}>
        <div style={{width: 140, height: 26, borderRadius: 13, background: '#1E2A4A', margin: '0 auto'}} />
        <div style={{textAlign: 'center', marginTop: 60, color: 'white'}}>
          <div style={{fontSize: 80, ...EMOJI}}>{f >= blocked ? '🛡️' : '🔒'}</div>
          <div style={{fontSize: 34, fontWeight: 800, marginTop: 18}}>{f >= blocked ? 'Cuenta protegida' : 'Ingresa el código'}</div>
          <div style={{display: 'flex', gap: 10, justifyContent: 'center', marginTop: 40}}>
            {code.split('').map((c, i) => {
              const show = f >= notif + 18 + i * 4;
              return (
                <div key={i} style={{width: 58, height: 76, borderRadius: 14, background: show ? GREEN : '#1E2A4A', color: 'white', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${show ? sp(f - notif - 18 - i * 4, {damping: 9, stiffness: 260}) : 1})`}}>
                  {show ? c : ''}
                </div>
              );
            })}
          </div>
        </div>
        {f >= notif && (
          <div style={{position: 'absolute', left: 18, right: 18, top: 70 + (1 - n) * -200, background: 'rgba(255,255,255,0.96)', borderRadius: 26, padding: '18px 22px', boxShadow: '0 10px 30px rgba(0,0,0,0.4)'}}>
            <div style={{fontSize: 24, color: '#6B7A99', fontWeight: 700}}>MENSAJE · ahora</div>
            <div style={{fontSize: 32, color: DEEP, fontWeight: 900, marginTop: 4}}>Tu código: 482 913</div>
          </div>
        )}
      </Card>
      {f >= blocked && (
        <Card top={1000} delay={blocked} width={760} from="left" style={{background: '#FFF1F1', border: `6px solid ${RED}`, padding: 28}}>
          <div style={{fontSize: 36, fontWeight: 900, color: RED}}>🚫 Inicio de sesión bloqueado</div>
          <div style={{fontSize: 28, fontWeight: 600, color: '#7A3B3B', marginTop: 8}}>Contraseña correcta · Código incorrecto</div>
        </Card>
      )}
      <Sfx at={notif} src="sfx/ding.wav" volume={0.6} />
      {code.split('').map((_, i) => <Sfx key={i} at={notif + 18 + i * 4} src="sfx/click.wav" volume={0.35} />)}
      <Sfx at={blocked} src="sfx/error.wav" volume={0.45} />
      <Sfx at={blocked + 12} src="sfx/success.wav" volume={0.4} />
    </AbsoluteFill>
  );
};

const Tip3: React.FC = () => {
  const f = useCurrentFrame();
  const sc: SceneKey = 't3';
  const mail = S(sc, 's1').from + 6;
  const check = wordAt(sc, 's2', 1);
  const stamp = wordAt(sc, 's2', 5);
  const glass = sp(f - check, {damping: 14, stiffness: 120});
  const urgent = 1 + Math.max(0, Math.sin(f / 4)) * 0.06;
  return (
    <AbsoluteFill>
      <TipTitle n={3} text="CUIDADO CON EL PHISHING" icon="alert" />
      <Card top={440} delay={mail} width={900} style={{padding: 0, overflow: 'hidden'}}>
        <div style={{background: '#EEF3FB', padding: '22px 36px', fontSize: 30, fontWeight: 800, color: BLUE}}>📥 Bandeja de entrada</div>
        <div style={{padding: '30px 36px'}}>
          <div style={{display: 'flex', gap: 20, alignItems: 'center'}}>
            <div style={{width: 80, height: 80, borderRadius: '50%', background: RED, color: 'white', fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>!</div>
            <div>
              <div style={{fontSize: 34, fontWeight: 900, color: DEEP}}>Soporte Bancario</div>
              <div style={{fontSize: 27, color: '#6B7A99', fontWeight: 600, position: 'relative', display: 'inline-block'}}>
                alertas@banco-verificacion<b style={{color: f >= check ? RED : '#6B7A99'}}>.xyz</b>
                <div style={{position: 'absolute', left: 0, bottom: -6, height: 6, width: `${glass * 100}%`, background: RED, borderRadius: 3}} />
              </div>
            </div>
          </div>
          <div style={{marginTop: 26, fontSize: 40, fontWeight: 900, color: RED, transform: `scale(${urgent})`, transformOrigin: 'left center'}}>⚠️ ¡URGENTE! Tu cuenta será bloqueada</div>
          {[0.9, 0.75, 0.6].map((w, i) => <div key={i} style={{height: 18, width: `${w * 100}%`, background: '#E4EAF5', borderRadius: 9, marginTop: 18}} />)}
          <div style={{marginTop: 30, display: 'inline-block', background: MID, color: 'white', fontWeight: 900, fontSize: 36, padding: '18px 40px', borderRadius: 20}}>VERIFICAR AHORA</div>
        </div>
      </Card>
      {f >= check && (
        <div style={{position: 'absolute', left: 560 - (1 - glass) * 400, top: 560 - (1 - glass) * 200, opacity: glass}}>
          <div style={{width: 160, height: 160, borderRadius: '50%', border: `14px solid ${LIME}`, background: 'rgba(134,224,79,0.12)'}} />
          <div style={{width: 24, height: 90, background: LIME, borderRadius: 12, transform: 'translate(150px, -30px) rotate(-45deg)'}} />
          <Sticker text="Dominio falso" at={check + 8} top={-40} left={170} size={36} bg="white" rotate={6} />
        </div>
      )}
      <Cursor path={[[stamp - 30, 900, 1250], [stamp - 4, 300, 1040]]} />
      <Stamp text="🎣 NO DES CLIC" at={stamp} top={1060} left={150} rotate={-8} size={72} />
      <Sfx at={mail} src="sfx/ding.wav" volume={0.55} />
      <Sfx at={check} src="whoosh.wav" volume={0.4} />
      <Sfx at={stamp} src="sfx/error.wav" volume={0.5} />
      <Sfx at={stamp} src="impact.wav" volume={0.45} />
    </AbsoluteFill>
  );
};

const Tip4: React.FC = () => {
  const f = useCurrentFrame();
  const sc: SceneKey = 't4';
  const start = S(sc, 's1').from + 8;
  const done = S(sc, 's2').from + Math.round(S(sc, 's2').dur * 0.5);
  const p = lin(f, start, done, 0, 1, Easing.inOut(Easing.quad));
  const ok = f >= done;
  const chips = ['🖥️ Sistema', '🌐 Navegador', '🛡️ Antivirus'];
  return (
    <AbsoluteFill>
      <TipTitle n={4} text="ACTUALIZA TUS EQUIPOS" icon="gear" />
      <Card top={460} delay={4}>
        <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
          <div style={{transform: `rotate(${ok ? 0 : f * 6}deg)`}}>
            <Icon name={ok ? 'checkCircle' : 'gear'} size={90} draw={1} color={ok ? GREEN : MID} />
          </div>
          <div>
            <div style={{fontSize: 40, fontWeight: 900, color: DEEP}}>{ok ? 'Equipo actualizado' : 'Instalando actualización…'}</div>
            <div style={{fontSize: 30, fontWeight: 600, color: '#6B7A99'}}>Parches de seguridad</div>
          </div>
        </div>
        <div style={{marginTop: 34, height: 40, borderRadius: 20, background: '#E4EAF5', overflow: 'hidden'}}>
          <div style={{width: `${p * 100}%`, height: '100%', background: `linear-gradient(90deg, ${MID}, ${ok ? GREEN : LIME})`}} />
        </div>
        <div style={{textAlign: 'right', fontSize: 60, fontWeight: 900, color: ok ? GREEN : BLUE, marginTop: 10}}>{Math.round(p * 100)}%</div>
      </Card>
      {chips.map((c, i) => (
        <Sticker key={c} text={`${c} ✅`} at={done + 4 + i * 6} top={980 + i * 95} left={[110, 420, 220][i]} size={38} bg="white" rotate={[-5, 3, -3][i]} />
      ))}
      <Sfx at={done} src="sfx/success.wav" volume={0.55} />
      {chips.map((_, i) => <Sfx key={i} at={done + 4 + i * 6} src="sfx/pop.wav" volume={0.45} />)}
    </AbsoluteFill>
  );
};

const Tip5: React.FC = () => {
  const f = useCurrentFrame();
  const sc: SceneKey = 't5';
  const s0 = S(sc, 's1').from + 6;
  const files = ['📄', '🖼️', '📊', '📁'];
  const cloud = sp(f - 4, {damping: 12, stiffness: 120});
  const safe = S(sc, 's2').from + Math.round(S(sc, 's2').dur * 0.55);
  const rule = ['3 copias', '2 medios', '1 fuera de la oficina'];
  return (
    <AbsoluteFill>
      <TipTitle n={5} text="COPIAS DE SEGURIDAD" icon="folder" />
      <div style={{position: 'absolute', left: 290, top: 430, width: 500, height: 320, transform: `scale(${cloud * (f >= safe ? 1 + Math.sin((f - safe) / 3) * 0.02 : 1)})`}}>
        <svg width="500" height="320" viewBox="0 0 24 15">
          <path d="M6.5 14h11a4.5 4.5 0 0 0 .6-8.96A6 6 0 0 0 6.6 4.3 4.9 4.9 0 0 0 6.5 14z" fill="white" stroke={f >= safe ? GREEN : MID} strokeWidth="0.8" />
        </svg>
        <div style={{position: 'absolute', top: 120, width: '100%', textAlign: 'center', fontSize: 56, fontWeight: 900, color: f >= safe ? GREEN : BLUE}}>
          {f >= safe ? '✅ A salvo' : `${Math.round(lin(f, s0, safe) * 100)}%`}
        </div>
      </div>
      {files.map((e, i) => {
        const a = s0 + i * 9;
        const t = lin(f, a, a + 22, 0, 1, Easing.in(Easing.quad));
        if (f < a || t >= 1) return null;
        const x = [120, 340, 620, 860][i];
        return (
          <div key={i} style={{position: 'absolute', left: interpolate(t, [0, 1], [x, 520]), top: interpolate(t, [0, 1], [1150, 560]), fontSize: 110, transform: `scale(${1 - t * 0.6}) rotate(${t * 40}deg)`, ...EMOJI}}>
            {e}
          </div>
        );
      })}
      {rule.map((r, i) => (
        <Sticker key={r} text={`✅ ${r}`} at={safe + 6 + i * 7} top={820 + i * 115} left={150 + i * 50} size={44} bg={i === 1 ? 'white' : LIME} rotate={[-4, 3, -2][i]} />
      ))}
      <Sticker text="Regla 3-2-1" at={safe} top={770} left={720} size={34} bg="white" rotate={8} />
      {files.map((_, i) => <Sfx key={i} at={s0 + i * 9} src="whoosh.wav" volume={0.25} />)}
      <Sfx at={safe} src="sfx/success.wav" volume={0.55} />
      {rule.map((_, i) => <Sfx key={i} at={safe + 6 + i * 7} src="sfx/pop.wav" volume={0.45} />)}
    </AbsoluteFill>
  );
};

const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const sc: SceneKey = 'cta';
  const c1 = S(sc, 'c1').from;
  const c2 = S(sc, 'c2').from;
  const c3 = S(sc, 'c3').from;
  const habits = ['🔑 Contraseñas', '📱 2 pasos', '🎣 Phishing', '🔄 Actualizar', '☁️ Respaldos'];
  const followTap = c3 + 18;
  const followed = f >= followTap + 4;
  const endAt = T.cta.dur - 50;
  const fade = lin(f, endAt - 8, endAt + 4);
  const endS = sp(f - endAt, {damping: 14, stiffness: 100});
  const phase1 = f < c2;
  return (
    <AbsoluteFill>
      <div style={{opacity: 1 - fade}}>
        {phase1 ? (
          <>
            <div style={{position: 'absolute', top: 260, width: '100%', textAlign: 'center', color: 'white', fontSize: 70, fontWeight: 900, transform: `scale(${sp(f - c1)})`}}>
              ¿CUÁL YA APLICAS? <span style={EMOJI}>👇</span>
            </div>
            {habits.map((h, i) => (
              <Sticker key={h} text={`${i + 1}. ${h}`} at={c1 + 10 + i * 6} top={400 + i * 108} left={[90, 330, 140, 380, 200][i]} size={42} bg={i % 2 ? 'white' : LIME} rotate={[-4, 3, -2, 4, -3][i]} />
            ))}
          </>
        ) : (
          <>
            <Card top={280} delay={c2} width={880} style={{textAlign: 'center'}}>
              <div style={{fontSize: 46, fontWeight: 900, color: DEEP, lineHeight: 1.15}}>¿Tu empresa necesita reforzar su seguridad?</div>
              <div style={{marginTop: 26, display: 'inline-block', background: `linear-gradient(90deg, ${GREEN}, ${LIME})`, color: 'white', fontSize: 46, fontWeight: 900, padding: '18px 46px', borderRadius: 50, transform: `scale(${1 + Math.max(0, Math.sin((f - c2) / 5)) * 0.05})`}}>
                ESCRÍBEME 💬
              </div>
            </Card>
            {f >= c3 - 4 && (
              <Card top={640} delay={c3 - 4} width={880} from="right" style={{display: 'flex', alignItems: 'center', gap: 24, padding: 28}}>
                <div style={{width: 120, height: 120, borderRadius: '50%', overflow: 'hidden', border: `5px solid ${LIME}`, background: MID, flex: '0 0 120px'}}>
                  <Img src={staticFile('bryan-face.png')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
                </div>
                <div style={{flex: 1}}>
                  <div style={{fontSize: 38, fontWeight: 900, color: DEEP}}>Ing. Bryan Realpe</div>
                  <div style={{fontSize: 26, fontWeight: 600, color: '#6B7A99'}}>CONINTESM · Ciberseguridad e IA</div>
                </div>
                <div style={{background: followed ? '#E4EAF5' : MID, color: followed ? BLUE : 'white', fontWeight: 900, fontSize: 32, padding: '16px 28px', borderRadius: 18, transform: `scale(${followed ? sp(f - followTap - 4, {damping: 8, stiffness: 260}) : 1})`}}>
                  {followed ? 'SIGUIENDO ✓' : 'SEGUIR'}
                </div>
              </Card>
            )}
            <Cursor path={[[c3, 900, 1150], [followTap, 870, 720]]} tapAt={followTap} />
          </>
        )}
      </div>
      {f >= endAt - 4 && (
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 40}}>
          <div style={{background: 'white', borderRadius: 40, padding: '34px 46px', transform: `scale(${0.6 + 0.4 * endS})`, opacity: endS, boxShadow: '0 30px 60px rgba(0,0,0,0.35)'}}>
            <Img src={staticFile('logo.png')} style={{width: 760, display: 'block'}} />
          </div>
          <div style={{background: `linear-gradient(90deg, ${GREEN}, ${LIME})`, color: 'white', fontStyle: 'italic', fontWeight: 900, fontSize: 58, padding: '16px 50px', borderRadius: 60, opacity: endS}}>Ing. Bryan Realpe</div>
          <div style={{color: 'white', fontSize: 34, fontWeight: 700, opacity: endS}}>Ciberseguridad · Automatización con IA</div>
        </AbsoluteFill>
      )}
      {habits.map((_, i) => <Sfx key={i} at={c1 + 10 + i * 6} src="sfx/pop.wav" volume={0.4} />)}
      <Sfx at={c2} src="whoosh.wav" volume={0.4} />
      <Sfx at={followTap} src="sfx/pop.wav" volume={0.7} />
      <Sfx at={followTap + 4} src="sfx/success.wav" volume={0.5} />
      <Sfx at={endAt} src="impact.wav" volume={0.5} />
    </AbsoluteFill>
  );
};

/* ---------- montaje ---------- */

const SCENE_C: Record<SceneKey, React.FC> = {hook: Hook, intro: Intro, t1: Tip1, t2: Tip2, t3: Tip3, t4: Tip4, t5: Tip5, cta: Cta};
const HOST_SCENES: SceneKey[] = ['hook', 'intro'];
const CAPTION_TOP: Partial<Record<SceneKey, number>> = {hook: 830, t1: 1390, t2: 1390, t3: 1390, t4: 1390, t5: 1390, cta: 960};

// Zoom de entrada + "punch" en cada frase (simula cortes de cámara de creador)
const SceneFrame: React.FC<{scene: SceneKey; children: React.ReactNode}> = ({scene, children}) => {
  const f = useCurrentFrame();
  const enter = lin(f, 0, 10, 0, 1, Easing.out(Easing.cubic));
  const exit = lin(f, T[scene].dur - 6, T[scene].dur, 0, 1, Easing.in(Easing.cubic));
  let punch = 0;
  Object.values(T[scene].segs).forEach((s) => {
    if (f >= s.from) punch = Math.max(punch, Math.exp(-(f - s.from) / 6));
  });
  const scale = 1.18 - 0.18 * enter + 0.03 * punch + 0.12 * exit;
  return <AbsoluteFill style={{transform: `scale(${scale})`, filter: `blur(${(1 - enter) * 10 + exit * 12}px)`, opacity: 1 - exit * 0.6}}>{children}</AbsoluteFill>;
};

const Flash: React.FC = () => {
  const f = useCurrentFrame();
  let o = 0;
  SCENES.slice(1).forEach((k) => {
    const d = f - T[k].from;
    if (d >= -1 && d < 7) o = Math.max(o, 0.55 * (1 - (d + 1) / 8));
  });
  return <AbsoluteFill style={{background: 'white', opacity: o, pointerEvents: 'none'}} />;
};

const Progress: React.FC = () => {
  const f = useCurrentFrame();
  return <div style={{position: 'absolute', left: 0, top: 0, height: 10, width: (f / CIBER_TOTAL) * 1080, background: `linear-gradient(90deg, ${GREEN}, ${LIME})`}} />;
};

export const Ciber: React.FC = () => {
  const f = useCurrentFrame();
  const sceneNow = SCENES.find((k) => f >= T[k].from && f < T[k].from + T[k].dur) ?? 'cta';
  const showAvatar = !HOST_SCENES.includes(sceneNow) && sceneNow !== 'cta';
  return (
    <AbsoluteFill style={{fontFamily: FONT}}>
      <Background />
      {SCENES.map((k) => (
        <Sequence key={k} from={T[k].from} durationInFrames={T[k].dur}>
          <SceneFrame scene={k}>
            {(HOST_SCENES.includes(k) || k === 'cta') && (
              <Sequence from={-T[k].from} layout="none">
                <Host scene={k} width={k === 'cta' ? 900 : 980} />
              </Sequence>
            )}
            {React.createElement(SCENE_C[k])}
          </SceneFrame>
          {CAPTION_TOP[k] !== undefined && <Captions scene={k} top={CAPTION_TOP[k]!} />}
          <Audio src={staticFile(`voice/ciber/${k}.wav`)} />
          {k !== 'hook' && <Audio src={staticFile('whoosh.wav')} volume={0.45} />}
        </Sequence>
      ))}
      {showAvatar && <Avatar />}
      <TopBar />
      <Flash />
      <Progress />
      <Audio src={staticFile('music-ciber.wav')} volume={(fr) => interpolate(fr, [0, 15, CIBER_TOTAL - 45, CIBER_TOTAL], [0, 0.16, 0.16, 0], clamp)} />
    </AbsoluteFill>
  );
};
