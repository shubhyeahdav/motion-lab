// Website court, episode 1 (campaign script 1). Timing comes from the voiced lines
// (court.timeline.json, written by audio/mix_court.py); composition follows docs/COMPOSITION.md: headline band at the
// top, one subject in the middle with eyes near y 700, captions above Instagram's own text, singles not two-shots.
import React from 'react';
import { AbsoluteFill, Audio, Img, interpolate, random, spring, staticFile, useCurrentFrame } from 'remotion';
import { Finish, ip } from '../lib/fx';
import { QaProbe } from '../lib/qa';
import { C, E, F, FPS, S } from '../lib/theme';
import TL from './court.timeline.json';

const L = TL.lines;
export const COURT_DURATION = Math.ceil(TL.total * FPS);
const cut = (i) => L[i].at - 0.12;
const SHOTS = [0, cut(1), cut(2), cut(3), cut(5), cut(6), cut(7), cut(8), TL.speechEnd + 0.35, TL.total];
const img = (n) => staticFile(`court/${n}.png`);
const RED = '#FF4B33', GREEN = '#7FE0A8', BLUE = '#7CC4FF', WARM = '#FFCF8A';
const speaking = (who, t) => L.some((l) => l.who === who && t > l.at && t < l.to);
const wordAt = (i, frac) => L[i].at + (L[i].to - L[i].at) * frac;

// the room: panelled wood, a warm spotlight, a floor; textures in public/court (made in this repo)
const Room = ({ t, light = WARM, lx = 50 }) => (
  <AbsoluteFill style={{ background: 'repeating-linear-gradient(90deg,#3a1d10 0 256px,#150a05 256px 270px,#24110a 270px 340px,#150a05 340px 354px)' }}>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 1180, height: 26, background: 'linear-gradient(#a8772c,#4a2f10)', boxShadow: '0 14px 30px #0009' }} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: 1206, bottom: 0, background: 'linear-gradient(#1d0d06,#080402)' }} />
    <AbsoluteFill style={{ background: `radial-gradient(800px 1000px at ${lx}% 38%, ${light}44, transparent 70%), radial-gradient(ellipse at 50% 42%, transparent 34%, #000000d8 95%)` }} />
    <Img src={img('Atmospheric_Light_03')} style={{ position: 'absolute', inset: 0, width: 1080, height: 1920, objectFit: 'cover', mixBlendMode: 'screen', opacity: 0.7, transform: `translateY(${Math.sin(t * 0.4) * 20}px)` }} />
  </AbsoluteFill>
);

// film grain that moves every frame, and paper scratches
const Grain = () => {
  const f = useCurrentFrame();
  return (
    <>
      <Img src={img('Noise_paper_02')} style={{ position: 'absolute', inset: -60, width: 1200, height: 2040, objectFit: 'cover', mixBlendMode: 'overlay', opacity: 0.5, transform: `translate(${(random(`gx${f}`) - 0.5) * 60}px, ${(random(`gy${f}`) - 0.5) * 60}px)` }} />
      <Img src={img('Paper_06')} style={{ position: 'absolute', inset: 0, width: 1080, height: 1920, objectFit: 'cover', mixBlendMode: 'screen', opacity: 0.05 }} />
    </>
  );
};

// the headline lives in the top band and is on screen from the shot's first frame (it settles, it doesn't fade in)
const Headline = ({ lt, lines, size = 150, top = 250 }) => {
  const p = spring({ frame: lt * FPS, fps: FPS, config: S.snap });
  return (
    <div style={{ position: 'absolute', left: 30, right: 30, top, textAlign: 'center', fontFamily: F.cond, fontSize: size, lineHeight: 1.02, color: C.white, textShadow: '0 12px 34px #000c', transform: `scale(${1.12 - 0.12 * p})`, transformOrigin: '50% 0' }}>
      {lines.map((l, i) => <div key={i}>{l}</div>)}
    </div>
  );
};

