import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {BLUE, DEEP, MID, GREEN, LIME, RED, FONT, EMOJI, sp, lin, Sfx, Background, Card, Stamp, Sticker} from './Ciber';
import {Icon, IconName} from './Icons';
import TL from './timeline-sri.json';

/*
 * Video explicativo tipo reel: "¿Tienes deudas con el SRI? Consulta tu estado tributario" — CONINTESM S.A.S.
 * Voz: locución de ElevenLabs (public/sri/locucion.mp3). Grabación de pantalla del portal del SRI con datos
 * personales cubiertos (public/sri/grabacion.mp4). Tiempos en src/timeline-sri.json (scripts/sri_timeline.py).
 */

type Word = {w: string; f: number; p: number};
type SceneId = 'hook' | 'riesgos' | 'solucion' | 'paso1' | 'paso2' | 'paso3' | 'paso4' | 'resultado' | 'recuerda' | 'cta';
const D = TL as unknown as {
  total: number;
  audio: number;
  phrases: {from: number; to: number; text: string}[];
  words: Word[];
  scenes: {id: SceneId; from: number; dur: number}[];
  env: number[];
};
export const SRI_TOTAL = D.total;
const SC = Object.fromEntries(D.scenes.map((s) => [s.id, s])) as Record<SceneId, {id: SceneId; from: number; dur: number}>;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// frame local (dentro de la escena) en que se dice la palabra n de la frase p
const wl = (scene: SceneId, p: number, n = 0) => D.words.filter((w) => w.p === p)[n].f - SC[scene].from;
const pl = (scene: SceneId, p: number) => D.phrases[p].from - SC[scene].from;

/* ---------- capas comunes ---------- */

const HOST_SCENES: SceneId[] = ['hook', 'cta'];
const STEP_SCENES: SceneId[] = ['paso1', 'paso2', 'paso3', 'paso4', 'resultado'];
const sceneAt = (f: number) => D.scenes.find((s) => f >= s.from && f < s.from + s.dur)?.id ?? 'cta';

const Captions: React.FC = () => {
  const f = useCurrentFrame();
  if (f > D.audio) return null;
  const scene = sceneAt(f);
  const top = scene === 'hook' ? 790 : scene === 'cta' ? 860 : STEP_SCENES.includes(scene) ? 1150 : 1390;
  let cur = -1;
  D.words.forEach((w, i) => {
    if (f >= w.f - 1) cur = i;
  });
  if (cur < 0) return null;
  const ph = D.phrases[D.words[cur].p];
  if (f > ph.to + 10) return null;
  const inPhrase = D.words.map((w, i) => ({...w, i})).filter((w) => w.p === D.words[cur].p);
  const k = inPhrase.findIndex((w) => w.i === cur);
  const grp = inPhrase.slice(Math.floor(k / 3) * 3, Math.floor(k / 3) * 3 + 3);
  const gIn = sp(f - grp[0].f + 1, {damping: 11, stiffness: 220, mass: 0.5});
  return (
    <div style={{position: 'absolute', top, left: 30, right: 30, textAlign: 'center', transform: `scale(${0.7 + 0.3 * gIn})`}}>
      {grp.map((w) => {
        const active = w.i === cur;
        const pop = active ? sp(f - w.f + 1, {damping: 9, stiffness: 260, mass: 0.4}) : 1;
        return (
          <span
            key={w.i}
            style={{
              display: 'inline-block',
              margin: '0 18px',
              fontSize: 74,
              fontWeight: 900,
              textTransform: 'uppercase',
              color: active ? LIME : 'white',
              opacity: w.i <= cur ? 1 : 0,
              transform: `scale(${active ? 1 + 0.12 * pop : 1}) rotate(${active ? -2 : 0}deg)`,
              WebkitTextStroke: `10px ${DEEP}`,
              paintOrder: 'stroke fill',
              textShadow: '0 8px 20px rgba(0,0,0,0.45)',
              letterSpacing: -1,
            }}
          >
            {w.w.replace(/[¿?,]/g, (c) => (c === ',' ? '' : c))}
          </span>
        );
      })}
    </div>
  );
};

