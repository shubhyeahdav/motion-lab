// In This Town (Kora Ceramics). Picture: real camera moves rendered in Blender (tools/anim_town.py). Times come from the
// measured voice (town.timeline.json). Type is cast, not decorated: sans = the voice, serif italic = a shop's own name
// (the lettering on the signs), mono = the starter title. One text carrier per beat: headline in the sky or caption below.
import React from 'react';
import { AbsoluteFill, Audio, Easing, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame } from 'remotion';
import { QaProbe } from '../lib/qa';
import { E, F, FPS } from '../lib/theme';
import TL from './town.timeline.json';

export const TOWN_DURATION = Math.round(TL.total * FPS);
const INK = '#0A1628', CREAM = '#F7F2E9', WARM = '#FFD9A0', COLD = '#B9CBDD';
const P = TL.phrases, CUTS = TL.cuts, [FR0, FR1] = TL.frost;
const X = 104;                                                 // one left edge for headline, caption and label
const ramp = (t, a, b, e = E.out) => interpolate(t, [a, b], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e });

// onset of each word inside a measured phrase, shared out by word length
const onsets = ({ at, to }, words) => {
  const w = words.map((x) => x.replace(/[^a-z+]/gi, '').length + 1.6), sum = w.reduce((a, b) => a + b, 0);
  let s = 0; return w.map((v) => { const o = at + ((to - at) * s) / sum; s += v; return o; });
};
// a word rises out of its own line box as it is said. *word* = serif name, `word` = mono
const Line = ({ t, phrase, text, words, from = 0, style, still }) => {
  const list = text.split(' '), on = onsets(phrase, words || list).slice(from);
  let mode = null;
  return (
    <div style={{ whiteSpace: 'nowrap', ...style }}>
      {list.map((raw, i) => {
        if (raw[0] === '*') mode = 'serif'; if (raw[0] === '`') mode = 'mono';
        const m = mode; if (/[*`]$/.test(raw)) mode = null;
        const p = still ? 1 : ramp(t, on[i] - 0.07, on[i] + 0.24);
        return (
          <span key={i} style={{ display: 'inline-block', overflow: 'clip', overflowClipMargin: 4, padding: '0.06em 0.05em 0.2em 0', margin: '-0.06em 0.19em -0.2em 0', verticalAlign: 'baseline' }}>
            <span style={{ display: 'inline-block', transform: `translateY(${(1 - p) * 105}%)`, opacity: p > 0 ? 1 : 0,
              ...(m === 'serif' ? { fontFamily: F.serif, fontStyle: 'italic', fontWeight: 400, fontSize: '1.2em', letterSpacing: '-0.015em', lineHeight: 0.8 } : m === 'mono' ? { fontFamily: F.mono, fontWeight: 500, fontSize: '0.9em', letterSpacing: '-0.06em' } : {}) }}>
              {raw.replace(/[*`]/g, '')}
            </span>
          </span>
        );
      })}
    </div>
  );
};
const Block = ({ t, from, to, top, size, lh = 1.04, colour = INK, weight = 780, children, shadow }) => {
  if (t < from || t >= to) return null;
  const q = ramp(t, to - 0.13, to, E.in);
  return <div style={{ position: 'absolute', left: X, top, fontFamily: F.sans, fontWeight: weight, fontSize: size, lineHeight: lh, letterSpacing: '-0.032em', color: colour, opacity: 1 - q, transform: `translateY(${-14 * q}px)`, textShadow: shadow }}>{children}</div>;
};
const Dim = ({ t, at, children }) => <div style={{ opacity: 1 - 0.5 * ramp(t, at, at + 0.25) }}>{children}</div>;

const Clip = ({ name, from, len, style }) => (
  <Sequence from={from} durationInFrames={len}><AbsoluteFill style={style}><OffthreadVideo muted src={staticFile(`town-v2/clips/${name}.mp4`)} style={{ width: 1080, height: 1920 }} /></AbsoluteFill></Sequence>
);
const Example = ({ top, colour = INK }) => <div style={{ position: 'absolute', left: X, top, fontFamily: F.mono, fontWeight: 600, fontSize: 22, letterSpacing: '0.16em', color: colour }}>EXAMPLE</div>;

