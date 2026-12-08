// Reusable motion: kinetic words, transitions, light, particles, texture.
import React from 'react';
import { AbsoluteFill, interpolate, random, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, E, F, S } from './theme';

export const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
export const ip = (f, a, b, easing = E.out) => interpolate(f, a, b, { ...clamp, easing });

export const useSpring = (at = 0, config = S.snap) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - at, fps, config });
};

// words fly in one by one with depth, blur and overshoot; *word* takes the accent colour
export const Words = ({ text, at = 0, per = 4, size = 120, font = F.cond, color = C.white, accent = C.sigLight, top, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div data-qa="group" style={{ position: 'absolute', left: 60, right: 60, top, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: size * 0.24, perspective: 900, fontFamily: font, fontSize: size, lineHeight: 1.06, ...style }}>
      {text.split(' ').map((w, i) => {
        const p = spring({ frame: frame - at - i * per, fps, config: S.snap });
        const hot = w.startsWith('*');
        return (
          <span key={i} style={{ display: 'inline-block', color: hot ? accent : color, opacity: Math.min(1, p * 1.4), filter: `blur(${Math.max(0, 1 - p) * 16}px)`,
            transform: `translateY(${(1 - p) * 70}px) rotateX(${(1 - p) * -70}deg) scale(${1.25 - p * 0.25})`, textShadow: '0 14px 34px rgba(0,0,0,0.35)' }}>{w.replace(/\*/g, '')}</span>
        );
      })}
    </div>
  );
};

// wraps a scene: enters and leaves by a whip, a zoom-through or a flash
export const Cut = ({ dur, enter = 'zoom', leave = 'zoom', children }) => {
  const f = useCurrentFrame();
  const a = enter ? ip(f, [0, 8], [1, 0]) : 0;
  const b = leave ? ip(f, [dur - 6, dur], [0, 1], E.in) : 0;
  const t = (kind, p, dir) => (kind === 'whip' ? `translateX(${dir * p * 900}px)` : kind === 'zoom' ? `scale(${1 + dir * p * -0.3})` : '');
  return (
    <AbsoluteFill style={{ transform: `${t(enter, a, 1)} ${t(leave, b, -1)}`, filter: `blur(${(a + b) * 20}px)`, opacity: 1 - Math.max(a, b) * 0.5 }}>
      {children}
      {enter === 'flash' && <AbsoluteFill style={{ background: C.white, opacity: ip(f, [0, 6], [0.85, 0]) }} />}
    </AbsoluteFill>
  );
};

export const Glow = ({ x = 540, y = 960, r = 700, color = C.sig, opacity = 0.35 }) => {
  const f = useCurrentFrame();
  const s = 1 + Math.sin(f / 22) * 0.05;
  return <div style={{ position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: r, background: `radial-gradient(closest-side, ${color}, transparent)`, opacity, transform: `scale(${s})` }} />;
};

export const Burst = ({ at = 0, x = 540, y = 960, color = C.sigLight, count = 40 }) => {
  const f = useCurrentFrame() - at;
  if (f < 0 || f > 40) return null;
  return (
    <AbsoluteFill>
      {[0, 6].map((d) => {
        const p = ip(f, [d, d + 26], [0, 1]);
        return <div key={d} style={{ position: 'absolute', left: x - 100 - p * 700, top: y - 100 - p * 700, width: 200 + p * 1400, height: 200 + p * 1400, borderRadius: '50%', border: `${30 * (1 - p) + 2}px solid ${color}`, opacity: 0.6 * (1 - p), filter: 'blur(4px)' }} />;
      })}
      {Array.from({ length: count }, (_, i) => {
        const a = random(`a${i}`) * Math.PI * 2, s = 14 + random(`s${i}`) * 30;
        return <div key={i} style={{ position: 'absolute', left: x + Math.cos(a) * s * f * 0.8, top: y + Math.sin(a) * s * f * 0.8 + f * f * 0.1, width: 6 + (i % 4) * 5, height: 5, background: color, transform: `rotate(${(a * 180) / Math.PI + f * 8}deg)`, opacity: ip(f, [10, 36], [1, 0]) }} />;
      })}
    </AbsoluteFill>
  );
};

export const Dust = ({ count = 34 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      {Array.from({ length: count }, (_, i) => {
        const z = random(`z${i}`);
        return <div key={i} style={{ position: 'absolute', left: (random(`x${i}`) * 1080 + Math.sin(f / 40 + i) * 30), top: (((random(`y${i}`) * 1920 - f * (0.5 + z * 2)) % 1920) + 1920) % 1920, width: 3 + z * 8, height: 3 + z * 8, borderRadius: 8, background: C.white, opacity: 0.08 + z * 0.2, filter: `blur(${z * 3}px)` }} />;
      })}
    </AbsoluteFill>
  );
};

// grain, vignette and a gentle grade; always the top layer
export const Finish = () => {
  const f = useCurrentFrame();
  const noise = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E")`;
  return (
    <>
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(228,48,24,0.08), transparent 35%, transparent 70%, rgba(20,40,60,0.12))', mixBlendMode: 'soft-light' }} />
      <AbsoluteFill style={{ backgroundImage: noise, backgroundSize: 220, backgroundPosition: `${(f * 7) % 220}px ${(f * 13) % 220}px`, opacity: 0.07, mixBlendMode: 'overlay' }} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at center, transparent 56%, rgba(0,0,0,0.42) 100%)' }} />
    </>
  );
};

// anamorphic lens flare that sweeps across on a hit
export const Flare = ({ at = 0, y = 760, color = '#ffb08a' }) => {
  const f = useCurrentFrame() - at;
  if (f < 0 || f > 26) return null;
  const x = -300 + ip(f, [0, 26], [0, 1], E.inOut) * 1700, o = Math.sin((f / 26) * Math.PI);
  return (
    <AbsoluteFill style={{ mixBlendMode: 'screen', opacity: o }}>
      <div style={{ position: 'absolute', left: x - 700, top: y - 3, width: 1400, height: 6, background: `linear-gradient(90deg, transparent, ${color}, transparent)` }} />
      <div style={{ position: 'absolute', left: x - 170, top: y - 170, width: 340, height: 340, background: `radial-gradient(closest-side, #ffffffcc, ${color}55 35%, transparent)` }} />
      <div style={{ position: 'absolute', left: 1080 - x - 60, top: y - 60, width: 120, height: 120, borderRadius: 60, border: `2px solid ${color}66` }} />
    </AbsoluteFill>
  );
};

// thin speed streaks for whips and crash zooms
export const Streaks = ({ at = 0, dur = 14, count = 26 }) => {
  const f = useCurrentFrame() - at;
  if (f < 0 || f > dur) return null;
  return (
    <AbsoluteFill style={{ opacity: Math.sin((f / dur) * Math.PI) }}>
      {Array.from({ length: count }, (_, i) => {
        const a = random(`st${i}`) * Math.PI * 2, d = 360 + random(`sd${i}`) * 500 + f * 60;
        return <div key={i} style={{ position: 'absolute', left: 540 + Math.cos(a) * d, top: 960 + Math.sin(a) * d, width: 160 + random(`sl${i}`) * 260, height: 3, background: 'linear-gradient(90deg, transparent, #ffffffaa)', transformOrigin: '0 50%', transform: `rotate(${(a * 180) / Math.PI}deg)` }} />;
      })}
    </AbsoluteFill>
  );
};
