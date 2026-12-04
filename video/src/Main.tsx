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
import {loadFont} from '@remotion/fonts';
import {Icon, IconName} from './Icons';
import TL from './timeline.json';

// Fuente Inter empaquetada en public/fonts (no depende de internet al renderizar)
const fontFamily = 'Inter';
const FONT_FILES: [string, string, string][] = [
  ['Regular', '400', 'normal'], ['Medium', '500', 'normal'], ['SemiBold', '600', 'normal'],
  ['Bold', '700', 'normal'], ['ExtraBold', '800', 'normal'], ['Black', '900', 'normal'],
  ['SemiBoldItalic', '600', 'italic'], ['BoldItalic', '700', 'italic'],
  ['ExtraBoldItalic', '800', 'italic'], ['BlackItalic', '900', 'italic'],
];
FONT_FILES.forEach(([file, weight, style]) =>
  loadFont({family: fontFamily, url: staticFile(`fonts/Inter-${file}.otf`), weight, style}),
);

// Paleta tomada de las piezas originales
const NAVY = '#26237A';
const INK = '#221F5E';
const YELLOW = '#F5B800';
const CIRCLE = '#EFE08C';
const GRAY = '#6E6E72';

// Línea de tiempo (frames a 30 fps) generada por scripts/voice.py a partir de la narración
type Seg = {from: number; dur: number; words: number};
type SceneKey = 'hook' | 'problem' | 'conseq' | 'solution' | 'pillars' | 'cta';
const T = TL as unknown as Record<SceneKey, {from: number; dur: number; segs: Record<string, Seg>}> & {total: number};
const S = T;
export const TOTAL = T.total;
// Momento (frame local de la escena) en que la voz empieza a decir cada frase
const at = (scene: SceneKey, id: string) => Math.max(0, T[scene].segs[id].from - 4);
// Ritmo de aparición palabra a palabra, al compás de la voz
const rate = (scene: SceneKey, id: string) => Math.max(2.2, (T[scene].segs[id].dur * 0.85) / T[scene].segs[id].words);

const PAD = 64;
const TEXT_W = 600;

/* ---------- utilidades de animación ---------- */

const useSpring = (delay: number, config = {damping: 14, mass: 0.7, stiffness: 120}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - delay, fps, config});
};

// Salida común de cada escena (últimos frames)
const SceneExit: React.FC<{dur: number; children: React.ReactNode}> = ({dur, children}) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [dur - 14, dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic)});
  return (
    <AbsoluteFill style={{opacity: 1 - t, transform: `translateX(${-80 * t}px)`, filter: `blur(${t * 6}px)`}}>
      {children}
    </AbsoluteFill>
  );
};

/* ---------- componentes ---------- */

