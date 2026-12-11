// "We checked our own site": three Reels on OwnSect (ownsect.com, ours), mock-up stills for the director gate.
// Every screen is a real capture of the live site (public/ownsect, 11 Dec 2026) and every number was measured
// on it the same day (docs/brand/ownsect-series.md). Nothing is staged. Badges are for the board, never the film.
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { C, INTER, MONO, SERIF, WarmGround, GlassGround } from '../fx/kit.jsx';
import { At, ScanCta } from '../fx/ui.jsx';

const NAVY = '#0B1640';
const OS_BLUE = '#2459E6';
const Ground = () => <AbsoluteFill style={{ background: 'radial-gradient(ellipse 80% 60% at 30% 20%, #FFFFFF 0%, #EEF3F2 45%, #E3EAF2 100%)' }} />;
const Reader = () => <AbsoluteFill style={{ background: 'radial-gradient(ellipse 90% 70% at 50% 40%, #16224A 0%, #0A1028 60%, #05081A 100%)' }} />;
const Cap = ({ text, key1 = [], dark = false, y = 1480, size = 62 }) => (
  <div style={{ position: 'absolute', left: 80, right: 80, top: y, textAlign: 'center', fontFamily: INTER, fontWeight: 800, fontSize: size, lineHeight: 1.12, letterSpacing: '-0.025em', color: dark ? '#F4F7FF' : NAVY }}>
    {text.split(' ').map((w, i) => <span key={i} style={key1.includes(w.replace(/[.,?:]/g, '')) ? { color: dark ? '#8FB0FF' : OS_BLUE } : {}}>{w} </span>)}
  </div>
);
const Badge = ({ t, x = 70, y = 170, c = '#C8861A' }) => (
  <div style={{ position: 'absolute', left: x, top: y, padding: '8px 14px', borderRadius: 8, border: `2px solid ${c}`, color: c, fontFamily: MONO, fontWeight: 700, fontSize: 20, letterSpacing: '0.16em', background: 'rgba(255,255,255,.6)' }}>{t}</div>
);
const Tag = ({ t, x = 70, y = 170, dark = false }) => <div style={{ position: 'absolute', left: x, top: y, fontFamily: MONO, fontWeight: 700, fontSize: 20, letterSpacing: '0.22em', color: dark ? 'rgba(255,255,255,.55)' : 'rgba(11,22,64,.5)' }}>{t}</div>;
// a real capture in a plain browser window; crop = [x, y, w, h] in capture pixels
const Browser = ({ src, w = 960, url = 'ownsect.com', crop = [0, 0, 1440, 900], iw = 1440, ih = 900, dim = 0 }) => {
  const s = w / crop[2];
  return (
    <div style={{ width: w, borderRadius: 22, overflow: 'hidden', background: '#fff', boxShadow: '0 50px 120px rgba(11,22,64,.28), 0 0 0 1px rgba(11,22,64,.08)' }}>
      <div style={{ height: 54, display: 'flex', alignItems: 'center', gap: 10, padding: '0 20px', background: '#F3F5F8', borderBottom: '1px solid #E2E6EC' }}>
        {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => <div key={c} style={{ width: 14, height: 14, borderRadius: 9, background: c }} />)}
        <div style={{ marginLeft: 18, flex: 1, height: 32, borderRadius: 9, background: '#fff', border: '1px solid #E2E6EC', fontFamily: INTER, fontSize: 20, color: '#4B5568', display: 'flex', alignItems: 'center', padding: '0 14px' }}>{url}</div>
      </div>
      <div style={{ position: 'relative', width: w, height: crop[3] * s, overflow: 'hidden' }}>
        <Img src={staticFile(src)} style={{ position: 'absolute', left: -crop[0] * s, top: -crop[1] * s, width: iw * s, height: ih * s, filter: `brightness(${1 - dim * 0.5}) saturate(${1 - dim})` }} />
      </div>
    </div>
  );
};
const H1Card = ({ t, w = 760, size = 54, hi = false, red = false, o = 1 }) => (
  <div style={{ width: w, padding: '26px 32px', borderRadius: 20, background: '#fff', opacity: o, boxShadow: hi ? `0 0 0 4px ${red ? C.red : OS_BLUE}, 0 40px 90px rgba(11,22,64,.25)` : '0 20px 50px rgba(11,22,64,.16)', boxSizing: 'border-box' }}>
    <div style={{ fontFamily: MONO, fontSize: 18, letterSpacing: '0.18em', color: red ? C.red : '#7A8499', marginBottom: 10 }}>&lt;h1&gt;</div>
    <div style={{ fontFamily: SERIF, fontStyle: 'normal', fontSize: size, lineHeight: 1.08, color: NAVY }}>{t}</div>
  </div>
);
// the site's own 16 main headlines, in page order (a demo persona's name blurred)
const H1S = ['Projects, people and pay, in one workroom.', 'Good morning, ███', 'When the new site goes live', 'What we promised on page speed', 'Refunds if the client cancels', 'Time', 'Human resources', 'Payroll', 'Privacy and legal', 'Privacy policy', 'Cookies', 'Terms of service', 'Refund policy', 'Accessibility', 'Imprint', 'This page is not here.'];
const Stack = ({ hiIndex = -1, dimAll = 0 }) => (
  <>{H1S.slice(1).reverse().map((t, j) => { const i = 15 - j; return (
    <At key={i} x={540 + ((i * 37) % 120) - 60} y={300 + i * 52} r={((i * 13) % 9) - 4} o={i === hiIndex ? 1 : 1 - dimAll}><H1Card t={t} w={640} size={38} hi={i === hiIndex} red={i === hiIndex} /></At>); })}</>
);
const Big = ({ n, label, x = 540, y = 760, c = NAVY, size = 330 }) => (
  <At x={x} y={y}><div style={{ textAlign: 'center' }}><div style={{ fontFamily: INTER, fontWeight: 900, fontSize: size, letterSpacing: '-0.06em', color: c, lineHeight: 0.9 }}>{n}</div>
    {label && <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 28, letterSpacing: '0.26em', color: c, opacity: 0.7, marginTop: 18 }}>{label}</div>}</div></At>
);
const CTA = ({ text, key1 }) => (<><WarmGround /><ScanCta f={200} from={90} letters={[100, 104, 108, 112]} reply={140} ease={() => 1} /><Cap text={text} key1={key1} y={1500} /></>);
const REEL = '0 1 2 3 4 5 6 7 8 9 0';
const Doc = ({ title, hi = false, w = 300 }) => (
  <div style={{ width: w, height: w * 1.3, padding: 22, borderRadius: 16, background: '#fff', boxShadow: '0 24px 60px rgba(11,22,64,.18)', boxSizing: 'border-box', overflow: 'hidden' }}>
    <div style={{ fontFamily: MONO, fontSize: 14, lineHeight: 1.5, padding: '6px 8px', borderRadius: 6, background: hi ? '#FFE7E2' : '#EEF2F7', color: hi ? C.red : '#4B5568' }}>{title}</div>
    {Array.from({ length: 13 }, (_, i) => <div key={i} style={{ height: 10, marginTop: 14, borderRadius: 5, width: `${55 + ((i * 29) % 40)}%`, background: '#DCE2EA' }} />)}
  </div>
);
const PAGES = ['/', '/pricing/', '/contact/', '/company/', '/solution/'];
const Tick = ({ t, ok = true, y }) => (
  <div style={{ position: 'absolute', left: 130, right: 130, top: y, display: 'flex', alignItems: 'center', gap: 22, padding: '24px 30px', borderRadius: 20, background: '#fff', boxShadow: '0 20px 50px rgba(11,22,64,.14)', fontFamily: INTER, fontWeight: 800, fontSize: 40, color: NAVY }}>
    <div style={{ width: 54, height: 54, borderRadius: 99, background: ok ? C.green : OS_BLUE, color: '#fff', display: 'grid', placeItems: 'center', fontSize: 32 }}>{ok ? '✓' : '→'}</div>{t}
  </div>
);

