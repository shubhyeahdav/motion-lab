// The 59-Character Website (long-form, 16:9): mock-up stills for Scenes 1 and 2, one still per frame.
// Mock-up gate only: these frames are for approval; no motion is built until the owner signs off.
// Plates come from blender/longform/street.py (public/longform/). Demo shop names are fictional, labelled EXAMPLE.
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { C, INTER, MONO, SERIF } from '../fx/kit.jsx';

const W = 1920, H = 1080, M = 90;
const Sky = ({ dim = 0 }) => (
  <AbsoluteFill style={{ background: 'linear-gradient(180deg,#141C3E 0%,#2B3266 38%,#6A5F8E 62%,#D99A78 82%,#E9B48A 100%)' }}>
    <AbsoluteFill style={{ background: `rgba(6,10,24,${dim})` }} />
  </AbsoluteFill>
);
const Plate = ({ name, style }) => <Img src={staticFile(`longform/${name}.png`)} style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, ...style }} />;
const Grade = () => (
  <AbsoluteFill style={{ pointerEvents: 'none', background: 'linear-gradient(180deg, transparent 62%, rgba(4,6,16,.62) 92%), radial-gradient(ellipse 75% 70% at 50% 46%, transparent 55%, rgba(4,6,16,.55) 100%)' }} />
);
const Hud = ({ label, right = 'THE 59-CHARACTER WEBSITE', dark = true }) => {
  const c = dark ? 'rgba(235,228,214,.6)' : 'rgba(10,22,40,.5)';
  const br = (s) => <div style={{ position: 'absolute', width: 46, height: 46, borderColor: c, borderStyle: 'solid', borderWidth: 0, ...s }} />;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {br({ left: M - 30, top: M - 30, borderLeftWidth: 2, borderTopWidth: 2 })}{br({ right: M - 30, top: M - 30, borderRightWidth: 2, borderTopWidth: 2 })}
      {br({ left: M - 30, bottom: M - 30, borderLeftWidth: 2, borderBottomWidth: 2 })}{br({ right: M - 30, bottom: M - 30, borderRightWidth: 2, borderBottomWidth: 2 })}
      <div style={{ position: 'absolute', left: M + 24, top: M - 8, fontFamily: MONO, fontWeight: 700, fontSize: 22, letterSpacing: '0.2em', color: c }}>{label}</div>
      <div style={{ position: 'absolute', right: M + 24, top: M - 8, fontFamily: MONO, fontWeight: 700, fontSize: 22, letterSpacing: '0.2em', color: c }}>{right}</div>
    </AbsoluteFill>
  );
};
// word-synced caption, bottom safe area; key word in the accent
const Cap = ({ text, key1, dark = true }) => (
  <div style={{ position: 'absolute', left: 0, right: 0, bottom: M + 40, textAlign: 'center', fontFamily: INTER, fontWeight: 800, fontSize: 54, letterSpacing: '-0.02em', color: dark ? '#FFF8EE' : C.ink, textShadow: dark ? '0 4px 30px rgba(0,0,0,.6)' : 'none' }}>
    {text.split(' ').map((w, i) => <span key={i} style={w.replace(/[.,]/g, '') === key1 ? { color: dark ? '#FFC98A' : C.blue } : {}}>{w} </span>)}
  </div>
);
const Example = ({ x, y, dark = true }) => (
  <div style={{ position: 'absolute', left: x, top: y, fontFamily: MONO, fontWeight: 700, fontSize: 22, letterSpacing: '0.24em', color: dark ? 'rgba(255,240,220,.75)' : 'rgba(10,22,40,.55)' }}>EXAMPLE</div>
);
// the hero shop's sign text, laid on the plate's sign panel; `gone` 0..1 turns letters into grey blocks
const Sign = ({ x, y, w, size, gone = 0 }) => {
  const t = 'Garden Studio Co.';
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontWeight: 600, fontSize: size, color: '#E8C98A', letterSpacing: '0.01em', textShadow: '0 0 18px rgba(232,201,138,.35)' }}>
      {t.split('').map((ch, i) => {
        const b = ((i * 7) % t.length) / t.length < gone && ch !== ' ';
        return <span key={i} style={{ display: 'inline-block', minWidth: ch === ' ' ? size * 0.3 : 0, ...(b ? { color: 'transparent', background: 'rgba(160,166,176,.7)', borderRadius: 4, textShadow: 'none' } : {}) }}>{ch}</span>;
      })}
    </div>
  );
};
const Notebook = ({ lines }) => (
  <div style={{ position: 'absolute', left: 360, top: 96, width: 1200, height: 700, borderRadius: 18, background: '#F7F2E9', boxShadow: '0 60px 140px rgba(0,0,0,.55)', transform: 'rotate(-2deg)', overflow: 'hidden' }}>
    {Array.from({ length: 16 }).map((_, i) => <div key={i} style={{ position: 'absolute', left: 0, right: 0, top: 120 + i * 44, height: 2, background: 'rgba(37,99,235,.12)' }} />)}
    <div style={{ position: 'absolute', left: 110, top: 0, bottom: 0, width: 2, background: 'rgba(228,48,24,.25)' }} />
    <div style={{ position: 'absolute', left: 150, top: 60, fontFamily: MONO, fontWeight: 700, fontSize: 24, letterSpacing: '0.2em', color: 'rgba(10,22,40,.45)' }}>SHORTLIST · NOTES</div>
    {lines}
  </div>
);
const Box = ({ x, y, w, h, title, lit = 1, tone = '#FFF8EE' }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `2px solid rgba(255,248,238,${0.35 + 0.5 * lit})`, borderRadius: 22, boxShadow: lit > 0.6 ? '0 0 60px rgba(255,201,138,.25)' : 'none' }}>
    <div style={{ position: 'absolute', left: 0, right: 0, top: -64, textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 30, letterSpacing: '0.16em', color: tone, opacity: 0.4 + 0.6 * lit }}>{title}</div>
  </div>
);
const Split = ({ focus = 0, children }) => (
  // left: nobody's coming; right: they come, they leave. focus -1 left, +1 right
  <AbsoluteFill>
    <Sky dim={0.2} />
    <div style={{ position: 'absolute', left: 0, top: 0, width: W / 2, height: H, overflow: 'hidden', opacity: focus > 0 ? 0.45 : 1 }}>
      <Plate name="lf-street-empty" style={{ left: -W / 4 }} />
    </div>
    <div style={{ position: 'absolute', left: W / 2, top: 0, width: W / 2, height: H, overflow: 'hidden', opacity: focus < 0 ? 0.45 : 1 }}>
      <Plate name="lf-street-busy" style={{ left: -W / 4 }} />
    </div>
    <div style={{ position: 'absolute', left: W / 2 - 1, top: M, bottom: M, width: 2, background: 'rgba(255,248,238,.6)' }} />
    <Grade />
    <Box x={M + 40} y={250} w={W / 2 - M - 100} h={560} title="NOBODY'S COMING" lit={focus <= 0 ? 1 : 0.3} />
    <Box x={W / 2 + 60} y={250} w={W / 2 - M - 100} h={560} title="THEY COME. THEY LEAVE." lit={focus >= 0 ? 1 : 0.3} />
    {children}
  </AbsoluteFill>
);
const Arrow = ({ x, y, r }) => <div style={{ position: 'absolute', left: x, top: y, fontFamily: INTER, fontWeight: 900, fontSize: 64, color: '#FFC98A', transform: `rotate(${r}deg)`, textShadow: '0 0 20px rgba(255,201,138,.5)' }}>↶</div>;
const Card = ({ x, y, r = 0, children, w = 380 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, padding: '28px 30px', borderRadius: 22, background: '#FFFFFF', boxShadow: '0 40px 90px rgba(10,22,40,.25)', transform: `rotate(${r}deg)`, fontFamily: INTER, color: C.ink }}>{children}</div>
);
const Cross = ({ x, y }) => <div style={{ position: 'absolute', left: x, top: y, width: 92, height: 92, borderRadius: 99, background: C.red, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: INTER, fontWeight: 900, fontSize: 56, boxShadow: '0 12px 30px rgba(228,48,24,.45)' }}>×</div>;

