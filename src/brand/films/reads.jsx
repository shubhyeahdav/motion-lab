// Addy reads your website (campaign script 2). Sets rendered in Blender
// (tools/sets_reads.py): a night stage with one spotlight for Addy; the founder's corner with the desk as a front plate,
// so he sits behind it. Timing from reads.timeline.json; composition per docs/COMPOSITION.md. Demo shop only.
import React from 'react';
import { AbsoluteFill, Audio, Img, random, spring, staticFile, useCurrentFrame } from 'remotion';
import { Finish, ip } from '../lib/fx';
import { QaProbe } from '../lib/qa';
import { C, E, F, FPS, S } from '../lib/theme';
import TL from './reads.timeline.json';

const L = TL.lines;
export const READS_DURATION = Math.ceil(TL.total * FPS);
const cut = (i) => L[i].at - 0.12;
const SHOTS = [0, cut(1), cut(2), cut(3), cut(4), cut(5), cut(6), cut(7), cut(8), TL.speechEnd + 0.4, TL.total];
const img = (n) => staticFile(`reads/${n}.png`);
const SIG = '#E43018', BLUE = '#7CC4FF', GREEN = '#7FE0A8';
const speaking = (who, t) => L.some((l) => l.who === who && t > l.at && t < l.to);

const Grain = () => {
  const f = useCurrentFrame();
  return <Img src={staticFile('court/Noise_paper_02.png')} style={{ position: 'absolute', inset: -60, width: 1200, height: 2040, objectFit: 'cover', mixBlendMode: 'overlay', opacity: 0.5, transform: `translate(${(random(`gx${f}`) - 0.5) * 60}px, ${(random(`gy${f}`) - 0.5) * 60}px)` }} />;
};
const Headline = ({ lt, lines, size = 130, top = 250 }) => {
  const p = spring({ frame: lt * FPS, fps: FPS, config: S.snap });
  return (
    <div style={{ position: 'absolute', left: 30, right: 30, top, textAlign: 'center', fontFamily: F.cond, fontSize: size, lineHeight: 1.02, color: C.white, textShadow: '0 12px 34px #000c', transform: `scale(${1.12 - 0.12 * p})`, transformOrigin: '50% 0' }}>
      {lines.map((l, i) => <div key={i}>{l}</div>)}
    </div>
  );
};
const Cam = ({ lt, dur, from = 1, to = 1.05, rise = 0, children }) => {
  const k = ip(lt, [0, dur], [0, 1], E.drift);
  return <AbsoluteFill style={{ transform: `translateY(${rise * (1 - k)}px) scale(${from + (to - from) * k})`, transformOrigin: '50% 45%' }}>{children}</AbsoluteFill>;
};
const Actor = ({ src, x, y, w, t, lt, who, light, rim, flip = false }) => {
  const settle = spring({ frame: lt * FPS, fps: FPS, config: S.smooth });
  const talk = who && speaking(who, t) ? Math.sin(t * 9) * 4 : 0;
  const breathe = 1 + Math.sin(t * 1.6) * 0.008;
  return <Img src={img(src)} style={{ position: 'absolute', left: x, top: y + (1 - settle) * 40 + talk, width: w, transform: `scale(${flip ? -breathe : breathe}, ${breathe * (0.97 + 0.03 * settle)})`, transformOrigin: '50% 100%', filter: `${light} drop-shadow(-4px -3px 0 ${rim}) drop-shadow(0 30px 40px #000b)` }} />;
};

// a paper card dropping into the spotlight, label and the words read out
const Card = ({ lt, label, text, y = 600, size = 92 }) => {
  const p = spring({ frame: (lt - 0.05) * FPS, fps: FPS, config: { damping: 13, stiffness: 140, mass: 0.9 } });
  return (
    <div data-qa="group" style={{ position: 'absolute', left: 120, top: y - (1 - p) * 700, width: 840, transform: `rotate(${(1 - p) * -14 - 2}deg)`, background: '#fbf7ec', borderRadius: 22, boxShadow: '0 50px 70px #000c', overflow: 'hidden', padding: '30px 44px 40px' }}>
      <div style={{ fontFamily: F.mono, fontSize: 30, letterSpacing: 4, color: '#8a8f98' }}>{label}</div>
      <div style={{ fontFamily: F.cond, fontSize: size, lineHeight: 1.1, color: '#141416', marginTop: 6 }}>{text}</div>
      <Img src={staticFile('court/Hand_Made_paper_04.png')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'invert(1) contrast(1.2)', mixBlendMode: 'multiply', opacity: 0.18 }} />
    </div>
  );
};

// Addy on the stage, in the spotlight, at the microphone
const Stage = ({ t, lt, dur, pose = 'addy_proud', card, close = false, headline, size }) => (
  <>
    <Cam lt={lt} dur={dur} from={close ? 1.18 : 1} to={close ? 1.24 : 1.05} rise={30}>
      <Img src={img('stage')} style={{ position: 'absolute', width: 1080, height: 1920 }} />
      <Img src={img('mic')} style={{ position: 'absolute', left: 640, top: 860, height: 470, filter: 'brightness(.95) drop-shadow(0 24px 30px #000c)' }} />
      <Actor src={pose} x={190} y={780} w={460} t={t} lt={lt} who="B" light="brightness(1.02)" rim="#fff2d6cc" />
      {card}
    </Cam>
    {headline && <Headline lt={lt} lines={headline} size={size} />}
  </>
);
// the founder in his corner, behind the desk
const Corner = ({ t, lt, dur, pose, close = false, headline, size }) => (
  <>
    <Cam lt={lt} dur={dur} from={1} to={1.05} rise={30}>
      <Img src={img('corner')} style={{ position: 'absolute', width: 1080, height: 1920 }} />
      <Actor src={pose} x={close ? -260 : -110} y={close ? 330 : 470} w={close ? 1600 : 1300} t={t} lt={lt} who="F" light="brightness(.9) sepia(.25) saturate(1.1)" rim="#ffb874cc" />
      <Img src={img('desk_front')} style={{ position: 'absolute', width: 1080, height: 1920 }} />
    </Cam>
    {headline && <Headline lt={lt} lines={headline} size={size} />}
  </>
);

