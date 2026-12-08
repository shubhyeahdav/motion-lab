// E1 "The envelope's journey". One enquiry is sent, flies past the inbox and lands in spam; eight months pile up.
// Picture reads audio/e1_mix.py's frames (e1.events.json). Kora Ceramics is a fictional EXAMPLE.
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import { noise2D } from '@remotion/noise';
import TL from './e1.timeline.json';
import EV from './e1.events.json';
import { C, INTER, MONO, EOUT, EIN, ramp, pop, Cam, camAt, Scene, Caption, NightGround, PaperGround, SplitGround, WarmGround } from '../fx/kit.jsx';
import { BlueprintGround, SlateGround, HairlineFrame, Seq, CommentBox, Ghost, At, look, Pic, Env, Folder } from '../fx/ui.jsx';

const S = Object.fromEntries(TL.scenes.map((s) => [s.key, s]));
const useAbs = (base) => useCurrentFrame() + base;
const end = (k) => S[k].from + S[k].dur;

// The enquiry form: every line is live text, so the check can box it.
const FIELDS = [['Name', 'Asha Rai'], ['Email', 'asha@example.com'], ['Message', 'Do you make tableware sets?']];
const Form = ({ press = 0, hl = [0, 0, 0, 0], dark = false }) => {
  const box = (i) => <div style={{ position: 'absolute', inset: '-8px -12px', borderRadius: 12, border: `3px solid ${C.blue}`, background: 'rgba(37,99,235,.08)', clipPath: `inset(0 ${100 - hl[i] * 100}% 0 0)` }} />;
  const tick = (i) => hl[i] > 0.98 && <div style={{ position: 'absolute', right: -26, top: -22, width: 42, height: 42, borderRadius: 99, background: C.green, color: '#fff', fontSize: 26, fontWeight: 900, display: 'grid', placeItems: 'center' }}>✓</div>;
  return (
    <div style={{ position: 'relative', width: 700, height: 760, borderRadius: 30, background: '#fff', boxShadow: '0 40px 90px rgba(10,22,40,.25)', padding: '40px 46px', boxSizing: 'border-box', fontFamily: INTER, color: C.ink }}>
      <div style={{ position: 'absolute', top: -44, left: 0, fontFamily: MONO, fontWeight: 700, fontSize: 20, letterSpacing: '0.18em', color: dark ? 'rgba(255,255,255,.6)' : 'rgba(10,22,40,.5)' }}>EXAMPLE</div>
      <div style={{ fontWeight: 800, fontSize: 26, color: C.blue, marginBottom: 14 }}>Kora Ceramics</div>
      <div style={{ position: 'relative', fontWeight: 900, fontSize: 52, letterSpacing: '-0.03em', marginBottom: 34 }}>{box(0)}<span style={{ position: 'relative' }}>Send an enquiry</span>{tick(0)}</div>
      {FIELDS.map(([k, v], i) => (
        <div key={k} style={{ position: 'relative', marginBottom: 26 }}>
          {box(i + 1)}
          <div style={{ position: 'relative', fontFamily: MONO, fontWeight: 700, fontSize: 18, letterSpacing: '0.14em', color: 'rgba(10,22,40,.45)', marginBottom: 8 }}>{k.toUpperCase()}</div>
          <div style={{ position: 'relative', padding: '14px 18px', borderRadius: 12, border: '2px solid #E2E6EE', fontSize: 28, fontWeight: 600 }}>{v}</div>
          {tick(i + 1)}
        </div>
      ))}
      <div style={{ position: 'absolute', left: 46, right: 46, bottom: 40, height: 84, borderRadius: 99, background: C.blue, color: '#fff', fontSize: 34, fontWeight: 800, display: 'grid', placeItems: 'center', transform: `scale(${1 - 0.07 * press})`, boxShadow: `0 ${16 - 10 * press}px 30px rgba(37,99,235,.35)` }}>Send</div>
    </div>
  );
};
// a pointer, drawn as a small arrow
const Pointer = () => <svg width="56" height="70" viewBox="0 0 28 35"><path d="M2 2 L2 28 L9 21 L14 33 L19 31 L14 19 L24 19 Z" fill="#0A1628" stroke="#fff" strokeWidth="2" strokeLinejoin="round" /></svg>;

