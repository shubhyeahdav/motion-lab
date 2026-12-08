// Shared parts for films after A2: more grounds, a hairline frame, a PNG-sequence player for Blender heroes,
// a ground stack that hands one ground to the next, and the comment box.
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame, interpolate } from 'remotion';
import { noise2D } from '@remotion/noise';
import { C, INTER, MONO, EOUT, EIN, ramp, pop, Grain } from './kit.jsx';

const Vig = ({ k = 0.4, c = '0,0,0' }) => <AbsoluteFill style={{ background: `radial-gradient(115% 80% at 50% 46%, transparent 52%, rgba(${c},${k}) 100%)` }} />;

// Blueprint: deep drafting blue, a fine cyan grid, a coarse grid every fifth line, and paper tooth.
export const BlueprintGround = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(90% 70% at 50% 40%, #12316B 0%, #0B2150 55%, #061433 100%)', overflow: 'hidden' }}>
      <AbsoluteFill style={{ backgroundImage: 'linear-gradient(rgba(140,190,255,.10) 1px, transparent 1px), linear-gradient(90deg, rgba(140,190,255,.10) 1px, transparent 1px)', backgroundSize: '33px 33px', backgroundPosition: `${f * 0.1}px 0` }} />
      <AbsoluteFill style={{ backgroundImage: 'linear-gradient(rgba(140,190,255,.2) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(140,190,255,.2) 1.5px, transparent 1.5px)', backgroundSize: '165px 165px', backgroundPosition: `${f * 0.1}px 0` }} />
      <AbsoluteFill style={{ mixBlendMode: 'soft-light', opacity: 0.5 }}>
        <svg width="1080" height="1920"><filter id="tooth"><feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves="2" seed="9" /><feColorMatrix type="saturate" values="0" /></filter><rect width="100%" height="100%" filter="url(#tooth)" /></svg>
      </AbsoluteFill>
      <Vig k={0.55} c="2,8,24" />
      <Grain opacity={0.1} />
    </AbsoluteFill>
  );
};
// Slate: dark stone with a warm light leak that sweeps once, slowly. Quiet ground for a held beat.
export const SlateGround = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: 'linear-gradient(160deg,#23262B,#15171B 60%,#0E0F12)', overflow: 'hidden' }}>
      <AbsoluteFill style={{ mixBlendMode: 'overlay', opacity: 0.55 }}>
        <svg width="1080" height="1920"><filter id="stone"><feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="5" seed="3" /><feColorMatrix type="saturate" values="0" /></filter><rect width="100%" height="100%" filter="url(#stone)" /></svg>
      </AbsoluteFill>
      <div style={{ position: 'absolute', inset: -400, background: 'radial-gradient(40% 30% at 50% 50%, rgba(255,170,90,.32), rgba(255,170,90,0) 70%)', transform: `translate(${-300 + (f % 600) * 1.0}px, ${-200 + noise2D('leak', f / 200, 0) * 80}px)` }} />
      <Vig k={0.6} />
      <Grain opacity={0.12} />
    </AbsoluteFill>
  );
};

// Ground stack: each entry takes over at `at` with its own move: fade, dark (lights out then on), iris, wipe, whip.
export const GroundStack = ({ grounds, ov = 10 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      {grounds.map((g, i) => {
        const next = grounds[i + 1];
        if (f < g.at - ov || (next && f > next.at + ov)) return null;
        const p = i === 0 ? 1 : ramp(f, g.at - ov, g.at + ov * 0.4, 0, 1, EOUT);
        let style = {};
        if (g.move === 'fade' || !g.move) style = { opacity: p };
        if (g.move === 'dark') style = { opacity: ramp(f, g.at - 2, g.at + 8, 0, 1) };
        if (g.move === 'iris') style = { clipPath: `circle(${p * 1500}px at 50% 45%)` };
        if (g.move === 'wipe') style = { clipPath: `inset(0 ${(1 - p) * 100}% 0 0)` };
        if (g.move === 'whip') style = { transform: `translateY(${(1 - p) * 1920}px)`, filter: p < 0.98 ? `blur(${(1 - p) * 24}px)` : 'none' };
        return <AbsoluteFill key={i} style={style}><g.C {...(g.props || {})} /></AbsoluteFill>;
      })}
    </AbsoluteFill>
  );
};