const EndCard = ({ lt }) => {
  const p = spring({ frame: lt * FPS, fps: FPS, config: S.smooth });
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(900px 900px at 50% 40%, #1c2130, #06070a 80%)', opacity: p, transform: `scale(${1.04 - 0.04 * Math.min(1, lt / 3)})` }}>
      <Headline lt={lt} lines={['SEE IF YOUR', 'WEBSITE IS UP', <span style={{ color: '#FF6A4D' }}>TO STANDARD.</span>]} size={128} top={300} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 800, textAlign: 'center', fontFamily: F.lux, fontStyle: 'italic', fontSize: 64, color: '#ffffffcc' }}>The free website check,</div>
      <div style={{ position: 'absolute', left: 190, top: 910, width: 700, padding: '30px 0', borderRadius: 30, background: SIG, color: '#fff', textAlign: 'center', fontFamily: F.cond, fontSize: 104, boxShadow: `0 30px 60px ${SIG}55` }}>the company site</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1120, textAlign: 'center', fontFamily: F.lux, fontStyle: 'italic', fontSize: 40, color: '#ffffff88' }}>next: a volunteer’s website</div>
      <div style={{ position: 'absolute', left: 390, top: 1210, width: 300, padding: '14px 0', borderRadius: 18, background: C.paper, display: 'flex', justifyContent: 'center' }}><Img src={staticFile('logo.png')} style={{ width: 260 }} /></div>
    </AbsoluteFill>
  );
};

const Caption = ({ t }) => {
  const l = L.find((x) => t >= x.at - 0.05 && t < x.to + 0.15);
  if (!l) return null;
  const groups = [];
  l.text.split(/(?<=[.?!])\s+/).forEach((sent) => { const w = sent.split(' '); for (let i = 0; i < w.length;) { const n = w.length - i <= 6 ? w.length - i : 4; groups.push(w.slice(i, i + n).join(' ')); i += n; } });
  const g = groups[Math.max(0, Math.min(groups.length - 1, Math.floor(((t - l.at) / (l.to - l.at)) * groups.length)))];
  return (
    <div style={{ position: 'absolute', left: 80, right: 80, top: 1340, display: 'flex', justifyContent: 'center' }}>
      <div data-qa="group" style={{ background: 'rgba(10,11,14,0.88)', borderRadius: 22, padding: '14px 30px', textAlign: 'center', fontFamily: F.tech, fontWeight: 700, fontSize: 46, color: C.white }}>
        <div style={{ fontSize: 26, letterSpacing: 3, color: l.who === 'B' ? BLUE : GREEN }}>{l.who === 'B' ? 'ADDY' : 'FOUNDER'}</div>{g}
      </div>
    </div>
  );
};

const PARTS = [
  (p) => <Corner {...p} pose="pose_lean_in" headline={['I LET A ROBOT', <span>READ MY <span style={{ color: BLUE }}>WEBSITE.</span></span>]} size={120} />,
  (p) => <Stage {...p} pose="addy_proud" card={<Card lt={p.lt} label="TAB NAME" text="Home" y={560} size={130} />} />,
  (p) => <Stage {...p} pose="addy_scan" card={<Card lt={p.lt} label="FIRST THING ON THE PAGE" text="We value your cookies" y={560} />} />,
  (p) => <Corner {...p} pose="pose_point" headline={['SKIP THAT.']} size={170} />,
  (p) => <Stage {...p} pose="addy_scan" card={<Card lt={p.lt} label="MAIN HEADING" text="Welcome to our website" y={560} />} />,
  (p) => <Stage {...p} pose="addy_lean_in" card={<Card lt={p.lt} label="BUTTON" text="Submit" y={560} size={150} />} />,
  (p) => <Corner {...p} close pose="pose_lean_in" headline={['READ THE', <span>GOOD <span style={{ color: BLUE }}>PART.</span></span>]} size={150} />,
  (p) => <Stage {...p} close pose="addy_curious" headline={['THAT WAS', 'THE GOOD PART.']} size={130} />,
  (p) => <Corner {...p} close pose="pose_facepalm" headline={['WHAT WOULD', <span>YOURS SAY <span style={{ color: '#FF6A4D' }}>FIRST?</span></span>]} size={120} />,
];

export const Reads = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const i = Math.max(0, SHOTS.findIndex((s) => s > t) - 1);
  const lt = t - SHOTS[i], dur = SHOTS[i + 1] - SHOTS[i];
  const Part = PARTS[i];
  return (
    <AbsoluteFill style={{ background: '#06070a' }}>
      {Part ? <Part t={t} lt={lt} dur={dur} /> : <EndCard lt={lt} />}
      {Part && <div style={{ position: 'absolute', left: 40, top: 1462, fontFamily: F.tech, fontWeight: 700, fontSize: 24, letterSpacing: 6, color: '#ffffff66' }}>EXAMPLE SITE</div>}
      <Grain />
      <Finish />
      <Caption t={t} />
      <Audio src={staticFile('audio/reads.wav')} />
      <QaProbe />
    </AbsoluteFill>
  );
};
