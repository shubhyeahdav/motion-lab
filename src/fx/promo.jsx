// SaaS-promo kit: launch-film grounds, a glass browser, an example page that can be X-rayed and exploded into
// layers, a row of 3D keycaps, and a swing helper. Reusable by any promo; nothing here names a real company.
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame, random } from 'remotion';
import { noise2D } from '@remotion/noise';
import { C, INTER, MONO, EOUT, ramp, Grain } from './kit.jsx';

const Vig = ({ k = 0.5, c = '0,0,0' }) => <AbsoluteFill style={{ background: `radial-gradient(115% 80% at 50% 46%, transparent 50%, rgba(${c},${k}) 100%)` }} />;
const Glow = ({ x, y, r, c, f, seed, amp = 50, blur = 150 }) => (
  <div style={{ position: 'absolute', left: x - r + noise2D(seed, f / 150, 0) * amp, top: y - r + noise2D(seed, 0, f / 170) * amp, width: r * 2, height: r * 2, borderRadius: 9999, background: c, filter: `blur(${blur}px)` }} />
);

// Studio: the launch-keynote look. Near black, one big colour glow behind the product, a floor with a horizon.
export const StudioGround = ({ hue = 'blue', floor = 1240 }) => {
  const f = useCurrentFrame();
  const g = hue === 'violet' ? ['rgba(124,92,255,.55)', 'rgba(37,99,235,.35)'] : ['rgba(37,99,235,.55)', 'rgba(120,90,255,.3)'];
  return (
    <AbsoluteFill style={{ background: '#05060A', overflow: 'hidden' }}>
      <Glow x={540} y={760} r={520} c={g[0]} f={f} seed="s1" />
      <Glow x={760} y={1000} r={360} c={g[1]} f={f} seed="s2" amp={80} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: floor, bottom: 0, background: 'linear-gradient(180deg, rgba(120,150,255,.10), rgba(0,0,0,0) 60%)' }} />
      <div style={{ position: 'absolute', left: 80, right: 80, top: floor, height: 1.5, background: 'linear-gradient(90deg, transparent, rgba(170,195,255,.5), transparent)' }} />
      <AbsoluteFill style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,.07) 1.2px, transparent 1.4px)', backgroundSize: '40px 40px', maskImage: 'radial-gradient(55% 40% at 50% 45%, #000 0%, transparent 100%)' }} />
      <Vig k={0.65} />
      <Grain opacity={0.1} />
    </AbsoluteFill>
  );
};
// Aurora: slow colour fields on deep navy, for lists and proof.
export const AuroraGround = ({ light = false }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: light ? '#EEF1FA' : '#070B1D', overflow: 'hidden' }}>
      <Glow x={220} y={500} r={480} c={light ? 'rgba(110,155,255,.45)' : 'rgba(37,99,235,.5)'} f={f} seed="a1" amp={120} blur={170} />
      <Glow x={900} y={900} r={420} c={light ? 'rgba(255,170,130,.45)' : 'rgba(124,92,255,.42)'} f={f} seed="a2" amp={140} blur={170} />
      <Glow x={400} y={1450} r={460} c={light ? 'rgba(80,210,190,.3)' : 'rgba(32,178,170,.28)'} f={f} seed="a3" amp={120} blur={180} />
      <Vig k={light ? 0.12 : 0.55} c={light ? '40,50,80' : '0,0,0'} />
      <Grain opacity={light ? 0.06 : 0.1} blend={light ? 'multiply' : 'overlay'} />
    </AbsoluteFill>
  );
};

