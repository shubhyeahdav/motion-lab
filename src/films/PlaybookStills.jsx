// Playbook v3 (owner's brief, 11 Dec 2026): mock-up stills for A2 (street), C1 (timer test) and D2 (scoreboard).
// Mock-up gate only: one still per frame for approval. Rules from the brief: frame 0 is the subject in the scene,
// the picture changes on the content word, state changes are shown, not labelled.
// Placeholders that the owner must film are marked OWNER FILMS; unproven numbers carry a NEEDS PROOF badge
// (on the board only, never in the film). Shop and site names are fictional and labelled EXAMPLE.
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { C, INTER, MONO, SERIF, PaperGround, WarmGround, GlassGround, Grain } from '../fx/kit.jsx';
import { SlateGround, At, Pic, ScanCta } from '../fx/ui.jsx';
import { KoraPhone } from '../fx/kora.jsx';

const Sky = () => <AbsoluteFill style={{ background: 'linear-gradient(180deg,#141C3E 0%,#2B3266 34%,#6A5F8E 52%,#D99A78 66%,#2A2630 67%,#1C1A22 100%)' }} />;
const Plate = ({ name, style }) => <Img src={staticFile(`longform/${name}.png`)} style={{ position: 'absolute', inset: 0, width: 1080, height: 1920, ...style }} />;
const Shade = () => <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(4,6,16,.35) 0%, transparent 18%, transparent 66%, rgba(4,6,16,.78) 88%), radial-gradient(ellipse 90% 70% at 50% 45%, transparent 60%, rgba(4,6,16,.45) 100%)' }} />;
const Cap = ({ text, key1 = [], dark = true, y = 1480, size = 64 }) => (
  <div style={{ position: 'absolute', left: 80, right: 80, top: y, textAlign: 'center', fontFamily: INTER, fontWeight: 800, fontSize: size, lineHeight: 1.12, letterSpacing: '-0.025em', color: dark ? '#FFF8EE' : C.ink, textShadow: dark ? '0 6px 30px rgba(0,0,0,.5)' : 'none' }}>
    {text.split(' ').map((w, i) => <span key={i} style={key1.includes(w.replace(/[.,?]/g, '')) ? { color: dark ? '#FFC98A' : C.blue } : {}}>{w} </span>)}
  </div>
);
const Badge = ({ t, x = 70, y = 170, c = '#E4A32B' }) => (
  <div style={{ position: 'absolute', left: x, top: y, padding: '8px 14px', borderRadius: 8, border: `2px solid ${c}`, color: c, fontFamily: MONO, fontWeight: 700, fontSize: 20, letterSpacing: '0.16em', background: 'rgba(0,0,0,.35)' }}>{t}</div>
);
const Example = ({ x, y, dark = true }) => <div style={{ position: 'absolute', left: x, top: y, fontFamily: MONO, fontWeight: 700, fontSize: 20, letterSpacing: '0.22em', color: dark ? 'rgba(255,255,255,.55)' : 'rgba(10,22,40,.45)' }}>EXAMPLE</div>;
// lettering on the warm shop's sign, set in the plate's perspective
const SignText = ({ x, y, w, size = 46, rot = 0, skew = 0, o = 1 }) => (
  <div style={{ position: 'absolute', left: x - w / 2, top: y - size * 0.7, width: w, textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontWeight: 600, fontSize: size, color: '#E8C98A', textShadow: '0 0 16px rgba(232,201,138,.5)', transform: `rotate(${rot}deg) skewY(${skew}deg)`, opacity: o }}>Pine Row</div>
);
const Chip = ({ t, c = C.green, x, y }) => (
  <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', display: 'flex', alignItems: 'center', gap: 10, padding: '10px 18px 10px 10px', borderRadius: 99, background: 'rgba(255,255,255,.94)', boxShadow: '0 16px 40px rgba(0,0,0,.35)', fontFamily: INTER, fontWeight: 800, fontSize: 26, color: C.ink }}>
    <div style={{ width: 36, height: 36, borderRadius: 99, background: c, color: '#fff', display: 'grid', placeItems: 'center', fontSize: 22 }}>{c === C.red ? '×' : '✓'}</div>{t}
  </div>
);
const Live = () => (
  <div style={{ position: 'absolute', left: 70, right: 70, top: 180, height: 290, borderRadius: 30, border: '3px dashed rgba(255,255,255,.55)', background: 'repeating-linear-gradient(135deg, rgba(255,255,255,.05) 0 18px, rgba(255,255,255,.0) 18px 36px)', display: 'grid', placeItems: 'center', textAlign: 'center', fontFamily: MONO, color: 'rgba(255,255,255,.85)' }}>
    <div><div style={{ fontWeight: 700, fontSize: 30, letterSpacing: '0.2em' }}>OWNER FILMS</div><div style={{ fontSize: 24, marginTop: 14, lineHeight: 1.5, opacity: 0.8 }}>live ChatGPT answer, recorded on screen<br />business names blurred</div></div>
  </div>
);
const CTA = ({ text, key1 }) => (<><WarmGround /><ScanCta f={200} from={90} letters={[100, 104, 108, 112]} reply={140} ease={() => 1} /><Cap text={text} key1={key1} dark={false} y={1500} /></>);
const Ring = ({ p, label, red = false, y = 820, r = 330 }) => (
  <svg width="1080" height="1920" style={{ position: 'absolute', inset: 0 }}>
    <circle cx="540" cy={y} r={r} fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="18" />
    <circle cx="540" cy={y} r={r} fill="none" stroke={red ? C.red : '#FFC24B'} strokeWidth="18" strokeLinecap="round" strokeDasharray={`${2 * Math.PI * r * p} 9999`} transform={`rotate(-90 540 ${y})`} />
    <text x="540" y={y + 70} textAnchor="middle" fontFamily={INTER} fontWeight="900" fontSize="210" fill={red ? '#FF8C7A' : '#FFF8EE'} letterSpacing="-8">{label}</text>
  </svg>
);
const Report = ({ score, k, dim = 0, hi = false, w = 300 }) => (
  <div style={{ width: w, padding: 22, borderRadius: 22, background: hi ? '#FFFFFF' : 'rgba(255,255,255,.92)', boxShadow: hi ? '0 0 0 4px #20B27A, 0 30px 80px rgba(0,0,0,.4)' : '0 24px 60px rgba(0,0,0,.35)', filter: `grayscale(${dim}) brightness(${1 - dim * 0.45})`, fontFamily: INTER, color: C.ink, boxSizing: 'border-box' }}>
    <div style={{ height: 18, width: '62%', borderRadius: 6, background: '#C9CFD8', filter: 'blur(4px)' }} />
    <div style={{ fontWeight: 900, fontSize: 84, letterSpacing: '-0.04em', marginTop: 10, color: hi ? C.green : C.ink }}>{score}</div>
    <div style={{ fontFamily: MONO, fontSize: 18, letterSpacing: '0.12em', color: '#6B7280' }}>{k}</div>
  </div>
);

