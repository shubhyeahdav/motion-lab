// motion-lab fx kit: camera, grounds (textures), kinetic captions, transitions and small UI parts.
// Rules from the reference analysis (research/reference-analysis.md):
//  - one continuous take: scenes hand off through motivated moves (push-through, match dot, crash out, whip),
//    never a cold cut or a plain fade;
//  - motion breathes: calm holds, then a short burst, then calm;
//  - type lives in the scene (behind or beside the object), not stacked as labels.
import React from 'react';
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig, random } from 'remotion';
import { noise2D } from '@remotion/noise';
import { loadFont } from '@remotion/google-fonts/Inter';
import { loadFont as loadMono } from '@remotion/google-fonts/JetBrainsMono';
import { loadFont as loadSerif } from '@remotion/google-fonts/Fraunces';

export const { fontFamily: INTER } = loadFont('normal', { weights: ['400', '500', '700', '800', '900'], subsets: ['latin'] });
export const { fontFamily: MONO } = loadMono('normal', { weights: ['500', '700'], subsets: ['latin'] });
export const { fontFamily: SERIF } = loadSerif('italic', { weights: ['500', '700'], subsets: ['latin'] });

export const C = { paper: '#F4EEE3', ink: '#0A1628', night: '#060C18', blue: '#2563EB', blueLit: '#6E9BFF', red: '#E43018', green: '#20B27A', amber: '#FFC24B', grey: '#8A93A3' };