// Corner brackets, crop marks and mono labels: the editorial register's frame.
export const HairlineFrame = ({ labels = [], o = 1, dark = true }) => {
  const c = dark ? 'rgba(200,220,255,.55)' : 'rgba(10,22,40,.45)';
  const br = (s) => <div style={{ position: 'absolute', width: 54, height: 54, borderColor: c, borderStyle: 'solid', borderWidth: 0, ...s }} />;
  return (
    <AbsoluteFill style={{ opacity: o, pointerEvents: 'none' }}>
      {br({ left: 60, top: 150, borderLeftWidth: 2, borderTopWidth: 2 })}{br({ right: 60, top: 150, borderRightWidth: 2, borderTopWidth: 2 })}
      {br({ left: 60, bottom: 170, borderLeftWidth: 2, borderBottomWidth: 2 })}{br({ right: 60, bottom: 170, borderRightWidth: 2, borderBottomWidth: 2 })}
      {labels.map((l, i) => <div key={i} style={{ position: 'absolute', ...l.pos, fontFamily: MONO, fontWeight: 700, fontSize: 22, letterSpacing: '0.2em', color: c }}>{l.text}</div>)}
    </AbsoluteFill>
  );
};

// Plays a Blender PNG sequence (public/hero/<name>/f_0000.png ...). loop or hold the last frame.
export const Seq = ({ name, count, start = 0, f, loop = false, size, style, rate = 1 }) => {
  let i = Math.floor((f - start) * rate);
  i = loop ? ((i % count) + count) % count : Math.max(0, Math.min(count - 1, i));
  return <Img src={staticFile(`hero/${name}/f_${String(i).padStart(4, '0')}.png`)} style={{ width: size, height: size, ...style }} />;
};

// Comment box: SCAN typed letter by letter, then the reply. Used on every call to action.
export const CommentBox = ({ f, letters, reply, replyText = 'Sent. It takes about a minute.' }) => {
  const typed = letters.filter((x) => f >= x).length;
  const sent = f >= reply - 6, rp = pop(f, reply, 30, { damping: 14, stiffness: 140 });
  return (
    <div style={{ width: 880, borderRadius: 40, background: 'rgba(255,255,255,.92)', boxShadow: '0 50px 120px rgba(60,40,20,.25)', padding: '34px 40px 40px', boxSizing: 'border-box', fontFamily: INTER, color: C.ink }}>
      <div style={{ textAlign: 'center', fontWeight: 800, fontSize: 30, marginBottom: 30 }}>Comments</div>
      <div style={{ display: 'flex', gap: 20, alignItems: 'center', opacity: 0.45, filter: 'blur(3px)', marginBottom: 30 }}>
        <div style={{ width: 64, height: 64, borderRadius: 99, background: '#D7CFC2' }} /><div style={{ flex: 1 }}><div style={{ width: '40%', height: 16, borderRadius: 9, background: '#CFC6B8', marginBottom: 12 }} /><div style={{ width: '75%', height: 16, borderRadius: 9, background: '#E2DBD0' }} /></div>
      </div>
      {sent && <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start', marginBottom: 30, transform: `translateY(${(1 - rp) * 30}px)`, opacity: Math.min(1, rp * 1.6) }}>
        <div style={{ width: 64, height: 64, flex: 'none', borderRadius: 99, background: 'conic-gradient(from 200deg,#6E9BFF,#2563EB,#9AB8FF,#6E9BFF)' }} />
        <div><div style={{ fontWeight: 800, fontSize: 26, marginBottom: 6 }}>the check</div><div style={{ fontWeight: 500, fontSize: 32 }}>{replyText}</div></div>
      </div>}
      <div style={{ display: 'flex', alignItems: 'center', gap: 20, padding: '20px 24px', borderRadius: 99, border: '2px solid #E4DDD2', background: '#fff' }}>
        <div style={{ width: 56, height: 56, borderRadius: 99, background: 'linear-gradient(135deg,#FFB38A,#F0806A)' }} />
        <div style={{ flex: 1, fontWeight: 900, fontSize: 52, letterSpacing: '0.08em' }}>
          {typed ? 'SCAN'.slice(0, typed) : <span style={{ fontWeight: 500, fontSize: 32, letterSpacing: 0, color: '#A39B8E' }}>Add a comment…</span>}
          {!sent && typed > 0 && <span style={{ display: 'inline-block', width: 4, height: 48, marginLeft: 6, verticalAlign: -6, background: C.blue, opacity: f % 16 < 9 ? 1 : 0 }} />}
        </div>
        <div style={{ fontWeight: 800, fontSize: 30, color: typed === 4 ? C.blue : '#C9C1B4' }}>Post</div>
      </div>
    </div>
  );
};

