// "31 December" Fact re-checked on php.net 30 Nov 2026: PHP 8.2's
// security fixes end 31 Dec 2026; 8.3 to 2027, 8.4 to 2028, 8.5 to 2029, 8.6 to 2030. Timing from dec31.timeline.json
// (audio/mix_dec31.py). Composition: docs/COMPOSITION.md. Look: paper, ink and signal red (STYLE-GUIDE).
import React from 'react';
import { AbsoluteFill, Audio, Img, interpolate, random, spring, staticFile, useCurrentFrame } from 'remotion';
import { Finish, ip } from '../lib/fx';
import { QaProbe } from '../lib/qa';
import { C, E, F, FPS, S } from '../lib/theme';
import TL from './dec31.timeline.json';

const L = TL.lines;
export const DEC31_DURATION = Math.ceil(TL.total * FPS);
const cut = (i) => L[i].at - 0.12;
const SHOTS = [0, cut(1), cut(2), cut(3), cut(4), cut(5), cut(6), TL.speechEnd + 0.35, TL.total];
const img = (n) => staticFile(`court/${n}.png`);
const RED = '#E43018', INK = '#141416', GREEN = '#126B45';
const wordAt = (i, frac) => L[i].at + (L[i].to - L[i].at) * frac;

const Paper = ({ t, tint = '#F4F1EA', edge = '#D9D4C8' }) => (
  <AbsoluteFill style={{ background: `radial-gradient(900px 1100px at 50% 40%, ${tint}, ${edge} 80%)` }}>
    <Img src={img('Hand_Made_paper_04')} style={{ position: 'absolute', inset: 0, width: 1080, height: 1920, objectFit: 'cover', filter: 'invert(1) contrast(1.2)', mixBlendMode: 'multiply', opacity: 0.12, transform: `translateY(${Math.sin(t * 0.3) * 10}px)` }} />
  </AbsoluteFill>
);
const Grain = () => {
  const f = useCurrentFrame();
  return <Img src={img('Noise_paper_02')} style={{ position: 'absolute', inset: -60, width: 1200, height: 2040, objectFit: 'cover', mixBlendMode: 'overlay', opacity: 0.45, transform: `translate(${(random(`gx${f}`) - 0.5) * 60}px, ${(random(`gy${f}`) - 0.5) * 60}px)` }} />;
};
const Headline = ({ lt, lines, size = 140, top = 250, color = INK }) => {
  const p = spring({ frame: lt * FPS, fps: FPS, config: S.snap });
  return (
    <div style={{ position: 'absolute', left: 30, right: 30, top, textAlign: 'center', fontFamily: F.cond, fontSize: size, lineHeight: 1.02, color, transform: `scale(${1.12 - 0.12 * p})`, transformOrigin: '50% 0' }}>
      {lines.map((l, i) => <div key={i}>{l}</div>)}
    </div>
  );
};
const Cam = ({ lt, dur, from = 1, to = 1.05, rise = 0, shake = 0, children }) => {
  const k = ip(lt, [0, dur], [0, 1], E.drift);
  const s = shake * Math.max(0, 1 - lt / 0.4), f = Math.floor(lt * 30);
  return <AbsoluteFill style={{ transform: `translate(${(random(`sx${f}`) - 0.5) * 30 * s}px, ${rise * (1 - k) + (random(`sy${f}`) - 0.5) * 30 * s}px) scale(${from + (to - from) * k})`, transformOrigin: '50% 45%' }}>{children}</AbsoluteFill>;
};
// the 3D calendar: its page area is x 100-800, y 338-878 of the 900x1000 render
const Calendar = ({ x = 150, y = 560, w = 780, rot = -2, qa = 'group', children }) => {
  const k = w / 900;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 900, height: 1000, transformOrigin: '0 0', transform: `scale(${k}) rotate(${rot}deg)` }}>
      <Img src={img('calendar')} style={{ position: 'absolute', width: 900, filter: 'drop-shadow(0 60px 60px rgba(60,20,10,.35))' }} />
      <div data-qa={qa} style={{ position: 'absolute', left: 100, top: 338, width: 700, height: 540, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: INK }}>{children}</div>
    </div>
  );
};
const Leaf = ({ n, lt, start, side }) => {
  const u = ip(lt, [start, start + 0.7], [0, 1], E.in);
  if (u <= 0 || u >= 1) return null;
  return (
    <div style={{ position: 'absolute', left: 260 + side * u * 520, top: 700 - u * 900, width: 560, height: 430, background: '#fbf8f0', borderTop: '70px solid #c8331f', transform: `rotate(${side * u * 70}deg)`, boxShadow: '0 30px 40px #0003', fontFamily: F.cond, fontSize: 260, textAlign: 'center', lineHeight: '360px', color: INK }}>{n}</div>
  );
};
const Card = ({ x, y, w, h, rot = 0, lt = 1, children, style }) => {
  const p = spring({ frame: lt * FPS, fps: FPS, config: S.snap });
  if (lt < 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y - (1 - p) * 300, width: w, height: h, transform: `rotate(${rot}deg)`, opacity: Math.min(1, p * 1.5), background: '#fbfaf6', borderRadius: 22, boxShadow: '0 30px 46px rgba(30,20,10,.3)', overflow: 'hidden', ...style }}>
      {children}
      <Img src={img('Hand_Made_paper_04')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'invert(1) contrast(1.2)', mixBlendMode: 'multiply', opacity: 0.15 }} />
    </div>
  );
};