const Avatar: React.FC = () => {
  const f = useCurrentFrame();
  const e = D.env[f] ?? 0;
  return (
    <div style={{position: 'absolute', left: 50, top: 1620, display: 'flex', alignItems: 'center', gap: 24}}>
      <div style={{position: 'relative', width: 160, height: 160}}>
        <div style={{position: 'absolute', inset: -10 - e * 16, borderRadius: '50%', border: `${4 + e * 6}px solid ${LIME}`, opacity: 0.5 + e * 0.5}} />
        <div style={{position: 'absolute', inset: 0, borderRadius: '50%', overflow: 'hidden', background: `radial-gradient(circle at 50% 40%, ${MID}, ${BLUE})`, border: '5px solid white', transform: `scale(${1 + e * 0.04})`}}>
          <Img src={staticFile('sri/presentadora-cara.png')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </div>
      </div>
      <div>
        <div style={{color: 'white', fontWeight: 900, fontSize: 40, fontStyle: 'italic'}}>CONINTESM S.A.S.</div>
        <div style={{color: '#B9D3FF', fontWeight: 700, fontSize: 26}}>Asesoría tributaria</div>
        <div style={{display: 'flex', alignItems: 'flex-end', gap: 6, height: 34, marginTop: 6}}>
          {Array.from({length: 14}).map((_, i) => {
            const v = D.env[Math.max(0, f - (i % 5))] ?? 0;
            return <div key={i} style={{width: 7, height: 5 + v * 28 * (0.5 + 0.5 * Math.abs(Math.sin(i * 1.7 + f / 3))), borderRadius: 4, background: i % 2 ? LIME : '#8EC2FF'}} />;
          })}
        </div>
      </div>
    </div>
  );
};

const TopBar: React.FC = () => {
  const f = useCurrentFrame();
  const scene = sceneAt(f);
  const steps: SceneId[] = ['paso1', 'paso2', 'paso3', 'paso4'];
  const idx = steps.indexOf(scene);
  const s = idx >= 0 ? sp(f - SC[scene].from - 3) : 0;
  return (
    <>
      <div style={{position: 'absolute', left: 50, top: 60, background: 'white', borderRadius: 26, padding: '12px 20px', boxShadow: '0 10px 30px rgba(0,0,0,0.25)'}}>
        <Img src={staticFile('logo.png')} style={{width: 330, display: 'block'}} />
      </div>
      {idx >= 0 && (
        <div style={{position: 'absolute', right: 50, top: 74, transform: `scale(${s})`, transformOrigin: 'right center', textAlign: 'right'}}>
          <div style={{display: 'inline-block', background: `linear-gradient(90deg, ${GREEN}, ${LIME})`, color: 'white', fontWeight: 900, fontSize: 40, padding: '10px 26px', borderRadius: 40, fontStyle: 'italic'}}>PASO {idx + 1}/4</div>
          <div style={{display: 'flex', gap: 8, marginTop: 14, justifyContent: 'flex-end'}}>
            {[0, 1, 2, 3].map((i) => <div key={i} style={{width: 58, height: 10, borderRadius: 5, background: i <= idx ? LIME : 'rgba(255,255,255,0.25)'}} />)}
          </div>
        </div>
      )}
    </>
  );
};

const Host: React.FC<{width?: number}> = ({width = 900}) => {
  const f = useCurrentFrame();
  const g = f + 0; // frame local de la escena
  const enter = sp(g - 2, {damping: 15, stiffness: 90, mass: 1});
  const H = width * (1050 / 960);
  return (
    <>
      <div style={{position: 'absolute', left: 540 - width * 0.42, top: 1920 - H * 0.95, width: width * 0.84, height: width * 0.84, borderRadius: '50%', background: 'radial-gradient(circle, rgba(61,139,255,0.7), rgba(11,63,149,0.2) 60%, transparent 70%)', transform: `scale(${enter})`}} />
      <Img
        src={staticFile('sri/presentadora.png')}
        style={{position: 'absolute', width, left: 540 - width / 2, top: 1920 - H + 40 + (1 - enter) * 400, filter: 'drop-shadow(0 0 40px rgba(61,139,255,0.5))', WebkitMaskImage: 'linear-gradient(to bottom, black 85%, transparent 100%)'}}
      />
    </>
  );
};

const BigTitle: React.FC<{lines: string[]; at: number; top: number; size?: number; accent?: number}> = ({lines, at, top, size = 84, accent = -1}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', top, left: 40, right: 40, textAlign: 'center'}}>
      {lines.map((l, i) => {
        const s = sp(f - at - i * 5, {damping: 11, stiffness: 200, mass: 0.5});
        return (
          <div key={i} style={{fontSize: size, fontWeight: 900, lineHeight: 1.05, color: i === accent ? LIME : 'white', transform: `translateY(${(1 - s) * 80}px) scale(${s})`, letterSpacing: -1, textShadow: '0 10px 30px rgba(0,0,0,0.35)'}}>
            {l}
          </div>
        );
      })}
    </div>
  );
};

