// D3 "The sorting room". 145 tiles on a drafting table, sorted into 14 columns, folded into one fix.
// Picture reads audio/d3_mix.py's frames (d3.events.json), so every move lands on its sound.
import React from 'react';
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame } from 'remotion';
import { noise2D } from '@remotion/noise';
import TL from './d3.timeline.json';
import EV from './d3.events.json';
import { C, INTER, MONO, EOUT, EIN, ramp, pop, Cam, Scene, Caption, StageGround, GlassGround, SplitGround, WarmGround } from '../fx/kit.jsx';
import { BlueprintGround, HairlineFrame, Seq, CommentBox, ScanCta, At, look, Pic } from '../fx/ui.jsx';

const S = Object.fromEntries(TL.scenes.map((s) => [s.key, s]));
const useAbs = (base) => useCurrentFrame() + base;
const end = (k) => S[k].from + S[k].dur;
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
const lerp = (a, b, t) => a + (b - a) * t;

// ── 1+2 TABLE: the question, 145 tiles wave in, one lights; then they sort into 14 columns ──
const N = 145, ANS = 66;
const GRID = (i) => ({ x: 144 + (i % 12) * 72, y: 452 + Math.floor(i / 12) * 72 });
const COL = (i) => ({ c: i % 14, r: Math.floor(i / 14), x: 137 + (i % 14) * 62, y: 1250 - Math.floor(i / 14) * 40 });
const Table = () => {
  const F = useAbs(0), q = EV.q, E = end('sort');
  const n = Math.round(interpolate(F, [q.from, q.to], [0, q.text.length], clamp));
  const s145 = pop(F, EV.n145, 30, { damping: 11, stiffness: 150 }), out145 = ramp(F, EV.answer - 10, EV.answer + 2, 0, 1, EIN);
  const dim = ramp(F, EV.n145 - 4, EV.n145 + 6) * (1 - ramp(F, EV.answer - 8, EV.answer + 4));
  const lit = ramp(F, EV.answer - 2, EV.answer + 6, 0, 1, EOUT) * (1 - ramp(F, EV.sort - 2, EV.sort + 10));
  const s14 = pop(F, EV.n14, 30, { damping: 12, stiffness: 160 });
  const c1 = ramp(F, EV.q1 - 2, EV.q1 + 8, 0, 1, EOUT), c2 = ramp(F, EV.q2 - 2, EV.q2 + 8, 0, 1, EOUT);
  const keys = [[0, look(540, 470, 1.4)], [q.to + 4, look(540, 620, 1.15)], [EV.n145 - 4, look(540, 860, 0.97)], [EV.answer - 6, look(540, 860, 1.0)],
    [EV.answer + 10, look(576, 812, 1.45, { ease: EOUT })], [EV.sort - 6, look(576, 812, 1.38)], [EV.sort + 18, look(540, 880, 1.0)],
    [EV.q1 - 4, look(540, 900, 1.0)], [EV.q1 + 8, look(320, 1040, 1.3)], [EV.q2 - 4, look(330, 1040, 1.3)], [EV.q2 + 10, look(790, 1040, 1.3)], [E - 10, look(740, 1030, 1.24)], [E + 10, look(620, 1000, 1.05)]];
  return (
    <AbsoluteFill>
      <BlueprintGround />
      <Cam keys={keys} at={F} seed="table">
        {/* the question is the subject: typed first, it stays at the head of the table */}
        <At x={540} y={290} o={1 - ramp(F, EV.sort - 8, EV.sort + 4)}>
          <div style={{ width: 960, textAlign: 'center', fontFamily: INTER, fontWeight: 900, fontSize: 84, letterSpacing: '-0.035em', lineHeight: 1.05, color: '#fff' }}>
            {q.text.slice(0, n)}<span style={{ display: 'inline-block', width: 6, height: 74, marginLeft: 6, verticalAlign: -8, background: C.amber, opacity: F < q.to + 30 && F % 16 < 9 ? 1 : 0 }} />
          </div>
        </At>
        {Array.from({ length: N }).map((_, i) => {
          const g = GRID(i), c = COL(i);
          const d = Math.hypot(g.x - 540, g.y - 884) / 26;
          const w = ramp(F, EV.tiles_from + d, EV.tiles_from + d + 10, 0, 1, EOUT);
          const p = ramp(F, EV.sort - 4 + c.c * 1.0 + c.r * 0.7, EV.sort + 16 + c.c * 1.0 + c.r * 0.7, 0, 1, EOUT);
          const x = lerp(g.x, c.x, p), y = lerp(g.y, c.y, p) - (1 - w) * 40, tw = lerp(58, 54, p), th = lerp(58, 32, p);
          const isA = i === ANS, first = c.c === 0 && c1 > 0, blind = c.c === 13 && c2 > 0;
          let bg = 'rgba(200,225,255,.14)', bd = '1.5px solid rgba(200,225,255,.5)', sh = 'none';
          if (isA && lit > 0) { bg = `rgba(255,194,75,${0.2 + 0.8 * lit})`; sh = `0 0 ${60 * lit}px rgba(255,194,75,${lit})`; bd = `1.5px solid rgba(255,220,150,${0.5 + 0.5 * lit})`; }
          if (first) { bg = `rgba(110,155,255,${0.14 + 0.8 * c1})`; sh = `0 0 ${30 * c1}px rgba(110,155,255,.8)`; }
          if (blind) { bg = 'transparent'; bd = `1.5px dashed rgba(200,225,255,${0.5 + 0.3 * c2})`; }
          return <div key={i} style={{ position: 'absolute', left: x - tw / 2, top: y - th / 2, width: tw, height: th, borderRadius: 8, background: bg, border: bd, boxShadow: sh, boxSizing: 'border-box', opacity: w * (isA ? 1 : 1 - dim * 0.7), transform: `scale(${0.6 + 0.4 * w})` }} />;
        })}
        {/* 145 lands on the table, then gives way to the one tile */}
        {F >= EV.n145 - 2 && out145 < 1 && <At x={540} y={884} s={(0.5 + 0.5 * s145) * (1 - out145)} o={Math.min(1, s145 * 1.5)}><Pic src="num-145-ceramic" h={300} /></At>}
        {/* 14 heads the columns; each column wears a number */}
        {Array.from({ length: 14 }).map((_, k) => <div key={k} style={{ position: 'absolute', left: 137 + k * 62 - 30, width: 60, top: 1290, textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 19, color: 'rgba(200,225,255,.6)', opacity: ramp(F, EV.n14 + k, EV.n14 + k + 8) }}>{k + 1}</div>)}
        <At x={137} y={780 - (1 - c1) * 30} o={c1}><div style={{ padding: '10px 20px', borderRadius: 99, background: C.blue, color: '#fff', fontFamily: MONO, fontWeight: 700, fontSize: 24, letterSpacing: '0.14em', whiteSpace: 'nowrap', transform: 'translateX(60px)' }}>FIX FIRST</div></At>
        <At x={943} y={820 - (1 - c2) * 30} o={c2}><div style={{ padding: '10px 20px', borderRadius: 99, border: '2px dashed rgba(200,225,255,.8)', color: 'rgba(225,235,255,.95)', fontFamily: MONO, fontWeight: 700, fontSize: 24, letterSpacing: '0.14em', whiteSpace: 'nowrap', transform: 'translateX(-110px)' }}>COULDN'T CHECK</div></At>
      </Cam>
      {/* rev 3: 14 is screen-fixed at the head of the frame, so it stays centred while the camera tracks the columns */}
      {F >= EV.n14 - 2 && <At x={540} y={420 - (1 - s14) * 60} s={0.5 + 0.5 * s14} o={Math.min(1, s14 * 1.5) * (1 - ramp(F, E - 14, E, 0, 1))}><Pic src="num-14-ceramic" h={190} /></At>}
      <HairlineFrame labels={[{ text: 'SHEET 01', pos: { left: 132, top: 170 } }, { text: '145 → 14 → 1', pos: { right: 132, top: 170 } }]} o={ramp(F, 20, 40)} />
    </AbsoluteFill>
  );
};