// Glass browser chrome around any content.
export const BrowserChrome = ({ w = 700, url = '', typed = 1, placeholder = 'Paste your address', o = 1, children }) => {
  const shown = url.slice(0, Math.round(url.length * typed));
  return (
    <div style={{ width: w, borderRadius: 30, padding: 10, background: 'linear-gradient(160deg, rgba(255,255,255,.22), rgba(255,255,255,.06))', border: '1.5px solid rgba(255,255,255,.25)', boxShadow: '0 60px 140px rgba(0,0,0,.6), inset 0 1px 0 rgba(255,255,255,.35)', backdropFilter: 'blur(20px)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, height: 46, padding: '0 10px', opacity: o }}>
        {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => <div key={c} style={{ width: 13, height: 13, borderRadius: 9, background: c }} />)}
        <div style={{ marginLeft: 12, flex: 1, height: 32, borderRadius: 10, background: 'rgba(0,0,0,.35)', display: 'flex', alignItems: 'center', padding: '0 14px', fontFamily: MONO, fontSize: 19, color: shown ? '#fff' : 'rgba(255,255,255,.45)' }}>
          {shown || placeholder}{typed > 0 && typed < 1 && <span style={{ width: 2, height: 20, marginLeft: 3, background: '#fff' }} />}
        </div>
      </div>
      <div style={{ borderRadius: 22, overflow: 'hidden' }}>{children}</div>
    </div>
  );
};

// The example page, built as five layers so it can be flat (inside the browser) or exploded in 3D.
// xr: 0 = what customers see; 1 = what the check sees (structure, text it can read, images it can't).
export const PAGE = { w: 680, h: 800 };
const dots = Array.from({ length: 145 }).map((_, i) => ({ x: 30 + random(`px${i}`) * 620, y: 30 + random(`py${i}`) * 740, k: random(`pk${i}`) }));
export const SitePage = ({ xr = 0, explode = 0, rx = 0, rz = 0, lit = 0, sep = 110, bar }) => {
  const X = xr > 0.5;
  const ln = X ? '2px solid rgba(140,185,255,.85)' : 'none';
  const tag = (t, c = 'rgba(160,200,255,.95)') => X && <div style={{ position: 'absolute', top: -26, left: 0, fontFamily: MONO, fontWeight: 700, fontSize: 15, letterSpacing: '0.14em', color: c }}>{t}</div>;
  const L = (i, children, extra = {}) => (
    <div style={{ position: 'absolute', inset: 0, transform: `translateZ(${i * sep * explode}px)`, transformStyle: 'preserve-3d', ...extra }}>{children}</div>
  );
  return (
    <div style={{ position: 'relative', width: PAGE.w, height: PAGE.h, transformStyle: 'preserve-3d', transform: `rotateX(${rx}deg) rotateZ(${rz}deg)` }}>
      {L(0, null, { borderRadius: 18, background: X ? 'rgba(20,40,110,.55)' : '#FFFFFF', border: X ? '2px solid rgba(140,185,255,.6)' : 'none', backgroundImage: X ? 'linear-gradient(rgba(140,185,255,.12) 1px, transparent 1px), linear-gradient(90deg, rgba(140,185,255,.12) 1px, transparent 1px)' : 'none', backgroundSize: '34px 34px', boxShadow: explode > 0.05 ? `0 0 ${60 * explode}px rgba(80,130,255,.4)` : 'none' })}
      {L(1, <>
        <div style={{ position: 'absolute', left: 30, top: 26, right: 30, height: 44, display: 'flex', alignItems: 'center', gap: 18, border: ln, borderRadius: 10, padding: '0 12px', boxSizing: 'border-box' }}>
          {tag('NAV')}<div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 22, color: X ? '#CFE0FF' : C.blue }}>Kora Homes</div>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 12 }}>{[60, 70, 50].map((w, k) => <div key={k} style={{ width: w, height: 10, borderRadius: 6, background: X ? 'rgba(160,200,255,.5)' : '#DDE2EA' }} />)}</div>
        </div>
        <div style={{ position: 'absolute', left: 30, right: 30, top: 96, height: 300, borderRadius: 14, overflow: 'hidden', border: X ? '2px dashed rgba(255,120,100,.9)' : 'none' }}>
          {X ? <>
            {tag('IMAGE · NO TEXT INSIDE', 'rgba(255,150,130,1)')}
            <svg width="620" height="300" style={{ position: 'absolute', inset: 0 }}><line x1="0" y1="0" x2="620" y2="300" stroke="rgba(255,120,100,.5)" strokeWidth="2" /><line x1="620" y1="0" x2="0" y2="300" stroke="rgba(255,120,100,.5)" strokeWidth="2" /></svg>
          </> : <>
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg,#F7A46B 0%,#E9706A 40%,#7A4C8F 75%,#2B2E5A 100%)' }} />
            <div style={{ position: 'absolute', left: 430, top: 50, width: 90, height: 90, borderRadius: 99, background: 'radial-gradient(#FFE6B0,#FFC46B 60%,rgba(255,196,107,0) 72%)' }} />
            <div style={{ position: 'absolute', left: -20, right: -20, bottom: 0, height: 120, background: '#22203F', clipPath: 'polygon(0 40%, 30% 10%, 55% 35%, 80% 5%, 100% 30%, 100% 100%, 0 100%)' }} />
            <div style={{ position: 'absolute', left: 60, top: 120, fontFamily: 'Georgia, serif', fontStyle: 'italic', fontSize: 34, color: '#FFF3E4', textShadow: '0 3px 14px rgba(60,20,60,.6)' }}>Prices from $18,400</div>
          </>}
        </div>
      </>)}
      {L(2, <div style={{ position: 'absolute', left: 30, right: 30, top: 430, border: ln, borderRadius: 10, padding: X ? '8px 12px' : 0 }}>{tag('H1 · READABLE')}
        <div style={{ fontFamily: INTER, fontWeight: 900, fontSize: 44, letterSpacing: '-0.03em', lineHeight: 1.05, color: X ? '#EAF1FF' : C.ink }}>Garden studios, built in six weeks</div></div>)}
      {L(3, <div style={{ position: 'absolute', left: 30, right: 30, top: 580, display: 'flex', gap: 16 }}>
        {[['PHONE', 'Call 01-555-0142'], ['HOURS', 'Mon–Sat, 9–5']].map(([k, v]) => (
          <div key={k} style={{ position: 'relative', flex: 1, padding: '14px 16px', borderRadius: 12, border: X ? '2px solid rgba(32,178,122,.95)' : '2px solid #E6E9EF', fontFamily: INTER, fontWeight: 700, fontSize: 24, color: X ? '#CFF5E6' : C.ink }}>{tag(k + ' · TEXT', 'rgba(90,220,170,1)')}{v}</div>
        ))}</div>)}
      {L(4, <div style={{ position: 'absolute', left: 30, right: 30, bottom: 34, height: 76, borderRadius: 99, background: X ? 'transparent' : C.ink, border: X ? '2px solid rgba(140,185,255,.85)' : 'none', color: '#fff', display: 'grid', placeItems: 'center', fontFamily: INTER, fontWeight: 800, fontSize: 28 }}>{tag('BUTTON')}Book a visit</div>)}
      {L(5, dots.map((d, i) => {
        const on = bar !== undefined ? d.y < bar : i < lit;
        return <div key={i} style={{ position: 'absolute', left: d.x - 4, top: d.y - 4, width: 8, height: 8, borderRadius: 9, background: d.k > 0.85 ? '#FF7A63' : '#9CC2FF', boxShadow: `0 0 12px ${d.k > 0.85 ? '#FF7A63' : '#9CC2FF'}`, opacity: on ? 1 : 0, transform: `scale(${on ? 1 : 0})` }} />;
      }))}
    </div>
  );
};