const STILLS = [
  // ── Ep 1: Sixteen headlines ──
  () => (<AbsoluteFill><Ground /><At x={540} y={760} ry={-8}><Browser src="ownsect/desktop-0.png" /></At><Tag t="OWNSECT.COM · LIVE CAPTURE 11 DEC" />
    <Cap text="Our homepage is beautiful. So we checked it." key1={['checked']} /></AbsoluteFill>),
  () => (<AbsoluteFill><Ground /><At x={540} y={820} s={0.92}><Browser src="ownsect/desktop-0.png" dim={0.6} /></At>
    <At x={540} y={640}><H1Card t={H1S[0]} w={860} size={68} hi /></At>
    <Cap text="A page gets one main headline." key1={['one']} /></AbsoluteFill>),
  () => (<AbsoluteFill><Ground /><Stack /><At x={540} y={250}><H1Card t={H1S[0]} w={760} size={46} hi /></At><Big n="16" x={870} y={1260} size={240} c={OS_BLUE} />
    <Cap text="Ours had sixteen." key1={['sixteen']} /></AbsoluteFill>),
  () => (<AbsoluteFill><Ground /><Stack dimAll={0.8} /><At x={540} y={900} s={1.18}><H1Card t="This page is not here." w={760} size={64} hi red /></At>
    <Cap text="One of them says: this page is not here." key1={['not', 'here']} /></AbsoluteFill>),
  () => (<AbsoluteFill><Ground /><At x={540} y={820}><Browser src="ownsect/desktop-0.png" /></At>
    <At x={540} y={1250}><div style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '16px 28px', borderRadius: 99, background: '#fff', boxShadow: '0 16px 40px rgba(11,22,64,.16)', fontFamily: MONO, fontWeight: 700, fontSize: 30, color: NAVY }}>
      <span style={{ width: 44, height: 44, borderRadius: 99, background: C.green, color: '#fff', display: 'grid', placeItems: 'center' }}>✓</span>&lt;h1&gt; × 1</div></At>
    <Cap text="Sixteen headlines is no headline. Keep one." key1={['one']} /></AbsoluteFill>),
  () => (<AbsoluteFill><CTA text="We fixed ours. Check yours. Comment SCAN." key1={['SCAN']} /><Badge t="SAY ONLY ONCE THE FIX IS LIVE" /></AbsoluteFill>),

  // ── Ep 2: The one we got right (the price) ──
  () => (<AbsoluteFill><Ground /><At x={540} y={760}><Browser src="ownsect/pricing-desktop.png" url="ownsect.com/pricing" /></At><Tag t="OWNSECT.COM · LIVE CAPTURE 11 DEC" />
    <Cap text="Our price rolls into place." key1={['rolls']} /></AbsoluteFill>),
  () => (<AbsoluteFill><Ground /><At x={540} y={700}><Browser src="ownsect/pricing-desktop.png" url="ownsect.com/pricing" w={940} crop={[50, 560, 300, 180]} /></At>
    <div style={{ position: 'absolute', left: 120, right: 120, top: 1130, textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 34, letterSpacing: '0.1em', color: 'rgba(11,22,64,.45)' }}>{REEL}<br />{REEL}</div>
    <Cap text="Spinning digits. We expected a mess." key1={['mess']} /></AbsoluteFill>),
  () => (<AbsoluteFill><Reader /><Tag t="SCREEN READER · 11 DEC" dark />
    <At x={540} y={760}><svg width="420" height="260" viewBox="0 0 420 260">{Array.from({ length: 21 }, (_, i) => { const h = 30 + Math.abs(Math.sin(i * 1.7)) * 200; return <rect key={i} x={i * 20} y={130 - h / 2} width="10" height={h} rx="5" fill="#8FB0FF" opacity={0.4 + (i % 3) * 0.2} />; })}</svg></At>
    <Cap text="So we listened, with a screen reader." key1={['listened']} dark /></AbsoluteFill>),
  () => (<AbsoluteFill><Reader /><Tag t="WHAT THE READER SAYS" dark />
    {['Small', '$49', '/ month', 'billed monthly', 'Book a demo'].map((t, i) => <div key={t} style={{ position: 'absolute', left: 130, right: 130, top: 360 + i * 140, padding: '22px 30px', borderRadius: 18, fontFamily: MONO, fontWeight: 700, fontSize: i === 1 ? 60 : 40, color: i === 1 || i === 2 ? '#0A1028' : '#DDE6FF', background: i === 1 || i === 2 ? '#A6F0CF' : 'rgba(255,255,255,.07)' }}>{t}</div>)}
    <Cap text="Forty-nine dollars a month. Once." key1={['Once']} dark /></AbsoluteFill>),
  () => (<AbsoluteFill><Ground /><At x={540} y={720}><Browser src="ownsect/pricing-desktop.png" url="ownsect.com/pricing" /></At>
    <div style={{ position: 'absolute', left: 120, right: 120, top: 1150, display: 'flex', gap: 24 }}>
      {[['EYES', 'the roll'], ['READERS', '“$49 / month”']].map(([k, v]) => <div key={k} style={{ flex: 1, padding: '22px 26px', borderRadius: 18, background: '#fff', boxShadow: '0 16px 40px rgba(11,22,64,.14)', fontFamily: INTER, fontWeight: 800, fontSize: 34, color: NAVY }}><div style={{ fontFamily: MONO, fontSize: 20, letterSpacing: '0.2em', color: C.green, marginBottom: 8 }}>✓ {k}</div>{v}</div>)}</div>
    <Cap text="The roll is for eyes. The words are for readers." key1={['eyes', 'readers']} /></AbsoluteFill>),
  () => (<AbsoluteFill><CTA text="Does your price say itself? Comment SCAN." key1={['SCAN']} /></AbsoluteFill>),

  // ── Ep 3: Five addresses, one page ──
  () => (<AbsoluteFill><Ground /><Tag t="OWNSECT.COM · 11 DEC" />
    {PAGES.map((p, i) => <div key={p} style={{ position: 'absolute', left: 110, right: 110, top: 360 + i * 150, height: 110, borderRadius: 22, background: '#fff', boxShadow: '0 18px 44px rgba(11,22,64,.14)', display: 'flex', alignItems: 'center', padding: '0 34px', fontFamily: INTER, fontSize: 44, color: NAVY }}><span style={{ color: '#7A8499' }}>ownsect.com</span><b>{p}</b></div>)}
    <Cap text="Five pages. Pricing. Contact. About." key1={['Five']} /></AbsoluteFill>),
  () => (<AbsoluteFill><Ground />{PAGES.map((p, i) => <At key={p} x={300 + i * 120} y={760 - Math.abs(i - 2) * 30} r={(i - 2) * 6}><Doc title={`GET ${p}`} /></At>)}
    <Cap text="Before the scripts run, each sends this." key1={['each']} /></AbsoluteFill>),
  () => (<AbsoluteFill><Reader /><Big n="2,032" label="LINES OF TEXT ON EACH" y={430} size={190} c="#DDE6FF" />
    <div style={{ position: 'absolute', left: 80, right: 80, top: 720, fontFamily: MONO, fontSize: 28, lineHeight: 1.7 }}>
      <div style={{ padding: '10px 18px', borderRadius: 8, background: 'rgba(228,48,24,.22)', color: '#FFB4A6' }}>− OwnSect · Projects, people, pay and AI in one workroom</div>
      <div style={{ padding: '10px 18px', borderRadius: 8, marginTop: 10, background: 'rgba(32,178,122,.22)', color: '#A6F0CF' }}>+ Pricing per company, not per seat · OwnSect</div>
      <div style={{ marginTop: 26, color: 'rgba(221,230,255,.6)' }}>2,030 other lines: identical</div></div>
    <Cap text="The same text. Only the title changes." key1={['title']} dark /></AbsoluteFill>),
  () => (<AbsoluteFill><Ground />{[0, 1, 2, 3, 4].map((i) => <At key={i} x={540 + i * 8} y={760 + i * 8} o={i === 4 ? 1 : 0.5}><Doc title="GET /  /pricing/  /contact/ …" w={420} /></At>)}<Big n="×5" x={830} y={1210} size={150} c={OS_BLUE} />
    <Cap text="A reader that doesn't run scripts sees one page, five times." key1={['one', 'page']} size={56} /></AbsoluteFill>),
  () => (<AbsoluteFill><Ground /><Tick t="12 of 12 images described" y={380} /><Tick t="Schema: organisation, app, site" y={540} /><Tick t="llms.txt for AI readers" y={700} /><Tick t="Each page: its own words" ok={false} y={920} />
    <Cap text="What we got right: every image described. Now each page needs its own words." key1={['right', 'own']} size={54} /></AbsoluteFill>),
  () => (<AbsoluteFill><CTA text="145 checks, about a minute. Comment SCAN." key1={['145', 'SCAN']} /></AbsoluteFill>),
];

export const OWNSECT_STILLS = STILLS.length;
export const OwnSectStills = () => {
  const f = useCurrentFrame();
  const S = STILLS[Math.min(STILLS.length - 1, f)];
  return <S />;
};