// Título: cada palabra emerge desde abajo con máscara
const Title: React.FC<{lines: string[]; delay: number; size: number; top: number; underline?: boolean; stagger?: number}> = ({
  lines,
  delay,
  size,
  top,
  underline = true,
  stagger = 3,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  let i = 0;
  const total = lines.reduce((a, l) => a + l.split(' ').length, 0);
  const ul = interpolate(frame, [delay + total * stagger, delay + total * stagger + 15], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  return (
    <div style={{position: 'absolute', left: PAD, top, width: 960}}>
      {lines.map((line, li) => (
        <div key={li} style={{overflow: 'hidden', lineHeight: 1.02, paddingBottom: size * 0.06}}>
          {line.split(' ').map((w, wi) => {
            const s = spring({frame: frame - delay - i++ * stagger, fps, config: {damping: 16, stiffness: 140}});
            return (
              <span
                key={wi}
                style={{
                  display: 'inline-block',
                  marginRight: size * 0.24,
                  fontSize: size,
                  fontWeight: 900,
                  color: INK,
                  letterSpacing: -1,
                  transform: `translateY(${(1 - s) * 110}%)`,
                }}
              >
                {w}
              </span>
            );
          })}
        </div>
      ))}
      {underline && <div style={{marginTop: 10, height: 10, width: 130 * ul, background: YELLOW, borderRadius: 6}} />}
    </div>
  );
};

const Tag: React.FC<{text: string; delay: number; top: number}> = ({text, delay, top}) => {
  const s = useSpring(delay, {damping: 12, mass: 0.6, stiffness: 140});
  return (
    <div
      style={{
        position: 'absolute',
        left: PAD,
        top,
        background: NAVY,
        color: YELLOW,
        fontStyle: 'italic',
        fontWeight: 800,
        fontSize: 40,
        padding: '14px 34px',
        borderRadius: 50,
        transform: `scale(${s})`,
        transformOrigin: 'left center',
        boxShadow: '0 8px 24px rgba(38,35,122,0.25)',
      }}
    >
      {text}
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
  weight = 500,
}) => {
  const s = useSpring(delay, {damping: 20, stiffness: 100, mass: 1});
  return (
    <div
      style={{
        position: 'absolute',
        left: PAD,
        top,
        width: TEXT_W,
        fontSize: size,
        lineHeight: 1.25,
        color,
        fontStyle: italic ? 'italic' : 'normal',
        fontWeight: weight,
        opacity: s,
        transform: `translateY(${(1 - s) * 30}px)`,
      }}
    >
      {text}
    </div>
  );
};

const Item: React.FC<{icon: IconName; text: string; delay: number; top: number; size?: number; circle?: number}> = ({
  icon,
  text,
  delay,
  top,
  size = 42,
  circle = 104,
}) => {
  const frame = useCurrentFrame();
  const pop = useSpring(delay, {damping: 10, mass: 0.6, stiffness: 160});
  const txt = useSpring(delay + 5, {damping: 18, stiffness: 110, mass: 0.8});
  const draw = interpolate(frame, [delay + 4, delay + 26], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', left: PAD, top, display: 'flex', alignItems: 'center', gap: 30}}>
      <div
        style={{
          width: circle,
          height: circle,
          flex: `0 0 ${circle}px`,
          borderRadius: '50%',
          background: NAVY,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `scale(${pop})`,
          boxShadow: '0 10px 24px rgba(38,35,122,0.28)',
        }}
      >
        <Icon name={icon} size={circle * 0.5} draw={draw} />
      </div>
      <div
        style={{
          width: TEXT_W - circle - 30 + 60,
          fontSize: size,
          lineHeight: 1.18,
          fontWeight: 600,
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

// Banda inferior azul con texto; partes entre *asteriscos* van en amarillo
const Banner: React.FC<{text: string; delay: number; size?: number; height?: number; wordRate?: number}> = ({text, delay, size = 46, height = 240, wordRate = 2.2}) => {
  const frame = useCurrentFrame();
  const s = useSpring(delay, {damping: 18, stiffness: 90, mass: 0.9});
  const parts = text.split('*');
  const words: {w: string; hl: boolean}[] = [];
  parts.forEach((p, idx) => p.split(' ').filter(Boolean).forEach((w) => words.push({w, hl: idx % 2 === 1})));
  return (
    <div
      style={{
        position: 'absolute',
        left: 80,
        right: -40,
        top: 1560 - height / 2 + 40,
        height,
        background: NAVY,
        borderRadius: '46px 0 0 46px',
        transform: `translateX(${(1 - s) * 1100}px)`,
        boxShadow: '0 20px 40px rgba(38,35,122,0.35)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 70px 0 60px',
      }}
    >
      <div style={{textAlign: 'center', fontSize: size, lineHeight: 1.25, fontWeight: 800, fontStyle: 'italic', color: 'white'}}>
        {words.map((x, i) => {
          const o = interpolate(frame, [delay + 4 + i * wordRate, delay + 12 + i * wordRate], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                marginRight: size * 0.26,
                color: x.hl ? YELLOW : 'white',
                opacity: o,
                transform: `translateY(${(1 - o) * 16}px)`,
              }}
            >
              {x.w}
            </span>
          );
        })}
      </div>
    </div>
  );
};

/* ---------- capas persistentes ---------- */

const Background: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#E6E6E3'}}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${40 + Math.sin(frame / 90) * 10}% ${30 + Math.cos(frame / 110) * 8}%, #F3F3F1 0%, #E4E4E1 55%, #D9D9D6 100%)`,
        }}
      />
      <svg width="1080" height="1920" style={{position: 'absolute', opacity: 0.35, mixBlendMode: 'multiply'}}>
        <filter id="n">
          <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="4" seed="3" />
          <feColorMatrix values="0 0 0 0 0.82  0 0 0 0 0.82  0 0 0 0 0.81  0 0 0 -1.3 1.25" />
        </filter>
        <rect width="1080" height="1920" filter="url(#n)" />
      </svg>
    </AbsoluteFill>
  );
};

