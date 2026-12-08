// X-Ray: a SaaS launch-style promo for the check. One page, seen twice: as customers see it, and as the check
// sees it. Picture reads audio/xray_mix.py's frames (xray.events.json); the score drops on 145.
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import TL from './xray.timeline.json';
import EV from './xray.events.json';
import { C, INTER, MONO, SERIF, EOUT, EIN, ramp, pop, Cam, Scene, Caption, PaperGround, GlassGround, WarmGround } from '../fx/kit.jsx';
import { HairlineFrame, Seq, CommentBox, At, look, Pic } from '../fx/ui.jsx';
import { StudioGround, AuroraGround, BrowserChrome, SitePage, PAGE, KeyRow, swing } from '../fx/promo.jsx';

const S = Object.fromEntries(TL.scenes.map((s) => [s.key, s]));
const useAbs = (base) => useCurrentFrame() + base;
const end = (k) => S[k].from + S[k].dur;
const Example = ({ dark = true }) => <div style={{ position: 'absolute', top: -40, left: 6, fontFamily: MONO, fontWeight: 700, fontSize: 19, letterSpacing: '0.18em', color: dark ? 'rgba(255,255,255,.55)' : 'rgba(10,22,40,.5)' }}>EXAMPLE</div>;

// ── 1+2 X-RAY and RUN: the page in a glass browser; a scan bar turns it into structure; the address is typed;
// the page explodes into its layers while 145 checks light up ──
const Page = () => {
  const F = useAbs(0), E = end('run');
  const rise = pop(F, 2, 30, { damping: 16, stiffness: 80 });
  const bar = ramp(F, EV.xray, EV.sees + 4, 0, PAGE.h + 20, (t) => t);
  const u = EV.url, typed = ramp(F, u.from, u.to, 0, 1, (t) => t);
  const flash = ramp(F, EV.enter - 1, EV.enter + 2) * (1 - ramp(F, EV.enter + 2, EV.enter + 10));
  const ex = ramp(F, EV.enter + 2, EV.enter + 30, 0, 1, EOUT);
  const lit = Math.round(ramp(F, EV.enter + 8, EV.n145, 0, 145, (t) => t));
  const n145 = pop(F, EV.n145, 30, { damping: 10, stiffness: 160 });
  const pill = pop(F, EV.minute, 30, { damping: 13, stiffness: 160 });
  const ring = ramp(F, EV.minute - 2, E, 0, 1, (t) => t);
  const keys = [[0, look(540, 800, 1.08)], [EV.xray - 6, look(540, 790, 1.0)], [EV.sees + 6, look(540, 780, 1.06, { ease: EOUT })],
    [EV.paste - 6, look(540, 780, 1.04)], [EV.paste + 6, look(540, 560, 1.32)], [EV.enter, look(540, 560, 1.34)],
    [EV.enter + 22, look(540, 820, 0.92)], [EV.n145 + 10, look(540, 800, 0.98)], [E - 8, look(540, 790, 1.02)], [E + 10, look(540, 760, 1.6, { ease: EIN })]];
  const flat = 1 - ex;
  return (
    <AbsoluteFill>
      <StudioGround />
      <Cam keys={keys} at={F} drift={0.4} seed="page">
        <At x={540} y={790 + (1 - rise) * 700} ry={-10 * flat} rx={6 * flat} o={Math.min(1, rise * 1.4)}>
          <div style={{ position: 'relative' }}>
            <Example />
            {/* the browser chrome fades as the page leaves it */}
            <div style={{ position: 'absolute', inset: 0, opacity: 1 - ramp(F, EV.enter + 2, EV.enter + 12) }}>
              <BrowserChrome w={PAGE.w + 20} url={u.text} typed={typed}><div style={{ width: PAGE.w, height: PAGE.h }} /></BrowserChrome>
            </div>
            <div style={{ position: 'relative', left: 10, top: 56, width: PAGE.w, height: PAGE.h, transformStyle: 'preserve-3d', perspective: 2400 }}>
              {/* customers' view, under the bar */}
              {F < EV.sees + 6 && <div style={{ position: 'absolute', inset: 0, clipPath: `inset(${bar}px 0 0 0)` }}><SitePage xr={0} /></div>}
              {/* the check's view, above the bar; after the enter, the X-ray page explodes */}
              <div style={{ position: 'absolute', inset: 0, clipPath: F < EV.sees + 6 ? `inset(0 0 ${PAGE.h - bar}px 0)` : 'none', transformStyle: 'preserve-3d' }}>
                <SitePage xr={1} bar={F < EV.enter ? bar : undefined} lit={lit} explode={ex} rx={52 * ex} rz={-32 * ex} sep={80} />
              </div>
              {bar > 0 && bar < PAGE.h + 10 && <div style={{ position: 'absolute', left: -30, right: -30, top: bar - 3, height: 6, borderRadius: 3, background: '#BFD6FF', boxShadow: '0 0 40px 12px rgba(110,155,255,.85)' }} />}
              <div style={{ position: 'absolute', inset: 0, background: '#fff', opacity: flash * 0.7, borderRadius: 18 }} />
            </div>
          </div>
        </At>
        {/* the count is the hero: type, not a 3D toy. It runs with the checks and settles on 145 with the drop */}
        <At x={540} y={250} s={1 + 0.05 * (1 - ramp(F, EV.n145, EV.n145 + 12, 0, 1, EOUT)) * (F >= EV.n145 ? 1 : 0)} o={ramp(F, EV.enter + 8, EV.enter + 16)}>
          <div style={{ fontFamily: INTER, fontWeight: 900, fontSize: 210, lineHeight: 1, letterSpacing: '-0.05em', fontVariantNumeric: 'tabular-nums', backgroundImage: F >= EV.n145 ? 'linear-gradient(180deg,#FFFFFF 30%,#BFD3FF)' : 'linear-gradient(180deg,rgba(255,255,255,.55),rgba(191,211,255,.35))', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>{lit}</div>
        </At>
        <At x={540} y={410} o={ramp(F, EV.n145 + 6, EV.n145 + 14)}><div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 28, letterSpacing: '0.22em', color: 'rgba(207,224,255,.8)' }}>CHECKS</div></At>
        {F >= EV.minute - 2 && <At x={540} y={1200 - (1 - pill) * 60} s={0.7 + 0.3 * pill} o={Math.min(1, pill * 1.5)}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '14px 30px 14px 18px', borderRadius: 99, background: 'rgba(255,255,255,.1)', border: '1.5px solid rgba(255,255,255,.3)', backdropFilter: 'blur(10px)' }}>
            <svg width="44" height="44" viewBox="0 0 44 44"><circle cx="22" cy="22" r="17" fill="none" stroke="rgba(255,255,255,.2)" strokeWidth="5" /><circle cx="22" cy="22" r="17" fill="none" stroke={C.amber} strokeWidth="5" strokeLinecap="round" strokeDasharray={`${107 * ring} 107`} transform="rotate(-90 22 22)" /></svg>
            <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 40, color: '#fff', whiteSpace: 'nowrap' }}>About a minute</div>
          </div>
        </At>}
      </Cam>
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(5,6,10,0) 62%, rgba(5,6,10,.82) 78%, rgba(5,6,10,.82) 90%, rgba(5,6,10,0) 100%)', opacity: ramp(F, EV.paste - 8, EV.paste) * (1 - ramp(F, EV.enter + 12, EV.enter + 24)) }} />
      <HairlineFrame labels={[{ text: 'THE CHECK', pos: { left: 132, top: 170 } }, { text: F < EV.xray ? 'WHAT CUSTOMERS SEE' : 'WHAT THE CHECK SEES', pos: { right: 132, top: 170 } }]} o={ramp(F, 10, 26)} />
    </AbsoluteFill>
  );
};