// ── 1 HOOK: Send is pressed on frame 6; the form folds into an envelope that lifts off ──
const BTN_Y = 900 + 380 - 40 - 42;
const Hook = () => {
  const F = useAbs(0), E = end('hook');
  const press = ramp(F, 2, EV.press) * (1 - ramp(F, EV.press, EV.press + 8));
  const fold = ramp(F, EV.lift - 16, EV.lift, 0, 1, EIN);
  const rise = ramp(F, EV.lift - 4, EV.lift + 22, 0, 1, EOUT);
  const q = pop(F, EV.did, 30, { damping: 10, stiffness: 150 });
  const keys = [[0, look(560, BTN_Y, 1.75)], [EV.press + 2, look(560, BTN_Y, 1.78)], [EV.press + 30, look(540, 930, 1.0)], [EV.lift - 6, look(540, 900, 1.0)], [EV.lift + 22, look(540, 780, 1.06)], [E - 6, look(540, 760, 1.1)], [E + 10, look(540, 720, 1.6, { ease: EIN })]];
  return (
    <AbsoluteFill>
      <PaperGround />
      <Cam keys={keys} at={F} seed="hook">
        {F >= EV.did - 2 && <At x={770} y={520} r={8} s={0.6 + 0.4 * q} o={Math.min(1, q * 1.5)}><div style={{ fontFamily: INTER, fontWeight: 900, fontSize: 560, lineHeight: 1, color: 'rgba(37,99,235,.16)' }}>?</div></At>}
        {fold < 1 && <At x={540} y={900 - fold * 180} s={1 - fold * 0.7} o={1 - ramp(F, EV.lift - 6, EV.lift)}><Form press={press} /></At>}
        {/* ripple from the button */}
        {F >= EV.press && F < EV.press + 20 && <At x={560} y={BTN_Y}><div style={{ width: 40, height: 40, borderRadius: 99, border: `4px solid ${C.blue}`, transform: `scale(${1 + (F - EV.press) * 0.6})`, opacity: 1 - (F - EV.press) / 20 }} /></At>}
        <At x={600 + ramp(F, 0, EV.press, 60, 0, EOUT)} y={BTN_Y + 30 + ramp(F, 0, EV.press, 40, 0, EOUT)} o={1 - ramp(F, EV.press + 10, EV.press + 18)}><Pointer /></At>
        {F >= EV.lift - 6 && <At x={540} y={880 - rise * 220 + noise2D('env', F / 50, 0) * 10} s={0.5 + 0.5 * ramp(F, EV.lift - 6, EV.lift + 8, 0, 1, EOUT)}><Seq name="envelope-fly" count={36} start={EV.lift - 6} f={F} loop size={760} /></At>}
      </Cam>
    </AbsoluteFill>
  );
};

// ── 2 JOURNEY: at night the envelope flies over the inbox, and drops into spam; the folder shuts ──
const Journey = () => {
  const sc = S.journey, F = useAbs(sc.from - 10), E = end('journey');
  const path = [[sc.from - 10, { x: 540, y: 560, s: 1.0 }], [EV.pass_inbox, { x: 300, y: 790, s: 0.72 }], [EV.lands - 7, { x: 690, y: 860, s: 0.5, ease: EOUT }], [EV.lands, { x: 790, y: 1030, s: 0.24, ease: EIN }]];
  const e = camAt(F, path);
  const shut = pop(F, EV.lands + 2, 30, { damping: 10, stiffness: 200 });
  const inboxGlow = ramp(F, EV.pass_inbox - 14, EV.pass_inbox - 2) * (1 - ramp(F, EV.pass_inbox + 4, EV.pass_inbox + 20));
  const keys = [[sc.from - 10, look(540, 820, 1.0)], [EV.pass_inbox, look(430, 900, 1.04)], [EV.lands + 6, look(760, 1000, 1.25, { ease: EOUT })], [E + 10, look(790, 1040, 1.4)]];
  return (
    <AbsoluteFill>
      <NightGround beam={0.6} />
      <Cam keys={keys} at={F} seed="journey">
        <At x={300} y={1060}><Folder w={300} open={1} glow={0.35 + inboxGlow} label="INBOX" /></At>
        <At x={790} y={1060}><Folder w={300} color="#5A5F6B" back="#3A3E47" open={1 - shut} label="SPAM" labelColor="rgba(255,255,255,.5)" /></At>
        {F < EV.lands + 2 && <At x={e.x} y={e.y + noise2D('j', F / 30, 0) * 8} s={e.s} r={(e.x - 540) * 0.03}><Seq name="envelope-fly" count={36} start={S.hook.from + EV.lift - 6} f={F} loop size={620} /></At>}
      </Cam>
    </AbsoluteFill>
  );
};

