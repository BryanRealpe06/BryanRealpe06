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
  useVideoConfig,
} from 'remotion';
import {fontFamily} from './fonts';
import {Icon, IconName} from './Icons';
import TL from './timeline-bryan.json';

/*
 * Reel de perfil: Ing. Bryan Realpe — CONINTESM S.A.S.
 * Misma estructura que el video CONINTESM, con la paleta azul/verde y el estilo tecnológico del flyer.
 * La línea de tiempo (src/timeline-bryan.json) la genera scripts/voice.py a partir de la narración.
 */

const BLUE = '#0B3F95';
const DEEP = '#08296A';
const INK = '#0A2C6C';
const GREEN = '#3BAA35';
const LIME = '#86E04F';
const GRAY = '#4E5D78';

type Seg = {from: number; dur: number; words: number};
type SceneKey = 'hook' | 'intro' | 'auto' | 'audit' | 'more' | 'cta';
const T = TL as unknown as Record<SceneKey, {from: number; dur: number; segs: Record<string, Seg>}> & {total: number};
export const BRYAN_TOTAL = T.total;
const at = (scene: SceneKey, id: string) => Math.max(0, T[scene].segs[id].from - 4);
const end = (scene: SceneKey, id: string) => T[scene].segs[id].from + T[scene].segs[id].dur;
const rate = (scene: SceneKey, id: string, words?: number) =>
  Math.max(2.2, (T[scene].segs[id].dur * 0.85) / (words ?? T[scene].segs[id].words));

const PAD = 64;
const TEXT_W = 620;

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const useSpring = (delay: number, config = {damping: 14, mass: 0.7, stiffness: 120}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - delay, fps, config});
};

const SceneExit: React.FC<{dur: number; children: React.ReactNode}> = ({dur, children}) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [dur - 12, dur], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  return <AbsoluteFill style={{opacity: 1 - t, transform: `translateX(${-80 * t}px)`, filter: `blur(${t * 6}px)`}}>{children}</AbsoluteFill>;
};

/* ---------- componentes ---------- */