/* ---------- navegador con la grabación y zoom ---------- */

type Zoom = [number, number, number, number]; // [frame, fx, fy, z]
type Mark = {x: number; y: number; w: number; h: number; at: number; label?: string; until?: number};

const BW = 1000; // ancho de la ventana del navegador en el video
const BH = (BW * 720) / 1280;

const Browser: React.FC<{start: number; rate: number; zooms: Zoom[]; marks?: Mark[]; url: string; typeUrl?: boolean; top?: number; clips?: {from: number; start: number; rate: number}[]}> = ({
  start,
  rate,
  zooms,
  marks = [],
  url,
  typeUrl = false,
  top = 450,
  clips,
}) => {
  const f = useCurrentFrame();
  const enter = sp(f - 1, {damping: 15, stiffness: 140, mass: 0.7});
  const zi = (i: number) => interpolate(f, zooms.map((z) => z[0]), zooms.map((z) => z[i]), {...clamp, easing: Easing.inOut(Easing.cubic)});
  const z = zi(3);
  const k = (BW / 1280) * z;
  let tx = BW / 2 - zi(1) * k;
  let ty = BH / 2 - zi(2) * k;
  tx = Math.min(0, Math.max(BW - 1280 * k, tx));
  ty = Math.min(0, Math.max(BH - 720 * k, ty));
  const shown = typeUrl ? url.slice(0, Math.max(0, Math.floor((f - 6) / 2))) : url;
  const parts = clips ?? [{from: 0, start, rate}];
  return (
    <div style={{position: 'absolute', left: (1080 - BW) / 2, top, width: BW, transform: `translateY(${(1 - enter) * 300}px) rotate(${(1 - enter) * 3}deg)`, opacity: Math.min(1, enter * 1.5)}}>
      <div style={{background: '#E9EEF6', borderRadius: '28px 28px 0 0', padding: '16px 22px', display: 'flex', alignItems: 'center', gap: 12}}>
        {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => <div key={c} style={{width: 18, height: 18, borderRadius: 9, background: c}} />)}
        <div style={{flex: 1, marginLeft: 16, background: 'white', borderRadius: 20, padding: '8px 22px', fontSize: 28, fontWeight: 700, color: DEEP, display: 'flex', gap: 10, alignItems: 'center'}}>
          <span style={EMOJI}>🔒</span> {shown}
          {typeUrl && <span style={{opacity: Math.floor(f / 8) % 2 ? 1 : 0, color: MID}}>|</span>}
        </div>
      </div>
      <div style={{width: BW, height: BH, overflow: 'hidden', position: 'relative', background: 'white', borderRadius: '0 0 28px 28px', boxShadow: '0 30px 70px rgba(0,0,0,0.45)'}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: 1280, height: 720, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${k})`}}>
          {parts.map((c, i) => {
            const next = parts[i + 1]?.from ?? 100000;
            return (
              <Sequence key={i} from={c.from} durationInFrames={next - c.from} layout="none">
                <OffthreadVideo src={staticFile('sri/grabacion.mp4')} startFrom={Math.round(c.start * 30)} playbackRate={c.rate} muted style={{position: 'absolute', width: 1280, height: 720}} />
              </Sequence>
            );
          })}
          {marks.map((m, i) => {
            if (f < m.at || (m.until !== undefined && f > m.until)) return null;
            const s = sp(f - m.at, {damping: 10, stiffness: 180, mass: 0.5});
            const pulse = 1 + Math.sin((f - m.at) / 5) * 0.03;
            return (
              <div key={i} style={{position: 'absolute', left: m.x - 8, top: m.y - 8, width: m.w + 16, height: m.h + 16, border: `${5 / z}px solid ${LIME}`, borderRadius: 12 / z, boxShadow: `0 0 0 ${2000}px rgba(6,26,71,${0.35 * s})`, transform: `scale(${(2 - s) * pulse})`, opacity: Math.min(1, s * 2)}} />
            );
          })}
        </div>
      </div>
      {marks.map((m, i) =>
        m.label && f >= m.at + 6 && (m.until === undefined || f <= m.until) ? <Sticker key={i} text={m.label} at={m.at + 6} top={BH + 50} left={[40, 380, 120][i % 3]} size={40} rotate={[-4, 3, -2][i % 3]} /> : null,
      )}
    </div>
  );
};

const StepHeader: React.FC<{n: number | string; text: string; icon: IconName}> = ({n, text, icon}) => {
  const f = useCurrentFrame();
  const s = sp(f - 2, {damping: 10, stiffness: 180, mass: 0.6});
  const t = sp(f - 6, {damping: 16, stiffness: 140});
  return (
    <div style={{position: 'absolute', left: 50, top: 250, display: 'flex', alignItems: 'center', gap: 26}}>
      <div style={{width: 130, height: 130, flex: '0 0 130px', borderRadius: 36, background: `linear-gradient(135deg, ${GREEN}, ${LIME})`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s}) rotate(${(1 - s) * -90}deg)`, boxShadow: '0 14px 30px rgba(59,170,53,0.45)', position: 'relative'}}>
        <Icon name={icon} size={72} draw={lin(f, 6, 26)} color="white" />
        <div style={{position: 'absolute', right: -14, top: -14, width: 54, height: 54, borderRadius: '50%', background: 'white', color: BLUE, fontWeight: 900, fontSize: 34, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{n}</div>
      </div>
      <div style={{color: 'white', fontWeight: 900, fontSize: 58, lineHeight: 1.05, width: 820, letterSpacing: -1, clipPath: `inset(0 ${(1 - t) * 100}% 0 0)`}}>{text}</div>
    </div>
  );
};

