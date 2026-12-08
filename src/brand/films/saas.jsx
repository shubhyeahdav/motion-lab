// SaaS introduction for the free website check: "Noise to clarity" (reference-styles #2) told as ONE continuous
// camera move through a 3D space, no cross-dissolves (each thing turns into the next). Timing from saas.timeline.json
// (audio/mix_saas.py). Approved wording only; the product screen is an illustration and says so.
import React from 'react';
import { AbsoluteFill, Audio, Img, random, spring, staticFile, useCurrentFrame } from 'remotion';
import { Camera, Layer } from '../lib/camera';
import { Finish, ip } from '../lib/fx';
import { QaProbe } from '../lib/qa';
import { C, E, F, FPS, S } from '../lib/theme';
import TL from './saas.timeline.json';

const L = TL.lines;
export const SAAS_DURATION = Math.ceil(TL.total * FPS);
const SIG = '#E43018', SIGL = '#FF6A4D', INK = '#0E0F12', PAPER = '#EEEDE9';
const at = (i, k = 0) => L[i].at + k;
const URL = 'kora-ceramics.example';
const typeStart = L[4].to + 0.1, typeEnd = typeStart + URL.length * 0.05, clickAt = typeEnd + 0.15;
const between = (t, a, b, fade = 0.35) => Math.min(ip(t, [a - fade, a], [0, 1]), ip(t, [b, b + fade], [1, 0]));

// the camera path, keyed to the voice
const KEYS = [
  { t: 0, z: -520, ry: -28, rx: 12, rz: -3 },
  { t: at(1), z: -120, ry: -10, rx: 5, rz: 0, ease: E.out },
  { t: at(2, -0.35), z: -60, ry: -6, rx: 3, rz: 2 },
  { t: at(2, 0.9), z: -160, ry: 180, rx: 8, rz: 0, ease: E.inOut },          // orbit round to the messy back
  { t: at(3, -0.3), z: -220, ry: 186, rx: 6 },
  { t: at(3, 0.6), z: -620, ry: 360, rx: 0, ease: E.inOut },                  // pull back as the pieces gather
  { t: at(4, -0.2), z: -40, ry: 360, y: 0 },
  { t: at(4, 0.6), z: 420, y: -250, rx: 0, ease: E.out },                    // crash zoom into the address field
  { t: clickAt + 0.1, z: 470, y: -250 },
  { t: at(5, 1.6), z: -260, y: 0, rx: 14, ry: 345, ease: E.inOut },          // pull back and tilt over the scan
  { t: at(6, -0.3), z: -200, rx: 10, ry: 375 },
  { t: at(6, 0.8), z: 80, rx: 0, ry: 360, y: 120, ease: E.out },             // push onto the first fix
  { t: at(7, -0.4), z: 70, y: 120 },
  { t: at(7, 0.3), z: 0, y: 0, rx: 0, ry: 360, ease: E.inOut },               // locked off for the honest line
  { t: at(8, -0.3), z: 0 },
  { t: at(8, 0.7), z: -260, rx: -6, ease: E.out },                            // crane back for the end
  { t: TL.total, z: -320, rx: -8 },
];

