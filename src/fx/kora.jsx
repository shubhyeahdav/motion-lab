// Kora Homes: the fictional EXAMPLE site used across the films. Always shown with an EXAMPLE label.
// Three states of one page:
//   baked  = the "beautiful" version: price, phone and promise are painted into the hero picture.
//   check  = 0..1, the check's view: readable text boxed green, pictures dashed red, findings tagged.
//   fixed  = the same page after the fix: the facts are live text under the picture.
// Everything is drawn in code (SVG + CSS); no images or downloaded textures.
import React from 'react';
import { C, INTER, MONO, SERIF } from './kit.jsx';

const OAK = '#A27A55', OAK2 = '#8A6544', SAGE = '#7C8C5B', MOSS = '#4E5E45', CREAM = '#F6F1E8', CHAR = '#24211F';

// Hero picture: a timber garden studio at golden hour, built in five layers (sky, trees, lawn, studio, plants).
export const GardenStudio = ({ w = 760, h = 520, painted = false, glow = 1 }) => (
  <svg width={w} height={h} viewBox="0 0 760 520" style={{ display: 'block' }}>
    <defs>
      <linearGradient id="ks-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E9C9A8" /><stop offset=".55" stopColor="#F1D7B6" /><stop offset="1" stopColor="#E7C29A" /></linearGradient>
      <linearGradient id="ks-in" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFE2B0" /><stop offset="1" stopColor="#F2B36E" /></linearGradient>
      <linearGradient id="ks-lawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8E9B64" /><stop offset="1" stopColor="#5F6E45" /></linearGradient>
      <pattern id="ks-slat" width="14" height="10" patternUnits="userSpaceOnUse"><rect width="14" height="10" fill={OAK} /><rect width="2" height="10" fill={OAK2} /></pattern>
      <radialGradient id="ks-sun" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#FFF1D2" /><stop offset="1" stopColor="#FFF1D2" stopOpacity="0" /></radialGradient>
      <filter id="ks-soft"><feGaussianBlur stdDeviation="6" /></filter>
    </defs>
    <rect width="760" height="520" fill="url(#ks-sky)" />
    <circle cx="610" cy="150" r="120" fill="url(#ks-sun)" />
    <path d="M0 250 Q60 200 120 236 Q170 190 230 228 Q300 180 360 222 Q430 190 500 226 Q570 196 640 230 Q700 206 760 236 V330 H0Z" fill="#6E7A5E" opacity=".75" />
    <path d="M0 290 Q90 250 170 284 Q260 240 350 282 Q460 250 560 286 Q660 256 760 290 V340 H0Z" fill="#5C6A4E" />
    <rect y="320" width="760" height="200" fill="url(#ks-lawn)" />
    <ellipse cx="390" cy="420" rx="300" ry="26" fill="#2A2A1E" opacity=".28" filter="url(#ks-soft)" />
    {/* deck */}
    <path d="M150 400 L640 400 L680 430 L110 430Z" fill="#B48C63" />
    {[0, 1, 2].map((i) => <line key={i} x1={120 + i * 4} y1={410 + i * 7} x2={670 - i * 4} y2={410 + i * 7} stroke="#8C6A48" strokeWidth="1.5" />)}
    {/* studio body, cladding, glazing */}
    <rect x="180" y="200" width="430" height="200" fill="url(#ks-slat)" />
    <rect x="160" y="182" width="470" height="22" rx="3" fill={CHAR} />
    <rect x="250" y="226" width="290" height="174" fill="#2B2724" />
    <rect x="256" y="232" width="278" height="168" fill="url(#ks-in)" opacity={0.75 + 0.25 * glow} />
    <line x1="395" y1="232" x2="395" y2="400" stroke="#2B2724" strokeWidth="5" />
    {/* interior: desk, lamp, chair, shelf */}
    <rect x="290" y="330" width="90" height="8" fill="#6B4F36" /><rect x="296" y="338" width="6" height="56" fill="#6B4F36" /><rect x="368" y="338" width="6" height="56" fill="#6B4F36" />
    <line x1="345" y1="330" x2="352" y2="290" stroke="#3A2E24" strokeWidth="3" /><path d="M340 292 L366 292 L358 278 L348 278Z" fill="#3A2E24" />
    <circle cx="353" cy="296" r="22" fill="#FFF4D8" opacity=".55" filter="url(#ks-soft)" />
    <rect x="430" y="270" width="80" height="6" fill="#7A5A3E" /><rect x="436" y="254" width="14" height="16" fill="#5C7A6A" /><rect x="456" y="258" width="10" height="12" fill="#B9533C" /><rect x="472" y="250" width="22" height="20" fill="#E6DCC8" />
    <path d="M440 400 L440 352 Q440 340 452 340 L486 340 Q498 340 498 352 L498 400" fill="none" stroke="#3A2E24" strokeWidth="5" />
    {/* plants */}
    {[[150, 392, 44], [118, 404, 30], [650, 396, 40], [690, 408, 28], [600, 410, 22]].map(([x, y, r], i) => (
      <g key={i}><ellipse cx={x} cy={y - r * 0.4} rx={r} ry={r * 0.8} fill={i % 2 ? MOSS : '#5E7050'} /><ellipse cx={x - r * 0.3} cy={y - r * 0.7} rx={r * 0.55} ry={r * 0.45} fill="#71855E" opacity=".7" /></g>
    ))}
    <rect width="760" height="520" fill="#FFB36B" opacity=".07" />
    {painted && (
      <g style={{ fontFamily: SERIF, fontStyle: 'italic' }} transform="rotate(-3 380 120)">
        <text x="70" y="96" fontSize="58" fill="#FFF7EA" style={{ filter: 'drop-shadow(0 3px 8px rgba(70,40,20,.5))' }}>Garden studios</text>
        <text x="74" y="140" fontSize="28" fill="#FFF7EA" opacity=".92">built in six weeks</text>
        <text x="74" y="176" fontSize="24" fill="#FFF0DA" opacity=".85">from $18,400 · 01-555-0142</text>
      </g>
    )}
  </svg>
);