// Posición de la persona por escena: [frame, x, y, escala]
const PERSON_KEYS: [number, number, number, number][] = [
  [0, 130, 60, 1.12],
  [S.problem.from - 10, 130, 60, 1.12],
  [S.problem.from + 10, 170, 120, 1.0],
  [S.pillars.from - 10, 170, 120, 1.0],
  [S.pillars.from + 10, 40, 40, 1.12],
  [S.cta.from - 10, 40, 40, 1.12],
  [S.cta.from + 10, 90, 30, 1.14],
];

const Person: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = spring({frame: frame - 4, fps, config: {damping: 18, stiffness: 70, mass: 1.1}});
  const circ = spring({frame, fps, config: {damping: 13, stiffness: 80}});
  const k = (idx: number) =>
    interpolate(
      frame,
      PERSON_KEYS.map((p) => p[0]),
      PERSON_KEYS.map((p) => p[idx]),
      {easing: Easing.inOut(Easing.cubic), extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
    );
  const x = k(1);
  const y = k(2);
  const sc = k(3);
  const float = Math.sin(frame / 40) * 6;
  const W = 520 * sc;
  const H = 960 * sc;
  return (
    <AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          width: 820 * sc,
          height: 820 * sc,
          borderRadius: '50%',
          background: CIRCLE,
          left: 1080 - W * 0.62 + x - (820 * sc) / 2 + 40,
          top: 1600 - H + y + H * 0.36 - (820 * sc) / 2,
          transform: `scale(${circ})`,
        }}
      />
      <Img
        src={staticFile('person.png')}
        style={{
          position: 'absolute',
          width: W,
          height: H,
          left: 1080 - W + 30 + x,
          top: 1600 - H + y + float * 0.3 + (1 - enter) * 300,
          opacity: enter,
          filter: 'drop-shadow(0 20px 30px rgba(0,0,0,0.12))',
        }}
      />
    </AbsoluteFill>
  );
};

const Header: React.FC = () => {
  const s = useSpring(0, {damping: 16, stiffness: 90, mass: 1});
  return (
    <Img
      src={staticFile('logo.png')}
      style={{position: 'absolute', left: PAD - 10, top: 70, width: 600, opacity: s, transform: `translateY(${(1 - s) * -40}px)`}}
    />
  );
};

const Footer: React.FC = () => {
  const s = useSpring(10);
  return (
    <div
      style={{
        position: 'absolute',
        bottom: 70,
        width: '100%',
        textAlign: 'center',
        fontSize: 28,
        fontWeight: 500,
        letterSpacing: 0.5,
        color: GRAY,
        opacity: s,
      }}
    >
      SERVICIO DE AUDITORÍA, CONTROL INTERNO Y DEFENSA DE GLOSAS
    </div>
  );
};

const Progress: React.FC = () => {
  const frame = useCurrentFrame();
  return <div style={{position: 'absolute', left: 0, bottom: 0, height: 8, width: (frame / TOTAL) * 1080, background: YELLOW}} />;
};