// ── easing ──
export const EIO = Easing.bezier(0.45, 0, 0.2, 1);      // camera: slow out, long settle
export const EOUT = Easing.bezier(0.16, 1, 0.3, 1);       // easeOutExpo-like: entrances
export const EIN = Easing.bezier(0.7, 0, 0.84, 0);        // exits accelerate
export const ramp = (f, a, b, from = 0, to = 1, ease = EIO) => b <= a ? (f >= a ? to : from) : interpolate(f, [a, b], [from, to], { easing: ease, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
export const pop = (f, at, fps = 30, cfg = { damping: 12, stiffness: 140, mass: 0.8 }) => spring({ frame: f - at, fps, config: cfg });

// ── camera ──
// keys: [[frame, {x, y, s, r, rx, ry}], ...]; eased between neighbours; plus a little handheld drift.
const lerpKeys = (f, keys, prop, dflt) => {
  const ks = keys.filter(([, v]) => v[prop] !== undefined);
  if (!ks.length) return dflt;
  if (f <= ks[0][0]) return ks[0][1][prop];
  for (let i = 0; i < ks.length - 1; i++) {
    const [f0, a] = ks[i], [f1, b] = ks[i + 1];
    if (f <= f1) return interpolate(f, [f0, f1], [a[prop], b[prop]], { easing: b.ease || EIO });
  }
  return ks[ks.length - 1][1][prop];
};
export const camAt = (f, keys) => ({
  x: lerpKeys(f, keys, 'x', 0), y: lerpKeys(f, keys, 'y', 0), s: lerpKeys(f, keys, 's', 1),
  r: lerpKeys(f, keys, 'r', 0), rx: lerpKeys(f, keys, 'rx', 0), ry: lerpKeys(f, keys, 'ry', 0),
});
export const Cam = ({ keys, drift = 0.45, children, seed = 'cam', at }) => {
  const cf = useCurrentFrame();
  const f = at ?? cf;
  const a = camAt(f, keys), b = camAt(f - 1, keys);
  const v = Math.hypot(a.x - b.x, a.y - b.y) + Math.abs(a.s - b.s) * 900;
  const dx = noise2D(seed, f / 90, 0) * 6 * drift, dy = noise2D(seed, 0, f / 110) * 6 * drift, dr = noise2D(seed + 'r', f / 140, 1) * 0.25 * drift;
  return (
    <AbsoluteFill style={{ perspective: 2600, perspectiveOrigin: '50% 45%' }}>
      <AbsoluteFill style={{
        transform: `translate(${-a.x + dx}px, ${-a.y + dy}px) scale(${a.s}) rotate(${a.r + dr}deg) rotateX(${a.rx}deg) rotateY(${a.ry}deg)`,
        transformOrigin: '50% 50%', transformStyle: 'preserve-3d', filter: v > 6 ? `blur(${Math.min(10, (v - 6) * 0.22)}px)` : 'none',
      }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

// ── textures ──
// Paper fibre and film grain come from SVG turbulence; the grain reseeds every frame so it lives.
export const Grain = ({ opacity = 0.09, blend = 'overlay' }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ mixBlendMode: blend, opacity, pointerEvents: 'none' }}>
      <svg width="1080" height="1920"><filter id={`g${f % 7}`}><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={f % 97} stitchTiles="stitch" /><feColorMatrix type="saturate" values="0" /></filter>
        <rect width="100%" height="100%" filter={`url(#g${f % 7})`} /></svg>
    </AbsoluteFill>
  );
};
const Fibre = ({ opacity = 0.32 }) => (
  <AbsoluteFill style={{ mixBlendMode: 'multiply', opacity }}>
    <svg width="1080" height="1920"><filter id="fib"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.9" numOctaves="3" seed="4" /><feColorMatrix type="matrix" values="0 0 0 0 0.55  0 0 0 0 0.5  0 0 0 0 0.42  0 0 0 0.55 0" /></filter><rect width="100%" height="100%" filter="url(#fib)" /></svg>
  </AbsoluteFill>
);
const Vignette = ({ k = 0.35, c = '6,12,24' }) => <AbsoluteFill style={{ background: `radial-gradient(115% 80% at 50% 46%, transparent 52%, rgba(${c},${k}) 100%)` }} />;
const Blob = ({ x, y, r, c, blur = 140, seed, f, amp = 60 }) => (
  <div style={{ position: 'absolute', left: x - r + noise2D(seed, f / 160, 0) * amp, top: y - r + noise2D(seed, 0, f / 180) * amp, width: r * 2, height: r * 2, borderRadius: 999, background: c, filter: `blur(${blur}px)` }} />
);

// Night: deep navy, a volumetric beam from above, drifting colour. For the hook and the loop point.
export const NightGround = ({ beam = 1 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.night, overflow: 'hidden' }}>
      <Blob x={200} y={1300} r={520} c="rgba(37,99,235,.42)" seed="n1" f={f} />
      <Blob x={950} y={600} r={420} c="rgba(110,155,255,.22)" seed="n2" f={f} />
      <div style={{ position: 'absolute', left: 140, right: 140, top: -200, height: 1500, opacity: 0.55 * beam, background: 'linear-gradient(180deg, rgba(160,190,255,.55), rgba(160,190,255,0) 75%)', clipPath: 'polygon(42% 0, 58% 0, 100% 100%, 0 100%)', filter: 'blur(28px)' }} />
      <AbsoluteFill style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,.08) 1.2px, transparent 1.4px)', backgroundSize: '36px 36px', maskImage: 'radial-gradient(60% 45% at 50% 55%, #000 0%, transparent 100%)' }} />
      <Vignette k={0.6} />
      <Grain opacity={0.12} />
    </AbsoluteFill>
  );
};
// Paper: warm stock with fibre, a faint blueprint grid and window light drifting across. For the reading.
export const PaperGround = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.paper, overflow: 'hidden' }}>
      <AbsoluteFill style={{ backgroundImage: 'linear-gradient(rgba(37,99,235,.07) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(37,99,235,.07) 1.5px, transparent 1.5px)', backgroundSize: '72px 72px', backgroundPosition: `${f * 0.15}px 0` }} />
      <Fibre />
      <div style={{ position: 'absolute', inset: -300, background: 'linear-gradient(115deg, rgba(255,255,255,0) 35%, rgba(255,250,240,.75) 48%, rgba(255,255,255,0) 60%)', transform: `translateX(${interpolate(f, [0, 400], [-160, 160])}px)` }} />
      <Vignette k={0.22} c="60,40,20" />
      <Grain opacity={0.07} blend="multiply" />
    </AbsoluteFill>
  );
};
// Stage: black box with a warm key on the winner, dust in the light. For the verdict.
export const StageGround = ({ key1 = 1, key2 = 0.25, lx = 300 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: '#08080B', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: lx - 520, top: -260, width: 1040, height: 1900, opacity: key1, background: 'linear-gradient(180deg, rgba(255,214,160,.5), rgba(255,214,160,.0) 80%)', clipPath: 'polygon(40% 0, 60% 0, 100% 100%, 0 100%)', filter: 'blur(26px)' }} />
      <div style={{ position: 'absolute', left: 1080 - lx - 520, top: -260, width: 1040, height: 1900, opacity: key2, background: 'linear-gradient(180deg, rgba(150,170,200,.35), rgba(150,170,200,0) 80%)', clipPath: 'polygon(40% 0, 60% 0, 100% 100%, 0 100%)', filter: 'blur(26px)' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1300, bottom: 0, background: 'linear-gradient(180deg, rgba(255,255,255,.05), rgba(0,0,0,0))' }} />
      {Array.from({ length: 40 }).map((_, i) => {
        const x = lx - 300 + random(`dx${i}`) * 600, y = (random(`dy${i}`) * 1600 + f * (0.4 + random(`dv${i}`))) % 1600;
        return <div key={i} style={{ position: 'absolute', left: x + noise2D(`d${i}`, f / 60, 0) * 20, top: 120 + y, width: 3, height: 3, borderRadius: 9, background: 'rgba(255,230,190,.55)', opacity: key1 * (0.3 + random(`do${i}`) * 0.7) }} />;
      })}
      <Vignette k={0.7} c="0,0,0" />
      <Grain opacity={0.12} />
    </AbsoluteFill>
  );
};
// Glass: cobalt depth with slow concentric light. For the check.
export const GlassGround = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(90% 60% at 50% 42%, #10307A 0%, #071A45 45%, #030A1C 100%)', overflow: 'hidden' }}>
      {[0, 1, 2, 3].map((i) => {
        const r = ((f * 2.2 + i * 260) % 1040) + 120;
        return <div key={i} style={{ position: 'absolute', left: 540 - r, top: 820 - r, width: r * 2, height: r * 2, borderRadius: 9999, border: '2px solid rgba(140,175,255,.16)', opacity: 1 - r / 1160 }} />;
      })}
      <AbsoluteFill style={{ background: `conic-gradient(from ${f * 0.4}deg at 50% 43%, rgba(110,155,255,.0), rgba(110,155,255,.12), rgba(110,155,255,0) 30%)` }} />
      <Vignette k={0.55} c="2,6,18" />
      <Grain opacity={0.12} />
    </AbsoluteFill>
  );
};
// Split: lit paper on the left, graphite on the right; the seam is the argument. For "one side gets named".
export const SplitGround = ({ seam = 540 }) => (
  <AbsoluteFill style={{ overflow: 'hidden' }}>
    <AbsoluteFill style={{ background: C.paper }}><Fibre /></AbsoluteFill>
    <div style={{ position: 'absolute', top: -200, bottom: -200, left: seam, right: -200, background: 'linear-gradient(180deg,#24272E,#16181D)', transform: 'skewX(-6deg)', transformOrigin: 'top' }} />
    <Vignette k={0.3} c="0,0,0" />
    <Grain opacity={0.09} />
  </AbsoluteFill>
);
// Warm: soft peach and blue haze on cream. For the call to action.
export const WarmGround = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: '#F6EFE6', overflow: 'hidden' }}>
      <Blob x={180} y={500} r={460} c="rgba(255,170,130,.55)" seed="w1" f={f} blur={160} />
      <Blob x={920} y={1300} r={520} c="rgba(110,155,255,.45)" seed="w2" f={f} blur={170} />
      <Fibre opacity={0.22} />
      <Vignette k={0.18} c="60,40,20" />
      <Grain opacity={0.07} blend="multiply" />
    </AbsoluteFill>
  );
};