/* ---------- escenas ---------- */

const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const shock = wl('hook', 2, 1);
  const shake = f > shock && f < shock + 16 ? Math.sin((f - shock) * 2.8) * (16 - (f - shock)) * 1.6 : 0;
  return (
    <AbsoluteFill style={{transform: `translateX(${shake}px)`}}>
      <Host />
      <BigTitle lines={['¿SABÍAS QUE…?']} at={0} top={250} size={96} />
      <Sticker text="📄 Declaraciones pendientes" at={wl('hook', 0, 4)} top={390} left={70} size={48} rotate={-4} />
      <Sticker text="⚠️ Multas" at={wl('hook', 1, 0)} top={500} left={560} size={52} bg="white" rotate={5} />
      <Sticker text="💸 Deudas tributarias" at={wl('hook', 1, 3)} top={610} left={140} size={52} rotate={-3} />
      <Sticker text="😱" at={shock} top={300} left={860} size={100} bg="white" rotate={10} />
      <Sfx at={wl('hook', 0, 4)} src="sfx/pop.wav" />
      <Sfx at={wl('hook', 1, 0)} src="sfx/pop.wav" />
      <Sfx at={wl('hook', 1, 3)} src="sfx/pop.wav" />
      <Sfx at={shock} src="impact.wav" volume={0.5} />
    </AbsoluteFill>
  );
};