// a character image: settles in on the cut, breathes, and bobs a little only while speaking
const Actor = ({ src, x, y, w, t, lt, who, light = 'brightness(.92) sepia(.3) saturate(1.15)', rim = '#ffcf8acc', anchor = 'translate(0,0)' }) => {
  const settle = spring({ frame: lt * FPS, fps: FPS, config: S.smooth });
  const talk = who && speaking(who, t) ? Math.sin(t * 9) * 4 : 0;
  const breathe = 1 + Math.sin(t * 1.6) * 0.008;
  return (
    <Img src={img(src)} style={{ position: 'absolute', left: x, top: y + (1 - settle) * 40 + talk, width: w, transform: `${anchor} scale(${breathe}, ${breathe * (0.97 + 0.03 * settle)})`, transformOrigin: '50% 100%',
      filter: `${light} drop-shadow(-4px -3px 0 ${rim}) drop-shadow(0 30px 40px #000b)` }} />
  );
};

const Dock = ({ y, w = 1080, x = 0 }) => <Img src={img('dock')} style={{ position: 'absolute', left: x, top: y, width: w, filter: 'brightness(.9) drop-shadow(0 -14px 30px #000a)' }} />;
const Tag = ({ x, y, text, bg = RED, size = 44, rot = -4, lt = 1 }) => {
  const p = spring({ frame: lt * FPS, fps: FPS, config: S.snap });
  return <div style={{ position: 'absolute', left: x, top: y, transform: `rotate(${rot}deg) scale(${p})`, background: bg, color: C.white, fontFamily: F.cond, fontSize: size, padding: '18px 30px', borderRadius: 12, boxShadow: '0 22px 34px #000a', whiteSpace: 'nowrap', opacity: lt < 0 ? 0 : 1 }}>{text}</div>;
};
const Paper = ({ x, y, w, h, rot = 0, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, transform: `rotate(${rot}deg)`, background: '#fbf7ec', borderRadius: 16, boxShadow: '0 40px 60px #000c', overflow: 'hidden' }}>
    {children}
    <Img src={img('Hand_Made_paper_04')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'invert(1) contrast(1.2)', mixBlendMode: 'multiply', opacity: 0.17 }} />
    <Img src={img('Fold_04')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', mixBlendMode: 'screen', opacity: 0.3 }} />
  </div>
);
const Button = ({ x, y, w, label = 'CLICK HERE', color = 'blue' }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: w * 0.46 }}>
    <Img src={img(`button_${color}`)} style={{ position: 'absolute', width: w, filter: 'drop-shadow(0 36px 34px #000b)' }} />
    <div style={{ position: 'absolute', left: 0, width: w, top: w * 0.14, textAlign: 'center', fontFamily: F.cond, fontSize: w * 0.13, lineHeight: 1.3, color: C.white, textShadow: '0 4px 8px #0008' }}>{label}</div>
  </div>
);
// the camera: a slow vertical move per shot (vertical moves suit 9:16), layers at different depths move differently
const Cam = ({ lt, dur, from = 1, to = 1.06, rise = 0, children }) => {
  const k = ip(lt, [0, dur], [0, 1], E.drift);
  return <AbsoluteFill style={{ transform: `translateY(${rise * (1 - k)}px) scale(${from + (to - from) * k})`, transformOrigin: '50% 40%' }}>{children}</AbsoluteFill>;
};

const Hook = ({ t, lt, dur }) => {
  const swing = interpolate(lt, [0, 0.14, 0.2, 0.5], [-38, 14, 8, 10], { extrapolateRight: 'clamp' });
  const hit = Math.max(0, 1 - lt / 0.45);
  return (
    <>
      <Room t={t} />
      <Cam lt={lt} dur={dur} from={1.02} to={1.08}>
        <div style={{ position: 'absolute', inset: 0, transform: `translate(${(random(`h${Math.floor(lt * 30)}`) - 0.5) * 26 * hit}px, ${(random(`v${Math.floor(lt * 30)}`) - 0.5) * 26 * hit}px)` }}>
          <Button x={90} y={700} w={900} />
          <Dock y={1010} />
          {Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2, r = 330 + random(`b${i}`) * 140 + lt * 300;
            return <div key={i} style={{ position: 'absolute', left: 540 + Math.cos(a) * r, top: 900 + Math.sin(a) * r * 0.7, width: 46, height: 12, background: WARM, opacity: hit, transform: `rotate(${a}rad)` }} />; })}
          <Img src={img('gavel')} style={{ position: 'absolute', left: 600, top: 600, width: 440, transformOrigin: '88% 82%', transform: `rotate(${swing}deg)`, filter: 'drop-shadow(0 30px 30px #000c)' }} />
        </div>
      </Cam>
      <Headline lt={lt} lines={['THIS BUTTON', <span>IS ON <span style={{ color: RED }}>TRIAL.</span></span>]} />
    </>
  );
};