// the example shop's homepage, front (polished) and back (what's underneath)
const Front = () => (
  <div style={{ position: 'absolute', inset: 0, background: '#FBF8F1', borderRadius: 34, overflow: 'hidden', backfaceVisibility: 'hidden', boxShadow: '0 80px 120px #000c' }}>
    <div style={{ height: 90, background: '#EFE9DC', display: 'flex', alignItems: 'center', padding: '0 44px', gap: 30, fontFamily: F.tech, fontWeight: 700, fontSize: 26, color: '#2b160b', letterSpacing: 4 }}>KORA CERAMICS<span style={{ marginLeft: 'auto', fontSize: 20, letterSpacing: 4, color: '#a58a6a' }}>EXAMPLE SITE</span></div>
    <div style={{ padding: '60px 50px 0', fontFamily: F.cond, fontSize: 120, lineHeight: 1, color: '#2b160b' }}>HANDMADE<br />MUGS</div>
    <div style={{ margin: '40px 50px', height: 420, borderRadius: 26, background: 'radial-gradient(circle at 50% 62%, #b9693a 26%, #e7c9a2 27%, #f1dcc0 60%)' }} />
    <div style={{ margin: '0 50px', height: 96, borderRadius: 60, background: '#2b160b', color: '#fff', fontFamily: F.tech, fontWeight: 700, fontSize: 36, textAlign: 'center', lineHeight: '96px' }}>Shop now</div>
  </div>
);
const Back = () => (
  <div style={{ position: 'absolute', inset: 0, background: '#15171c', borderRadius: 34, overflow: 'hidden', backfaceVisibility: 'hidden', transform: 'rotateY(180deg)', border: '2px solid #ffffff22' }}>
    {Array.from({ length: 16 }, (_, i) => (
      <div key={i} style={{ position: 'absolute', left: 40 + random(`bx${i}`) * 420, top: 60 + i * 62, width: 120 + random(`bw${i}`) * 380, height: 22, borderRadius: 6, border: `2px dashed ${i % 5 === 0 ? SIGL : '#ffffff44'}`, transform: `rotate(${(random(`br${i}`) - 0.5) * 6}deg)` }} />
    ))}
    <div style={{ position: 'absolute', left: 60, top: 420, fontFamily: F.mono, fontSize: 40, color: SIGL }}>?</div>
    <div style={{ position: 'absolute', left: 520, top: 760, fontFamily: F.mono, fontSize: 40, color: SIGL }}>?</div>
  </div>
);