// ── 3 MONTHS: inside spam, January to August stack up; the inbox reads 0 ──
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG'], COUNT = [3, 2, 4, 3, 5, 2, 4, 3];
const Months = () => {
  const sc = S.months, F = useAbs(sc.from - 10), E = end('months');
  const step = (EV.months_to - EV.eight) / 7;
  const zero = pop(F, EV.nobody, 30, { damping: 10, stiffness: 170 });
  const stamp = pop(F, EV.nobody + 4, 30, { damping: 8, stiffness: 220 });
  const dimIn = ramp(F, EV.slow - 4, EV.slow + 20);
  const keys = [[sc.from - 10, look(330, 640, 1.2)], [EV.months_to, look(330, 860, 1.0)], [EV.nobody + 6, look(540, 880, 0.95)], [EV.slow - 22, look(560, 880, 0.96)], [EV.slow + 22, look(800, 800, 1.28)], [E + 10, look(800, 800, 1.32)]];
  return (
    <AbsoluteFill>
      <SlateGround />
      <Cam keys={keys} at={F} seed="months">
        <At x={330} y={880}>
          <div style={{ position: 'relative', width: 500, height: 900, borderRadius: 28, background: 'rgba(255,255,255,.06)', border: '1.5px solid rgba(255,255,255,.16)', padding: '30px 34px', boxSizing: 'border-box' }}>
            <div style={{ position: 'absolute', top: -42, left: 0, fontFamily: MONO, fontWeight: 700, fontSize: 20, letterSpacing: '0.18em', color: 'rgba(255,255,255,.5)' }}>EXAMPLE</div>
            <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 40, color: 'rgba(255,255,255,.85)', marginBottom: 26 }}>Spam</div>
            {MONTHS.map((m, k) => {
              const p = ramp(F, EV.eight + k * step - 4, EV.eight + k * step + 6, 0, 1, EOUT);
              return (
                <div key={m} style={{ display: 'flex', alignItems: 'center', gap: 22, height: 90, borderTop: '1px solid rgba(255,255,255,.08)', opacity: p, transform: `translateY(${(1 - p) * -30}px)` }}>
                  <div style={{ width: 80, fontFamily: MONO, fontWeight: 700, fontSize: 26, letterSpacing: '0.12em', color: 'rgba(255,255,255,.6)' }}>{m}</div>
                  <div style={{ display: 'flex', gap: 10 }}>{Array.from({ length: COUNT[k] }).map((_, j) => <Env key={j} w={50} />)}</div>
                </div>
              );
            })}
          </div>
        </At>
        {F >= EV.nobody && <At x={330} y={1190} r={-9} s={2 - stamp} o={Math.min(1, stamp * 2)}><div style={{ padding: '10px 26px', border: `6px solid ${C.red}`, borderRadius: 14, fontFamily: INTER, fontWeight: 900, fontSize: 52, letterSpacing: '0.06em', color: C.red, background: 'rgba(20,10,10,.55)' }}>UNOPENED</div></At>}
        <At x={800} y={800} o={1 - dimIn * 0.15}>
          <div style={{ width: 380, height: 460, borderRadius: 28, background: 'rgba(255,255,255,.92)', boxShadow: '0 40px 90px rgba(0,0,0,.5)', padding: '30px 34px', boxSizing: 'border-box', fontFamily: INTER, color: C.ink, position: 'relative' }}>
            <div style={{ fontWeight: 800, fontSize: 40 }}>Inbox</div>
            <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 18, letterSpacing: '0.14em', color: 'rgba(10,22,40,.45)', marginTop: 8 }}>NEW ENQUIRIES</div>
            <div style={{ position: 'absolute', left: 0, right: 0, top: 150, display: 'flex', justifyContent: 'center', opacity: Math.min(1, zero * 1.5), transform: `scale(${0.5 + 0.5 * zero})` }}><Pic src="num-0-ink" h={240} /></div>
          </div>
        </At>
      </Cam>
    </AbsoluteFill>
  );
};