const Prosecutor = ({ t, lt, dur }) => (
  <>
    <Room t={t} light={BLUE} lx={35} />
    <Cam lt={lt} dur={dur} rise={60} from={1} to={1.04}>
      <Actor src="addy_point" x={70} y={600} w={640} t={t} lt={lt} who="B" light="brightness(.95)" rim="#9fd0ffcc" />
      <Paper x={560} y={630} w={380} h={260} rot={5}><div style={{ fontFamily: F.cond, fontSize: 92, color: '#1a3fbf', textDecoration: 'underline', textAlign: 'center', lineHeight: '260px' }}>Click here</div></Paper>
      <Tag x={550} y={575} text="EXHIBIT A" size={40} lt={lt - 0.25} />
    </Cam>
    <Headline lt={lt} lines={['CLICK HERE', <span>FOR <span style={{ color: BLUE }}>WHAT?</span></span>]} />
  </>
);

const Defence = ({ t, lt, dur, pose, lines, size = 120, wide = false }) => (
  <>
    <Room t={t} light={GREEN} lx={60} />
    <Cam lt={lt} dur={dur} from={1} to={1.05} rise={30}>
      <Actor src={pose} x={wide ? -260 : -110} y={wide ? 360 : 470} w={wide ? 1600 : 1300} t={t} lt={lt} who="F" />
      <Dock y={wide ? 1290 : 1180} />
    </Cam>
    <Headline lt={lt} lines={lines} size={size} />
  </>
);

const ExhibitB = ({ t, lt, dur }) => {
  const lit = (k) => t >= (k === 0 ? L[3].at : wordAt(4, (k - 1) / 3));
  return (
    <>
      <Room t={t} light={'#FF8A5C'} />
      <Cam lt={lt} dur={dur} rise={50} from={1} to={1.03}>
        <Paper x={100} y={560} w={880} h={720} rot={-1.5}>
          {[0, 1, 2, 3].map((k) => (
            <div key={k} style={{ height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.cond, fontSize: 112, color: '#1a3fbf', textDecoration: 'underline', borderBottom: k < 3 ? '4px solid #ddd6c4' : 0,
              background: lit(k) ? 'linear-gradient(90deg,#ffd24d88,#ffd24d22)' : 'transparent', opacity: lit(k) ? 1 : 0.45 }}>click here</div>
          ))}
        </Paper>
        <Tag x={86} y={512} text="EXHIBIT B" size={40} lt={lt - 0.15} />
      </Cam>
      <Headline lt={lt} lines={['READ ONLY', 'THE LINKS']} />
    </>
  );
};

const Witness = ({ t, lt, dur }) => {
  const cx = 600 + Math.sin(lt * 2.2) * 120, cy = 900 + Math.cos(lt * 1.7) * 50;
  return (
    <>
      <Room t={t} light={'#FFE7B0'} />
      <Cam lt={lt} dur={dur} from={1.02} to={1.08}>
        <Button x={90} y={720} w={900} />
        <div style={{ position: 'absolute', left: cx - 60, top: cy - 60, width: 120, height: 120, borderRadius: 60, border: '10px solid #fff', background: '#ffffff40', boxShadow: '0 0 60px #fff8' }} />
        <Tag x={60} y={560} text="WILL I PAY?" bg="#141416" size={60} lt={t - wordAt(6, 0.42)} rot={-6} />
        <Tag x={560} y={1130} text="DOWNLOAD?" bg="#141416" size={60} lt={t - wordAt(6, 0.75)} rot={5} />
      </Cam>
      <Headline lt={lt} lines={['THE VISITOR', 'FROZE.']} />
    </>
  );
};

const Jury = ({ t, lt, dur }) => (
  <>
    <Room t={t} />
    <Cam lt={lt} dur={dur} rise={60} from={1} to={1.04}>
      <Img src={img('scales')} style={{ position: 'absolute', left: 190, top: 520, width: 700, filter: 'drop-shadow(0 30px 34px #000c)', transform: `rotate(${Math.sin(t * 2) * 3}deg)`, transformOrigin: '50% 30%' }} />
      <Tag x={90} y={1060} text="GUILTY" size={86} rot={-7} lt={lt - 0.35} />
      <Tag x={560} y={1070} text="NOT GUILTY" bg="#126b45" size={66} rot={6} lt={lt - 0.6} />
      <Img src={img('block')} style={{ position: 'absolute', left: 300, top: 1560, width: 480, filter: 'blur(3px) brightness(.8)' }} />
    </Cam>
    <Headline lt={lt} lines={['GUILTY', 'OR NOT?']} size={170} />
  </>
);