// ── kinetic caption ──
// Word-synced, in chunks that break on punctuation (max 3 words). Each word rises 26px out of a blur in 7f;
// the spoken word carries the accent and a bar that grows under it. Sits above the 170px safe zone.
export const chunkWords = (words) => {
  const out = []; let cur = [];
  words.forEach((w, i) => { cur.push(w); if (/[.,?!:]$/.test(w.w) || cur.length === 3 || i === words.length - 1) { out.push(cur); cur = []; } });
  return out;
};
export const Caption = ({ words, dark = true, y = 1452, accent, size = 70 }) => {
  const f = useCurrentFrame();
  const chunks = chunkWords(words);
  const idx = chunks.findIndex((c, i) => f >= c[0].f - 3 && (i === chunks.length - 1 || f < chunks[i + 1][0].f - 3));
  if (idx < 0) return null;
  const ch = chunks[idx];
  const nextAt = idx < chunks.length - 1 ? chunks[idx + 1][0].f - 3 : Infinity;
  const out = ramp(f, nextAt - 4, nextAt, 0, 1, EIN);
  const fill = dark ? 'linear-gradient(180deg,#FFFFFF 35%,#C9D7FF)' : `linear-gradient(180deg,${C.ink} 40%,#34466B)`;
  const ac = accent || (dark ? C.blueLit : C.blue);
  return (
    <div style={{ position: 'absolute', left: 60, right: 60, top: y, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0 22px', fontFamily: INTER, fontWeight: 900, fontSize: size, letterSpacing: '-0.025em', lineHeight: 1.08, opacity: 1 - out, transform: `translateY(${-14 * out}px)` }}>
      {ch.map((w, i) => {
        const p = ramp(f, w.f - 3, w.f + 4, 0, 1, EOUT);
        const on = f >= w.f && (i === ch.length - 1 || f < ch[i + 1].f);
        return (
          <span key={i} style={{ position: 'relative', display: 'inline-block', transform: `translateY(${(1 - p) * 26}px)`, filter: `blur(${(1 - p) * 8}px)`, opacity: p }}>
            <span style={on ? { color: ac } : { backgroundImage: fill, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>{w.w}</span>
            <span style={{ position: 'absolute', left: 0, bottom: -6, height: 7, borderRadius: 4, background: ac, width: on ? `${ramp(f, w.f, w.f + 6, 0, 100, EOUT)}%` : 0 }} />
          </span>
        );
      })}
    </div>
  );
};

// ── transitions (applied by Scene around its content) ──
// enter / exit: 'push' (zoom through), 'crash' (fast pull back), 'whipUp', 'dark' (lights out then on), 'none'.
export const Scene = ({ dur, ov = 10, enter = 'none', exit = 'none', children }) => {
  const f = useCurrentFrame() - ov; // local frame where 0 is the scene's own start
  const i = ramp(f, -ov, ov * 0.6, 0, 1, EOUT), o = ramp(f, dur - ov * 0.6, dur + ov, 0, 1, EIN);
  // rev 3: smaller scale jumps and less blur, plus a 6-frame anticipation before every exit (pull back
  // 2 percent before a push, dip 28 px before a whip) so cuts read as moves with weight, not jumps.
  const ant = ramp(f, dur - ov * 0.6 - 6, dur - ov * 0.6, 0, 1, EIO) * (1 - o);
  let t = '', op = 1, bl = 0;
  if (enter === 'push') { t += `scale(${1.25 - 0.25 * i}) `; bl += (1 - i) * 10; op *= i; }
  if (enter === 'crash') { t += `scale(${1.4 - 0.4 * i}) `; bl += (1 - i) * 14; op *= Math.min(1, i * 2); }
  if (enter === 'whipUp') { t += `translateY(${(1 - i) * 1500}px) `; bl += (1 - i) * 30; }
  if (enter === 'dark') { op *= ramp(f, -2, 6, 0, 1); }
  let clip = 'none';
  if (enter === 'iris') { const r = ramp(f, -ov, ov, 0, 1500, EOUT); clip = `circle(${r}px at 50% 42%)`; }
  if (exit === 'push') { t += `scale(${(1 - 0.02 * ant) * (1 + 0.9 * o)}) `; bl += o * 12; op *= 1 - o; }
  if (exit === 'whipUp') { t += `translateY(${28 * ant - o * 1500}px) `; bl += o * 26; }
  if (exit === 'dark') { op *= 1 - ramp(f, dur - 6, dur + 2, 0, 1); }
  if (exit === 'fade') { op *= 1 - o; }
  return <AbsoluteFill style={{ transform: t || 'none', filter: bl > 0.3 ? `blur(${bl}px)` : 'none', opacity: op, clipPath: clip }}><FrameShift ov={ov}>{children}</FrameShift></AbsoluteFill>;
};
// children read the local frame (0 = scene start) through this context
export const LocalFrame = React.createContext(0);
const FrameShift = ({ ov, children }) => <LocalFrame.Provider value={useCurrentFrame() - ov}>{children}</LocalFrame.Provider>;
export const useLocal = () => React.useContext(LocalFrame);