// the search result: the same wrong words, where a customer would read them
const Card = ({ t, hi }) => {
  const p = spring({ frame: (t - TL.card) * FPS, fps: FPS, config: { damping: 19, stiffness: 130, mass: 0.8 } });
  if (t < TL.card || t >= CUTS[4]) return null;
  return (
    <div data-qa="group" style={{ position: 'absolute', left: X - 24, top: 1180, width: 800, padding: '40px 44px 44px', borderRadius: 34, background: '#FFFDF8', color: INK, fontFamily: F.sans, boxShadow: '0 2px 0 #ffffff inset, 0 50px 90px -20px #030810b0, 0 8px 20px #03081040', transform: `translateY(${(1 - p) * 210}px) scale(${0.96 + 0.04 * p})`, opacity: Math.min(1, p * 2.5) }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 18, fontSize: 29, fontWeight: 500, color: '#4A4A4A' }}>
        <span style={{ width: 44, height: 44, borderRadius: 12, background: '#64758A' }} />kora-ceramics.example
        <span style={{ marginLeft: 'auto', fontFamily: F.mono, fontSize: 20, fontWeight: 600, letterSpacing: '0.14em' }}>EXAMPLE</span>
      </div>
      <div style={{ position: 'relative', display: 'inline-block', marginTop: 22, fontSize: 70, lineHeight: '84px', fontWeight: 700, letterSpacing: '-0.025em' }}>
        <span style={{ position: 'absolute', inset: '4px -14px 0', borderRadius: 12, background: '#CFE0F0', transform: `scaleX(${ramp(t, hi, hi + 0.4)})`, transformOrigin: '0 50%' }} />
        <span style={{ position: 'relative' }}>Vite + React</span>
      </div>
      {[92, 66].map((w, i) => <div key={w} style={{ marginTop: i ? 16 : 26, height: 14, width: `${w * ramp(t, TL.card + 0.2 + i * 0.08, TL.card + 0.75 + i * 0.08)}%`, borderRadius: 8, background: '#E4DED2' }} />)}
    </div>
  );
};

// the one line, typed stroke for stroke with the recorded keys
const Code = ({ t }) => {
  const from = TL.keys[0] - 0.22; if (t < from || t >= CUTS[5]) return null;
  const n = TL.keys.filter((k) => k <= t + 0.001).length, s = TL.code.slice(0, n), p = ramp(t, from, from + 0.3), open = s.slice(0, 7), name = s.slice(7, 20), close = s.slice(20);
  const lit = ramp(t, FR1, FR1 + 0.3), out = ramp(t, CUTS[5] - 0.13, CUTS[5], E.in), blink = n < TL.code.length || Math.floor((t - FR1) * 2.4) % 2 === 0;
  return (
    <div data-qa="group" style={{ position: 'absolute', left: X - 24, top: 1106, width: 800, height: 106, boxSizing: 'border-box', padding: '0 34px', display: 'flex', alignItems: 'center', borderRadius: 24, background: '#0A1628F2', border: `2px solid rgba(255,217,160,${0.12 + 0.5 * lit})`, boxShadow: `0 30px 60px -12px #000a, 0 0 ${70 * lit}px #ffb75a55`, fontFamily: F.mono, fontWeight: 500, fontSize: 41, letterSpacing: '-0.035em', whiteSpace: 'pre', color: '#AFC0D2', opacity: p * (1 - out), transform: `translateY(${(1 - p) * 26}px)` }}>
      {open}<span style={{ color: WARM }}>{name}</span>{close}<span style={{ width: 18, height: 48, marginLeft: 5, background: CREAM, opacity: blink ? 1 : 0 }} />
    </div>
  );
};