const STILLS = [
  // ── A2 street (34 s) ──
  () => (<AbsoluteFill><Sky /><Plate name="a2-street" /><Shade /><Live /><SignText x={190} y={565} w={360} size={44} rot={4} skew={4} /><Example x={70} y={660} />
    <Cap text="I asked ChatGPT for the best in Kathmandu." key1={['ChatGPT']} /></AbsoluteFill>),
  () => (<AbsoluteFill><Sky /><Plate name="a2-street" /><Shade /><SignText x={190} y={565} w={360} size={44} rot={4} skew={4} />
    <Chip t="Named" x={250} y={470} />
    <At x={640} y={1060} r={-3}><div style={{ width: 520, padding: '26px 30px', borderRadius: 18, background: '#F7F2E9', boxShadow: '0 40px 90px rgba(0,0,0,.5)', fontFamily: INTER, color: C.ink }}>
      <div style={{ fontFamily: MONO, fontSize: 18, letterSpacing: '0.18em', color: '#8C8378', marginBottom: 14 }}>NAMED</div>
      {['Pine Row', '', ''].map((t, i) => <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 34, fontWeight: 800, marginTop: 8 }}><span style={{ color: '#8C8378' }}>{i + 1}</span>{t ? <span>{t}</span> : <span style={{ width: 260, height: 26, borderRadius: 8, background: '#D9D0C2', filter: 'blur(3px)' }} />}<span style={{ marginLeft: 'auto', color: C.green }}>✓</span></div>)}
    </div></At>
    <Cap text="It named three." key1={['three']} /></AbsoluteFill>),
  () => (<AbsoluteFill><Sky /><Plate name="a2-pair" /><Shade /><SignText x={248} y={735} w={420} size={54} /><Example x={70} y={170} />
    <At x={250} y={520}><Pic src="num-1-ceramic" h={180} /></At><At x={820} y={520} o={0.55}><Pic src="num-0-ceramic" h={180} /></At>
    <AbsoluteFill style={{ background: 'linear-gradient(90deg, transparent 50%, rgba(4,6,16,.35) 54%)' }} />
    <Cap text="Yours wasn't one." key1={["wasn't"]} /></AbsoluteFill>),
  () => (<AbsoluteFill><Sky /><Plate name="a2-glass" /><Shade /><Example x={70} y={170} /><Badge t="NEEDS PROOF · 59" x={700} y={170} />
    <At x={540} y={1080}><div style={{ fontFamily: INTER, fontWeight: 900, fontSize: 300, letterSpacing: '-0.06em', color: '#F4F7FB', textShadow: '0 20px 60px rgba(0,0,0,.5)', lineHeight: 1 }}>59</div></At>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 1240, textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 30, letterSpacing: '0.3em', color: 'rgba(255,255,255,.8)' }}>CHARACTERS</div>
    <Cap text="Not worse. Unreadable." key1={['Unreadable']} /></AbsoluteFill>),
  () => (<AbsoluteFill><Sky /><Plate name="a2-clear" /><Shade /><SignText x={248} y={735} w={420} size={54} /><Example x={70} y={170} />
    <At x={330} y={460}><Pic src="num-145-ceramic" h={170} /></At><At x={800} y={460}><Pic src="num-14-ceramic" h={170} /></At>
    <Cap text="145 checks. 14 questions." key1={['145', '14']} /></AbsoluteFill>),
  () => (<AbsoluteFill><CTA text="Which side are you on? Comment SCAN." key1={['SCAN']} /></AbsoluteFill>),

  // ── C1 timer test (33 s) ──
  () => (<AbsoluteFill><SlateGround /><Ring p={0.98} label="30" y={440} r={210} /><At x={540} y={1060} s={0.62}><KoraPhone scale={1.3} baked dark label={false} /></At>
    <Cap text="30 seconds to reach you. Timer starts now." key1={['30', 'now']} y={1560} size={56} /></AbsoluteFill>),
  () => (<AbsoluteFill><SlateGround /><At x={450} y={800}><KoraPhone scale={1.2} baked scroll={260} dark /></At>
    <div style={{ position: 'absolute', right: 60, top: 1150, fontFamily: INTER, fontWeight: 900, fontSize: 110, color: '#FFC24B', letterSpacing: '-0.04em' }}>0:12</div>
    <Badge t="OWNER FILMS · REAL SCROLL" x={70} y={1390} c="#9CC2FF" />
    <Cap text="Still scrolling?" key1={['scrolling']} /></AbsoluteFill>),
  () => (<AbsoluteFill><SlateGround /><Ring p={5 / 30} label="5" red y={700} r={330} /><Badge t="NEEDS PROOF · LEFT AT FIVE" x={70} y={170} />
    <Cap text="Your customer left at five." key1={['five']} /></AbsoluteFill>),
  () => (<AbsoluteFill><PaperGround /><At x={540} y={800}><KoraPhone scale={1.35} fixed baked /></At>
    <div style={{ position: 'absolute', left: 548, top: 1004, width: 240, height: 128, borderRadius: 22, boxShadow: '0 0 0 6px rgba(32,178,122,.9), 0 0 60px rgba(32,178,122,.6)' }} />
    <Cap text="Put the number where a thumb can reach it." key1={['reach']} dark={false} y={1560} size={56} /></AbsoluteFill>),
  () => (<AbsoluteFill><SlateGround /><At x={540} y={800}><KoraPhone scale={1.35} baked check={1} scroll={330} dark /></At>
    <Cap text="The check finds the number problem. The test finds the rest." key1={['check', 'test']} y={1540} size={54} /></AbsoluteFill>),
  () => (<AbsoluteFill><CTA text="Your time? Comment it. Or comment SCAN." key1={['SCAN']} /></AbsoluteFill>),

  // ── D2 scoreboard (30 s) ──
  () => (<AbsoluteFill><GlassGround />
    {[[220, 420, -6], [540, 360, 0], [860, 420, 6], [300, 760, -3], [780, 760, 3]].map(([x, y, r], i) => <At key={i} x={x} y={y} r={r}><Report score={[92, 88, 95, 90, '?'][i]} k={['SPEED', 'DESIGN', 'SEO', 'MOBILE', 'CAN THEY REACH YOU'][i]} w={i === 4 ? 340 : 280} /></At>)}
    <Cap text="Five checkers tested this site." key1={['Five']} /></AbsoluteFill>),
  () => (<AbsoluteFill><GlassGround />
    {[[220, 420, -6], [540, 360, 0], [860, 420, 6], [300, 760, -3], [780, 760, 3]].map(([x, y, r], i) => <At key={i} x={x} y={y} r={r}><Report score={[92, 88, 95, 90, '?'][i]} k={['SPEED', 'DESIGN', 'SEO', 'MOBILE', 'CAN THEY REACH YOU'][i]} dim={i < 4 ? 1 : 0} w={i === 4 ? 340 : 280} /></At>)}
    <Cap text="Four checked the paint." key1={['paint']} /></AbsoluteFill>),
  () => (<AbsoluteFill><SlateGround /><Badge t="EXAMPLE SCORE" x={70} y={170} c="#9CC2FF" />
    <svg width="1080" height="1920" style={{ position: 'absolute', inset: 0 }}>
      <path d="M 220 900 A 320 320 0 0 1 860 900" fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="34" strokeLinecap="round" />
      <path d="M 220 900 A 320 320 0 0 1 836 790" fill="none" stroke="#20B27A" strokeWidth="34" strokeLinecap="round" />
      <path d="M 560 560 L 520 640 L 575 690 L 530 790" fill="none" stroke="#FFF8EE" strokeWidth="5" />
      <text x="540" y="880" textAnchor="middle" fontFamily={INTER} fontWeight="900" fontSize="190" fill="#FFF8EE" letterSpacing="-8">92</text>
    </svg>
    <Cap text="High score. But scores don't answer phones." key1={['phones']} y={1480} /></AbsoluteFill>),
  () => (<AbsoluteFill><GlassGround />
    {[[220, 380, -6], [540, 330, 0], [860, 380, 6], [540, 1260, -3]].map(([x, y, r], i) => <At key={i} x={x} y={y} r={r} o={0.35}><Report score={[92, 88, 95, 90][i]} k={['SPEED', 'DESIGN', 'SEO', 'MOBILE'][i]} dim={1} w={280} /></At>)}
    <At x={540} y={880} s={1.5}><Report score="No" k="PHONE: FOOTER ONLY" hi w={360} /></At>
    <Cap text="One checked the shop." key1={['shop']} /></AbsoluteFill>),
  () => (<AbsoluteFill><PaperGround /><At x={300} y={830}><KoraPhone scale={0.96} baked check={1} scroll={330} /></At><At x={790} y={830}><KoraPhone scale={0.96} fixed baked label={false} /></At>
    <Cap text="Can a customer reach you? That's the score that rings." key1={['reach']} dark={false} y={1520} size={54} /></AbsoluteFill>),
  () => (<AbsoluteFill><CTA text="Comment SCAN. The check reads the shop." key1={['SCAN']} /></AbsoluteFill>),
];

export const PLAYBOOK_STILLS = STILLS.length;
export const PlaybookStills = () => {
  const f = useCurrentFrame();
  const S = STILLS[Math.min(STILLS.length - 1, f)];
  return <S />;
};