/* ---------- escenas ---------- */

const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  // sacudida al entrar la banda
  const hit = at('hook', 'banner') + 4;
  const shake = frame > hit && frame < hit + 14 ? Math.sin((frame - hit) * 2.6) * (14 - (frame - hit)) * 1.2 : 0;
  return (
    <SceneExit dur={S.hook.dur}>
      <AbsoluteFill style={{transform: `translate(${shake}px, ${shake * 0.4}px)`}}>
        <Title lines={['¿ESTÁS', 'COMETIENDO', 'ERRORES', 'HOY QUE', 'PODRÍAN', 'COSTARTE']} delay={at('hook', 'title')} size={100} top={330} stagger={(T.hook.segs.title.dur * 0.8) / 7} underline={false} />
        <Banner text="*UNA GLOSA MAÑANA?*" delay={hit - 8} size={70} height={190} />
      </AbsoluteFill>
      <Sequence from={hit - 8} layout="none">
        <Audio src={staticFile('impact.wav')} volume={0.8} />
      </Sequence>
    </SceneExit>
  );
};

const Problem: React.FC = () => (
  <SceneExit dur={S.problem.dur}>
    <Title lines={['LOS ERRORES', 'PUEDEN COMENZAR', 'CON PEQUEÑAS', 'OMISIONES.']} delay={at('problem', 'title')} stagger={rate('problem', 'title')} size={76} top={300} />
    <Item icon="docEdit" text="Firmar documentos sin verificar la información." delay={at('problem', 'i1')} top={720} />
    <Item icon="folder" text="Autorizar trámites sin revisar los respaldos." delay={at('problem', 'i2')} top={900} />
    <Item icon="scale" text="Desconocer las responsabilidades del cargo." delay={at('problem', 'i3')} top={1080} />
    <Item icon="clipboard" text="No documentar las decisiones y actuaciones." delay={at('problem', 'i4')} top={1270} />
    <Banner text="Lo preocupante es que muchas veces estos riesgos *pasan inadvertidos* durante la gestión diaria." delay={at('problem', 'banner')} wordRate={rate('problem', 'banner')} size={42} />
  </SceneExit>
);

const Conseq: React.FC = () => (
  <SceneExit dur={S.conseq.dur}>
    <Tag text="LAS POSIBLES CONSECUENCIAS" delay={at('conseq', 'tag')} top={290} />
    <Title lines={['EL PROBLEMA', 'PUEDE APARECER', 'MESES O AÑOS', 'DESPUÉS.']} delay={at('conseq', 'title')} stagger={rate('conseq', 'title')} size={76} top={400} />
    <Sub text="Cuando Contraloría examina una gestión, puede identificar:" delay={at('conseq', 'sub')} top={800} />
    <Item icon="fileX" text="Falta de respaldo documental." delay={at('conseq', 'i1')} top={940} size={40} circle={96} />
    <Item icon="flag" text="Incumplimientos de procedimientos." delay={at('conseq', 'i2')} top={1070} size={40} circle={96} />
    <Item icon="gear" text="Deficiencias en los controles." delay={at('conseq', 'i3')} top={1200} size={40} circle={96} />
    <Item icon="search" text="Actuaciones que requieren justificación." delay={at('conseq', 'i4')} top={1330} size={40} circle={96} />
    <Banner
      text="Dependiendo de los hechos, las competencias y el perjuicio acreditado, podrían establecerse *responsabilidades administrativas o civiles.*"
      delay={at('conseq', 'banner')}
      wordRate={rate('conseq', 'banner')}
      size={38}
      height={250}
    />
  </SceneExit>
);