// Four 3D keycaps (public/hero/key-*.png) that press on given frames.
export const KeyRow = ({ f, letters = 'SCAN', at = [], appear = 0, size = 230, gap = 6 }) => (
  <div style={{ display: 'flex', gap }}>
    {letters.split('').map((L, i) => {
      const a = at[i] ?? 1e9, down = ramp(f, a - 2, a, 0, 1) * (1 - ramp(f, a + 2, a + 9, 0, 0.6, EOUT));
      const inn = ramp(f, appear + i * 3, appear + i * 3 + 12, 0, 1, EOUT);
      return (
        <div key={i} style={{ position: 'relative', width: size, height: size, opacity: inn, transform: `translateY(${(1 - inn) * 120 + down * 22}px)` }}>
          <div style={{ position: 'absolute', left: '18%', right: '18%', bottom: '10%', height: '14%', borderRadius: 99, background: 'rgba(30,20,10,.35)', filter: 'blur(14px)', transform: `scale(${1 - down * 0.25})` }} />
          <Img src={staticFile(`hero/key-${L.toLowerCase()}.png`)} style={{ position: 'absolute', inset: 0, width: size, height: size, filter: f >= a ? `drop-shadow(0 0 ${18 * (1 - ramp(f, a, a + 20))}px rgba(37,99,235,.8))` : 'none' }} />
        </div>
      );
    })}
  </div>
);

// A damped swing: degrees, starting at frame `at`.
export const swing = (f, at, amp = 26, decay = 14, speed = 5) => (f < at ? amp : amp * Math.exp(-(f - at) / decay) * Math.cos((f - at) / speed));
