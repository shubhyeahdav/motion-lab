// Promotion slate, 11 Dec 2026: mock-up stills for three new Reels plus the upgraded EXAMPLE site.
// Mock-up gate only: one still per frame, for the owner's approval before any motion is built.
// Approved claims only (145 checks, 14 questions, plain English, about a minute, fixed price agreed first,
// run it again). Kora Homes is fictional and always labelled EXAMPLE. No robot in these cuts.
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { C, INTER, MONO, SERIF, PaperGround, WarmGround, GlassGround, Grain } from '../fx/kit.jsx';
import { SlateGround, At, Pic, ScanCta } from '../fx/ui.jsx';
import { KoraPhone, KoraSite } from '../fx/kora.jsx';

// caption: one line or two, sits above the 170 px bottom safe zone; the key word carries the accent
const Cap = ({ text, key1 = [], dark = true, y = 1500, size = 66 }) => (
  <div style={{ position: 'absolute', left: 80, right: 80, top: y, textAlign: 'center', fontFamily: INTER, fontWeight: 800, fontSize: size, lineHeight: 1.12, letterSpacing: '-0.025em', color: dark ? '#FFF8EE' : C.ink, textShadow: dark ? '0 6px 30px rgba(0,0,0,.45)' : 'none' }}>
    {text.split(' ').map((w, i) => <span key={i} style={key1.includes(w.replace(/[.,?]/g, '')) ? { color: dark ? '#8FB4FF' : C.blue } : {}}>{w} </span>)}
  </div>
);
const Label = ({ t, dark = true }) => (
  <div style={{ position: 'absolute', left: 70, top: 160, fontFamily: MONO, fontWeight: 700, fontSize: 22, letterSpacing: '0.22em', color: dark ? 'rgba(255,255,255,.45)' : 'rgba(10,22,40,.4)' }}>{t}</div>
);
const Card = ({ k, t, sub, w = 820, tone = 'light', r = 0 }) => (
  <div style={{ width: w, padding: '30px 36px', borderRadius: 30, background: tone === 'light' ? '#FFFFFF' : 'rgba(255,255,255,.08)', border: tone === 'light' ? 'none' : '1.5px solid rgba(255,255,255,.18)', boxShadow: '0 40px 90px rgba(0,0,0,.25)', transform: `rotate(${r}deg)`, fontFamily: INTER, color: tone === 'light' ? C.ink : '#F2F5FA', boxSizing: 'border-box' }}>
    <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 20, letterSpacing: '0.18em', color: k === 'FIX FIRST' ? C.red : C.blue, marginBottom: 12 }}>{k}</div>
    <div style={{ fontWeight: 800, fontSize: 42, lineHeight: 1.12, letterSpacing: '-0.02em' }}>{t}</div>
    {sub && <div style={{ fontWeight: 500, fontSize: 28, lineHeight: 1.35, marginTop: 12, opacity: 0.7 }}>{sub}</div>}
  </div>
);
const Ring = ({ p = 0.1, r = 470, y = 860, c = '#E3A04B' }) => (
  <svg width="1080" height="1920" style={{ position: 'absolute', inset: 0 }}>
    <circle cx="540" cy={y} r={r} fill="none" stroke="rgba(120,90,50,.14)" strokeWidth="6" />
    <circle cx="540" cy={y} r={r} fill="none" stroke={c} strokeWidth="6" strokeLinecap="round" strokeDasharray={`${2 * Math.PI * r * p} 9999`} transform={`rotate(-90 540 ${y})`} />
    {Array.from({ length: 60 }).map((_, i) => { const a = (i / 60) * Math.PI * 2; return <line key={i} x1={540 + Math.sin(a) * (r + 18)} y1={y - Math.cos(a) * (r + 18)} x2={540 + Math.sin(a) * (r + (i % 5 ? 28 : 40))} y2={y - Math.cos(a) * (r + (i % 5 ? 28 : 40))} stroke="rgba(120,90,50,.35)" strokeWidth={i % 5 ? 2 : 4} />; })}
  </svg>
);
const CTA = () => (<><WarmGround /><ScanCta f={200} from={90} letters={[100, 104, 108, 112]} reply={140} ease={() => 1} /></>);