const Riesgos: React.FC = () => {
  const f = useCurrentFrame();
  const a = wl('riesgos', 3, 9); // "intereses"
  const g = lin(f, a - 10, a + 50, 0, 1, Easing.in(Easing.quad));
  const pts = Array.from({length: 24}, (_, i) => {
    const x = (i / 23) * 760;
    const y = 300 - Math.pow(i / 23, 2.2) * 270 - Math.sin(i * 1.3) * 6;
    return `${x},${y}`;
  }).join(' ');
  const amount = Math.round(g * g * 1840);
  return (
    <AbsoluteFill>
      <BigTitle lines={['LO MÁS', 'PREOCUPANTE']} at={0} top={240} size={86} accent={1} />
      <Card top={500} delay={a - 14} width={880}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <div style={{fontSize: 36, fontWeight: 800, color: BLUE}}>📈 Intereses acumulados</div>
          <div style={{fontSize: 56, fontWeight: 900, color: RED}}>${amount.toLocaleString('en-US')}</div>
        </div>
        <svg width="800" height="320" viewBox="-20 -10 800 330" style={{marginTop: 10}}>
          {[0, 1, 2, 3].map((i) => <line key={i} x1="0" x2="760" y1={i * 100} y2={i * 100} stroke="#E4EAF5" strokeWidth="3" />)}
          <polyline points={pts} fill="none" stroke={RED} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - g} />
        </svg>
        <div style={{fontSize: 22, color: '#8A96B0', fontWeight: 600}}>Ilustrativo</div>
      </Card>
      <Sticker text="🔨 Sanciones" at={pl('riesgos', 4)} top={940} left={90} size={56} rotate={-5} />
      <Stamp text="COBRO COACTIVO" at={wl('riesgos', 5, 8)} top={1060} left={150} rotate={-7} size={70} />
      <Sfx at={a} src="whoosh.wav" volume={0.35} />
      <Sfx at={pl('riesgos', 4)} src="sfx/pop.wav" />
      <Sfx at={wl('riesgos', 5, 8)} src="sfx/error.wav" volume={0.5} />
      <Sfx at={wl('riesgos', 5, 8)} src="impact.wav" volume={0.45} />
    </AbsoluteFill>
  );
};