// ── 3+4 QUESTIONS and FIX: fourteen cards fan out; one flips to a plain-English answer; then one card is the fix ──
const R = 780, PIV = { x: 540, y: 1560 }, PICK = 6;
const QS = ['Can people find your phone number?', 'Can AI read your prices?'];
const Card = ({ i, children, back, flip = 0, w = 300, h = 420, glow = 0 }) => (
  <div style={{ position: 'relative', width: w, height: h, transformStyle: 'preserve-3d', transform: `rotateY(${flip * 180}deg)` }}>
    <div style={{ position: 'absolute', inset: 0, borderRadius: 26, background: 'linear-gradient(160deg,#FFFFFF,#E9EEF8)', boxShadow: `0 30px 70px rgba(0,0,20,.45), 0 0 ${80 * glow}px rgba(255,194,75,${glow})`, backfaceVisibility: 'hidden', padding: 26, boxSizing: 'border-box', fontFamily: INTER, color: C.ink }}>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 20, letterSpacing: '0.16em', color: C.blue }}>Q{String(i + 1).padStart(2, '0')}</div>
      {children}
    </div>
    <div style={{ position: 'absolute', inset: 0, borderRadius: 26, background: '#fff', boxShadow: '0 30px 70px rgba(0,0,20,.45)', backfaceVisibility: 'hidden', transform: 'rotateY(180deg)', padding: 30, boxSizing: 'border-box', fontFamily: INTER, color: C.ink }}>{back}</div>
  </div>
);
const Questions = () => {
  const sc = S.questions, F = useAbs(sc.from - 10), E = end('fix');
  const flip = ramp(F, EV.plain - 6, EV.plain + 8, 0, 1, EOUT);
  const lift = ramp(F, EV.plain - 14, EV.plain - 2, 0, 1, EOUT);
  const away = (i) => ramp(F, EV.one - 6 + Math.abs(i - PICK) * 1.2, EV.one + 10 + Math.abs(i - PICK) * 1.2, 0, 1, EIN);
  const fx = pop(F, EV.one + 2, 30, { damping: 14, stiffness: 120 });
  const stamp = pop(F, EV.fixfirst + 1, 30, { damping: 8, stiffness: 220 });
  const keys = [[sc.from - 10, look(540, 900, 1.15)], [EV.fan + 18, look(540, 880, 1.0)], [EV.plain - 8, look(540, 820, 1.04)], [EV.plain + 12, look(540, 780, 1.12, { ease: EOUT })],
    [EV.one, look(540, 800, 1.0)], [EV.fixfirst + 8, look(540, 800, 1.06, { ease: EOUT })], [E + 10, look(540, 800, 1.5, { ease: EIN })]];
  return (
    <AbsoluteFill>
      <AuroraGround />
      <Cam keys={keys} at={F} drift={0.4} seed="q">
        {[...Array.from({ length: 14 }).keys()].filter((i) => i !== PICK).concat([PICK]).map((i) => {
          const a = -42 + i * (84 / 13), p = ramp(F, EV.fan - 4 + i * 1.4, EV.fan + 14 + i * 1.4, 0, 1, EOUT);
          const ang = a * p, rad = (ang * Math.PI) / 180;
          let x = PIV.x + R * Math.sin(rad), y = PIV.y - R * Math.cos(rad) + (1 - p) * 300, r = ang, s = 1;
          const pick = i === PICK;
          if (pick) { x = x + (540 - x) * lift; y = y + (760 - y) * lift; r = r * (1 - lift); s = 1 + 0.55 * lift; }
          const gone = pick ? ramp(F, EV.one - 6, EV.one + 6, 0, 1, EIN) : away(i);
          return (
            <At key={i} x={x - (pick ? gone * 420 : 0)} y={y + (pick ? 0 : gone * 1400)} r={r} s={s * (pick ? 1 - gone * 0.3 : 1)} o={Math.min(1, p * 2) * (1 - gone)} blur={gone * 8}>
              <Card i={i} flip={pick ? flip : 0} back={<>
                <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 15, letterSpacing: '0.16em', color: C.green, marginBottom: 14 }}>EXAMPLE ANSWER</div>
                <div style={{ fontWeight: 800, fontSize: 27, lineHeight: 1.15, marginBottom: 18 }}>{QS[0]}</div>
                <div style={{ fontWeight: 600, fontSize: 24, lineHeight: 1.25, color: '#334' }}>Yes. It's on every page, as text.</div>
              </>}>
                <div style={{ marginTop: 22 }}>{[0.9, 0.7, 0.8].map((k, j) => <div key={j} style={{ height: 12, width: `${k * 100}%`, borderRadius: 8, background: '#D5DCE8', marginBottom: 12 }} />)}</div>
                <div style={{ position: 'absolute', left: 26, bottom: 26, width: 38, height: 38, borderRadius: 99, background: i % 4 === 1 ? 'rgba(228,48,24,.85)' : 'rgba(32,178,122,.85)' }} />
              </Card>
            </At>
          );
        })}
        {/* the fix: one card comes forward, amber, and gets stamped */}
        {F >= EV.one - 2 && <At x={540} y={820} s={1.45 * (0.6 + 0.4 * fx)} o={Math.min(1, fx * 1.5)}>
          <div style={{ position: 'relative' }}>
            <Example />
            <Card i={1} glow={0.6 * fx} back={null}>
              <div style={{ fontWeight: 800, fontSize: 26, lineHeight: 1.15, margin: '18px 0 14px' }}>{QS[1]}</div>
              <div style={{ fontWeight: 600, fontSize: 21, lineHeight: 1.3, color: '#334' }}>Not yet. The prices are inside a picture, so AI and search can't read them.</div>
            </Card>
            {F >= EV.fixfirst - 1 && <div style={{ position: 'absolute', right: -40, top: -36, transform: `rotate(6deg) scale(${1.25 - 0.25 * stamp})`, opacity: Math.min(1, stamp * 2), padding: '8px 18px', borderRadius: 12, background: C.amber, color: C.ink, fontFamily: MONO, fontWeight: 700, fontSize: 24, letterSpacing: '0.14em', boxShadow: '0 12px 30px rgba(255,194,75,.5)' }}>FIX FIRST</div>}
          </div>
        </At>}
      </Cam>
    </AbsoluteFill>
  );
};