const Hook = ({ t, lt, dur }) => {
  const ring = ip(lt, [2.2, 2.8], [1, 0]);
  return (
    <>
      <Paper t={t} />
      <Cam lt={lt} dur={dur} rise={40} from={1.02} to={1.08} shake={1}>
        <Calendar>
          <div style={{ fontFamily: F.cond, fontSize: 330, lineHeight: 1.05 }}>31</div>
          <div style={{ fontFamily: F.cond, fontSize: 92, letterSpacing: 10 }}>DECEMBER</div>
          <svg width="700" height="540" style={{ position: 'absolute', left: 0, top: 0 }}>
            <ellipse cx="350" cy="220" rx="230" ry="190" fill="none" stroke={RED} strokeWidth="16" pathLength="1" strokeDasharray="1 1" strokeDashoffset={ring} transform="rotate(-8 350 220)" />
          </svg>
        </Calendar>
        <Leaf n="28" lt={lt} start={0.1} side={-1} />
        <Leaf n="29" lt={lt} start={0.55} side={1} />
        <Leaf n="30" lt={lt} start={1.0} side={-1} />
      </Cam>
      <Headline lt={lt} lines={['YOUR WEBSITE COULD', <span>LOSE ITS <span style={{ color: RED }}>FIXES.</span></span>]} size={112} />
    </>
  );
};

const Check = ({ t, lt, dur }) => {
  const flip = ip(lt, [0.1, 0.5], [0, 1], E.inOut);
  return (
    <>
      <Paper t={t} />
      <Cam lt={lt} dur={dur} from={1} to={1.06} rise={30}>
        <Calendar rot={1}>
          <div style={{ transform: `rotateX(${(1 - flip) * 90}deg)`, textAlign: 'center' }}>
            <div style={{ fontFamily: F.cond, fontSize: 150, lineHeight: 1 }}>PHP</div>
            <div style={{ fontFamily: F.cond, fontSize: 280, lineHeight: 1.05, color: RED }}>8.2</div>
          </div>
        </Calendar>
      </Cam>
      <Headline lt={lt} lines={['CHECK ONE THING.', <span>DOES IT RUN <span style={{ color: RED }}>8.2?</span></span>]} size={112} />
    </>
  );
};

const Stamp = ({ t, lt, dur }) => {
  const p = spring({ frame: lt * FPS - 2, fps: FPS, config: { damping: 12, stiffness: 260, mass: 0.7 } });
  return (
    <>
      <AbsoluteFill style={{ background: 'radial-gradient(900px 1100px at 50% 45%, #c62b1a, #5d0e07 80%)' }} />
      <Cam lt={lt} dur={dur} from={1.02} to={1.07} shake={1.2}>
        <Calendar rot={-4} qa="ignore">
          <div style={{ fontFamily: F.cond, fontSize: 150, lineHeight: 1, opacity: 0.85 }}>PHP</div>
          <div style={{ fontFamily: F.cond, fontSize: 280, lineHeight: 1.05, color: RED, opacity: 0.85 }}>8.2</div>
        </Calendar>
        <div style={{ position: 'absolute', left: 90, top: 820, width: 900, padding: '30px 0', border: '18px solid #fff', borderRadius: 34, background: RED, color: '#fff', textAlign: 'center', fontFamily: F.cond, fontSize: 116, lineHeight: 1.05,
          transform: `rotate(-8deg) scale(${2.2 - 1.2 * p})`, opacity: Math.min(1, p * 2), boxShadow: '0 50px 70px #0008' }}>SECURITY FIXES<br />END</div>
      </Cam>
      <Headline lt={lt} lines={['31 DECEMBER', '2026']} color="#fff" size={150} />
    </>
  );
};