const Solucion: React.FC = () => {
  const f = useCurrentFrame();
  const lens = sp(f - pl('solucion', 6) - 2, {damping: 10, stiffness: 120});
  const check = wl('solucion', 7, 3);
  return (
    <AbsoluteFill>
      <BigTitle lines={['PERO HAY UNA', 'MANERA SENCILLA']} at={pl('solucion', 6)} top={250} size={80} accent={1} />
      <div style={{position: 'absolute', left: 340, top: 520, width: 400, height: 400, borderRadius: '50%', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${lens}) rotate(${Math.sin(f / 12) * 6}deg)`, boxShadow: '0 30px 60px rgba(0,0,0,0.35)', border: `14px solid ${LIME}`}}>
        <Icon name="search" size={240} draw={lin(f, pl('solucion', 6), pl('solucion', 6) + 25)} color={BLUE} />
      </div>
      <Sticker text="✅ Consulta tu situación tributaria" at={wl('solucion', 6, 6)} top={980} left={60} size={46} rotate={-3} />
      <Sticker text="📋 4 pasos" at={check} top={1100} left={600} size={50} bg="white" rotate={5} />
      <Sfx at={pl('solucion', 6)} src="whoosh.wav" volume={0.4} />
      <Sfx at={wl('solucion', 6, 6)} src="sfx/success.wav" volume={0.5} />
      <Sfx at={check} src="sfx/pop.wav" />
    </AbsoluteFill>
  );
};

const Paso1: React.FC = () => (
  <AbsoluteFill>
    <StepHeader n={1} text="Ingresa a sri.gob.ec" icon="search" />
    <Browser url="sri.gob.ec" typeUrl start={7.5} rate={1} zooms={[[0, 640, 360, 1], [35, 330, 240, 1.8]]} marks={[{x: 100, y: 205, w: 470, h: 55, at: 40, label: '👆 SRI en Línea'}]} />
    {Array.from({length: 10}).map((_, i) => <Sfx key={i} at={6 + i * 2} src="sfx/click.wav" volume={0.3} />)}
  </AbsoluteFill>
);

const Paso2: React.FC = () => (
  <AbsoluteFill>
    <StepHeader n={2} text="Selecciona SRI en línea" icon="checkCircle" />
    <Browser url="srienlinea.sri.gob.ec" start={10.3} rate={1} zooms={[[0, 640, 360, 1], [35, 330, 200, 1.6]]} marks={[{x: 40, y: 56, w: 120, h: 38, at: 30, label: '✅ SRI en línea'}]} />
    <Sfx at={30} src="sfx/pop.wav" />
  </AbsoluteFill>
);

const Paso3: React.FC = () => (
  <AbsoluteFill>
    <StepHeader n={3} text="Menú: Facturación física → Estado tributario" icon="workflow" />
    <Browser
      url="srienlinea.sri.gob.ec"
      start={14.6}
      rate={2.4}
      zooms={[[0, 640, 360, 1], [25, 160, 300, 2], [105, 160, 300, 2], [130, 720, 470, 1.8]]}
      marks={[
        {x: 0, y: 215, w: 185, h: 115, at: 30, until: 110, label: '📂 Facturación física'},
        {x: 640, y: 390, w: 160, h: 170, at: 132, label: '🔎 Estado tributario'},
      ]}
    />
    <Sfx at={30} src="sfx/pop.wav" />
    <Sfx at={132} src="sfx/pop.wav" />
  </AbsoluteFill>
);

const Paso4: React.FC = () => (
  <AbsoluteFill>
    <StepHeader n={4} text="Ingresa tu cédula o RUC y pulsa Consultar" icon="fileCheck" />
    <Browser
      url="srienlinea.sri.gob.ec/estado-tributario"
      start={30}
      rate={1.75}
      zooms={[[0, 640, 360, 1], [22, 660, 380, 1.9]]}
      marks={[
        {x: 515, y: 345, w: 290, h: 36, at: 18, until: 100, label: '🪪 Cédula o RUC'},
        {x: 585, y: 386, w: 130, h: 32, at: 108, label: '👆 Consultar'},
      ]}
    />
    <Sfx at={18} src="sfx/pop.wav" />
    <Sfx at={108} src="sfx/pop.wav" />
  </AbsoluteFill>
);

const Resultado: React.FC = () => (
  <AbsoluteFill>
    <StepHeader n="✓" text="Revisa tu estado tributario" icon="search" />
    <Browser
      url="srienlinea.sri.gob.ec/estado-tributario"
      start={40}
      rate={2}
      clips={[{from: 0, start: 40, rate: 2}, {from: 140, start: 55.6, rate: 1.3}]}
      zooms={[[0, 640, 360, 1], [25, 500, 540, 1.8], [132, 500, 540, 1.8], [150, 450, 420, 1.9]]}
      marks={[
        {x: 340, y: 520, w: 300, h: 34, at: 38, until: 138, label: '⚠️ Obligaciones pendientes'},
        {x: 340, y: 360, w: 220, h: 112, at: 152, label: '💰 Deudas firmes'},
      ]}
    />
    <Sfx at={38} src="sfx/error.wav" volume={0.35} />
    <Sfx at={140} src="whoosh.wav" volume={0.35} />
    <Sfx at={152} src="sfx/pop.wav" />
  </AbsoluteFill>
);

const Recuerda: React.FC = () => {
  const f = useCurrentFrame();
  const no = pl('recuerda', 18);
  const card = sp(f - wl('recuerda', 17, 3), {damping: 12, stiffness: 150});
  const bars = lin(f, wl('recuerda', 18, 4), wl('recuerda', 18, 9), 0, 1);
  const chips = ['📅 Plazos', '🧾 Declaraciones', '💳 Pagos'];
  const phase2 = f >= no - 4;
  return (
    <AbsoluteFill>
      <BigTitle lines={[phase2 ? '¡NO ESPERES!' : 'RECUERDA']} at={phase2 ? no - 4 : 0} top={250} size={104} accent={phase2 ? 0 : -1} />
      {!phase2 && (
        <>
          <div style={{position: 'absolute', left: 140, top: 450, width: 800, height: 420, borderRadius: 40, background: `linear-gradient(135deg, white, #E6EEFB)`, boxShadow: '0 30px 60px rgba(0,0,0,0.35)', transform: `scale(${card}) rotate(${(1 - card) * -8}deg)`, padding: 44}}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
              <div style={{fontSize: 40, fontWeight: 900, color: BLUE}}>RUC</div>
              <div style={{background: GREEN, color: 'white', fontWeight: 900, fontSize: 30, padding: '8px 22px', borderRadius: 30}}>● ACTIVO</div>
            </div>
            <div style={{marginTop: 30, height: 30, width: '70%', background: '#D5DEEE', borderRadius: 15}} />
            <div style={{marginTop: 18, height: 30, width: '50%', background: '#D5DEEE', borderRadius: 15}} />
            <div style={{marginTop: 50, fontSize: 36, fontWeight: 800, color: DEEP}}>= Responsabilidades tributarias</div>
          </div>
          {chips.map((c, i) => (
            <Sticker key={c} text={c} at={wl('recuerda', 17, 7) + i * 8} top={950 + i * 0} left={[60, 380, 700][i]} size={40} bg={i === 1 ? 'white' : LIME} rotate={[-4, 3, -3][i]} />
          ))}
        </>
      )}
      {phase2 && (
        <Card top={480} delay={no - 4} width={880}>
          {[
            ['Multas', RED, 0.75],
            ['Intereses', '#F59E0B', 0.95],
          ].map(([l, c, w], i) => (
            <div key={i} style={{marginTop: i ? 34 : 0}}>
              <div style={{fontSize: 40, fontWeight: 900, color: DEEP}}>{l as string}</div>
              <div style={{marginTop: 10, height: 44, borderRadius: 22, background: '#EEF2F8', overflow: 'hidden'}}>
                <div style={{width: `${bars * (w as number) * 100}%`, height: '100%', background: c as string, borderRadius: 22}} />
              </div>
            </div>
          ))}
          <div style={{marginTop: 30, fontSize: 36, fontWeight: 800, color: BLUE}}>⏰ Revisa tu situación a tiempo</div>
        </Card>
      )}
      <Sfx at={wl('recuerda', 17, 3)} src="whoosh.wav" volume={0.35} />
      {chips.map((_, i) => <Sfx key={i} at={wl('recuerda', 17, 7) + i * 8} src="sfx/pop.wav" volume={0.45} />)}
      <Sfx at={no - 4} src="impact.wav" volume={0.5} />
    </AbsoluteFill>
  );
};