// ── 5 PRICE: on paper, a swing tag drops in on its string; "agreed first" is written under it; the loop spins ──
const Price = () => {
  const sc = S.price, F = useAbs(sc.from - 10), E = end('price');
  const ag = ramp(F, EV.agreed - 2, EV.agreed + 14, 0, 1, EOUT);
  const lp = ramp(F, EV.again - 8, EV.again, 0, 1, EOUT);
  const keys = [[sc.from - 10, look(540, 760, 1.1)], [EV.tag + 10, look(540, 760, 1.0)], [EV.agreed + 10, look(540, 820, 1.0)], [EV.again + 4, look(540, 900, 1.02)], [E + 10, look(540, 900, 1.04)]];
  return (
    <AbsoluteFill>
      <PaperGround />
      <Cam keys={keys} at={F} drift={0.4} seed="price">
        {F >= EV.tag - 10 && <At x={540} y={560}><Seq name="tag-drop" count={24} start={EV.tag - 9} f={F} size={780} style={{ filter: 'brightness(1.1) sepia(.12)' }} /></At>}
        <At x={540} y={1060} o={ag}>
          <div style={{ textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontWeight: 500, fontSize: 64, color: C.ink, clipPath: `inset(0 ${100 - ag * 100}% 0 0)` }}>a fixed price, <span style={{ fontWeight: 700, color: C.blue }}>agreed first</span></div>
        </At>
        {F >= EV.again - 4 && <At x={540} y={1250} s={0.9 + 0.1 * lp} o={lp}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Seq name="loop-once" count={28} start={EV.again - 6} f={F} size={200} />
            <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 34, letterSpacing: '0.2em', color: C.ink }}>RUN IT AGAIN</div>
          </div>
        </At>}
      </Cam>
    </AbsoluteFill>
  );
};