// Ghost type behind an object, letters arriving on given frames.
export const Ghost = ({ text, f, at = [], top, size = 250, color = 'rgba(37,99,235,.14)' }) => (
  <div style={{ position: 'absolute', left: 0, right: 0, top, textAlign: 'center', fontFamily: INTER, fontWeight: 900, fontSize: size, letterSpacing: '-0.04em', color }}>
    {text.split('').map((ch, i) => { const a = at[i] ?? at[0] ?? 0; return <span key={i} style={{ display: 'inline-block', opacity: ramp(f, a - 2, a + 6), transform: `translateY(${(1 - ramp(f, a - 2, a + 8, 0, 1, EOUT)) * 60}px)` }}>{ch}</span>; })}
  </div>
);
export const at = (x, y) => ({ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)' });

// World-space placement and camera target, shared by the films (same as A2).
export const At = ({ x, y, z = 0, rx = 0, ry = 0, r = 0, s = 1, o = 1, blur = 0, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) translateZ(${z}px) rotateX(${rx}deg) rotateY(${ry}deg) rotate(${r}deg) scale(${s})`, opacity: o, filter: blur ? `blur(${blur}px)` : 'none', transformStyle: 'preserve-3d' }}>{children}</div>
);
export const look = (x, y, s, extra = {}) => ({ x: (x - 540) * s, y: (y - 960) * s, s, ...extra });
export const Pic = ({ src, h }) => <Img src={staticFile(`hero/${src}.png`)} style={{ height: h, display: 'block' }} />;
// Small flat envelope for lists and paths.
export const Env = ({ w = 44, c = '#F4F1EA', flap = 'rgba(10,22,40,.14)' }) => (
  <div style={{ width: w, height: w * 0.66, background: c, borderRadius: w * 0.08, position: 'relative', overflow: 'hidden', boxShadow: '0 4px 10px rgba(0,0,0,.25)' }}>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: '62%', background: flap, clipPath: 'polygon(0 0,100% 0,50% 100%)' }} />
  </div>
);
// Mail folder: back with a tab, front panel that hinges shut (open 1 = 38 degrees open).
export const Folder = ({ w = 260, color = '#6E9BFF', back = '#3F6FD8', open = 0, glow = 0, label, labelColor = 'rgba(255,255,255,.75)' }) => (
  <div style={{ position: 'relative', width: w, height: w * 0.74, perspective: 900 }}>
    <div style={{ position: 'absolute', left: 0, top: 0, width: w * 0.42, height: w * 0.2, borderRadius: `${w * 0.05}px ${w * 0.05}px 0 0`, background: back }} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: w * 0.1, bottom: 0, borderRadius: w * 0.06, background: back, boxShadow: `0 0 ${140 * glow}px rgba(110,155,255,${0.8 * glow})` }} />
    <div style={{ position: 'absolute', left: w * 0.06, right: w * 0.06, top: w * 0.16, height: w * 0.3, borderRadius: 8, background: 'rgba(255,255,255,.85)' }} />
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '74%', borderRadius: w * 0.06, background: color, transformOrigin: '50% 100%', transform: `rotateX(${-open * 38}deg)`, boxShadow: 'inset 0 2px 0 rgba(255,255,255,.35)' }} />
    {label && <div style={{ position: 'absolute', left: 0, right: 0, top: '100%', marginTop: 18, textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 26, letterSpacing: '0.2em', color: labelColor }}>{label}</div>}
  </div>
);

// Shared call to action (rev 3): the graphite key row (Blender, studio HDRI) presses S, C, A, N on the typed letters,
// then the comment box rises below it. The sequence is retimed so each key bottoms out on its letter's frame.
const KEY_MASK = 'linear-gradient(90deg, transparent 0%, #000 6%, #000 94%, transparent 100%), linear-gradient(180deg, transparent 0%, #000 16%, #000 62%, transparent 92%)';
export const KeyRow3D = ({ f, letters, size = 980 }) => {
  const gap = letters[1] - letters[0], rate = 4 / gap;
  return <Seq name="key-row" count={24} start={letters[0] - 3 / rate} rate={rate} f={f} size={size}
    style={{ height: size * 0.475, WebkitMaskImage: KEY_MASK, maskImage: KEY_MASK, WebkitMaskComposite: 'source-in', maskComposite: 'intersect' }} />;
};
export const ScanCta = ({ f, from, letters, reply, replyText = 'Sent. Free, about a minute.', ease }) => {
  const kr = Math.min(1, Math.max(0, (f - (from - 2)) / 12));
  const bx = ease(f);
  return (
    <>
      <At x={540} y={650} o={kr} s={0.96 + 0.04 * kr}><KeyRow3D f={f} letters={letters} /></At>
      {f >= letters[3] && <At x={540} y={1080 + (1 - bx) * 160} s={0.84} o={Math.min(1, bx * 1.5)}>
        <CommentBox f={f} letters={letters} reply={reply} replyText={replyText} />
      </At>}
    </>
  );
};