const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const logo = sp(f - 2, {damping: 12, stiffness: 140});
  const items: [string, number][] = [
    ['Diagnóstico de obligaciones tributarias', wl('cta', 21, 4)],
    ['Revisión de deudas', pl('cta', 22)],
    ['Alternativas para regularizar', wl('cta', 23, 1)],
  ];
  const btn = pl('cta', 24);
  const btnS = sp(f - btn, {damping: 9, stiffness: 200, mass: 0.5});
  const endAt = D.audio - SC.cta.from + 4;
  const fade = lin(f, endAt - 6, endAt + 6);
  const endS = sp(f - endAt, {damping: 14, stiffness: 100});
  return (
    <AbsoluteFill>
      <div style={{opacity: 1 - fade}}>
        <Host width={760} />
        <div style={{position: 'absolute', left: 210, top: 230, background: 'white', borderRadius: 34, padding: '22px 34px', transform: `scale(${logo})`, boxShadow: '0 20px 50px rgba(0,0,0,0.35)'}}>
          <Img src={staticFile('logo.png')} style={{width: 600, display: 'block'}} />
        </div>
        {items.map(([t, at], i) => {
          const s = sp(f - at, {damping: 11, stiffness: 180, mass: 0.6});
          return (
            <div key={t} style={{position: 'absolute', left: 70, top: 470 + i * 120, display: 'flex', alignItems: 'center', gap: 20, background: 'rgba(255,255,255,0.96)', borderRadius: 26, padding: '18px 30px', transform: `translateX(${(1 - s) * -900}px)`, boxShadow: '0 14px 30px rgba(0,0,0,0.3)'}}>
              <div style={{width: 56, height: 56, borderRadius: '50%', background: GREEN, color: 'white', fontSize: 36, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>✓</div>
              <div style={{fontSize: 40, fontWeight: 800, color: DEEP}}>{t}</div>
            </div>
          );
        })}
        {f >= btn && (
          <div style={{position: 'absolute', left: 0, right: 0, top: 1660, textAlign: 'center', transform: `scale(${btnS * (1 + Math.max(0, Math.sin((f - btn) / 5)) * 0.05)})`}}>
            <span style={{display: 'inline-block', background: `linear-gradient(90deg, ${GREEN}, ${LIME})`, color: 'white', fontSize: 56, fontWeight: 900, padding: '24px 60px', borderRadius: 60, border: '6px solid white', boxShadow: '0 20px 40px rgba(0,0,0,0.4)'}}>
              DÉJANOS TU CONSULTA 💬
            </span>
          </div>
        )}
      </div>
      {f >= endAt - 4 && (
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 40}}>
          <div style={{background: 'white', borderRadius: 40, padding: '34px 46px', transform: `scale(${0.6 + 0.4 * endS})`, opacity: endS, boxShadow: '0 30px 60px rgba(0,0,0,0.35)'}}>
            <Img src={staticFile('logo.png')} style={{width: 780, display: 'block'}} />
          </div>
          <div style={{background: `linear-gradient(90deg, ${GREEN}, ${LIME})`, color: 'white', fontStyle: 'italic', fontWeight: 900, fontSize: 52, padding: '16px 50px', borderRadius: 60, opacity: endS}}>Asesoría tributaria especializada</div>
          <div style={{color: 'white', fontSize: 32, fontWeight: 700, opacity: endS}}>Prevenimos · Corregimos · Defendemos</div>
        </AbsoluteFill>
      )}
      <Sfx at={2} src="impact.wav" volume={0.45} />
      {items.map(([, at], i) => <Sfx key={i} at={at} src="sfx/pop.wav" volume={0.5} />)}
      <Sfx at={btn} src="sfx/success.wav" volume={0.5} />
      <Sfx at={endAt} src="impact.wav" volume={0.45} />
    </AbsoluteFill>
  );
};