export const Town = () => {
  const f = useCurrentFrame(), t = f / FPS + 1e-4, c = CUTS.map((x) => Math.round(x * FPS));
  const [w0, w1, w2, r0, r1, r2, r3, r4, m0, m1, m2, s0, s1, ch, n0, n1] = P;
  const all = (x) => x.split(' ');
  // the thaw crosses the sign and completes the name on the chime (FR1), then the light bursts through the shop in three frames
  const R = interpolate(t, [FR1 - 0.4, FR1, FR1 + 0.1], [0, 720, 1800], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }), melt = R / 1800, flash = t > FR1 ? Math.exp(-(t - FR1) / 0.28) : 0;
  const scrim = (1 - ramp(t, FR1 - 0.1, FR1 + 0.35)) * (t >= CUTS[2] && t < CUTS[5] ? (t < CUTS[3] || t >= CUTS[4] ? 1 : 1 - ramp(t, CUTS[3], CUTS[3] + 0.3)) : 0);   // gone once the sign changes, so the warm shop is the payoff
  const soft = '0 2px 22px #050b16aa', cap = { colour: CREAM, shadow: soft };
  const long = all('It can end up as your name, in search.'), hi = onsets(s1, long)[5];
  return (
    <AbsoluteFill style={{ background: CREAM }}>
      <Clip name="wide" from={0} len={c[1]} />
      <Clip name="row" from={c[1]} len={c[2] - c[1]} />
      <Clip name="hero" from={c[2]} len={c[4] - c[2]} />
      <Clip name="closecold" from={c[4]} len={80} />
      <Clip name="closewarm" from={530} len={c[5] - 530} style={{ WebkitMaskImage: melt >= 1 ? undefined : `radial-gradient(ellipse ${R}px ${R * 1.15}px at 50% 45%, #000 72%, transparent 100%)` }} />
      <Clip name="end" from={c[5]} len={TOWN_DURATION - c[5]} />
      {flash > 0.01 && t < CUTS[5] ? <AbsoluteFill style={{ background: 'radial-gradient(ellipse 900px 620px at 50% 45%, #ffd9a0, transparent 75%)', mixBlendMode: 'screen', opacity: 0.6 * flash }} /> : null}
      <AbsoluteFill style={{ opacity: scrim, background: 'linear-gradient(transparent 58%, #0A162899 65%, #0A1628b8 72%, #0A162870 84%, #0A162830 100%)' }} />

      <Block t={t} from={0} to={CUTS[1]} top={228} size={86} lh={1}>
        <Dim t={t} at={w2.at}><Line still t={t} phrase={w0} text="In this town," /><Line t={t} phrase={w1} words={all("everybody's name shows up.")} text="everybody’s name" /><Line t={t} phrase={w1} words={all("everybody's name shows up.")} from={2} text="shows up." /></Dim>
        <Line t={t} phrase={w2} text="Except mine." />
      </Block>

      <Block t={t} from={r0.at - 0.1} to={r2.at - 0.06} top={1298} size={80}><Line t={t} phrase={r0} text="The bakery?" /><Line t={t} phrase={r1} text="*Its name.*" style={{ fontSize: 104, lineHeight: 0.98 }} /></Block>
      <Block t={t} from={r2.at - 0.1} to={r4.at - 0.06} top={1298} size={80}><Line t={t} phrase={r2} text="The florist?" /><Line t={t} phrase={r3} text="*Its name.*" style={{ fontSize: 104, lineHeight: 0.98 }} /></Block>
      <Block t={t} from={r4.at - 0.1} to={CUTS[2]} top={1344} size={112}><Line t={t} phrase={r4} text="Huss." /></Block>

      <Block t={t} from={m0.at - 0.1} to={m2.at - 0.06} top={1262} size={84} {...cap}><Line t={t} phrase={m0} text="Mine?" /><Line t={t} phrase={m1} words={all('Vite plus React.')} text="`Vite + React.`" style={{ fontSize: 104, lineHeight: 1, color: COLD }} /></Block>
      <Block t={t} from={m2.at - 0.1} to={CUTS[3]} top={1300} size={112} {...cap}><Line t={t} phrase={m2} text="Huss, huss." /></Block>

      <Block t={t} from={s0.at - 0.1} to={CUTS[4]} top={232} size={86} lh={1.02}>
        <Dim t={t} at={s1.at}><Line t={t} phrase={s0} text="A starter title." /></Dim>
        <Line t={t} phrase={s1} words={long} text="It can end up as" /><Line t={t} phrase={s1} words={long} from={5} text="*your name* in search." />
      </Block>
      <Card t={t} hi={hi} />

      <Block t={t} from={ch.at - 0.1} to={FR1 - 0.05} top={1262} size={84} {...cap}><Line t={t} phrase={ch} words={all('So I changed one line.')} text="So I changed" /><Line t={t} phrase={ch} words={all('So I changed one line.')} from={3} text="one line." style={{ fontSize: 112, lineHeight: 0.98 }} /></Block>
      <Code t={t} />

      <Block t={t} from={n0.at - 0.1} to={99} top={228} size={86} lh={1}>
        <Dim t={t} at={n1.at}><Line t={t} phrase={n0} words={all('Now it says my name.')} text="Now it says" /><Line t={t} phrase={n0} words={all('Now it says my name.')} from={3} text="*my name.*" /></Dim>
        <Line t={t} phrase={n1} words={all('What does yours say?')} text="What does" /><Line t={t} phrase={n1} words={all('What does yours say?')} from={2} text="*yours* say?" />
      </Block>
      <Example top={t < CUTS[1] || t >= CUTS[5] ? 606 : t >= CUTS[3] && t < CUTS[4] ? -100 : 240} />
      <Audio src={staticFile('audio/town.wav')} />
      <QaProbe />
    </AbsoluteFill>
  );
};