// ── 6 PROOF: two numbers count up and settle on the word; a mask lifts each one into place ──
const Num = ({ f, at, n }) => {
  const p = ramp(f, at - 12, at, 0, 1, EOUT), v = Math.round(n * ramp(f, at - 12, at, 0, 1, (t) => 1 - (1 - t) ** 3));
  return (
    <div style={{ overflow: 'hidden', padding: '10px 20px' }}>
      <div style={{ transform: `translateY(${(1 - p) * 110}%)`, fontFamily: INTER, fontWeight: 900, fontSize: 280, lineHeight: 1, letterSpacing: '-0.05em', fontVariantNumeric: 'tabular-nums', backgroundImage: 'linear-gradient(180deg,#FFFFFF 35%,#BFD3FF)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>{v}+</div>
    </div>
  );
};
const Proof = () => {
  const sc = S.proof, F = useAbs(sc.from - 10), E = end('proof');
  const a = pop(F, EV.n25, 30, { damping: 10, stiffness: 160 }), b = pop(F, EV.n13, 30, { damping: 10, stiffness: 160 });
  const keys = [[sc.from - 10, look(420, 700, 1.15)], [EV.n25 + 10, look(440, 760, 1.05)], [EV.n13 - 4, look(560, 880, 1.02)], [EV.n13 + 10, look(600, 900, 1.06, { ease: EOUT })], [E + 10, look(540, 820, 1.6, { ease: EIN })]];
  const lab = (t, f) => <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 34, letterSpacing: '0.26em', color: 'rgba(225,235,255,.85)', opacity: ramp(F, f + 4, f + 12) }}>{t}</div>;
  return (
    <AbsoluteFill>
      <GlassGround />
      <Cam keys={keys} at={F} drift={0.4} seed="proof">
        <At x={400} y={660}><Num f={F} at={EV.n25} n={25} /></At>
        <At x={400} y={850}>{lab('COMPANIES', EV.n25)}</At>
        <At x={680} y={1040}><Num f={F} at={EV.n13} n={13} /></At>
        <At x={680} y={1230}>{lab('PARTNERS', EV.n13)}</At>
      </Cam>
    </AbsoluteFill>
  );
};