// the check (an illustration of the product, not the real screen)
const Panel = ({ t }) => {
  const typed = URL.slice(0, Math.max(0, Math.floor(ip(t, [typeStart, typeEnd], [0, URL.length], (x) => x))));
  const pressed = t > clickAt && t < clickAt + 0.18;
  const scan = ip(t, [clickAt + 0.2, at(5, 3.2)], [0, 1], E.inOut);
  const done = t > at(5, 3.2);
  const fix = spring({ frame: (t - at(6, 0.1)) * FPS, fps: FPS, config: S.snap });
  return (
    <div style={{ position: 'absolute', left: 150, top: 380, width: 780, height: 1060, borderRadius: 40, background: 'linear-gradient(160deg,#1b1e25,#111318)', border: '2px solid #ffffff1f', boxShadow: `0 90px 140px #000d, 0 0 120px ${SIG}22`, overflow: 'hidden' }}>
      <div style={{ padding: '34px 40px 0', display: 'flex', alignItems: 'center', gap: 14, fontFamily: F.tech, fontWeight: 700, fontSize: 28, color: '#ffffffcc' }}>
        <span style={{ width: 22, height: 22, borderRadius: 12, background: SIG, boxShadow: `0 0 16px ${SIG}` }} />Free website check<span style={{ marginLeft: 'auto', fontSize: 20, letterSpacing: 3, color: '#ffffff66' }}>ILLUSTRATION</span>
      </div>
      <div style={{ margin: '30px 40px 0', height: 110, borderRadius: 26, background: '#0a0b0e', border: `3px solid ${t > typeStart - 0.3 && !done ? SIG : '#ffffff22'}`, display: 'flex', alignItems: 'center', padding: '0 28px', fontFamily: F.mono, fontSize: 38, color: '#fff' }}>
        {typed || <span style={{ color: '#ffffff44' }}>your-website.com</span>}{t > typeStart - 0.3 && t < clickAt && <span style={{ color: SIG, opacity: Math.floor(t * 3) % 2 }}>|</span>}
        <span style={{ marginLeft: 'auto', padding: '16px 30px', borderRadius: 20, background: SIG, fontFamily: F.tech, fontWeight: 700, fontSize: 30, transform: `scale(${pressed ? 0.92 : 1})` }}>Check</span>
      </div>
      {/* the scan: the site in miniature, a line passing over it, a ring filling */}
      <div style={{ position: 'absolute', left: 40, top: 220, width: 420, height: 600, borderRadius: 22, overflow: 'hidden', background: '#FBF8F1', opacity: scan > 0 ? 1 : 0.25 }}>
        <div style={{ height: 50, background: '#EFE9DC' }} />
        <div style={{ margin: '26px 26px 0', fontFamily: F.cond, fontSize: 64, lineHeight: 1, color: '#2b160b' }}>HANDMADE<br />MUGS</div>
        <div style={{ margin: '22px 26px', height: 240, borderRadius: 16, background: 'radial-gradient(circle at 50% 62%, #b9693a 26%, #e7c9a2 27%, #f1dcc0 60%)' }} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: `${scan * 100}%`, height: 8, background: SIG, boxShadow: `0 0 40px 10px ${SIG}aa`, opacity: scan > 0 && scan < 1 ? 1 : 0 }} />
      </div>
      <svg width="240" height="240" style={{ position: 'absolute', left: 500, top: 300 }}>
        <circle cx="120" cy="120" r="96" fill="none" stroke="#ffffff18" strokeWidth="18" />
        <circle cx="120" cy="120" r="96" fill="none" stroke={SIG} strokeWidth="18" strokeLinecap="round" pathLength="1" strokeDasharray={`${scan} 1`} transform="rotate(-90 120 120)" />
        <text x="120" y="135" textAnchor="middle" fill="#fff" style={{ fontFamily: F.tech, fontWeight: 700, fontSize: 40 }}>{done ? '✓' : ''}</text>
      </svg>
      <div style={{ position: 'absolute', left: 480, top: 570, width: 260, textAlign: 'center', fontFamily: F.tech, fontWeight: 700, fontSize: 30, color: '#ffffffaa' }}>{done ? 'Done' : scan > 0 ? 'About a minute' : ''}</div>
      {/* the first thing to fix, in plain words (placeholder lines: the illustration doesn't claim a finding) */}
      <div style={{ position: 'absolute', left: 40, right: 40, top: 850 - (1 - fix) * 200, height: 170, borderRadius: 26, background: PAPER, opacity: Math.max(0, fix), padding: '24px 30px', boxShadow: '0 30px 50px #000a' }}>
        <div style={{ fontFamily: F.cond, fontSize: 50, color: INK }}>FIRST THING TO FIX</div>
        <div style={{ marginTop: 14, height: 20, width: '86%', borderRadius: 10, background: `linear-gradient(90deg, ${SIG}55 ${ip(t, [at(6, 0.8), at(6, 1.6)], [0, 100])}%, #00000018 0)` }} />
        <div style={{ marginTop: 12, height: 20, width: '64%', borderRadius: 10, background: '#00000018' }} />
      </div>
    </div>
  );
};

// fragments: scattered in depth around the page, then drawn into one point that becomes the check
const Fragments = ({ t }) => {
  const show = between(t, at(2, 0.2), at(3, 0.5), 0.5);
  const gather = ip(t, [at(3, -0.5), at(3, 0.35)], [0, 1], E.in);
  if (show <= 0) return null;
  return Array.from({ length: 46 }, (_, i) => {
    const a = random(`fa${i}`) * Math.PI * 2, d = 360 + random(`fd${i}`) * 520, z = (random(`fz${i}`) - 0.5) * 900;
    const x = 540 + Math.cos(a) * d * (1 - gather) - 60, y = 900 + Math.sin(a) * d * 1.3 * (1 - gather) - 10;
    return (
      <Layer key={i} z={z * (1 - gather)} dof={0.4}>
        <div style={{ position: 'absolute', left: x, top: y, width: 60 + random(`fw${i}`) * 100, height: 14, borderRadius: 7, background: i % 4 ? '#ffffff55' : SIGL, opacity: show * (1 - gather * 0.6), transform: `rotate(${a + t}rad) scaleX(${1 - gather})` }} />
      </Layer>
    );
  });
};

