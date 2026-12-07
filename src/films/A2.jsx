// A2 "Two sites. One question." One continuous take in six story scenes.
// Picture reads the frames that audio/a2_mix.py wrote, so every move lands on its sound.
import React from 'react';
import { AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { noise2D } from '@remotion/noise';
import TL from './a2.timeline.json';
import EV from './a2.events.json';
import { C, INTER, MONO, SERIF, EIO, EOUT, EIN, ramp, pop, Cam, Scene, Caption, NightGround, PaperGround, StageGround, GlassGround, SplitGround, WarmGround } from '../fx/kit.jsx';

const S = Object.fromEntries(TL.scenes.map((s) => [s.key, s]));
const useAbs = (base) => useCurrentFrame() + base;

// ── props ──
const PixFilters = () => (
  <svg width="0" height="0" style={{ position: 'absolute' }}>
    {[8, 14, 22].map((n) => (
      <filter key={n} id={`pix${n}`} x="0" y="0">
        <feFlood x={n / 2} y={n / 2} height="2" width="2" />
        <feComposite width={n} height={n} />
        <feTile result="a" />
        <feComposite in="SourceGraphic" in2="a" operator="in" />
        <feMorphology operator="dilate" radius={n / 2} />
      </filter>
    ))}
  </svg>
);

const W = 420, H = 580;
const Example = ({ dark }) => (
  <div style={{ position: 'absolute', top: -42, left: 0, fontFamily: MONO, fontWeight: 700, fontSize: 20, letterSpacing: '0.18em', color: dark ? 'rgba(255,255,255,.55)' : 'rgba(10,22,40,.5)' }}>EXAMPLE</div>
);
// The readable site: every fact is live text, so the scan beam can box each one.
const LINES = [
  { t: 'Garden studios, built in six weeks', size: 40, w: 900 },
  { t: 'From $18,400', size: 34, w: 800 },
  { t: 'Call 01-555-0142', size: 30, w: 700 },
];
const PlainCard = ({ hl = [0, 0, 0], glow = 0, label = true }) => (
  <div style={{ position: 'relative', width: W, height: H, borderRadius: 28, background: '#FFFFFF', boxShadow: `0 40px 80px rgba(10,22,40,.22), 0 0 ${120 * glow}px rgba(255,214,160,${0.7 * glow})`, padding: 34, boxSizing: 'border-box', fontFamily: INTER, color: C.ink }}>
    {label && <Example />}
    <div style={{ display: 'flex', gap: 8, marginBottom: 30 }}>{[0, 1, 2].map((i) => <div key={i} style={{ width: 12, height: 12, borderRadius: 9, background: '#D9DEE7' }} />)}
      <div style={{ marginLeft: 10, flex: 1, height: 14, borderRadius: 9, background: '#EEF1F5' }} /></div>
    <div style={{ fontWeight: 800, fontSize: 24, color: C.blue, marginBottom: 26 }}>Kora Homes</div>
    {LINES.map((l, i) => (
      <div key={i} style={{ position: 'relative', fontSize: l.size, fontWeight: l.w, lineHeight: 1.1, letterSpacing: '-0.02em', marginBottom: 26 }}>
        <div style={{ position: 'absolute', inset: '-8px -12px', borderRadius: 10, border: `3px solid ${C.blue}`, background: 'rgba(37,99,235,.08)', clipPath: `inset(0 ${100 - hl[i] * 100}% 0 0)` }} />
        <span style={{ position: 'relative' }}>{l.t}</span>
        {hl[i] > 0.98 && <div style={{ position: 'absolute', right: -30, top: -26, width: 44, height: 44, borderRadius: 99, background: C.green, color: '#fff', fontSize: 28, fontWeight: 900, display: 'grid', placeItems: 'center' }}>✓</div>}
      </div>
    ))}
    <div style={{ position: 'absolute', left: 34, bottom: 34, padding: '16px 28px', borderRadius: 99, background: C.ink, color: '#fff', fontSize: 24, fontWeight: 700 }}>Book a visit</div>
  </div>
);
// The baked site: a lovely picture with the same facts painted into it. Nothing in it is text.
const BakedCard = ({ pix = 0, dim = 1, label = true }) => {
  const id = pix > 0.66 ? 'pix22' : pix > 0.33 ? 'pix14' : pix > 0.02 ? 'pix8' : null;
  return (
    <div style={{ position: 'relative', width: W, height: H, opacity: dim }}>
      {label && <Example />}
      <div style={{ position: 'absolute', inset: 0, borderRadius: 28, overflow: 'hidden', boxShadow: '0 40px 80px rgba(10,22,40,.25)', filter: id ? `url(#${id})` : 'none' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg,#F7A46B 0%,#E9706A 38%,#7A4C8F 70%,#2B2E5A 100%)' }} />
        <div style={{ position: 'absolute', left: 250, top: 120, width: 120, height: 120, borderRadius: 99, background: 'radial-gradient(#FFE6B0,#FFC46B 60%,rgba(255,196,107,0) 72%)' }} />
        <div style={{ position: 'absolute', left: -40, right: -40, bottom: 0, height: 220, background: '#22203F', clipPath: 'polygon(0 40%, 30% 10%, 55% 35%, 80% 5%, 100% 30%, 100% 100%, 0 100%)' }} />
        <div style={{ position: 'absolute', left: 110, bottom: 70, width: 200, height: 120, background: '#3C3260', clipPath: 'polygon(0 35%, 50% 0, 100% 35%, 100% 100%, 0 100%)' }} />
        <div style={{ position: 'absolute', left: 175, bottom: 90, width: 70, height: 50, background: '#FFCF7A', boxShadow: '0 0 40px #FFCF7A' }} />
        <div style={{ position: 'absolute', left: 30, right: 30, top: 230, fontFamily: SERIF, fontStyle: 'italic', color: '#FFF3E4', textShadow: '0 3px 14px rgba(60,20,60,.6)', transform: 'rotate(-4deg)', filter: 'blur(0.5px)' }}>
          <div style={{ fontSize: 44, lineHeight: 1 }}>Garden studios</div>
          <div style={{ fontSize: 26, opacity: 0.9, marginTop: 8 }}>from $18,400 · 01-555-0142</div>
        </div>
      </div>
    </div>
  );
};
const Hero = ({ src, h, style }) => <Img src={staticFile(`hero/${src}.png`)} style={{ height: h, position: 'absolute', ...style }} />;
// placed in world space, centred on (x, y)
const At = ({ x, y, z = 0, rx = 0, ry = 0, s = 1, o = 1, blur = 0, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) translateZ(${z}px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${s})`, opacity: o, filter: blur ? `blur(${blur}px)` : 'none', transformStyle: 'preserve-3d' }}>{children}</div>
);
// camera that centres world point (x, y) at scale s
const look = (x, y, s, extra = {}) => ({ x: (x - 540) * s, y: (y - 960) * s, s, ...extra });

// ── 1 HOOK: the question is typed into a chat bar at night; two sites rise to meet it ──
const Hook = () => {
  const F = useAbs(0), sc = S.hook, ht = EV.hook_type;
  const n = Math.round(interpolate(F, [ht.from, ht.to], [0, ht.text.length], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const rise = pop(F, EV.cards_rise, 30, { damping: 16, stiffness: 90 });
  const lift = ramp(F, EV.bar_lift - 4, EV.bar_lift + 14, 0, 1, EOUT);
  const keys = [[0, look(540, 900, 1.18)], [EV.bar_lift - 6, look(540, 900, 1.0)], [EV.push - 6, look(540, 980, 1.0)], [sc.dur + 10, look(300, 1080, 1.9, { ease: EIN })]];
  return (
    <AbsoluteFill>
      <NightGround beam={1 - lift * 0.5} />
      <Cam keys={keys} at={F}>
        {/* the two sites rise from the floor, tilted toward each other */}
        <At x={300} y={1080 + (1 - rise) * 900} ry={16} rx={6} s={0.82} o={rise}><PlainCard /></At>
        <At x={790} y={1080 + (1 - rise) * 1000} ry={-16} rx={6} s={0.82} o={rise}><BakedCard /></At>
        {/* chat bar: types the hook, then lifts above the cards */}
        <At x={540} y={interpolate(lift, [0, 1], [880, 560])} s={interpolate(lift, [0, 1], [1, 0.8])}>
          <div style={{ width: 900, padding: '34px 40px', borderRadius: 44, background: 'rgba(255,255,255,.08)', border: '1.5px solid rgba(255,255,255,.22)', backdropFilter: 'blur(18px)', boxShadow: '0 30px 90px rgba(37,99,235,.35), inset 0 1px 0 rgba(255,255,255,.25)', display: 'flex', alignItems: 'center', gap: 24, boxSizing: 'border-box' }}>
            <div style={{ width: 54, height: 54, flex: 'none', borderRadius: 99, background: 'conic-gradient(from 200deg,#6E9BFF,#2563EB,#9AB8FF,#6E9BFF)' }} />
            <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 52, letterSpacing: '-0.03em', color: '#fff', lineHeight: 1.12, flex: 1 }}>
              <span style={{ color: 'rgba(255,255,255,.55)' }}>{ht.text.slice(0, Math.min(n, ht.pre))}</span>{ht.text.slice(ht.pre, Math.max(ht.pre, n))}
              <span style={{ display: 'inline-block', width: 5, height: 52, marginLeft: 6, verticalAlign: -8, background: C.blueLit, opacity: F % 16 < 9 ? 1 : 0 }} />
            </div>
            <div style={{ width: 64, height: 64, flex: 'none', borderRadius: 99, background: n >= ht.text.length ? C.blue : 'rgba(255,255,255,.15)', color: '#fff', fontSize: 34, display: 'grid', placeItems: 'center', fontFamily: INTER, fontWeight: 900 }}>↑</div>
          </div>
        </At>
      </Cam>
    </AbsoluteFill>
  );
};

// ── 2 READ: on paper, a scan beam reads the plain site line by line, then fails on the picture ──
const Read = () => {
  const sc = S.read, F = useAbs(sc.from - 10);
  const [l1, l2, l3] = EV.scan_lines;
  const hl = [ramp(F, l1 - 6, l1 + 4, 0, 1, EOUT), ramp(F, l2 - 6, l2 + 4, 0, 1, EOUT), ramp(F, l3 - 6, l3 + 4, 0, 1, EOUT)];
  const pix = ramp(F, EV.baked_fail - 4, EV.baked_fail + 10, 0, 1, EOUT);
  const vs = pop(F, EV.vs_drop, 30, { damping: 9, stiffness: 170 });
  const keys = [
    [sc.from - 10, look(300, 1000, 1.9)], [sc.from + 14, look(300, 1010, 1.5)], [l1 - 10, look(300, 1000, 1.55)], [l3 + 8, look(300, 1020, 1.5)],
    [EV.dolly_right - 4, look(300, 1020, 1.5)], [EV.dolly_right + 22, look(790, 1020, 1.5, { r: 0.6 })], [EV.pull_back - 2, look(790, 1020, 1.56)],
    [EV.pull_back + 26, look(540, 980, 1.0)], [sc.from + sc.dur + 10, look(540, 990, 0.96)],
  ];
  // beam sweeps the left card while it reads, then the right card while it fails
  const beamL = ramp(F, l1 - 14, l3 + 16, 0, 1, (t) => t), beamR = ramp(F, EV.dolly_right + 30, EV.baked_fail, 0, 1, (t) => t);
  const beam = (x, t, col) => t > 0 && t < 1 && <div style={{ position: 'absolute', left: x - W / 2 - 30, width: W + 60, top: 960 - H / 2 + t * H, height: 4, background: col, boxShadow: `0 0 30px 8px ${col}`, opacity: Math.sin(t * Math.PI) }} />;
  return (
    <AbsoluteFill>
      <PaperGround />
      <Cam keys={keys} at={F} seed="read">
        {/* type behind the objects, at half depth */}
        <div style={{ position: 'absolute', left: -200, right: -200, top: 500, textAlign: 'center', fontFamily: INTER, fontWeight: 900, fontSize: 360, letterSpacing: '-0.06em', color: 'rgba(37,99,235,.09)', transform: `translateX(${(F - sc.from) * -0.4}px)` }}>READS</div>
        <At x={300} y={960} ry={4}><PlainCard hl={hl} /></At>
        <At x={790} y={960} ry={-4}><BakedCard pix={pix} /></At>
        {beam(300, beamL, 'rgba(37,99,235,.9)')}
        {beam(790, beamR, 'rgba(228,48,24,.85)')}
        {pix > 0.5 && <At x={790} y={960} s={0.6 + 0.4 * pix}><div style={{ fontFamily: INTER, fontWeight: 900, fontSize: 200, color: C.red, textShadow: '6px 0 rgba(0,180,255,.6), -6px 0 rgba(255,0,80,.6)', transform: `translateX(${noise2D('q', F / 3, 0) * 8 * (F < EV.baked_fail + 16)}px)` }}>?</div></At>}
        {F >= EV.vs_drop - 4 && <At x={545} y={960 - (1 - vs) * 500} s={0.4 + 0.6 * vs} r={0}><Hero src="vs-badge" h={240} style={{ left: -122, top: -120 }} /></At>}
      </Cam>
    </AbsoluteFill>
  );
};

// ── 3 NAMED: lights out, then a key light finds the winner; the other one is left in the dark ──
const Named = () => {
  const sc = S.named, F = useAbs(sc.from - 10);
  const one = pop(F, EV.named, 30, { damping: 10, stiffness: 160 });
  const dimR = ramp(F, EV.skipped - 4, EV.skipped + 18, 0, 1, EOUT);
  const glitch = F >= EV.unreadable && F < EV.unreadable + 22;
  const tick = pop(F, EV.named + 8), cross = pop(F, EV.skipped);
  const shrink = ramp(F, sc.from + sc.dur - 18, sc.from + sc.dur + 4, 0, 1, EIN); // card collapses to the dot that opens the check
  const keys = [[sc.from - 10, look(540, 1000, 1.1)], [EV.named + 10, look(470, 980, 1.18)], [EV.skipped - 6, look(470, 980, 1.18)], [EV.skipped + 20, look(560, 990, 1.1, { r: -0.5 })], [EV.unreadable + 6, look(590, 990, 1.14)], [sc.from + sc.dur - 18, look(540, 960, 1.0)], [sc.from + sc.dur + 10, look(540, 960, 1.0)]];
  return (
    <AbsoluteFill>
      <StageGround key1={ramp(F, sc.from - 4, EV.named, 0.15, 1)} key2={0.25 * (1 - dimR)} lx={330} />
      <Cam keys={keys} at={F} seed="named">
        <At x={300} y={1010} s={1 - shrink * 0.98} o={1 - shrink * 0.2}><div style={{ borderRadius: interpolate(shrink, [0, 1], [28, 300]), overflow: 'hidden' }}><PlainCard glow={ramp(F, EV.named - 2, EV.named + 10)} label={false} /></div></At>
        <At x={790} y={1010} z={-260 * dimR} s={1 - 0.12 * dimR} o={(1 - 0.82 * dimR) * (1 - shrink)} blur={dimR * 3}><BakedCard label={false} /></At>
        {/* the scoreboard: 1 to 0, landing on "named" */}
        <At x={300} y={560 - (1 - one) * 120} s={0.6 + 0.4 * one} o={Math.min(1, one * 1.5) * (1 - shrink)}><Hero src="num-1-ceramic" h={260} style={{ left: -78, top: -130 }} /></At>
        <At x={790} y={560} o={ramp(F, EV.named + 4, EV.named + 14) * (1 - dimR * 0.6) * (1 - shrink)}><Hero src="num-0-ink" h={260} style={{ left: -104, top: -130 }} /></At>
        <At x={470} y={760} s={tick} o={1 - shrink}><Hero src="coin-tick" h={130} style={{ left: -66, top: -65 }} /></At>
        <At x={960} y={760} s={cross} o={1 - shrink}><Hero src="coin-cross" h={130} style={{ left: -66, top: -65 }} /></At>
        {glitch && <At x={790} y={1010} r={0}>{['rgba(0,200,255,.7)', 'rgba(255,0,90,.7)', '#fff'].map((c, i) => (
          <div key={i} style={{ position: i ? 'absolute' : 'relative', left: 0, top: 0, fontFamily: MONO, fontWeight: 700, fontSize: 64, letterSpacing: '0.04em', color: c, whiteSpace: 'nowrap', transform: `translate(${(i - 1) * noise2D('u' + i, F, 0) * 14}px, ${noise2D('v' + i, F, 1) * 4}px)`, clipPath: `inset(${(F * 7 + i * 20) % 50}% 0 ${(F * 3) % 30}% 0)` }}>UNREADABLE</div>
        ))}</At>}
      </Cam>
    </AbsoluteFill>
  );
};

// ── 4 CHECK: the dot opens into a ring of 14 lights; 145, then 14, then a minute sweeps round ──
const RING = { x: 540, y: 800, r: 330 };
const Check = () => {
  const sc = S.check, F = useAbs(sc.from - 10);
  const grow = ramp(F, sc.from - 4, EV.ring_from + 6, 0, 1, EOUT);
  const n145 = pop(F, EV.n145, 30, { damping: 11, stiffness: 150 }), n14 = pop(F, EV.n14, 30, { damping: 12, stiffness: 160 });
  const swap = ramp(F, EV.n14 - 6, EV.n14 + 8, 0, 1, EOUT);
  const sweep = ramp(F, EV.minute - 6, EV.minute + 36, 0, 360, EIO);
  const split = ramp(F, EV.which_side - 4, EV.which_side + 16, 0, 1, EOUT);
  const keys = [[sc.from - 10, look(540, 820, 1.25)], [EV.n145 - 8, look(540, 840, 1.05)], [EV.n145 + 2, look(540, 840, 1.12, { ease: EOUT })], [EV.minute, look(540, 860, 1.0)], [EV.which_side + 10, look(540, 860, 0.94)], [sc.from + sc.dur + 10, look(540, 860, 1.4, { ease: EIN })]];
  const seg = 360 / 14;
  const arc = (i, r) => {
    const a0 = (i * seg + 2 - 90) * Math.PI / 180, a1 = ((i + 1) * seg - 2 - 90) * Math.PI / 180;
    return `M ${RING.x + r * Math.cos(a0)} ${RING.y + r * Math.sin(a0)} A ${r} ${r} 0 0 1 ${RING.x + r * Math.cos(a1)} ${RING.y + r * Math.sin(a1)}`;
  };
  return (
    <AbsoluteFill>
      <GlassGround />
      <Cam keys={keys} at={F} seed="check">
        <svg width="1080" height="1920" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
          <defs><filter id="glow"><feGaussianBlur stdDeviation="7" /><feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs>
          {Array.from({ length: 14 }).map((_, i) => {
            const on = F >= EV.ring_ticks[i];
            const dx = (i < 7 ? 1 : -1) * split * 60; // the ring parts into two sides
            return <path key={i} d={arc(i, RING.r * grow)} transform={`translate(${dx} 0)`} stroke={on ? C.blueLit : 'rgba(255,255,255,.14)'} strokeWidth={on ? 22 : 16} strokeLinecap="round" fill="none" filter={on ? 'url(#glow)' : undefined} opacity={grow} />;
          })}
          {sweep > 0 && sweep < 360 && <line x1={RING.x} y1={RING.y} x2={RING.x + (RING.r - 40) * Math.sin(sweep * Math.PI / 180)} y2={RING.y - (RING.r - 40) * Math.cos(sweep * Math.PI / 180)} stroke={C.amber} strokeWidth="8" strokeLinecap="round" filter="url(#glow)" />}
        </svg>
        {grow < 0.9 && <div style={{ position: 'absolute', left: RING.x - 30, top: RING.y - 30, width: 60, height: 60, borderRadius: 99, background: '#fff', opacity: 1 - grow, boxShadow: '0 0 60px #9AB8FF' }} />}
        <At x={540} y={RING.y - 30 - swap * 150} s={(0.5 + 0.5 * n145) * (1 - swap * 0.5)} o={Math.min(1, n145 * 1.4) * (1 - split)}><Hero src="num-145-ceramic" h={230} style={{ left: -224, top: -115 }} /></At>
        <At x={540} y={RING.y + 118 - swap * 90} o={ramp(F, EV.n145 + 4, EV.n145 + 12) * (1 - swap) * (1 - split)}><div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, letterSpacing: '0.2em', color: 'rgba(255,255,255,.7)' }}>CHECKS</div></At>
        <At x={540} y={RING.y + 60} s={0.5 + 0.5 * n14} o={Math.min(1, n14 * 1.4) * (1 - split)}><Hero src="num-14-ceramic" h={200} style={{ left: -138, top: -100 }} /></At>
        <At x={540} y={RING.y + 190} o={ramp(F, EV.n14 + 6, EV.n14 + 14) * (1 - split)}><div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, letterSpacing: '0.2em', color: 'rgba(255,255,255,.7)', whiteSpace: 'nowrap' }}>QUESTIONS · ~1 MIN</div></At>
        {/* which side: the two halves are labelled by what they hold */}
        <At x={540 - 200 * split} y={RING.y} o={split}><div style={{ width: 22, height: 22, borderRadius: 99, background: '#fff', boxShadow: '0 0 40px #fff' }} /></At>
        <At x={540 + 200 * split} y={RING.y} o={split * 0.35}><div style={{ width: 22, height: 22, borderRadius: 99, background: '#fff' }} /></At>
      </Cam>
    </AbsoluteFill>
  );
};

// ── 5 SIDE: crash out onto a split world; the lit side gets named ──
const Side = () => {
  const sc = S.side, F = useAbs(sc.from - 10);
  const stamp = pop(F, EV.side_named, 30, { damping: 8, stiffness: 200 });
  const keys = [[sc.from - 10, look(540, 980, 1.0)], [EV.side_named - 4, look(500, 980, 1.06)], [EV.side_named + 4, look(470, 970, 1.1, { ease: EOUT })], [sc.from + sc.dur + 10, look(470, 960, 1.12)]];
  return (
    <AbsoluteFill>
      <SplitGround />
      <Cam keys={keys} at={F} seed="side">
        <At x={290} y={980} ry={6} s={0.9}><PlainCard glow={stamp * 0.6} label={false} /></At>
        <At x={810} y={980} ry={-6} s={0.86} o={0.4} blur={2}><BakedCard label={false} /></At>
        {F >= EV.side_named - 2 && <At x={300} y={700} s={2.2 - 1.2 * stamp} r={0}><div style={{ transform: 'rotate(-8deg)', padding: '14px 34px', border: `7px solid ${C.green}`, borderRadius: 18, fontFamily: INTER, fontWeight: 900, fontSize: 76, letterSpacing: '0.04em', color: C.green, background: 'rgba(255,255,255,.85)', opacity: Math.min(1, stamp * 2) }}>NAMED</div></At>}
      </Cam>
    </AbsoluteFill>
  );
};

// ── 6 CTA: a comment box; SCAN is typed letter by letter and answered. Longest, calmest beat. ──
const Cta = () => {
  const sc = S.cta, F = useAbs(sc.from - 10);
  const box = pop(F, sc.from + 2, 30, { damping: 18, stiffness: 110 });
  const typed = EV.scan_letters.filter((f) => F >= f).length;
  const sent = F >= EV.reply - 6, reply = pop(F, EV.reply, 30, { damping: 14, stiffness: 140 });
  const loop = ramp(F, EV.loop_from, TL.frames, 0, 1, EIO);
  const keys = [[sc.from - 10, look(540, 840, 1.4)], [EV.reply + 10, look(540, 820, 1.22)], [TL.frames, look(540, 820, 1.16)]];
  return (
    <AbsoluteFill>
      <WarmGround />
      <Cam keys={keys} at={F} drift={0.6} seed="cta">
        {/* SCAN sits behind the box in big type, letters arriving with the typing */}
        <div style={{ position: 'absolute', left: 0, right: 0, top: 380, textAlign: 'center', fontFamily: INTER, fontWeight: 900, fontSize: 250, letterSpacing: '-0.04em', color: 'rgba(37,99,235,.14)' }}>
          {'SCAN'.split('').map((ch, i) => <span key={i} style={{ display: 'inline-block', opacity: ramp(F, EV.scan_letters[i] - 2, EV.scan_letters[i] + 6), transform: `translateY(${(1 - ramp(F, EV.scan_letters[i] - 2, EV.scan_letters[i] + 8, 0, 1, EOUT)) * 60}px)` }}>{ch}</span>)}
        </div>
        <At x={540} y={900 + (1 - box) * 200} s={0.92 + 0.08 * box} o={box}>
          <div style={{ width: 880, borderRadius: 40, background: 'rgba(255,255,255,.9)', boxShadow: '0 50px 120px rgba(60,40,20,.25)', padding: '34px 40px 40px', boxSizing: 'border-box', fontFamily: INTER, color: C.ink }}>
            <div style={{ textAlign: 'center', fontWeight: 800, fontSize: 30, marginBottom: 30 }}>Comments</div>
            <div style={{ display: 'flex', gap: 20, alignItems: 'center', opacity: 0.45, filter: 'blur(3px)', marginBottom: 30 }}>
              <div style={{ width: 64, height: 64, borderRadius: 99, background: '#D7CFC2' }} /><div style={{ flex: 1 }}><div style={{ width: '40%', height: 16, borderRadius: 9, background: '#CFC6B8', marginBottom: 12 }} /><div style={{ width: '75%', height: 16, borderRadius: 9, background: '#E2DBD0' }} /></div>
            </div>
            {sent && <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start', marginBottom: 30, transform: `translateY(${(1 - reply) * 30}px)`, opacity: Math.min(1, reply * 1.6) }}>
              <div style={{ width: 64, height: 64, flex: 'none', borderRadius: 99, background: 'conic-gradient(from 200deg,#6E9BFF,#2563EB,#9AB8FF,#6E9BFF)' }} />
              <div><div style={{ fontWeight: 800, fontSize: 26, marginBottom: 6 }}>the check</div><div style={{ fontWeight: 500, fontSize: 32 }}>Sent. It takes about a minute.</div></div>
            </div>}
            <div style={{ display: 'flex', alignItems: 'center', gap: 20, padding: '20px 24px', borderRadius: 99, border: '2px solid #E4DDD2', background: '#fff' }}>
              <div style={{ width: 56, height: 56, borderRadius: 99, background: 'linear-gradient(135deg,#FFB38A,#F0806A)' }} />
              <div style={{ flex: 1, fontWeight: 900, fontSize: 52, letterSpacing: '0.08em' }}>
                {typed ? 'SCAN'.slice(0, typed) : <span style={{ fontWeight: 500, fontSize: 32, letterSpacing: 0, color: '#A39B8E' }}>Add a comment…</span>}
                {!sent && typed > 0 && <span style={{ display: 'inline-block', width: 4, height: 48, marginLeft: 6, verticalAlign: -6, background: C.blue, opacity: F % 16 < 9 ? 1 : 0 }} />}
              </div>
              <div style={{ fontWeight: 800, fontSize: 30, color: typed === 4 ? C.blue : '#C9C1B4' }}>Post</div>
            </div>
          </div>
        </At>
      </Cam>
      {/* loop seam: the end returns to the hook's night */}
      <AbsoluteFill style={{ opacity: loop }}><NightGround /></AbsoluteFill>
    </AbsoluteFill>
  );
};

// ── assembly ──
const OV = 10;
const PLAN = [
  { key: 'hook', C: Hook, enter: 'none', exit: 'push' },
  { key: 'read', C: Read, enter: 'push', exit: 'dark' },
  { key: 'named', C: Named, enter: 'dark', exit: 'none' },
  { key: 'check', C: Check, enter: 'iris', exit: 'push' },
  { key: 'side', C: Side, enter: 'crash', exit: 'whipUp' },
  { key: 'cta', C: Cta, enter: 'whipUp', exit: 'none' },
];
// caption skin per scene: the hook's words are already typed in the chat bar, so the caption starts at "Two"
const SKIN = { hook: { dark: true }, read: { dark: false }, named: { dark: true }, check: { dark: true }, side: { dark: true, blend: 'difference' }, cta: { dark: false } };

export const A2 = () => {
  const f = useCurrentFrame();
  const cur = TL.scenes.find((s) => f >= s.from && f < s.from + s.dur) || TL.scenes[TL.scenes.length - 1];
  const words = TL.scenes.flatMap((s) => s.words).filter((w) => w.f >= EV.cards_rise);
  const skin = SKIN[cur.key];
  return (
    <AbsoluteFill style={{ background: C.night }}>
      <PixFilters />
      {PLAN.map((p, i) => {
        const s = S[p.key], first = i === 0, last = i === PLAN.length - 1;
        const from = first ? 0 : s.from - OV, dur = s.dur + (first ? 0 : OV) + (last ? 0 : OV);
        return (
          <Sequence key={p.key} from={from} durationInFrames={dur}>
            <Scene dur={s.dur} ov={first ? 0 : OV} enter={p.enter} exit={p.exit}><p.C /></Scene>
          </Sequence>
        );
      })}
      <AbsoluteFill style={{ mixBlendMode: skin.blend || 'normal' }}>
        <Caption words={words} dark={skin.dark} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