const Older = ({ t, lt, dur }) => (
  <>
    <Paper t={t} />
    <Cam lt={lt} dur={dur} from={1} to={1.04} rise={30}>
      {[['8.1', 120, 600, -6], ['8.0', 570, 650, 8], ['7.4', 150, 890, 10], ['7.0', 560, 960, -12]].map(([v, x, y, r], i) => (
        <Card key={v} x={x} y={y} w={380} h={220} rot={r} lt={lt - 0.15 - i * 0.32}>
          <div style={{ fontFamily: F.cond, fontSize: 150, lineHeight: '220px', textAlign: 'center', color: '#8d8a83' }}>{v}</div>
          <div style={{ position: 'absolute', left: 30, right: 30, top: 104, height: 16, background: RED }} />
        </Card>
      ))}
    </Cam>
    <Headline lt={lt} lines={['OLDER?', 'ALREADY STOPPED.']} size={130} />
  </>
);

const Message = ({ t, lt, dur }) => {
  const full = 'Which PHP version am I on?';
  const n = Math.floor(ip(t, [wordAt(4, 0.38), wordAt(4, 0.95)], [0, full.length], (x) => x));
  const sent = t > L[4].to - 0.1;
  return (
    <>
      <AbsoluteFill style={{ background: 'radial-gradient(900px 1100px at 50% 45%, #2a2c33, #0b0c0f 80%)' }} />
      <Cam lt={lt} dur={dur} from={1} to={1.05} rise={40}>
        <div style={{ position: 'absolute', left: 230, top: 520, width: 620, height: 1240 }}>
          <Img src={staticFile('c1/phone.png')} style={{ position: 'absolute', width: 620, filter: 'drop-shadow(0 60px 60px #000b)' }} />
          <div style={{ position: 'absolute', left: 48, top: 52, width: 524, height: 1136, borderRadius: 74, background: '#f3f1ec', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 120, background: '#e6e2d8', fontFamily: F.tech, fontWeight: 700, fontSize: 30, textAlign: 'center', paddingTop: 66, color: INK }}>Your host</div>
            <div style={{ position: 'absolute', right: 26, top: 200, maxWidth: 440, background: sent ? RED : '#fff', color: sent ? '#fff' : INK, borderRadius: '30px 30px 8px 30px', padding: '22px 26px', fontFamily: F.tech, fontWeight: 700, fontSize: 50, lineHeight: 1.2, boxShadow: '0 10px 20px #0002' }}>
              {full.slice(0, n)}{!sent && <span style={{ color: RED, opacity: Math.floor(t * 3) % 2 }}>|</span>}
            </div>
          </div>
        </div>
      </Cam>
      <Headline lt={lt} lines={['SEND YOUR HOST', 'ONE LINE.']} color="#fff" size={130} />
    </>
  );
};