// ── 7 CTA: four 3D keys press S, C, A, N; the comment goes out and is answered; back to the studio ──
const Cta = () => {
  const sc = S.cta, F = useAbs(sc.from - 10);
  const box = pop(F, EV.scan_letters[3] + 4, 30, { damping: 16, stiffness: 120 });
  const loop = ramp(F, EV.loop_from, TL.frames, 0, 1);
  const keys = [[sc.from - 10, look(540, 760, 1.25)], [EV.scan_letters[3] + 6, look(540, 860, 1.05)], [TL.frames, look(540, 860, 1.0)]];
  return (
    <AbsoluteFill>
      <WarmGround />
      <Cam keys={keys} at={F} drift={0.3} seed="cta">
        <At x={540} y={650} o={ramp(F, sc.from - 2, sc.from + 10)} s={0.96 + 0.04 * ramp(F, sc.from - 2, sc.from + 14, 0, 1, EOUT)}><Seq name="key-row" count={24} start={EV.scan_letters[0] - 3} f={F} size={980} style={{ height: 466, WebkitMaskImage: 'linear-gradient(90deg, transparent 0%, #000 6%, #000 94%, transparent 100%), linear-gradient(180deg, transparent 0%, #000 16%, #000 62%, transparent 92%)', maskImage: 'linear-gradient(90deg, transparent 0%, #000 6%, #000 94%, transparent 100%), linear-gradient(180deg, transparent 0%, #000 16%, #000 62%, transparent 92%)', WebkitMaskComposite: 'source-in', maskComposite: 'intersect' }} /></At>
        {F >= EV.scan_letters[3] && <At x={540} y={1080 + (1 - box) * 160} s={0.84} o={Math.min(1, box * 1.5)}>
          <CommentBox f={F} letters={EV.scan_letters} reply={EV.reply} replyText="Sent. Free, about a minute." />
        </At>}
      </Cam>
      <AbsoluteFill style={{ opacity: loop }}><StudioGround /></AbsoluteFill>
    </AbsoluteFill>
  );
};

const OV = 10;
const PLAN = [
  { keys: ['hook', 'run'], C: Page, enter: 'none', exit: 'push' },
  { keys: ['questions', 'fix'], C: Questions, enter: 'push', exit: 'push' },
  { keys: ['price'], C: Price, enter: 'crash', exit: 'whipUp' },
  { keys: ['proof'], C: Proof, enter: 'whipUp', exit: 'push' },
  { keys: ['cta'], C: Cta, enter: 'crash', exit: 'none' },
];
const SKIN = { hook: { dark: true }, run: { dark: true }, questions: { dark: true }, fix: { dark: true }, price: { dark: false }, proof: { dark: true }, cta: { dark: false } };
const SAY = { 'Twenty-five': '25+', Thirteen: '13+' };

export const XRay = () => {
  const f = useCurrentFrame();
  const cur = TL.scenes.find((s) => f >= s.from && f < s.from + s.dur) || TL.scenes[TL.scenes.length - 1];
  const words = TL.scenes.flatMap((s) => s.words).filter((w) => w.w !== 'plus').map((w) => ({ ...w, w: SAY[w.w] || w.w }));
  const skin = SKIN[cur.key];
  return (
    <AbsoluteFill style={{ background: '#05060A' }}>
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