/* ---------- montaje ---------- */

const SCENE_C: Record<SceneId, React.FC> = {hook: Hook, riesgos: Riesgos, solucion: Solucion, paso1: Paso1, paso2: Paso2, paso3: Paso3, paso4: Paso4, resultado: Resultado, recuerda: Recuerda, cta: Cta};

const SceneFrame: React.FC<{scene: SceneId; children: React.ReactNode}> = ({scene, children}) => {
  const f = useCurrentFrame();
  const dur = SC[scene].dur;
  const enter = lin(f, 0, 10, 0, 1, Easing.out(Easing.cubic));
  const exit = scene === 'cta' ? 0 : lin(f, dur - 6, dur, 0, 1, Easing.in(Easing.cubic));
  let punch = 0;
  D.phrases.forEach((p) => {
    const lp = p.from - SC[scene].from;
    if (f >= lp && lp >= 0 && lp < dur) punch = Math.max(punch, Math.exp(-(f - lp) / 6));
  });
  return <AbsoluteFill style={{transform: `scale(${1.18 - 0.18 * enter + 0.025 * punch + 0.12 * exit})`, filter: `blur(${(1 - enter) * 10 + exit * 12}px)`, opacity: 1 - exit * 0.6}}>{children}</AbsoluteFill>;
};

const Flash: React.FC = () => {
  const f = useCurrentFrame();
  let o = 0;
  D.scenes.slice(1).forEach((s) => {
    const d = f - s.from;
    if (d >= -1 && d < 7) o = Math.max(o, 0.5 * (1 - (d + 1) / 8));
  });
  return <AbsoluteFill style={{background: 'white', opacity: o}} />;
};

export const Sri: React.FC = () => {
  const f = useCurrentFrame();
  const scene = sceneAt(f);
  return (
    <AbsoluteFill style={{fontFamily: FONT}}>
      <Background />
      {D.scenes.map((s) => (
        <Sequence key={s.id} from={s.from} durationInFrames={s.dur}>
          <SceneFrame scene={s.id}>{React.createElement(SCENE_C[s.id])}</SceneFrame>
          {s.id !== 'hook' && <Audio src={staticFile('whoosh.wav')} volume={0.35} />}
        </Sequence>
      ))}
      {!HOST_SCENES.includes(scene) && <Avatar />}
      <Captions />
      <TopBar />
      <Flash />
      <div style={{position: 'absolute', left: 0, top: 0, height: 10, width: (f / SRI_TOTAL) * 1080, background: `linear-gradient(90deg, ${GREEN}, ${LIME})`}} />
      <Audio src={staticFile('sri/locucion.mp3')} />
      <Audio src={staticFile('music-sri.wav')} volume={(fr) => interpolate(fr, [0, 15, SRI_TOTAL - 45, SRI_TOTAL], [0, 0.13, 0.13, 0], clamp)} />
    </AbsoluteFill>
  );
};