const Newer = ({ t, lt, dur }) => {
  const rows = [['8.3', '2027'], ['8.4', '2028'], ['8.5', '2029'], ['8.6', '2030']];
  return (
    <>
      <Paper t={t} />
      <Cam lt={lt} dur={dur} from={1} to={1.04} rise={30}>
        {rows.map(([v, y], i) => (
          <Card key={v} x={130} y={560 + i * 170} w={820} h={140} lt={lt - 0.15 - i * 0.4} style={{ borderLeft: `22px solid ${GREEN}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: 140, padding: '0 44px' }}>
              <span style={{ fontFamily: F.cond, fontSize: 104, color: INK }}>{v}</span>
              <span style={{ fontFamily: F.tech, fontWeight: 700, fontSize: 46, color: GREEN }}>fixes until {y}</span>
            </div>
          </Card>
        ))}
        <div style={{ position: 'absolute', left: 0, right: 0, top: 1260, textAlign: 'center', fontFamily: F.lux, fontStyle: 'italic', fontSize: 36, color: '#55565c' }}>php.net, supported versions, 30 Nov 2026</div>
      </Cam>
      <Headline lt={lt} lines={[<span>MORE <span style={{ color: GREEN }}>TIME</span></span>]} size={170} />
    </>
  );
};

const Question = ({ t, lt, dur }) => {
  const p = spring({ frame: lt * FPS - 6, fps: FPS, config: S.snap });
  return (
    <>
      <Paper t={t} />
      <Cam lt={lt} dur={dur} rise={30} from={1} to={1.05}>
        <Calendar>
          <div style={{ fontFamily: F.cond, fontSize: 330, lineHeight: 1.05 }}>31</div>
          <div style={{ fontFamily: F.cond, fontSize: 92, letterSpacing: 10 }}>DECEMBER</div>
        </Calendar>
        <div style={{ position: 'absolute', left: 760, top: 610, width: 200, height: 200, borderRadius: 100, background: RED, color: '#fff', fontFamily: F.cond, fontSize: 150, lineHeight: '200px', textAlign: 'center', transform: `scale(${p})`, boxShadow: '0 30px 40px #0005' }}>?</div>
      </Cam>
      <Headline lt={lt} lines={['DO YOU KNOW', 'YOURS?']} size={150} />
    </>
  );
};

const EndCard = ({ lt }) => {
  const p = spring({ frame: lt * FPS, fps: FPS, config: S.smooth });
  return (
    <AbsoluteFill style={{ background: `radial-gradient(900px 900px at 50% 40%, #f4f1ea, #d9d4c8 80%)`, opacity: p }}>
      <Headline lt={lt} lines={['SEE IF YOUR', 'WEBSITE IS UP', 'TO STANDARD.']} size={128} top={300} />
      <div style={{ position: 'absolute', left: 190, top: 820, width: 700, padding: '34px 0', borderRadius: 30, background: GREEN, color: '#fff', textAlign: 'center', fontFamily: F.cond, fontSize: 110, boxShadow: '0 30px 40px #0004', transform: `scale(${0.96 + 0.04 * Math.sin(lt * 3)})` }}>the company site</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1100, textAlign: 'center', fontFamily: F.lux, fontStyle: 'italic', fontSize: 64, color: '#55565c' }}>The free website check</div>
      <div style={{ position: 'absolute', left: 390, top: 1230, width: 300, padding: '14px 0', borderRadius: 18, background: '#fff', display: 'flex', justifyContent: 'center', boxShadow: '0 14px 24px #0002' }}><Img src={staticFile('logo.png')} style={{ width: 260 }} /></div>
    </AbsoluteFill>
  );
};

const Caption = ({ t }) => {
  const l = L.find((x) => t >= x.at - 0.05 && t < x.to + 0.15);
  if (!l) return null;
  const groups = [];   // whole sentences where they fit, otherwise four words at a time
  l.text.split(/(?<=[.?!])\s+/).forEach((sent) => { const w = sent.split(' '); for (let i = 0; i < w.length;) { const n = w.length - i <= 6 ? w.length - i : 4; groups.push(w.slice(i, i + n).join(' ')); i += n; } });
  const g = groups[Math.max(0, Math.min(groups.length - 1, Math.floor(((t - l.at) / (l.to - l.at)) * groups.length)))];
  return (
    <div style={{ position: 'absolute', left: 80, right: 80, top: 1350, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: 'rgba(14,15,18,0.9)', borderRadius: 22, padding: '16px 32px', textAlign: 'center', fontFamily: F.tech, fontWeight: 700, fontSize: 48, color: C.white }}>{g}</div>
    </div>
  );
};

const PARTS = [Hook, Check, Stamp, Older, Message, Newer, Question];

export const Dec31 = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const i = Math.max(0, SHOTS.findIndex((s) => s > t) - 1);
  const lt = t - SHOTS[i], dur = SHOTS[i + 1] - SHOTS[i];
  const Part = PARTS[i];
  return (
    <AbsoluteFill style={{ background: '#d9d4c8' }}>
      {Part ? <Part t={t} lt={lt} dur={dur} /> : <EndCard lt={lt} />}
      <Grain />
      <Finish />
      <Caption t={t} />
      <Audio src={staticFile('audio/dec31.wav')} />
      <QaProbe />
    </AbsoluteFill>
  );
};