const EndCard = ({ lt }) => {
  const p = spring({ frame: lt * FPS, fps: FPS, config: S.smooth });
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(900px 900px at 50% 40%, #2a160c, #0b0604 80%)', opacity: p }}>
      <Headline lt={lt} lines={['SEE IF YOUR', 'WEBSITE IS UP', 'TO STANDARD.']} size={128} top={300} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 800, display: 'flex', justifyContent: 'center' }}><Button x={0} y={0} w={760} label="the company site" color="green" /></div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1150, textAlign: 'center', fontFamily: F.lux, fontStyle: 'italic', fontSize: 64, color: '#FFD9A0' }}>The free website check</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1240, textAlign: 'center', fontFamily: F.lux, fontStyle: 'italic', fontSize: 40, color: '#C9A374' }}>next: the verdict, using your reasons</div>
      <div style={{ position: 'absolute', left: 390, top: 1330, width: 300, padding: '14px 0', borderRadius: 18, background: C.paper, display: 'flex', justifyContent: 'center' }}><Img src={staticFile('logo.png')} style={{ width: 260 }} /></div>
    </AbsoluteFill>
  );
};

// captions: a few words at a time, with who is speaking
const Caption = ({ t }) => {
  const l = L.find((x) => t >= x.at - 0.05 && t < x.to + 0.15);
  if (!l) return null;
  const groups = [];   // whole sentences where they fit, otherwise four words at a time
  l.text.split(/(?<=[.?!])\s+/).forEach((sent) => { const w = sent.split(' '); for (let i = 0; i < w.length;) { const n = w.length - i <= 6 ? w.length - i : 4; groups.push(w.slice(i, i + n).join(' ')); i += n; } });
  const g = groups[Math.max(0, Math.min(groups.length - 1, Math.floor(((t - l.at) / (l.to - l.at)) * groups.length)))];
  return (
    <div style={{ position: 'absolute', left: 80, right: 80, top: 1336, display: 'flex', justifyContent: 'center' }}>
      <div data-qa="group" style={{ background: 'rgba(10,11,14,0.88)', borderRadius: 22, padding: '14px 30px', textAlign: 'center', fontFamily: F.tech, fontWeight: 700, fontSize: 46, color: C.white }}>
        <div style={{ fontSize: 26, letterSpacing: 3, color: l.who === 'B' ? BLUE : GREEN }}>{l.who === 'B' ? 'ADDY' : 'FOUNDER'}</div>{g}
      </div>
    </div>
  );
};

const PARTS = [Hook, Prosecutor, (p) => <Defence {...p} pose="pose_shrug" lines={['YOUR HONOUR,', <span>EVERYONE <span style={{ color: GREEN }}>USES IT.</span></span>]} size={112} />,
  ExhibitB, (p) => <Defence {...p} wide pose="pose_arms_crossed" lines={['VERY', 'CONSISTENT.']} size={150} />, Witness,
  (p) => <Defence {...p} wide pose="pose_worried" lines={['CAN I', 'APPEAL?']} size={170} />, Jury];

export const Court = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const i = Math.max(0, SHOTS.findIndex((s) => s > t) - 1);
  const lt = t - SHOTS[i], dur = SHOTS[i + 1] - SHOTS[i];
  const Part = PARTS[i];
  return (
    <AbsoluteFill style={{ background: '#080402' }}>
      {Part ? <Part t={t} lt={lt} dur={dur} /> : <EndCard lt={lt} />}
      {Part && <div style={{ position: 'absolute', left: 40, top: 1462, fontFamily: F.tech, fontWeight: 700, fontSize: 24, letterSpacing: 6, color: '#c9a374aa' }}>EXAMPLE SITE</div>}
      <Grain />
      <Finish />
      <Caption t={t} />
      <Audio src={staticFile('audio/court.wav')} />
      <QaProbe />
    </AbsoluteFill>
  );
};