const Solution: React.FC = () => (
  <SceneExit dur={S.solution.dur}>
    <Tag text="LA SOLUCIÓN" delay={at('solution', 'tag')} top={290} />
    <Title lines={['LA PREVENCIÓN', 'COMIENZA ANTES', 'DE FIRMAR.']} delay={at('solution', 'title')} stagger={rate('solution', 'title')} size={78} top={400} />
    <Sub text="Protege tu gestión:" delay={at('solution', 'sub')} top={720} size={42} />
    <Item icon="book" text="Conoce tus funciones y competencias." delay={at('solution', 'i1')} top={810} size={40} circle={94} />
    <Item icon="checkCircle" text="Verifica antes de autorizar." delay={at('solution', 'i2')} top={935} size={40} circle={94} />
    <Item icon="fileCheck" text="Revisa los documentos de respaldo." delay={at('solution', 'i3')} top={1060} size={40} circle={94} />
    <Item icon="shieldCheck" text="Aplica controles internos." delay={at('solution', 'i4')} top={1185} size={40} circle={94} />
    <Item icon="folder" text="Conserva evidencias de tus actuaciones." delay={at('solution', 'i5')} top={1310} size={40} circle={94} />
    <Banner text="*No esperes una auditoría* para descubrir los riesgos." delay={at('solution', 'banner')} wordRate={rate('solution', 'banner')} size={46} height={210} />
  </SceneExit>
);