const Tag = ({ t, c, top = -24 }) => (
  <div style={{ position: 'absolute', left: -2, top, padding: '3px 8px', borderRadius: 6, background: c, fontFamily: MONO, fontWeight: 700, fontSize: 13, letterSpacing: '0.12em', color: '#fff', whiteSpace: 'nowrap' }}>{t}</div>
);
// Box drawn by the check around a part of the page.
const Mark = ({ on, ok = true, t, children, pad = 8, style }) => (
  <div style={{ position: 'relative', ...style }}>
    {children}
    {on > 0.01 && <div style={{ position: 'absolute', inset: -pad, borderRadius: 10, border: `${ok ? 2.5 : 3}px ${ok ? 'solid' : 'dashed'} ${ok ? C.green : C.red}`, background: ok ? 'rgba(32,178,122,.07)' : 'rgba(228,48,24,.08)', opacity: on, pointerEvents: 'none' }}>
      <Tag t={t} c={ok ? C.green : C.red} />
    </div>}
  </div>
);

export const KORA_H = 1500;
export const KoraSite = ({ w = 760, baked = false, check = 0, fixed = false }) => {
  const live = !baked || fixed, m = w < 600, P = m ? 22 : 34;
  return (
    <div style={{ position: 'relative', width: w, background: CREAM, fontFamily: INTER, color: CHAR, overflow: 'hidden' }}>
      {/* nav */}
      <div style={{ display: 'flex', alignItems: 'center', gap: m ? 12 : 22, padding: m ? '64px 22px 20px' : '26px 34px' }}>
        <div style={{ width: 40, height: 40, borderRadius: 10, background: CHAR, color: CREAM, display: 'grid', placeItems: 'center', fontFamily: SERIF, fontStyle: 'italic', fontSize: 26 }}>k</div>
        <div style={{ fontWeight: 800, fontSize: 24, letterSpacing: '-0.02em' }}>Kora Homes</div>
        {m ? <div style={{ marginLeft: 'auto', display: 'grid', gap: 6 }}>{[0, 1, 2].map((i) => <div key={i} style={{ width: 26, height: 3, borderRadius: 2, background: CHAR }} />)}</div> : <>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 22, fontSize: 17, fontWeight: 500, color: '#5A534C' }}><span>Studios</span><span>Process</span><span>Pricing</span></div>
        <div style={{ padding: '10px 18px', borderRadius: 99, background: CHAR, color: CREAM, fontSize: 16, fontWeight: 700 }}>Book a visit</div></>}
      </div>
      {/* hero */}
      <Mark on={check} ok={!baked || fixed} t={baked && !fixed ? "PICTURE · TEXT INSIDE CAN'T BE READ" : 'PICTURE · DESCRIBED'} pad={4} style={{ margin: `0 ${P}px`, borderRadius: 22, overflow: 'visible' }}>
        <div style={{ borderRadius: 22, overflow: 'hidden' }}><GardenStudio w={w - 2 * P} h={(w - 2 * P) * 520 / 760} painted={baked && !fixed} /></div>
      </Mark>
      {live ? (
        <div style={{ padding: `${m ? 30 : 40}px ${P}px 0` }}>
          <Mark on={check} t="HEADLINE · READABLE"><div style={{ fontFamily: SERIF, fontStyle: 'italic', fontWeight: 500, fontSize: m ? 46 : 64, lineHeight: 1.02, letterSpacing: '-0.01em' }}>Garden studios,<br />built in six weeks.</div></Mark>
          <div style={{ marginTop: 18, fontSize: m ? 18 : 21, lineHeight: 1.45, color: '#5A534C', maxWidth: 600 }}>Insulated, wired and finished: a quiet room at the end of your garden, used all year.</div>
          <div style={{ display: 'flex', gap: 16, marginTop: 34 }}>
            <Mark on={check} t="PRICE · READABLE" style={{ flex: 1 }}><div style={{ padding: '18px 20px', borderRadius: 16, background: '#fff', border: '1.5px solid #E5DDD0' }}><div style={{ fontSize: 14, fontWeight: 700, letterSpacing: '0.1em', color: '#8C8378' }}>FROM</div><div style={{ fontSize: m ? 28 : 36, fontWeight: 800, letterSpacing: '-0.02em' }}>$18,400</div></div></Mark>
            <Mark on={check} t="PHONE · READABLE" style={{ flex: 1 }}><div style={{ padding: '18px 20px', borderRadius: 16, background: '#fff', border: '1.5px solid #E5DDD0' }}><div style={{ fontSize: 14, fontWeight: 700, letterSpacing: '0.1em', color: '#8C8378' }}>CALL</div><div style={{ fontSize: m ? 22 : 30, fontWeight: 800, letterSpacing: '-0.01em' }}>01-555-0142</div></div></Mark>
          </div>
        </div>
      ) : (
        <div style={{ padding: `${m ? 30 : 40}px ${P}px 0` }}>
          <div style={{ fontSize: m ? 18 : 21, lineHeight: 1.45, color: '#5A534C', maxWidth: 600 }}>Discover a new way of living.</div>
          <div style={{ display: 'flex', gap: 10, marginTop: 26 }}>{[0, 1, 2].map((i) => <div key={i} style={{ flex: 1, height: m ? 110 : 150, borderRadius: 16, background: ['#D9C6AE', '#C9B79C', '#BFAE95'][i] }} />)}</div>
        </div>
      )}
      {/* proof and features */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: `34px ${P}px 0`, fontSize: m ? 16 : 18, color: '#5A534C' }}>
        <span style={{ color: '#C98A2E', letterSpacing: 2 }}>★★★★★</span><span><b style={{ color: CHAR }}>4.9</b> from 212 reviews</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: m ? '1fr' : '1fr 1fr 1fr', gap: 12, padding: `22px ${P}px 0` }}>
        {[['Warm all year', 'Insulated walls, roof and floor'], ['Planning handled', 'We check it before we build'], ['Ten-year cover', 'On the frame and the roof']].map(([a, b]) => (
          <div key={a} style={{ padding: 16, borderRadius: 14, background: '#EFE8DC' }}><div style={{ fontWeight: 800, fontSize: 17 }}>{a}</div><div style={{ fontSize: 14, marginTop: 6, color: '#6B635A', lineHeight: 1.35 }}>{b}</div></div>
        ))}
      </div>
      <div style={{ margin: `30px ${P}px 0`, padding: '20px 24px', borderRadius: 18, background: SAGE, color: CREAM, display: 'flex', alignItems: 'center' }}>
        <div style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: m ? 24 : 28 }}>See one in person</div>
        <div style={{ marginLeft: 'auto', padding: '10px 18px', borderRadius: 99, background: CREAM, color: CHAR, fontWeight: 700, fontSize: 16 }}>Book a visit</div>
      </div>
      <div style={{ padding: `34px ${P}px 40px` }}><Mark on={baked && !fixed ? check : 0} ok={false} t="PHONE · FOOTER ONLY" pad={6} style={{ display: 'inline-block' }}><div style={{ fontSize: m ? 15 : 13, color: '#9A9187' }}>Kora Homes · Mon–Sat 9–5{baked && !fixed ? ' · 01-555-0142' : ''}</div></Mark></div>
    </div>
  );
};