const Title: React.FC<{lines: string[]; delay: number; size: number; top: number; underline?: boolean; stagger?: number; color?: string}> = ({
  lines,
  delay,
  size,
  top,
  underline = true,
  stagger = 3,
  color = INK,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  let i = 0;
  const total = lines.reduce((a, l) => a + l.split(' ').length, 0);
  const ul = interpolate(frame, [delay + total * stagger, delay + total * stagger + 15], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  return (
    <div style={{position: 'absolute', left: PAD, top, width: 960}}>
      {lines.map((line, li) => (
        <div key={li} style={{overflow: 'hidden', lineHeight: 1.04, paddingBottom: size * 0.06}}>
          {line.split(' ').map((w, wi) => {
            const s = spring({frame: frame - delay - i++ * stagger, fps, config: {damping: 16, stiffness: 140}});
            return (
              <span
                key={wi}
                style={{display: 'inline-block', marginRight: size * 0.24, fontSize: size, fontWeight: 900, color, letterSpacing: -1, transform: `translateY(${(1 - s) * 110}%)`}}
              >
                {w}
              </span>
            );
          })}
        </div>
      ))}
      {underline && <div style={{marginTop: 10, height: 10, width: 150 * ul, background: `linear-gradient(90deg, ${GREEN}, ${LIME})`, borderRadius: 6}} />}
    </div>
  );
};

// Píldora verde como "Ing. Bryan Realpe" del flyer
const Tag: React.FC<{text: string; delay: number; top: number; size?: number}> = ({text, delay, top, size = 40}) => {
  const s = useSpring(delay, {damping: 12, mass: 0.6, stiffness: 140});
  return (
    <div
      style={{
        position: 'absolute',
        left: PAD - 20,
        top,
        background: `linear-gradient(90deg, ${GREEN}, ${LIME})`,
        color: 'white',
        fontStyle: 'italic',
        fontWeight: 800,
        fontSize: size,
        padding: `${size * 0.32}px ${size * 0.9}px`,
        borderRadius: '0 60px 60px 0',
        transform: `scaleX(${s})`,
        transformOrigin: 'left center',
        boxShadow: '0 10px 26px rgba(59,170,53,0.35)',
        textShadow: '0 2px 4px rgba(0,0,0,0.15)',
      }}
    >
      <span style={{opacity: interpolate(s, [0.6, 1], [0, 1], clamp)}}>{text}</span>
    </div>
  );
};

const Sub: React.FC<{text: string; delay: number; top: number; size?: number; color?: string; italic?: boolean; weight?: number}> = ({
  text,
  delay,
  top,
  size = 40,
  color = GRAY,
  italic = false,
  weight = 600,
}) => {
  const s = useSpring(delay, {damping: 20, stiffness: 100, mass: 1});
  return (
    <div style={{position: 'absolute', left: PAD, top, width: 900, fontSize: size, lineHeight: 1.25, color, fontStyle: italic ? 'italic' : 'normal', fontWeight: weight, opacity: s, transform: `translateY(${(1 - s) * 30}px)`}}>
      {text}
    </div>
  );
};

// Círculo azul con aro verde e ícono blanco (estilo del flyer)
const IconBadge: React.FC<{icon: IconName; size: number; delay: number}> = ({icon, size, delay}) => {
  const frame = useCurrentFrame();
  const pop = useSpring(delay, {damping: 10, mass: 0.6, stiffness: 160});
  const draw = interpolate(frame, [delay + 4, delay + 26], [0, 1], clamp);
  return (
    <div
      style={{
        width: size,
        height: size,
        flex: `0 0 ${size}px`,
        borderRadius: '50%',
        background: `radial-gradient(circle at 35% 30%, #2C6FD6, ${DEEP})`,
        border: `${size * 0.055}px solid ${GREEN}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transform: `scale(${pop})`,
        boxShadow: '0 10px 24px rgba(8,41,106,0.3)',
      }}
    >
      <Icon name={icon} size={size * 0.52} draw={draw} color="white" />
    </div>
  );
};

const Item: React.FC<{icon: IconName; text: string; delay: number; top: number; size?: number; circle?: number}> = ({icon, text, delay, top, size = 46, circle = 118}) => {
  const txt = useSpring(delay + 5, {damping: 18, stiffness: 110, mass: 0.8});
  return (
    <div style={{position: 'absolute', left: PAD, top, display: 'flex', alignItems: 'center', gap: 28}}>
      <IconBadge icon={icon} size={circle} delay={delay} />
      <div
        style={{
          width: TEXT_W - circle,
          fontSize: size,
          lineHeight: 1.16,
          fontWeight: 700,
          color: INK,
          opacity: txt,
          transform: `translateX(${(1 - txt) * -40}px)`,
          clipPath: `inset(0 ${(1 - txt) * 100}% 0 0)`,
        }}
      >
        {text}
      </div>
    </div>
  );
};

// Banda inferior azul con onda verde; *texto* en verde lima
const Banner: React.FC<{text: string; delay: number; size?: number; height?: number; wordRate?: number}> = ({text, delay, size = 50, height = 200, wordRate = 2.2}) => {
  const frame = useCurrentFrame();
  const s = useSpring(delay, {damping: 18, stiffness: 90, mass: 0.9});
  const words: {w: string; hl: boolean}[] = [];
  text.split('*').forEach((p, idx) => p.split(' ').filter(Boolean).forEach((w) => words.push({w, hl: idx % 2 === 1})));
  return (
    <div
      style={{
        position: 'absolute',
        left: 70,
        right: -40,
        top: 1600 - height / 2,
        height,
        background: `linear-gradient(120deg, ${BLUE}, ${DEEP})`,
        borderRadius: '46px 0 0 46px',
        borderTop: `8px solid ${GREEN}`,
        transform: `translateX(${(1 - s) * 1100}px)`,
        boxShadow: '0 20px 40px rgba(8,41,106,0.4)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 70px 0 60px',
      }}
    >
      <div style={{textAlign: 'center', fontSize: size, lineHeight: 1.22, fontWeight: 800, fontStyle: 'italic', color: 'white'}}>
        {words.map((x, i) => {
          const o = interpolate(frame, [delay + 4 + i * wordRate, delay + 12 + i * wordRate], [0, 1], clamp);
          return (
            <span key={i} style={{display: 'inline-block', marginRight: size * 0.26, color: x.hl ? LIME : 'white', opacity: o, transform: `translateY(${(1 - o) * 16}px)`}}>
              {x.w}
            </span>
          );
        })}
      </div>
    </div>
  );
};

/* ---------- capas persistentes ---------- */

// Fondo claro con líneas de circuito animadas (guiño al flyer tecnológico)
const CIRCUITS = [
  'M1080 140 H860 L800 200 V340 H700',
  'M1080 230 H920 L880 270 V420',
  'M1080 330 H960 L930 360 V520 H860',
  'M1080 470 H1000 L960 510 V640',
  'M1080 90 H980 L940 50 H780',
  'M0 1760 H140 L190 1710 H360',
  'M0 1690 H80 L120 1650 V1560',
];

const Background: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: 'linear-gradient(170deg, #FFFFFF 0%, #EEF4FC 45%, #D5E5F7 100%)'}}>
      <svg width="1080" height="1920" style={{position: 'absolute'}}>
        <defs>
          <pattern id="grid" width="54" height="54" patternUnits="userSpaceOnUse">
            <path d="M54 0H0V54" fill="none" stroke="#0B3F95" strokeOpacity="0.05" strokeWidth="1.5" />
          </pattern>
        </defs>
        <rect width="1080" height="1920" fill="url(#grid)" />
        {CIRCUITS.map((d, i) => (
          <g key={i}>
            <path d={d} fill="none" stroke="#2C6FD6" strokeOpacity={0.22} strokeWidth={3} />
            <path d={d} fill="none" stroke={i % 2 ? GREEN : '#3D8BFF'} strokeWidth={4} strokeLinecap="round" pathLength={100} strokeDasharray="8 92" strokeDashoffset={-((frame * 0.9 + i * 17) % 100)} />
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};

// [frame, x, y, escala] de la persona por escena
const KEYS: [number, number, number, number][] = [
  [0, 40, 0, 1.0],
  [T.intro.from - 10, 40, 0, 1.0],
  [T.intro.from + 12, 60, 110, 0.9],
  [T.auto.from - 10, 60, 110, 0.9],
  [T.auto.from + 12, 70, 120, 0.86],
  [T.more.from - 10, 70, 120, 0.86],
  [T.more.from + 12, 150, 40, 0.9],
  [T.cta.from - 10, 150, 40, 0.9],
  [T.cta.from + 12, 40, 0, 1.0],
];

const Person: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = spring({frame: frame - 4, fps, config: {damping: 18, stiffness: 70, mass: 1.1}});
  const k = (idx: number) => interpolate(frame, KEYS.map((p) => p[0]), KEYS.map((p) => p[idx]), {...clamp, easing: Easing.inOut(Easing.cubic)});
  const x = k(1);
  const y = k(2);
  const sc = k(3);
  const W = 820 * sc;
  const H = 780 * sc;
  const left = 1080 - W + 140 + x;
  const top = 1600 - H + y;
  const cx = left + W * 0.45;
  const cy = top + H * 0.36;
  const R = W * 0.5;
  return (
    <AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          left: cx - R,
          top: cy - R,
          width: R * 2,
          height: R * 2,
          borderRadius: '50%',
          background: 'radial-gradient(circle at 50% 45%, rgba(61,139,255,0.55), rgba(11,63,149,0.25) 60%, rgba(11,63,149,0) 72%)',
          transform: `scale(${enter})`,
        }}
      />
      <svg width={R * 2.2} height={R * 2.2} style={{position: 'absolute', left: cx - R * 1.1, top: cy - R * 1.1, transform: `rotate(${frame * 0.4}deg) scale(${enter})`}}>
        <circle cx={R * 1.1} cy={R * 1.1} r={R * 0.98} fill="none" stroke={GREEN} strokeWidth={6} strokeDasharray="120 40 20 40" strokeOpacity={0.8} />
        <circle cx={R * 1.1} cy={R * 1.1} r={R * 1.06} fill="none" stroke="#3D8BFF" strokeWidth={2} strokeDasharray="4 14" strokeOpacity={0.6} />
      </svg>
      <Img
        src={staticFile('bryan.png')}
        style={{position: 'absolute', width: W, height: H, left, top: top + Math.sin(frame / 40) * 2 + (1 - enter) * 260, opacity: enter, filter: 'drop-shadow(0 20px 30px rgba(8,41,106,0.25))', WebkitMaskImage: 'linear-gradient(to bottom, black 78%, transparent 100%)', maskImage: 'linear-gradient(to bottom, black 78%, transparent 100%)'}}
      />
    </AbsoluteFill>
  );
};

const Header: React.FC = () => {
  const s = useSpring(0, {damping: 16, stiffness: 90, mass: 1});
  return <Img src={staticFile('logo.png')} style={{position: 'absolute', left: PAD - 10, top: 70, width: 560, opacity: s, transform: `translateY(${(1 - s) * -40}px)`}} />;
};

const Footer: React.FC = () => {
  const s = useSpring(10);
  return (
    <div style={{position: 'absolute', bottom: 70, width: '100%', textAlign: 'center', fontSize: 28, fontWeight: 600, letterSpacing: 1, color: GRAY, opacity: s}}>
      AUTOMATIZACIÓN CON IA · AUDITORÍA · SEGURIDAD DEFENSIVA
    </div>
  );
};

const Progress: React.FC = () => {
  const frame = useCurrentFrame();
  return <div style={{position: 'absolute', left: 0, bottom: 0, height: 8, width: (frame / BRYAN_TOTAL) * 1080, background: `linear-gradient(90deg, ${GREEN}, ${LIME})`}} />;
};

/* ---------- escenas ---------- */

const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const hit = at('hook', 'banner') + 4;
  const shake = frame > hit && frame < hit + 14 ? Math.sin((frame - hit) * 2.6) * (14 - (frame - hit)) * 1.2 : 0;
  return (
    <SceneExit dur={T.hook.dur}>
      <AbsoluteFill style={{transform: `translate(${shake}px, ${shake * 0.4}px)`}}>
        <Title lines={['¿TU EQUIPO SIGUE', 'PERDIENDO HORAS', 'EN TAREAS', 'REPETITIVAS?']} delay={at('hook', 'title')} stagger={rate('hook', 'title')} size={90} top={330} underline={false} />
        <Banner text="*ES MOMENTO DE AUTOMATIZAR.*" delay={hit - 8} size={56} height={180} />
      </AbsoluteFill>
      <Sequence from={hit - 6} layout="none">
        <Audio src={staticFile('impact.wav')} volume={0.7} />
      </Sequence>
    </SceneExit>
  );
};

const Intro: React.FC = () => (
  <SceneExit dur={T.intro.dur}>
    <Tag text="Ing. Bryan Realpe" delay={at('intro', 'tag')} top={290} size={58} />
    <Sub text="Especialidad:" delay={at('intro', 'title')} top={430} size={44} color={BLUE} italic weight={800} />
    <Title lines={['AUTOMATIZACIÓN', 'DE PROCESOS CON', 'INTELIGENCIA', 'ARTIFICIAL']} delay={at('intro', 'title') + 6} stagger={rate('intro', 'title', 9)} size={82} top={500} />
    <Sub text="y Seguridad Defensiva" delay={end('intro', 'title') - 12} top={920} size={48} color={GREEN} weight={800} />
  </SceneExit>
);

const Auto: React.FC = () => (
  <SceneExit dur={T.auto.dur}>
    <Tag text="MI ESPECIALIDAD" delay={at('auto', 'tag')} top={290} />
    <Title lines={['AUTOMATIZACIÓN', 'CON IA Y N8N']} delay={at('auto', 'title')} stagger={rate('auto', 'title')} size={86} top={400} />
    <Item icon="robot" text="Flujos que trabajan por ti 24/7." delay={at('auto', 'i1')} top={720} />
    <Item icon="workflow" text="Tus sistemas, conectados entre sí." delay={at('auto', 'i2')} top={910} />
    <Item icon="trendUp" text="Menos errores, más productividad." delay={at('auto', 'i3')} top={1100} />
  </SceneExit>
);

const Audit: React.FC = () => (
  <SceneExit dur={T.audit.dur}>
    <Tag text="AUDITORÍA DE AUTOMATIZACIONES" delay={at('audit', 'tag')} top={290} />
    <Title lines={['AUDITO TUS', 'PROCESOS DE', 'AUTOMATIZACIÓN']} delay={at('audit', 'title')} stagger={rate('audit', 'title')} size={84} top={400} />
    <Item icon="search" text="Reviso flujos, permisos y datos." delay={at('audit', 'i1')} top={780} />
    <Item icon="alert" text="Detecto fallas y riesgos." delay={at('audit', 'i2')} top={960} />
    <Item icon="gauge" text="Optimizo costos y rendimiento." delay={at('audit', 'i3')} top={1140} />
    <Banner text="Automatiza con *control y seguridad.*" delay={at('audit', 'banner')} wordRate={rate('audit', 'banner', 5)} size={50} height={180} />
  </SceneExit>
);

const Pillar: React.FC<{icon: IconName; text: string; delay: number; top: number}> = ({icon, text, delay, top}) => {
  const frame = useCurrentFrame();
  const line = interpolate(frame, [delay + 6, delay + 22], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  return (
    <div style={{position: 'absolute', left: PAD, top, display: 'flex', alignItems: 'center', gap: 30}}>
      <IconBadge icon={icon} size={116} delay={delay} />
      <div>
        <div style={{fontSize: 42, fontWeight: 800, letterSpacing: 2, color: INK, opacity: line, transform: `translateX(${(1 - line) * -30}px)`, width: 520, lineHeight: 1.1}}>{text}</div>
        <div style={{marginTop: 12, height: 5, width: 260 * line, background: `linear-gradient(90deg, ${GREEN}, ${LIME})`, borderRadius: 3}} />
      </div>
    </div>
  );
};

const More: React.FC = () => (
  <SceneExit dur={T.more.dur}>
    <Title lines={['ADEMÁS:']} delay={at('more', 'title')} size={100} top={320} />
    <Pillar icon="shieldLock" text="CIBERSEGURIDAD" delay={at('more', 'p1')} top={560} />
    <Pillar icon="chart" text="ANÁLISIS DE DATOS Y BI" delay={at('more', 'p2')} top={740} />
    <Pillar icon="handshake" text="TRANSFORMACIÓN DIGITAL" delay={at('more', 'p3')} top={920} />
  </SceneExit>
);

const Cta: React.FC = () => {
  const frame = useCurrentFrame();
  const btnAt = at('cta', 'button');
  const btn = useSpring(btnAt, {damping: 9, mass: 0.6, stiffness: 150});
  const pulse = frame > btnAt + 25 ? 1 + Math.sin((frame - btnAt - 25) / 6) * 0.035 : 1;
  const wAt = ['w1', 'w2', 'w3'].map((w) => at('cta', w));
  const bannerS = useSpring(wAt[0] - 22, {damping: 18, stiffness: 90, mass: 0.9});
  const fadeOut = interpolate(frame, [T.cta.dur - 66, T.cta.dur - 52], [0, 1], clamp);
  const words = ['AUTOMATIZA.', 'AUDITA.', 'PROTEGE.'];
  return (
    <AbsoluteFill>
      <Title lines={['INNOVACIÓN,', 'SEGURIDAD Y', 'EFICIENCIA']} delay={at('cta', 'title')} stagger={rate('cta', 'title')} size={96} top={300} underline={false} />
      <Sub text="para un futuro digital." delay={at('cta', 'sub')} top={640} size={50} color={GREEN} italic weight={800} />
      <div
        style={{
          position: 'absolute',
          left: PAD,
          top: 770,
          background: `linear-gradient(90deg, ${GREEN}, ${LIME})`,
          color: 'white',
          fontWeight: 900,
          fontStyle: 'italic',
          fontSize: 46,
          padding: '26px 52px',
          borderRadius: 60,
          transform: `scale(${btn * pulse})`,
          transformOrigin: 'left center',
          boxShadow: `0 ${10 + (pulse - 1) * 200}px 30px rgba(59,170,53,0.4)`,
          textShadow: '0 2px 4px rgba(0,0,0,0.15)',
        }}
      >
        AGENDA TU ASESORÍA
      </div>
      <div
        style={{
          position: 'absolute',
          left: 70,
          right: -40,
          top: 1510,
          height: 180,
          background: `linear-gradient(120deg, ${BLUE}, ${DEEP})`,
          borderTop: `8px solid ${GREEN}`,
          borderRadius: '46px 0 0 46px',
          transform: `translateX(${(1 - bannerS) * 1100}px)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 22,
          boxShadow: '0 20px 40px rgba(8,41,106,0.4)',
        }}
      >
        {words.map((w, i) => {
          const s = spring({frame: frame - wAt[i], fps: 30, config: {damping: 10, stiffness: 160, mass: 0.6}});
          return (
            <span key={w} style={{fontSize: 50, fontWeight: 900, fontStyle: 'italic', color: i === 1 ? LIME : 'white', transform: `scale(${s})`, display: 'inline-block'}}>
              {w}
            </span>
          );
        })}
      </div>
      {[0, 1, 2].map((i) => (
        <Sequence key={i} from={wAt[i] + 2} layout="none">
          <Audio src={staticFile('impact.wav')} volume={0.35} />
        </Sequence>
      ))}
      <AbsoluteFill style={{background: 'linear-gradient(170deg, #FFFFFF, #E3EEFA)', opacity: fadeOut}} />
    </AbsoluteFill>
  );
};

const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const local = frame - (T.cta.dur - 56);
  const s = spring({frame: local, fps: 30, config: {damping: 14, stiffness: 90}});
  const s2 = spring({frame: local - 10, fps: 30, config: {damping: 14, stiffness: 90}});
  if (local < 0) return null;
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 46}}>
      <Img src={staticFile('logo.png')} style={{width: 820, transform: `scale(${0.8 + 0.2 * s})`, opacity: s}} />
      <div
        style={{
          background: `linear-gradient(90deg, ${GREEN}, ${LIME})`,
          color: 'white',
          fontStyle: 'italic',
          fontWeight: 800,
          fontSize: 60,
          padding: '18px 56px',
          borderRadius: 60,
          opacity: s2,
          transform: `translateY(${(1 - s2) * 30}px)`,
        }}
      >
        Ing. Bryan Realpe
      </div>
      <div style={{fontSize: 32, fontWeight: 700, color: BLUE, letterSpacing: 1, opacity: s2, textAlign: 'center', lineHeight: 1.4}}>
        Automatización con IA · Auditoría de automatizaciones
        <br />
        Seguridad defensiva
      </div>
    </AbsoluteFill>
  );
};

export const Bryan: React.FC = () => {
  const scenes: [SceneKey, React.FC][] = [
    ['hook', Hook],
    ['intro', Intro],
    ['auto', Auto],
    ['audit', Audit],
    ['more', More],
    ['cta', Cta],
  ];
  return (
    <AbsoluteFill style={{fontFamily}}>
      <Background />
      <Person />
      <Header />
      <Footer />
      {scenes.map(([key, C]) => (
        <Sequence key={key} from={T[key].from} durationInFrames={T[key].dur}>
          <C />
          {key !== 'hook' && <Audio src={staticFile('whoosh.wav')} volume={0.4} />}
          <Audio src={staticFile(`voice/bryan/${key}.wav`)} />
        </Sequence>
      ))}
      <Sequence from={T.cta.from} durationInFrames={T.cta.dur}>
        <EndCard />
      </Sequence>
      <Progress />
      <Audio src={staticFile('music-bryan.wav')} volume={(f) => interpolate(f, [0, 20, BRYAN_TOTAL - 60, BRYAN_TOTAL], [0, 0.2, 0.2, 0], clamp)} />
    </AbsoluteFill>
  );
};