// ── 3 ONE: a hundred-line list scrolls, folds flat into one tile, and the tile turns into the 1 ──
const One = () => {
  const sc = S.one, F = useAbs(sc.from - 10), E = end('one');
  const scroll = interpolate(F, [sc.from - 10, EV.fold + 6], [0, 4300], clamp);
  const fold = ramp(F, EV.fold, EV.fold + 16, 0, 1, EIN);
  const tile = ramp(F, EV.fold + 12, EV.fold + 18) * (1 - ramp(F, EV.one_fix - 24, EV.one_fix - 18));
  const oneStart = EV.one_fix - 22, one = pop(F, oneStart, 30, { damping: 14, stiffness: 120 });
  const label = ramp(F, EV.one_fix + 2, EV.one_fix + 12, 0, 1, EOUT);
  const keys = [[sc.from - 10, look(540, 860, 1.0)], [EV.fold - 4, look(540, 860, 1.02)], [EV.fold + 16, look(540, 860, 1.35)], [EV.one_fix - 6, look(540, 840, 1.05)],
    [EV.one_fix + 6, look(540, 840, 1.12, { ease: EOUT })], [EV.losing - 4, look(540, 900, 1.0)], [E - 12, look(540, 900, 1.0)], [E + 10, look(540, 820, 1.7, { ease: EIN })]];
  return (
    <AbsoluteFill>
      <StageGround key1={ramp(F, oneStart, EV.one_fix, 0.12, 1)} key2={0.15 * (1 - fold)} lx={540} />
      <Cam keys={keys} at={F} seed="one">
        {fold < 1 && <At x={540} y={860}>
          <div style={{ width: 640, height: 900, borderRadius: 26, background: '#F4EEE3', overflow: 'hidden', boxShadow: '0 40px 90px rgba(0,0,0,.5)', transform: `scale(${1 - fold * 0.88}, ${1 - fold * 0.93})`, opacity: 1 - ramp(F, EV.fold + 12, EV.fold + 17) }}>
            <div style={{ transform: `translateY(${-scroll}px)`, padding: '30px 40px' }}>
              {Array.from({ length: 100 }).map((_, k) => (
                <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 22, height: 50 }}>
                  <div style={{ width: 60, fontFamily: MONO, fontWeight: 700, fontSize: 22, color: 'rgba(10,22,40,.45)' }}>{String(k + 1).padStart(3, '0')}</div>
                  <div style={{ height: 12, borderRadius: 9, width: 180 + ((k * 97) % 260), background: 'rgba(10,22,40,.16)' }} />
                  <div style={{ marginLeft: 'auto', width: 16, height: 16, borderRadius: 9, background: k % 3 ? 'rgba(228,48,24,.55)' : 'rgba(10,22,40,.2)' }} />
                </div>
              ))}
            </div>
          </div>
        </At>}
        {tile > 0 && <At x={540} y={860} ry={ramp(F, EV.one_fix - 26, EV.one_fix - 18, 0, 90, EIN)}><div style={{ width: 76, height: 76, borderRadius: 12, background: C.amber, boxShadow: '0 0 60px rgba(255,194,75,.9)', opacity: tile }} /></At>}
        {F >= oneStart && <At x={540} y={830} s={0.4 + 0.6 * one} o={Math.min(1, one * 2)}><Seq name="one-turn" count={48} start={oneStart} f={F} size={820} /></At>}
        <At x={540} y={1240 - (1 - label) * 30} o={label}><div style={{ padding: '12px 26px', borderRadius: 99, background: C.blue, color: '#fff', fontFamily: MONO, fontWeight: 700, fontSize: 26, letterSpacing: '0.16em' }}>FIX FIRST</div></At>
        {/* twelve customers; on "losing", three of them leave */}
        {Array.from({ length: 12 }).map((_, k) => {
          const gone = [2, 6, 9].includes(k), t = gone ? ramp(F, EV.losing - 2 + k, EV.losing + 34 + k, 0, 1, EIN) : 0;
          const red = gone ? ramp(F, EV.losing - 2, EV.losing + 6) : 0;
          return <div key={k} style={{ position: 'absolute', left: 540 - 6 * 58 + k * 58 + 29 - 14 + t * 700, top: 1330 - 14 + noise2D('c' + k, F / 40, 0) * 2 - t * 60, width: 28, height: 28, borderRadius: 99, background: red ? C.red : 'rgba(255,230,190,.8)', opacity: ramp(F, EV.one_fix + 8 + k, EV.one_fix + 14 + k) * (1 - t) }} />;
        })}
      </Cam>
    </AbsoluteFill>
  );
};