// A phone that shows the top of the page (or a scrolled part of it).
export const KoraPhone = ({ scale = 1, scroll = 0, label = true, dark = false, w = 430, ...p }) => (
  <div style={{ position: 'relative', width: 430 * scale, height: 900 * scale }}>
    {label && <div style={{ position: 'absolute', top: -40 * scale, left: 6, fontFamily: MONO, fontWeight: 700, fontSize: 18 * scale, letterSpacing: '0.2em', color: dark ? 'rgba(255,255,255,.6)' : 'rgba(10,22,40,.5)' }}>EXAMPLE</div>}
    <div style={{ position: 'absolute', inset: 0, borderRadius: 56 * scale, background: '#15130F', boxShadow: '0 50px 110px rgba(20,14,8,.35), 0 0 0 2px rgba(255,255,255,.06) inset' }} />
    <div style={{ position: 'absolute', inset: 12 * scale, borderRadius: 46 * scale, overflow: 'hidden', background: CREAM }}>
      <div style={{ transform: `scale(${(406 * scale) / w}) translateY(${-scroll}px)`, transformOrigin: '0 0' }}><KoraSite w={w} {...p} /></div>
    </div>
    <div style={{ position: 'absolute', top: 24 * scale, left: '50%', width: 110 * scale, height: 30 * scale, marginLeft: -55 * scale, borderRadius: 99, background: '#000' }} />
  </div>
);