const Pillar: React.FC<{icon: IconName; text: string; delay: number; top: number}> = ({icon, text, delay, top}) => {
  const frame = useCurrentFrame();
  const pop = useSpring(delay, {damping: 10, mass: 0.6, stiffness: 160});
  const line = interpolate(frame, [delay + 6, delay + 26], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const draw = interpolate(frame, [delay + 4, delay + 26], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', left: PAD, top, display: 'flex', alignItems: 'center', gap: 34}}>
      <div
        style={{
          width: 120,
          height: 120,
          borderRadius: '50%',
          background: NAVY,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `scale(${pop})`,
          boxShadow: '0 10px 24px rgba(38,35,122,0.28)',
        }}
      >
        <Icon name={icon} size={60} draw={draw} />
      </div>
      <div>
        <div style={{fontSize: 50, fontWeight: 600, letterSpacing: 6, color: INK, opacity: line, transform: `translateX(${(1 - line) * -30}px)`}}>{text}</div>
        <div style={{display: 'flex', alignItems: 'center', gap: 8, marginTop: 10}}>
          <div style={{height: 3, width: 300 * line, background: INK}} />
          {[0, 1, 2].map((d) => (
            <div key={d} style={{width: 10, height: 10, borderRadius: 5, background: INK, opacity: interpolate(frame, [delay + 24 + d * 3, delay + 28 + d * 3], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}} />
          ))}
        </div>
      </div>
    </div>
  );
};

const Pillars: React.FC = () => (
  <SceneExit dur={S.pillars.dur}>
    <Title lines={['¿CÓMO TE', 'AYUDAMOS?']} delay={at('pillars', 'title')} stagger={rate('pillars', 'title')} size={92} top={330} />
    <Pillar icon="shieldCheck" text="PREVENCIÓN" delay={at('pillars', 'p1')} top={680} />
    <Pillar icon="checkCircle" text="CORRECCIÓN" delay={at('pillars', 'p2')} top={860} />
    <Pillar icon="scale" text="DEFENSA" delay={at('pillars', 'p3')} top={1040} />
  </SceneExit>
);

const Cta: React.FC = () => {
  const frame = useCurrentFrame();
  const btnAt = at('cta', 'button');
  const btn = useSpring(btnAt, {damping: 9, mass: 0.6, stiffness: 150});
  const wAt = ['w1', 'w2', 'w3'].map((w) => at('cta', w));
  const pulse = frame > btnAt + 25 ? 1 + Math.sin((frame - btnAt - 25) / 6) * 0.035 : 1;
  const words = ['PREVENIMOS.', 'CORREGIMOS.', 'DEFENDEMOS.'];
  const bannerS = useSpring(wAt[0] - 22, {damping: 18, stiffness: 90, mass: 0.9});
  const fadeOut = interpolate(frame, [S.cta.dur - 68, S.cta.dur - 54], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill>
      <Title lines={['PREVENIR', 'HOY PUEDE', 'EVITARTE', 'PROBLEMAS', 'MAÑANA.']} delay={at('cta', 'title')} size={98} top={290} stagger={rate('cta', 'title')} underline={false} />
      <Sub text="No dejes tu gestión al azar." delay={at('cta', 'sub')} top={880} size={48} color={INK} italic weight={700} />
      <div
        style={{
          position: 'absolute',
          left: PAD,
          top: 1010,
          background: NAVY,
          color: YELLOW,
          fontWeight: 800,
          fontStyle: 'italic',
          fontSize: 46,
          padding: '26px 52px',
          borderRadius: 60,
          transform: `scale(${btn * pulse})`,
          transformOrigin: 'left center',
          boxShadow: `0 ${10 + (pulse - 1) * 200}px 30px rgba(38,35,122,0.35)`,
        }}
      >
        SOLICITA ASESORÍA
      </div>
      <div
        style={{
          position: 'absolute',
          left: 80,
          right: -40,
          top: 1500,
          height: 200,
          background: NAVY,
          borderRadius: '46px 0 0 46px',
          transform: `translateX(${(1 - bannerS) * 1100}px)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 14,
          boxShadow: '0 20px 40px rgba(38,35,122,0.35)',
        }}
      >
        {words.map((w, i) => {
          const s = spring({frame: frame - wAt[i], fps: 30, config: {damping: 10, stiffness: 160, mass: 0.6}});
          return (
            <span key={w} style={{fontSize: 39, fontWeight: 900, fontStyle: 'italic', color: YELLOW, transform: `scale(${s})`, display: 'inline-block'}}>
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
      <AbsoluteFill style={{background: '#F2F2F0', opacity: fadeOut}} />
    </AbsoluteFill>
  );
};

// Tarjeta final con el logo (sobre el fundido de la escena CTA)
const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const local = frame - (S.cta.dur - 58);
  const s = spring({frame: local, fps: 30, config: {damping: 14, stiffness: 90}});
  if (local < 0) return null;
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 40}}>
      <Img src={staticFile('logo.png')} style={{width: 860, transform: `scale(${0.8 + 0.2 * s})`, opacity: s}} />
      <div style={{fontSize: 34, fontWeight: 700, color: NAVY, letterSpacing: 2, opacity: s}}>AUDITORÍA · CONTROL INTERNO · DEFENSA DE GLOSAS</div>
    </AbsoluteFill>
  );
};

/* ---------- composición principal ---------- */

export const Main: React.FC = () => {
  const scenes: [SceneKey, React.FC][] = [
    ['hook', Hook],
    ['problem', Problem],
    ['conseq', Conseq],
    ['solution', Solution],
    ['pillars', Pillars],
    ['cta', Cta],
  ];
  return (
    <AbsoluteFill style={{fontFamily}}>
      <Background />
      <Person />
      <Header />
      <Footer />
      {scenes.map(([key, C]) => (
        <Sequence key={key} from={S[key].from} durationInFrames={S[key].dur}>
          <C />
          {key !== 'hook' && <Audio src={staticFile('whoosh.wav')} volume={0.4} />}
          <Audio src={staticFile(`voice/${key}.wav`)} volume={1} />
        </Sequence>
      ))}
      <Sequence from={S.cta.from} durationInFrames={S.cta.dur}>
        <EndCard />
      </Sequence>
      <Progress />
      <Audio src={staticFile('music.wav')} volume={(f) => interpolate(f, [0, 20, TOTAL - 60, TOTAL], [0, 0.2, 0.2, 0], {extrapolateRight: 'clamp'})} />
    </AbsoluteFill>
  );
};