// ── 4 CHECK: on the blueprint the check reads the page line by line; 145, then 14; then the TEST envelope ──
const Check = () => {
  const sc = S.check, F = useAbs(sc.from - 10), E = end('check');
  const hl = [0, 1, 2, 3].map((k) => ramp(F, EV.read_from + k * 16 - 6, EV.read_from + k * 16 + 6, 0, 1, EOUT));
  const n145 = pop(F, EV.n145, 30, { damping: 11, stiffness: 150 }), n14 = pop(F, EV.n14, 30, { damping: 12, stiffness: 160 });
  const swap = ramp(F, EV.n14 - 6, EV.n14 + 8, 0, 1, EOUT);
  const test = pop(F, EV.test, 30, { damping: 12, stiffness: 140 });
  const slide = ramp(F, EV.test - 10, EV.test + 8, 0, 1, EOUT);
  const beam = ramp(F, EV.read_from - 10, EV.read_from + 64, 0, 1, (t) => t);
  const keys = [[sc.from - 10, look(540, 980, 1.25)], [EV.read_from - 4, look(540, 980, 1.02)], [EV.n145 - 8, look(540, 860, 0.95)], [EV.n14 + 10, look(540, 860, 0.97)], [EV.test - 6, look(560, 930, 0.98)], [EV.test + 10, look(620, 940, 1.04, { ease: EOUT })], [E - 8, look(620, 940, 1.06)], [E + 10, look(620, 940, 1.5, { ease: EIN })]];
  return (
    <AbsoluteFill>
      <BlueprintGround />
      <Cam keys={keys} at={F} seed="check">
        <At x={540 - slide * 140} y={1000} s={0.82 - slide * 0.08}><Form hl={hl} dark /></At>
        {beam > 0 && beam < 1 && <div style={{ position: 'absolute', left: 540 - 330, width: 660, top: 1000 - 310 + beam * 620, height: 4, background: 'rgba(110,155,255,.95)', boxShadow: '0 0 30px 8px rgba(110,155,255,.8)', opacity: Math.sin(beam * Math.PI) }} />}
        {F >= EV.n145 - 2 && <At x={540} y={420 - swap * 60} s={(0.5 + 0.5 * n145) * (1 - swap * 0.4)} o={Math.min(1, n145 * 1.5) * (1 - swap)}><Pic src="num-145-ceramic" h={250} /></At>}
        {F >= EV.n14 - 2 && <At x={540} y={420} s={0.5 + 0.5 * n14} o={Math.min(1, n14 * 1.5)}><Pic src="num-14-ceramic" h={230} /></At>}
        <At x={540} y={560} o={ramp(F, EV.n14 + 6, EV.n14 + 14)}><div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 28, letterSpacing: '0.2em', color: 'rgba(225,235,255,.8)', whiteSpace: 'nowrap' }}>145 CHECKS · 14 QUESTIONS</div></At>
        {F >= EV.test - 2 && <At x={850} y={1060 - (1 - test) * 120} s={0.4 + 0.6 * test} o={Math.min(1, test * 1.5)}>
          <div style={{ position: 'relative' }}>
            <Seq name="envelope-fly" count={36} start={EV.test} f={F} loop size={420} />
            <div style={{ position: 'absolute', left: '50%', top: '78%', transform: 'translateX(-50%) rotate(-6deg)', padding: '8px 22px', borderRadius: 10, border: `4px solid ${C.amber}`, color: C.amber, fontFamily: MONO, fontWeight: 700, fontSize: 34, letterSpacing: '0.2em', background: 'rgba(6,20,51,.6)' }}>TEST</div>
          </div>
        </At>}
      </Cam>
      <HairlineFrame labels={[{ text: 'THE CHECK', pos: { left: 132, top: 170 } }, { text: 'READING THE PAGE', pos: { right: 132, top: 170 } }]} o={ramp(F, sc.from, sc.from + 16)} />
    </AbsoluteFill>
  );
};