const Dot = ({ t }) => {
  const grow = ip(t, [at(3, 0.2), at(3, 0.6)], [0, 1], E.out);
  const out = ip(t, [at(3, 0.55), at(3, 0.9)], [1, 0]);
  if (grow <= 0 || out <= 0) return null;
  return <div style={{ position: 'absolute', left: 540 - 60 * grow, top: 900 - 60 * grow, width: 120 * grow, height: 120 * grow, borderRadius: '50%', background: SIG, boxShadow: `0 0 120px 40px ${SIG}88`, opacity: out }} />;
};

// headline band (2D, above the 3D world), each line on from its first frame
const Head = ({ t, from, to, lines, size = 120, color = '#fff' }) => {
  const o = between(t, from, to, 0.06);   // headlines cut, never overlap
  if (o <= 0) return null;
  const p = spring({ frame: (t - from) * FPS, fps: FPS, config: S.snap });
  return (
    <div style={{ position: 'absolute', left: 30, right: 30, top: 250, textAlign: 'center', fontFamily: F.cond, fontSize: size, lineHeight: 1.02, color, opacity: o, transform: `translateY(${(1 - p) * 30}px)`, textShadow: '0 12px 30px #000c' }}>
      {lines.map((l, i) => <div key={i}>{l}</div>)}
    </div>
  );
};

const Caption = ({ t }) => {
  const l = L.find((x) => t >= x.at - 0.05 && t < x.to + 0.15);
  if (!l || l === L[8]) return null;
  const groups = [];
  l.text.split(/(?<=[.?!,])\s+/).forEach((sent) => { const w = sent.split(' '); for (let i = 0; i < w.length;) { const n = w.length - i <= 6 ? w.length - i : 4; groups.push(w.slice(i, i + n).join(' ')); i += n; } });
  const g = groups[Math.max(0, Math.min(groups.length - 1, Math.floor(((t - l.at) / (l.to - l.at)) * groups.length)))];
  return (
    <div style={{ position: 'absolute', left: 80, right: 80, top: 1350, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: 'rgba(10,11,14,0.86)', borderRadius: 22, padding: '16px 32px', textAlign: 'center', fontFamily: F.tech, fontWeight: 700, fontSize: 48, color: C.white }}>{g}</div>
    </div>
  );
};

const End = ({ t }) => {
  const p = spring({ frame: (t - at(8, -0.1)) * FPS, fps: FPS, config: S.snap });
  if (t < at(8, -0.2)) return null;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(900px 900px at 50% 45%, #1a1d24, #050506 80%)`, opacity: Math.min(1, p * 1.4), transform: `scale(${1.04 - 0.04 * Math.min(1, (t - at(8)) / 5)})` }}>
      <div style={{ position: 'absolute', left: 30, right: 30, top: 300, textAlign: 'center', fontFamily: F.cond, fontSize: 128, lineHeight: 1.02, color: '#fff' }}>SEE IF YOUR<br />WEBSITE IS UP<br /><span style={{ color: SIGL }}>TO STANDARD.</span></div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 820, textAlign: 'center', fontFamily: F.lux, fontStyle: 'italic', fontSize: 64, color: '#ffffffcc' }}>The free website check,</div>
      <div style={{ position: 'absolute', left: 190, top: 930, width: 700, padding: '30px 0', borderRadius: 30, background: SIG, color: '#fff', textAlign: 'center', fontFamily: F.cond, fontSize: 104, transform: `scale(${0.8 + 0.2 * p})`, boxShadow: `0 30px 60px ${SIG}55` }}>the company site</div>
      <div style={{ position: 'absolute', left: 390, top: 1160, width: 300, padding: '14px 0', borderRadius: 18, background: PAPER, display: 'flex', justifyContent: 'center' }}><Img src={staticFile('logo.png')} style={{ width: 260 }} /></div>
    </AbsoluteFill>
  );
};