// ── 4 MINUTE: a timer ring sweeps once; three chips land on the three words ──
const Minute = () => {
  const sc = S.minute, F = useAbs(sc.from - 10), E = end('minute');
  const sweep = ramp(F, EV.sweep_from, EV.sweep_from + 54, 0, 1, (t) => t);
  const R = 250, L = 2 * Math.PI * R;
  const chips = ['Free', 'Plain English', 'About a minute'];
  const keys = [[sc.from - 10, look(540, 800, 1.2)], [EV.chips[0] + 6, look(540, 860, 1.0)], [E - 8, look(540, 900, 0.98)], [E + 10, look(540, 900, 1.5, { ease: EIN })]];
  return (
    <AbsoluteFill>
      <GlassGround />
      <Cam keys={keys} at={F} seed="minute">
        <svg width="1080" height="1920" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
          <defs><filter id="mglow"><feGaussianBlur stdDeviation="8" /><feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs>
          {Array.from({ length: 60 }).map((_, k) => { const a = (k / 60) * Math.PI * 2, r1 = k % 5 ? R + 30 : R + 22; return <line key={k} x1={540 + Math.sin(a) * r1} y1={700 - Math.cos(a) * r1} x2={540 + Math.sin(a) * (R + 44)} y2={700 - Math.cos(a) * (R + 44)} stroke="rgba(200,220,255,.4)" strokeWidth={k % 5 ? 2 : 4} />; })}
          <circle cx={540} cy={700} r={R} fill="none" stroke="rgba(255,255,255,.12)" strokeWidth={18} />
          <circle cx={540} cy={700} r={R} fill="none" stroke={C.amber} strokeWidth={18} strokeLinecap="round" strokeDasharray={`${L * sweep} ${L}`} transform="rotate(-90 540 700)" filter="url(#mglow)" />
          <circle cx={540 + Math.sin(sweep * Math.PI * 2) * R} cy={700 - Math.cos(sweep * Math.PI * 2) * R} r={16} fill="#fff" opacity={sweep > 0 && sweep < 1 ? 1 : 0} filter="url(#mglow)" />
        </svg>
        <At x={540} y={700} o={ramp(F, sc.from - 4, sc.from + 8)}><div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 34, letterSpacing: '0.2em', color: 'rgba(255,255,255,.8)', textAlign: 'center', lineHeight: 1.4 }}>THE<br />CHECK</div></At>
        {chips.map((t, k) => { const p = pop(F, EV.chips[k], 30, { damping: 11, stiffness: 170 }); return F >= EV.chips[k] - 2 && (
          <At key={k} x={540} y={1060 + k * 90 - (1 - p) * 40} s={0.7 + 0.3 * p} o={Math.min(1, p * 1.6)}>
            <div style={{ padding: '14px 34px', borderRadius: 99, background: k === 2 ? C.amber : 'rgba(255,255,255,.12)', border: '1.5px solid rgba(255,255,255,.3)', color: k === 2 ? C.ink : '#fff', fontFamily: INTER, fontWeight: 800, fontSize: 40, whiteSpace: 'nowrap' }}>{t}</div>
          </At>); })}
      </Cam>
    </AbsoluteFill>
  );
};