// ── 5 SPLIT: one path, two endings. Inbox lights on "working"; spam on "arriving" ──
const Split = () => {
  const sc = S.split, F = useAbs(sc.from - 10), E = end('split');
  const stem = ramp(F, sc.from - 4, EV.working - 8, 0, 1, EOUT);
  const lb = ramp(F, EV.working - 6, EV.working + 14, 0, 1, EOUT), rb = ramp(F, EV.arriving - 6, EV.arriving + 14, 0, 1, EOUT);
  const tick = pop(F, EV.working + 12, 30, { damping: 9, stiffness: 190 }), cross = pop(F, EV.arriving + 12, 30, { damping: 9, stiffness: 190 });
  const keys = [[sc.from - 10, look(540, 1000, 1.0)], [EV.working + 10, look(430, 900, 1.06)], [EV.arriving + 10, look(650, 900, 1.06)], [E + 10, look(540, 900, 1.0)]];
  const P = { stem: 'M540 1340 L540 1000', l: 'M540 1000 C540 840 290 860 290 720', r: 'M540 1000 C540 840 790 860 790 720' };
  const line = (d, p, col) => <path d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} stroke={col} strokeWidth={14} strokeLinecap="round" fill="none" />;
  return (
    <AbsoluteFill>
      <SplitGround />
      <Cam keys={keys} at={F} seed="split">
        <svg width="1080" height="1920" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
          {line(P.stem, stem, '#9AA6BA')}{line(P.l, lb, C.green)}{line(P.r, rb, C.red)}
        </svg>
        <At x={540} y={1340}><div style={{ width: 34, height: 34, borderRadius: 99, background: '#9AA6BA' }} /></At>
        <At x={290} y={560} o={0.4 + 0.6 * lb}><Folder w={240} open={1} glow={lb * 0.4} label="INBOX" labelColor="rgba(10,22,40,.6)" /></At>
        <At x={790} y={560} o={0.4 + 0.6 * rb}><Folder w={240} color="#5A5F6B" back="#3A3E47" open={1 - rb} label="SPAM" labelColor="rgba(255,255,255,.6)" /></At>
        {lb > 0 && lb < 1 && <At x={540 + (290 - 540) * lb} y={1000 - 280 * lb}><Env w={60} /></At>}
        {rb > 0 && rb < 1 && <At x={540 + (790 - 540) * rb} y={1000 - 280 * rb}><Env w={60} /></At>}
        {F >= EV.working + 10 && <At x={400} y={470} s={tick}><Pic src="coin-tick" h={120} /></At>}
        {F >= EV.arriving + 10 && <At x={900} y={470} s={cross}><Pic src="coin-cross" h={120} /></At>}
      </Cam>
    </AbsoluteFill>
  );
};

// ── 6 CTA ──
const Cta = () => {
  const sc = S.cta, F = useAbs(sc.from - 10);
  const box = pop(F, sc.from + 2, 30, { damping: 18, stiffness: 110 });
  const loop = ramp(F, EV.loop_from, TL.frames, 0, 1);
  const keys = [[sc.from - 10, look(540, 840, 1.4)], [EV.reply + 10, look(540, 820, 1.22)], [TL.frames, look(540, 820, 1.16)]];
  return (
    <AbsoluteFill>
      <WarmGround />
      <Cam keys={keys} at={F} drift={0.6} seed="cta">
        <Ghost text="SCAN" f={F} at={EV.scan_letters} top={380} />
        <At x={540} y={900 + (1 - box) * 200} s={0.92 + 0.08 * box} o={box}><CommentBox f={F} letters={EV.scan_letters} reply={EV.reply} /></At>
      </Cam>
      <AbsoluteFill style={{ opacity: loop }}><PaperGround /></AbsoluteFill>
    </AbsoluteFill>
  );
};

const OV = 10;
const PLAN = [
  { key: 'hook', C: Hook, enter: 'none', exit: 'push' },
  { key: 'journey', C: Journey, enter: 'push', exit: 'dark' },
  { key: 'months', C: Months, enter: 'dark', exit: 'none' },
  { key: 'check', C: Check, enter: 'iris', exit: 'push' },
  { key: 'split', C: Split, enter: 'crash', exit: 'whipUp' },
  { key: 'cta', C: Cta, enter: 'whipUp', exit: 'none' },
];
const SKIN = { hook: { dark: false }, journey: { dark: true }, months: { dark: true }, check: { dark: true }, split: { dark: true, blend: 'difference' }, cta: { dark: false } };

export const E1 = () => {
  const f = useCurrentFrame();
  const cur = TL.scenes.find((s) => f >= s.from && f < s.from + s.dur) || TL.scenes[TL.scenes.length - 1];
  const words = TL.scenes.flatMap((s) => s.words);
  const skin = SKIN[cur.key];
  return (
    <AbsoluteFill style={{ background: C.night }}>
      {PLAN.map((p, i) => {
        const s = S[p.key], first = i === 0, last = i === PLAN.length - 1;
        const from = first ? 0 : s.from - OV, dur = s.dur + (first ? 0 : OV) + (last ? 0 : OV);
        return (
          <Sequence key={p.key} from={from} durationInFrames={dur}>
            <Scene dur={s.dur} ov={first ? 0 : OV} enter={p.enter} exit={p.exit}><p.C /></Scene>
          </Sequence>
        );
      })}
      <AbsoluteFill style={{ mixBlendMode: skin.blend || 'normal' }}><Caption words={words} dark={skin.dark} /></AbsoluteFill>
    </AbsoluteFill>
  );
};
