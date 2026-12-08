// A small 3D camera: keyframed position, rotation and focus over layers placed at different depths.
import React, { createContext, useContext } from 'react';
import { AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig } from 'remotion';
import { E } from './theme';

const Cam = createContext({ x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, f: 0, p: 1600 });
const REST = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, f: 0, p: 1600 };
const AXES = ['x', 'y', 'z', 'rx', 'ry', 'rz', 'f', 'p'];   // p = lens perspective

// keys: [{t: seconds, x, y, z, rx, ry, rz, f, ease}] — missing values carry over from the previous key
export const camAt = (keys, sec) => {
  const full = keys.reduce((list, k) => [...list, { ...(list[list.length - 1] || REST), ease: undefined, ...k }], []);
  let i = full.findIndex((k) => k.t > sec);
  if (i === 0) return full[0];
  if (i < 0) return full[full.length - 1];
  const a = full[i - 1], b = full[i];
  const p = interpolate(sec, [a.t, b.t], [0, 1], { easing: b.ease || E.inOut });
  return Object.fromEntries(AXES.map((n) => [n, a[n] + (b[n] - a[n]) * p]));
};

// shake: [{t, power}] impacts that kick the camera and die away
export const Camera = ({ keys, shake = [], handheld = 1, perspective, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const c = camAt(keys, sec);
  let sx = Math.sin(sec * 1.7) * 5 * handheld, sy = Math.cos(sec * 2.3) * 4 * handheld, sr = Math.sin(sec * 1.1) * 0.18 * handheld;
  shake.forEach(({ t, power }) => {
    const d = sec - t;
    if (d >= 0 && d < 0.6) {
      const k = power * Math.exp(-d * 9);
      sx += (random(`x${frame}`) - 0.5) * k * 60;
      sy += (random(`y${frame}`) - 0.5) * k * 60;
      sr += (random(`r${frame}`) - 0.5) * k * 2;
    }
  });
  return (
    <Cam.Provider value={c}>
      <AbsoluteFill style={{ perspective: perspective || c.p, overflow: 'hidden' }}>
        <AbsoluteFill style={{ transformStyle: 'preserve-3d', transform: `translateZ(${c.z}px) rotateX(${c.rx}deg) rotateY(${c.ry}deg) rotateZ(${c.rz + sr}deg) translate(${-c.x + sx}px, ${-c.y + sy}px)` }}>
          {children}
        </AbsoluteFill>
      </AbsoluteFill>
    </Cam.Provider>
  );
};

// A plane at depth z. Blurs as it leaves the focus plane and fades before it would hit the lens.
export const Layer = ({ z = 0, x = 0, y = 0, rx = 0, ry = 0, rz = 0, dof = 1, opacity = 1, children, style }) => {
  const c = useContext(Cam);
  const near = z + c.z;
  const blur = Math.min(14, Math.max(0, Math.abs(z - c.f) - 120) * 0.012 * dof);
  const fade = interpolate(near, [650, 1100], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  if (fade * opacity <= 0.01) return null;
  return (
    <AbsoluteFill style={{ transform: `translate3d(${x}px, ${y}px, ${z}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`, filter: blur > 0.4 ? `blur(${blur}px)` : undefined, opacity: fade * opacity, ...style }}>
      {children}
    </AbsoluteFill>
  );
};