// ── 5 KEPT: tiles rain onto the seam; on "kept" half slide into the light, on "lost" half slide into the dark ──
const Kept = () => {
  const sc = S.kept, F = useAbs(sc.from - 10), E = end('kept');
  const knows = pop(F, EV.knows, 30, { damping: 9, stiffness: 180 });
  const keys = [[sc.from - 10, look(540, 900, 1.0)], [EV.kept - 4, look(540, 900, 1.0)], [EV.kept + 12, look(420, 960, 1.08)], [EV.lost + 12, look(660, 960, 1.08)], [EV.knows + 8, look(540, 880, 1.0)], [E + 10, look(540, 880, 1.0)]];
  return (
    <AbsoluteFill>
      <SplitGround />
      <Cam keys={keys} at={F} seed="kept">
        {Array.from({ length: 24 }).map((_, i) => {
          const fall = ramp(F, S.kept.from + 4 + i * 1.3, S.kept.from + 18 + i * 1.3, 0, 1, EOUT);
          const left = i % 2 === 0, k = Math.floor(i / 2);
          const go = left ? ramp(F, EV.kept - 2 + k * 1.2, EV.kept + 12 + k * 1.2, 0, 1, EOUT) : ramp(F, EV.lost - 2 + k * 1.2, EV.lost + 12 + k * 1.2, 0, 1, EOUT);
          const x0 = 540 + ((i % 6) - 2.5) * 62, y0 = 640 + Math.floor(i / 6) * 62;
          const x1 = (left ? 175 : 705) + (k % 4) * 70, y1 = 1240 - Math.floor(k / 4) * 70;
          const x = lerp(x0, x1, go), y = lerp(-200, y0, fall) + (y1 - y0) * go - Math.sin(go * Math.PI) * 120;
          const col = go > 0.5 ? (left ? C.green : C.red) : '#9AA6BA';
          return <div key={i} style={{ position: 'absolute', left: x - 27, top: y - 27, width: 54, height: 54, borderRadius: 10, background: col, boxShadow: '0 10px 24px rgba(0,0,0,.25)', transform: `rotate(${(1 - fall) * 40 + Math.sin(go * Math.PI) * (left ? -20 : 20)}deg)` }} />;
        })}
        <At x={280} y={1000 - (1 - ramp(F, EV.kept, EV.kept + 10, 0, 1, EOUT)) * 30} o={ramp(F, EV.kept, EV.kept + 8)}><div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 40, letterSpacing: '0.24em', color: C.green }}>KEPT</div></At>
        <At x={810} y={1000 - (1 - ramp(F, EV.lost, EV.lost + 10, 0, 1, EOUT)) * 30} o={ramp(F, EV.lost, EV.lost + 8)}><div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 40, letterSpacing: '0.24em', color: C.red }}>LOST</div></At>
        {F >= EV.knows - 2 && <At x={540} y={420 - (1 - knows) * 200} s={0.4 + 0.6 * knows}><Pic src="num-145-ceramic" h={200} /></At>}
      </Cam>
    </AbsoluteFill>
  );
};