export const SaasIntro = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const siteOn = Math.max(between(t, -1, at(3, 0.2), 0.3), between(t, at(7, -0.35), at(8, 0.15), 0.3));
  const panelOn = between(t, at(3, 0.5), at(7, -0.4), 0.3);
  const seal = spring({ frame: (t - at(7, 0.6)) * FPS, fps: FPS, config: S.snap });
  const q = spring({ frame: (t - at(1, 0.1)) * FPS, fps: FPS, config: S.snap });
  const handheld = t > at(7, 0) && t < at(8, -0.3) ? 0 : 0.35;   // locked off for the honest line
  return (
    <AbsoluteFill style={{ background: `radial-gradient(1200px 1300px at 50% 46%, #1d2028, ${INK} 70%)` }}>
      <Camera keys={KEYS} handheld={handheld} perspective={1500}>
        {/* a faint floor grid for depth */}
        <Layer z={-900} y={500} rx={78} dof={0.3} opacity={0.5}>
          <div style={{ position: 'absolute', left: -1200, width: 3480, top: 600, height: 2400, backgroundImage: 'linear-gradient(#ffffff10 2px, transparent 2px), linear-gradient(90deg, #ffffff10 2px, transparent 2px)', backgroundSize: '140px 140px' }} />
        </Layer>
        <Fragments t={t} />
        {siteOn > 0 && (
          <Layer z={0} opacity={siteOn} dof={0} style={{ transformStyle: 'preserve-3d' }}>
            <div style={{ position: 'absolute', left: 180, top: 400, width: 720, height: 1060, transformStyle: 'preserve-3d', transform: 'translateY(170px) scale(.84)', transformOrigin: '50% 0' }}>
              <Front /><Back />
              {t > at(7, 0.4) && <div style={{ position: 'absolute', right: -40, top: 150, padding: '18px 30px', borderRadius: 40, background: '#126b45', color: '#fff', fontFamily: F.tech, fontWeight: 700, fontSize: 34, transform: `scale(${seal})`, boxShadow: '0 20px 30px #0008' }}>unchanged</div>}
            </div>
          </Layer>
        )}
        {panelOn > 0 && <Layer z={30} opacity={panelOn} dof={0}><div style={{ position: 'absolute', inset: 0, transform: 'translateY(190px) scale(.84)', transformOrigin: '540px 380px' }}><Panel t={t} /></div></Layer>}
        <Layer z={60} dof={0}><Dot t={t} /></Layer>
        {t > at(1, 0) && t < at(2, 0.2) && (
          <Layer z={120} dof={0}><div style={{ position: 'absolute', left: 800, top: 600, width: 160, height: 160, borderRadius: 95, background: SIG, color: '#fff', fontFamily: F.cond, fontSize: 150, lineHeight: '190px', textAlign: 'center', transform: `scale(${q})`, boxShadow: `0 0 60px ${SIG}aa` }}>?</div></Layer>
        )}
      </Camera>
      <Head t={t} from={0} to={at(1, 0)} lines={['LOOKS', 'FINISHED.']} size={170} />
      <Head t={t} from={at(1, 0)} to={at(2, 0)} lines={['UP TO', <span style={{ color: SIGL }}>STANDARD?</span>]} size={160} />
      <Head t={t} from={at(2, 0)} to={at(3, 0)} lines={['HARD TO TELL', 'FROM OUTSIDE.']} size={120} />
      <Head t={t} from={at(3, 0)} to={at(4, -0.1)} lines={['SO WE MADE', <span style={{ color: SIGL }}>A FREE CHECK.</span>]} size={120} />
      <Head t={t} from={at(5, 1.6)} to={at(6, 0)} lines={['ABOUT', 'A MINUTE.']} size={150} />
      <Head t={t} from={at(6, 0)} to={at(7, -0.3)} lines={['THE FIRST THING TO FIX.']} size={92} />
      <Head t={t} from={at(7, -0.2)} to={at(8, -0.3)} lines={['NOTHING', 'CHANGES.']} size={160} color={PAPER} />
      <End t={t} />
      <Finish />
      <Caption t={t} />
      <Audio src={staticFile('audio/saas.wav')} />
      <QaProbe />
    </AbsoluteFill>
  );
};