const STILLS = [
  // ── Scene 1: The Reader ──
  () => (<AbsoluteFill><Sky /><Plate name="lf-street-wide" /><Grade /><Hud label="SCENE 01 — THE READER" /><Cap text="This street is the internet." key1="internet" /></AbsoluteFill>),
  () => (<AbsoluteFill><Sky /><Plate name="lf-reader-walk" /><Grade /><Hud label="SCENE 01 — THE READER" /><Cap text="Someone else walks it too: an AI Reader." key1="Reader" /></AbsoluteFill>),
  () => (<AbsoluteFill><Sky /><Plate name="lf-reader-stop" /><Grade /><Example x={M + 24} y={H - M - 200} /><Hud label="SCENE 01 — THE READER" /><Cap text="The Reader stops. Opens the notebook." key1="stops" /></AbsoluteFill>),
  () => (<AbsoluteFill><Sky dim={0.55} /><Plate name="lf-reader-stop" style={{ filter: 'blur(14px)', opacity: 0.7 }} />
    <Notebook lines={<>
      <div style={{ position: 'absolute', left: 150, top: 150, fontFamily: MONO, fontSize: 34, color: 'rgba(10,22,40,.6)' }}>Shop 4, the beautiful one:</div>
      <div style={{ position: 'absolute', left: 150, top: 250, fontFamily: INTER, fontWeight: 900, fontSize: 260, letterSpacing: '-0.05em', color: C.ink, lineHeight: 1 }}>59</div>
      <div style={{ position: 'absolute', left: 560, top: 330, fontFamily: INTER, fontWeight: 800, fontSize: 84, letterSpacing: '-0.03em', color: C.blue }}>characters.</div>
      <div style={{ position: 'absolute', left: 150, top: 560, fontFamily: MONO, fontSize: 30, color: 'rgba(10,22,40,.5)' }}>name: —   price: —   phone: —</div>
    </>} />
    <Hud label="SCENE 01 — THE READER" /><Cap text="And writes... fifty-nine characters." key1="fifty-nine" /></AbsoluteFill>),
  () => (<AbsoluteFill><Sky /><Plate name="lf-hero-sign" /><Grade /><Sign x={W / 2} y={432} w={1760} size={176} gone={0.55} /><Example x={M + 24} y={H - M - 200} /><Hud label="SCENE 01 — THE READER" /><Cap text="Not the name. Not the price. Not the phone number." key1="name" /></AbsoluteFill>),
  () => (<AbsoluteFill><Sky dim={0.35} /><Plate name="lf-street-wide" style={{ filter: 'blur(6px)' }} /><Grade />
    <div style={{ position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 28, letterSpacing: '0.3em', color: 'rgba(255,240,220,.7)' }}>LESSON 1 · WEBSITE ENQUIRIES</div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 390, textAlign: 'center', fontFamily: INTER, fontWeight: 900, fontSize: 132, letterSpacing: '-0.04em', color: '#FFF8EE', lineHeight: 1 }}>The <span style={{ color: '#FFC98A' }}>59-character</span><br />website</div>
    <Hud label="SCENE 01 — THE READER" /><Cap text="Two problems. Opposite fixes. One test." key1="test" /></AbsoluteFill>),
  // ── Scene 2: Two streets ──
  () => (<Split focus={0}><Hud label="SCENE 02 — TWO STREETS" /><Cap text="Every struggling website lives on one of two streets." key1="two" /></Split>),
  () => (<Split focus={-1}><Hud label="SCENE 02 — TWO STREETS" /><Cap text="Street one: nobody comes." key1="nobody" /></Split>),
  () => (<Split focus={1}><Arrow x={1180} y={640} r={-20} /><Arrow x={1420} y={660} r={10} /><Arrow x={1610} y={630} r={-8} /><Hud label="SCENE 02 — TWO STREETS" /><Cap text="Street two: people come... and leave." key1="leave" /></Split>),
  () => (<Split focus={1}>
    <Card x={1230} y={330} r={-3}><div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 18, letterSpacing: '0.2em', color: C.grey, marginBottom: 12 }}>EXAMPLE</div>
      <div style={{ fontWeight: 900, fontSize: 40, letterSpacing: '-0.02em', marginBottom: 10 }}>Kora Homes</div>
      <div style={{ fontWeight: 600, fontSize: 26, color: '#5A6273' }}>Price: —<br />Phone: footer only<br />Proof: image</div></Card>
    <Hud label="SCENE 02 — TWO STREETS" /><Cap text="Same silence at the till." key1="silence" /></Split>),
  () => (<Split focus={0}>
    <Card x={250} y={380} r={-4} w={360}><div style={{ fontWeight: 900, fontSize: 34 }}>Run more ads</div><div style={{ fontSize: 24, color: '#5A6273', marginTop: 8 }}>for a page problem</div></Card><Cross x={560} y={340} />
    <Card x={1220} y={380} r={3} w={360}><div style={{ fontWeight: 900, fontSize: 34 }}>Full redesign</div><div style={{ fontSize: 24, color: '#5A6273', marginTop: 8 }}>for an empty street</div></Card><Cross x={1530} y={340} />
    <Hud label="SCENE 02 — TWO STREETS" /><Cap text="Owners guess wrong all the time." key1="wrong" /></Split>),
  () => (<AbsoluteFill style={{ background: '#F7F2E9' }}>
    {Array.from({ length: 24 }).map((_, i) => <div key={i} style={{ position: 'absolute', left: i * 80, top: 0, bottom: 0, width: 1, background: 'rgba(10,22,40,.05)' }} />)}
    <div style={{ position: 'absolute', left: 0, right: 0, top: 200, textAlign: 'center', fontFamily: INTER, fontWeight: 900, fontSize: 150, letterSpacing: '-0.045em', color: C.ink }}>Before any fix: <span style={{ color: C.blue }}>diagnose.</span></div>
    {[['01', 'Ask the Reader', 'what your customers ask'], ['02', 'Send yourself', 'an enquiry'], ['03', 'Five seconds', 'with a stranger']].map(([n, a, b], i) => (
      <Card key={n} x={330 + i * 440} y={500 + (i === 1 ? -20 : 0)} r={(i - 1) * 3} w={380}>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 22, letterSpacing: '0.2em', color: C.blue, marginBottom: 14 }}>TEST {n}</div>
        <div style={{ fontWeight: 900, fontSize: 40, letterSpacing: '-0.02em' }}>{a}</div><div style={{ fontWeight: 600, fontSize: 28, color: '#5A6273' }}>{b}</div></Card>))}
    <Hud label="SCENE 02 — TWO STREETS" dark={false} /><Cap text="Three tests. You can run all three while you watch." key1="Three" dark={false} /></AbsoluteFill>),
];

export const LF59_STILLS = STILLS.length;
export const LF59Stills = () => {
  const f = useCurrentFrame();
  const S = STILLS[Math.min(STILLS.length - 1, f)];
  return <AbsoluteFill style={{ background: '#000' }}><S /></AbsoluteFill>;
};