const JARGON = ['LCP 4.2 s on mobile', 'CLS 0.31', 'img missing alt attribute', 'render-blocking resources: 7', 'meta robots: noindex on /pricing', 'H1 count: 0', 'tel: link not found', 'form action returns 302', 'structured data: none', 'TTFB 1.9 s', 'contrast ratio 2.8:1', 'canonical mismatch', 'unused JavaScript 412 KB', 'og:image missing'];

const STILLS = [
  // ── 0-1: the upgraded EXAMPLE site ──
  () => (<AbsoluteFill><PaperGround /><Label t="EXAMPLE SITE · AS CUSTOMERS SEE IT" dark={false} />
    <At x={300} y={930}><KoraPhone scale={1.02} baked /></At><At x={790} y={1000}><KoraPhone scale={0.86} baked scroll={250} label={false} /></At>
    <Cap text="Kora Homes: a beautiful site. Price, phone and promise live inside the picture." key1={['picture']} dark={false} y={1560} size={50} /></AbsoluteFill>),
  () => (<AbsoluteFill><SlateGround /><Label t="EXAMPLE SITE · AS THE CHECK SEES IT" />
    <At x={300} y={930}><KoraPhone scale={1.02} baked check={1} dark /></At><At x={790} y={930}><KoraPhone scale={1.02} fixed baked check={1} label={false} /></At>
    <div style={{ position: 'absolute', left: 90, top: 1410, fontFamily: MONO, fontSize: 22, letterSpacing: '0.16em', color: 'rgba(255,140,120,.9)' }}>BEFORE</div>
    <div style={{ position: 'absolute', left: 580, top: 1410, fontFamily: MONO, fontSize: 22, letterSpacing: '0.16em', color: 'rgba(110,230,170,.9)' }}>AFTER THE FIX</div>
    <Cap text="Same page. The facts move out of the picture and into text." key1={['text']} y={1560} size={50} /></AbsoluteFill>),

  // ── P1 "About a minute" ──
  () => (<AbsoluteFill><WarmGround /><Ring p={0.04} y={800} r={560} /><At x={540} y={800}><KoraPhone scale={1.3} baked /></At>
    <Cap text="What can a website tell you in about a minute?" key1={['minute']} dark={false} /></AbsoluteFill>),
  () => (<AbsoluteFill><SlateGround /><At x={540} y={800}><KoraPhone scale={1.35} baked check={1} dark /></At>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 640, height: 4, background: 'linear-gradient(90deg,transparent,#8FB4FF,transparent)', boxShadow: '0 0 40px #8FB4FF' }} />
    <Cap text="The check reads it the way customers and AI do." key1={['AI']} /></AbsoluteFill>),
  () => (<AbsoluteFill><SlateGround /><At x={540} y={1130} o={0.22} s={0.9}><KoraPhone scale={0.9} baked check={1} label={false} /></At>
    <At x={540} y={600}><Pic src="num-145-ceramic" h={330} /></At>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 820, textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 30, letterSpacing: '0.3em', color: 'rgba(255,255,255,.7)' }}>CHECKS</div>
    <Cap text="145 checks." key1={['145']} /></AbsoluteFill>),
  () => (<AbsoluteFill><GlassGround />
    <At x={560} y={560}><Card k="QUESTION 03" t="Can customers find your price?" sub="Only inside the picture on the homepage." tone="dark" r={-3} w={780} /></At>
    <At x={520} y={850}><Card k="QUESTION 07" t="Can AI read your phone number?" sub="Only in the footer, in small grey type." tone="dark" r={2} w={780} /></At>
    <At x={560} y={1140}><Card k="QUESTION 11" t="Does your enquiry form reach you?" sub="Send yourself one to find out." tone="dark" r={-1.5} w={780} /></At>
    <At x={900} y={300}><Pic src="num-14-ceramic" h={150} /></At>
    <Cap text="Then 14 questions, in plain English." key1={['14', 'plain', 'English']} /></AbsoluteFill>),
  () => (<AbsoluteFill><PaperGround />
    <At x={540} y={820}><Card k="FIX FIRST" t="Put the price and phone number in text under the picture." sub="Customers and AI read text first. Words painted into a picture are easy to miss." w={860} /></At>
    <At x={230} y={520}><Pic src="num-1-ink" h={200} /></At>
    <Cap text="And the one thing to fix first." key1={['first']} dark={false} /></AbsoluteFill>),
  () => (<AbsoluteFill><CTA /><Cap text="Comment SCAN. Free, about a minute." key1={['SCAN']} dark={false} y={1520} /></AbsoluteFill>),

  // ── P2 "Agreed first" ──
  () => (<AbsoluteFill><PaperGround />
    <div style={{ position: 'absolute', left: 290, top: -40, width: 500, height: 1420, background: '#FFFDF8', boxShadow: '0 30px 80px rgba(60,40,20,.25)', transform: 'rotate(-4deg)', padding: '40px 40px', boxSizing: 'border-box', fontFamily: MONO, fontSize: 24, color: '#4A4238', lineHeight: 2.1, overflow: 'hidden' }}>
      {['Site review', 'Design changes', 'Extra page', 'Plugin update', 'Speed work', 'Revisions', 'Hosting move', 'More revisions', 'Support hours', 'Revisions'].map((t, i) => <div key={i} style={{ display: 'flex' }}><span>{t}</span><span style={{ marginLeft: 'auto', filter: 'blur(6px)' }}>0,000</span></div>)}
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 260, background: 'linear-gradient(transparent,#FFFDF8)' }} />
    </div>
    <Cap text="Most website fixes start with a guess. And a bill." key1={['guess', 'bill']} dark={false} /></AbsoluteFill>),
  () => (<AbsoluteFill><SlateGround /><At x={540} y={800}><KoraPhone scale={1.35} baked check={1} dark /></At>
    <Cap text="Here, the check comes first." key1={['first']} /></AbsoluteFill>),
  () => (<AbsoluteFill><PaperGround />
    <At x={540} y={800}><div style={{ width: 800, padding: 46, borderRadius: 24, background: '#FFFDF8', boxShadow: '0 50px 110px rgba(60,40,20,.25)', fontFamily: INTER, color: C.ink, boxSizing: 'border-box', transform: 'rotate(-1.5deg)' }}>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 20, letterSpacing: '0.2em', color: C.blue }}>QUOTE · EXAMPLE</div>
      <div style={{ fontWeight: 800, fontSize: 44, marginTop: 18, letterSpacing: '-0.02em' }}>Fix: price and phone into text</div>
      <div style={{ display: 'flex', alignItems: 'center', marginTop: 30, paddingTop: 26, borderTop: '2px solid #ECE4D6' }}><span style={{ fontSize: 30, fontWeight: 600 }}>Fixed price</span><span style={{ marginLeft: 'auto', width: 190, height: 40, borderRadius: 8, background: '#E9E1D3', filter: 'blur(2px)' }} /></div>
      <div style={{ marginTop: 40, display: 'flex', alignItems: 'flex-end', gap: 20 }}><span style={{ fontSize: 22, color: '#8C8378' }}>Agreed before work starts</span><span style={{ marginLeft: 'auto', fontFamily: SERIF, fontStyle: 'italic', fontSize: 64, color: C.blue, transform: 'rotate(-6deg)' }}>Agreed</span></div>
    </div></At>
    <At x={820} y={470}><Img src={staticFile('hero/tag-fixed.png')} style={{ height: 300, transform: 'rotate(14deg)' }} /></At>
    <Cap text="Then a fixed price, agreed before any work starts." key1={['fixed', 'price', 'agreed']} dark={false} /></AbsoluteFill>),
  () => (<AbsoluteFill><PaperGround />
    <At x={300} y={860}><KoraPhone scale={0.96} baked /></At><At x={790} y={860}><KoraPhone scale={0.96} fixed baked label={false} /></At>
    <div style={{ position: 'absolute', left: 540, top: 380, width: 3, height: 980, background: C.blue, boxShadow: '0 0 30px rgba(37,99,235,.6)' }} />
    <Cap text="The fix goes in." key1={['fix']} dark={false} /></AbsoluteFill>),
  () => (<AbsoluteFill><SlateGround /><At x={540} y={820}><KoraPhone scale={1.3} fixed baked check={1} dark /></At>
    <At x={900} y={330}><Img src={staticFile('hero/loop-once/f_0027.png')} style={{ width: 280 }} /></At>
    <Cap text="Then run it again." key1={['again']} /></AbsoluteFill>),
  () => (<AbsoluteFill><CTA /><Cap text="Comment SCAN. A fixed price, agreed first." key1={['SCAN']} dark={false} y={1520} /></AbsoluteFill>),

  // ── P3 "Plain English" ──
  () => (<AbsoluteFill><SlateGround />
    <div style={{ position: 'absolute', left: 70, right: 70, top: 220, fontFamily: MONO, fontSize: 34, lineHeight: 1.75, color: 'rgba(220,228,240,.78)' }}>{[...JARGON, ...JARGON.slice(0, 5)].map((t, i) => <div key={i} style={{ opacity: 0.35 + 0.65 * ((i * 7) % 5) / 4 }}>{t}</div>)}</div>
    <Cap text="Website reports read like this." key1={['this']} /></AbsoluteFill>),
  () => (<AbsoluteFill><SlateGround />
    <div style={{ position: 'absolute', left: 70, right: 70, top: 220, fontFamily: MONO, fontSize: 34, lineHeight: 1.75, color: 'rgba(220,228,240,.5)', filter: 'blur(9px)' }}>{JARGON.map((t, i) => <div key={i}>{t}</div>)}</div>
    <At x={540} y={820} s={1.18}><Card k="THE CHECK, IN PLAIN ENGLISH" t="Customers can't find your price." sub="It's only inside the picture at the top of your homepage." w={800} /></At>
    <Cap text="The check says it like this." key1={['this']} /></AbsoluteFill>),
  () => (<AbsoluteFill><PaperGround />
    <At x={540} y={700} s={1.25}><div style={{ width: 640, height: 560, overflow: 'hidden', borderRadius: 24, boxShadow: '0 40px 90px rgba(60,40,20,.25)' }}><div style={{ transform: 'scale(.842)', transformOrigin: '0 0' }}><KoraSite baked check={1} /></div></div></At>
    <div style={{ position: 'absolute', left: 140, top: 300, fontFamily: MONO, fontWeight: 700, fontSize: 18, letterSpacing: '0.2em', color: 'rgba(10,22,40,.5)' }}>EXAMPLE</div>
    <Cap text="Your price is inside a picture, not in text." key1={['picture']} dark={false} /></AbsoluteFill>),
  () => (<AbsoluteFill><PaperGround />
    <At x={540} y={800}><KoraPhone scale={1.35} baked check={1} scroll={330} /></At>
    <Cap text="Your phone number only shows at the very bottom." key1={['bottom']} dark={false} /></AbsoluteFill>),
  () => (<AbsoluteFill><GlassGround />
    <div style={{ position: 'absolute', left: 80, right: 80, top: 520, fontFamily: INTER, fontWeight: 900, fontSize: 132, lineHeight: 1.0, letterSpacing: '-0.045em', color: '#F2F6FF' }}>
      <div>14 questions.</div><div style={{ color: '#8FB4FF' }}>Plain English.</div><div style={{ fontSize: 96, marginTop: 20, opacity: 0.9 }}>One thing to fix first.</div></div>
    <Grain opacity={0.08} /></AbsoluteFill>),
  () => (<AbsoluteFill><CTA /><Cap text="Comment SCAN. Get yours in plain English." key1={['SCAN']} dark={false} y={1520} /></AbsoluteFill>),
];

export const PROMO_STILLS = STILLS.length;
export const PromoSlateStills = () => {
  const f = useCurrentFrame();
  const S = STILLS[Math.min(STILLS.length - 1, f)];
  return <S />;
};