// ── 6 CTA: SCAN typed into a comment and answered; the end returns to the blueprint ──
const Cta = () => {
  const sc = S.cta, F = useAbs(sc.from - 10);
  const box = pop(F, sc.from + 2, 30, { damping: 18, stiffness: 110 });
  const loop = ramp(F, EV.loop_from, TL.frames, 0, 1);
  const keys = [[sc.from - 10, look(540, 760, 1.25)], [EV.scan_letters[3] + 6, look(540, 860, 1.05)], [TL.frames, look(540, 860, 1.0)]];
  return (
    <AbsoluteFill>
      <WarmGround />
      <Cam keys={keys} at={F} drift={0.3} seed="cta">
        <ScanCta f={F} from={sc.from} letters={EV.scan_letters} reply={EV.reply} ease={(x) => pop(x, EV.scan_letters[3] + 4, 30, { damping: 16, stiffness: 120 })} />
      </Cam>
      <AbsoluteFill style={{ opacity: loop }}><BlueprintGround /></AbsoluteFill>
    </AbsoluteFill>
  );
};

// ── assembly ──
const OV = 10;
const PLAN = [
  { keys: ['hook', 'sort'], C: Table, enter: 'none', exit: 'dark' },
  { keys: ['one'], C: One, enter: 'dark', exit: 'push' },
  { keys: ['minute'], C: Minute, enter: 'iris', exit: 'push' },
  { keys: ['kept'], C: Kept, enter: 'crash', exit: 'whipUp' },
  { keys: ['cta'], C: Cta, enter: 'whipUp', exit: 'none' },
];
const SKIN = { hook: { dark: true }, sort: { dark: true }, one: { dark: true }, minute: { dark: true }, kept: { dark: true, blend: 'difference' }, cta: { dark: false } };

export const D3 = () => {
  const f = useCurrentFrame();
  const cur = TL.scenes.find((s) => f >= s.from && f < s.from + s.dur) || TL.scenes[TL.scenes.length - 1];
  const words = TL.scenes.flatMap((s) => s.words).filter((w) => w.f >= EV.n145); // the question is typed on screen
  const skin = SKIN[cur.key];
  return (
    <AbsoluteFill style={{ background: C.night }}>
      {PLAN.map((p, i) => {
        const a = S[p.keys[0]].from, b = end(p.keys[p.keys.length - 1]), first = i === 0, last = i === PLAN.length - 1;
        const from = first ? 0 : a - OV, dur = b - a + (first ? 0 : OV) + (last ? 0 : OV);
        return (
          <Sequence key={i} from={from} durationInFrames={dur}>
            <Scene dur={b - a} ov={first ? 0 : OV} enter={p.enter} exit={p.exit}><p.C /></Scene>
          </Sequence>
        );
      })}
      <AbsoluteFill style={{ mixBlendMode: skin.blend || 'normal' }}><Caption words={words} dark={skin.dark} /></AbsoluteFill>
    </AbsoluteFill>
  );
};
