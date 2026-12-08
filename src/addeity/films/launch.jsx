// Launch film: "Introducing Addy" for addeity.com (deployed; screens captured from the live site on 2 Dec 2026 with
// tools/capture_site.mjs). Two continuous camera worlds around a 3D phone that shows the real site, a spotlight
// reveal for Addy between them, and the site's own line on the end card. Timing from launch.timeline.json.
import React from 'react';
import { AbsoluteFill, Audio, Img, random, spring, staticFile, useCurrentFrame } from 'remotion';
import { Camera, Layer } from '../lib/camera';
import { Finish, ip } from '../lib/fx';
import { QaProbe } from '../lib/qa';
import { C, E, F, FPS, S } from '../lib/theme';
import TL from './launch.timeline.json';

const L = TL.lines;
export const LAUNCH_DURATION = Math.ceil(TL.total * FPS);
const SIG = '#E43018', SIGL = '#FF6A4D', BLUE = '#2F6BFF', INK = '#0E0F12', PAPER = '#EEEDE9';
const at = (i, k = 0) => L[i].at + k;
const img = (n) => staticFile(`launch/${n}.png`);
const between = (t, a, b, fade = 0.06) => Math.min(ip(t, [a - fade, a], [0, 1]), ip(t, [b, b + fade], [1, 0]));
const TYPED = 'yourbusiness.com';
const typeStart = L[5].to + 0.05, typeEnd = typeStart + TYPED.length * 0.05, clickAt = typeEnd + 0.15;
const REVEAL = at(4, -0.12), WORLD_B = at(5, -0.2), END = at(9, -0.15);

// the 3D phone; children fill its screen (676x1466 at 62,67 of the 800x1600 render)
const Phone = ({ children, back }) => (
  <div style={{ position: 'absolute', left: 220, top: 600, width: 800, height: 1600, transformOrigin: '0 0', transform: 'scale(0.8)', transformStyle: 'preserve-3d' }}>
    <div style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden' }}>
      <Img src={img('phone')} style={{ position: 'absolute', width: 800, height: 1600, filter: 'drop-shadow(0 80px 90px #000d)' }} />
      <div style={{ position: 'absolute', left: 62, top: 67, width: 676, height: 1466, borderRadius: 96, overflow: 'hidden', background: '#fff' }}>{children}</div>
    </div>
    {back && <div style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>{back}</div>}
  </div>
);
const Screen = ({ name, top = 0 }) => <Img src={img(name)} style={{ position: 'absolute', left: 0, top: -top, width: 676 }} />;

// what a text-only reader gets (an illustration, with the site's own example words)
const AIView = () => (
  <div style={{ position: 'absolute', left: 62, top: 67, width: 676, height: 1466, borderRadius: 96, background: '#0c0d10', border: '3px solid #ffffff22', padding: '170px 56px', fontFamily: F.mono, fontSize: 46, lineHeight: 1.75, color: '#eef1f6' }}>
    <div style={{ color: '#7a808a', fontSize: 26, letterSpacing: 4, marginBottom: 30 }}>WHAT AN AI TOOL GETS · ILLUSTRATION</div>
    <div>Your Site</div><div>Home  Services  Pricing</div><div style={{ color: SIGL }}>[ image ]</div><div>Quality work,</div><div>delivered on time.</div>
    <div style={{ color: SIGL }}>[ image ]</div><div style={{ color: SIGL }}>[ image ]</div><div style={{ color: '#5c616a' }}>…</div>
  </div>
);

const KEYS_A = [
  { t: 0, z: -560, ry: -30, rx: 12, rz: -4 },
  { t: at(1), z: -150, ry: -12, rx: 4, rz: 0, ease: E.out },
  { t: at(2, -0.3), z: -110, ry: -8, rx: 3 },
  { t: at(2, 0.8), z: -200, ry: 180, rx: 6, ease: E.inOut },
  { t: at(3, -0.2), z: -180, ry: 186, rx: 4 },
  { t: REVEAL, z: -320, ry: 200, rx: 8, ease: E.inOut },
];
const KEYS_B = [
  { t: WORLD_B, z: -380, ry: 18, rx: 10, y: 0 },
  { t: at(5, 0.6), z: 170, ry: 0, rx: 0, y: 170, ease: E.out },             // into the address field
  { t: clickAt + 0.15, z: 200, y: 170 },
  { t: at(6, 1.4), z: -240, ry: -14, rx: 12, y: 0, ease: E.inOut },          // pull back over the scan
  { t: at(7, -0.3), z: -220, ry: -10, rx: 10 },
  { t: at(7, 0.8), z: -60, ry: 0, rx: 0, ease: E.out },
  { t: at(8, -0.3), z: -60 },
  { t: at(8, 0.25), z: -140, ry: 0, rx: 0, ease: E.inOut },                  // locked off for the honest line
  { t: END, z: -160 },
];

const Head = ({ t, from, to, lines, size = 130, color = '#fff' }) => {
  const o = between(t, from, to);
  if (o <= 0) return null;
  const p = spring({ frame: (t - from) * FPS, fps: FPS, config: S.snap });
  return (
    <div style={{ position: 'absolute', left: 30, right: 30, top: 250, textAlign: 'center', fontFamily: F.cond, fontSize: size, lineHeight: 1.02, color, opacity: o, transform: `translateY(${(1 - p) * 30}px)`, textShadow: '0 12px 30px #000c' }}>
      {lines.map((l, i) => <div key={i}>{l}</div>)}
    </div>
  );
};

const WorldA = ({ t }) => {
  const q = spring({ frame: (t - at(3, 0.2)) * FPS, fps: FPS, config: S.snap });
  return (
    <Camera keys={KEYS_A} handheld={0.35} perspective={1500}>
      <Layer z={-900} y={500} rx={78} dof={0.3} opacity={0.45}>
        <div style={{ position: 'absolute', left: -1200, width: 3480, top: 600, height: 2400, backgroundImage: 'linear-gradient(#ffffff10 2px, transparent 2px), linear-gradient(90deg, #ffffff10 2px, transparent 2px)', backgroundSize: '140px 140px' }} />
      </Layer>
      <Layer z={0} dof={0} style={{ transformStyle: 'preserve-3d' }}>
        <Phone back={<AIView />}><Screen name="home-0" /></Phone>
      </Layer>
      {t > at(3, 0.1) && (
        <Layer z={140} dof={0}><div style={{ position: 'absolute', left: 455, top: 1040, width: 170, height: 170, borderRadius: 85, background: SIG, color: '#fff', fontFamily: F.cond, fontSize: 130, lineHeight: '170px', textAlign: 'center', transform: `scale(${q})`, boxShadow: `0 0 60px ${SIG}aa` }}>?</div></Layer>
      )}
    </Camera>
  );
};

const Reveal = ({ t }) => {
  const lt = t - REVEAL;
  const rise = spring({ frame: (lt - 0.15) * FPS, fps: FPS, config: { damping: 16, stiffness: 90, mass: 1.1 } });
  const light = ip(lt, [0, 0.25], [0, 1]);
  const k = 1 + ip(lt, [0, 3.4], [0, 0.06], E.drift);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <AbsoluteFill style={{ transform: `scale(${k})`, transformOrigin: '50% 60%', opacity: light }}>
        <Img src={staticFile('launch/stage.png')} style={{ position: 'absolute', width: 1080, height: 1920 }} />
        <Img src={img('addy_proud')} style={{ position: 'absolute', left: 300, top: 760 + (1 - rise) * 420, width: 480, filter: `brightness(1.02) drop-shadow(-4px -3px 0 #fff2d6cc) drop-shadow(0 30px 40px #000b)`, opacity: Math.min(1, rise * 1.5) }} />
      </AbsoluteFill>
      <Head t={t} from={REVEAL + 0.05} to={WORLD_B} lines={['INTRODUCING', <span style={{ color: SIGL }}>ADDY.</span>]} size={170} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1250, textAlign: 'center', fontFamily: F.lux, fontStyle: 'italic', fontSize: 58, color: '#ffffffd0', opacity: ip(lt, [0.8, 1.3], [0, 1]) }}>the web auditor from Addeity</div>
    </AbsoluteFill>
  );
};

const WorldB = ({ t }) => {
  const typed = TYPED.slice(0, Math.max(0, Math.floor(ip(t, [typeStart, typeEnd], [0, TYPED.length], (x) => x))));
  const pressed = t > clickAt && t < clickAt + 0.2;
  const wipe = ip(t, [at(6, 0.2), at(6, 1.1)], [0, 1], E.inOut);   // the scan line passes and the screen becomes the result view
  const fix = spring({ frame: (t - at(7, 0.1)) * FPS, fps: FPS, config: S.snap });
  const fixOut = ip(t, [at(8, -0.3), at(8, 0.1)], [1, 0]);
  const calm = t > at(8, -0.2);
  const seal = spring({ frame: (t - at(8, 0.6)) * FPS, fps: FPS, config: S.snap });
  return (
    <Camera keys={KEYS_B} handheld={calm ? 0 : 0.35} perspective={1500}>
      <Layer z={-900} y={500} rx={78} dof={0.3} opacity={0.45}>
        <div style={{ position: 'absolute', left: -1200, width: 3480, top: 600, height: 2400, backgroundImage: 'linear-gradient(#ffffff10 2px, transparent 2px), linear-gradient(90deg, #ffffff10 2px, transparent 2px)', backgroundSize: '140px 140px' }} />
      </Layer>
      <Layer z={0} dof={0}>
        <Phone>
          {calm ? <Screen name="home-0" /> : (
            <>
              <Screen name="home-1500" />
              {/* the address being typed into the real field, and the real button pressed */}
              <div style={{ position: 'absolute', left: 60, top: 586, width: 552, height: 98, borderRadius: 16, background: '#fff', border: `4px solid ${BLUE}`, opacity: wipe > 0.4 ? 0 : 1, display: 'flex', alignItems: 'center', padding: '0 24px', fontFamily: F.mono, fontSize: 34, color: '#222' }}>
                <span style={{ color: '#888' }}>https://</span>{typed}<span style={{ color: BLUE, opacity: t < clickAt ? Math.floor(t * 3) % 2 : 0 }}>|</span>
              </div>
              <div style={{ position: 'absolute', left: 62, top: 795, width: 548, height: 96, borderRadius: 14, background: '#000', opacity: pressed ? 0.25 : 0 }} />
              <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: `${wipe * 100}%`, overflow: 'hidden' }}><Screen name="home-700" top={0} /></div>
              <div style={{ position: 'absolute', left: 0, right: 0, top: `${wipe * 100}%`, height: 10, background: SIG, boxShadow: `0 0 50px 14px ${SIG}aa`, opacity: wipe > 0 && wipe < 1 ? 1 : 0 }} />
            </>
          )}
        </Phone>
        {calm && <div style={{ position: 'absolute', left: 700, top: 560, padding: '18px 30px', borderRadius: 40, background: '#126b45', color: '#fff', fontFamily: F.tech, fontWeight: 700, fontSize: 34, transform: `scale(${seal})`, boxShadow: '0 20px 30px #0008' }}>unchanged</div>}
      </Layer>
      {fix > 0.01 && (
        <Layer z={160} dof={0}>
          <div style={{ position: 'absolute', left: 150, top: 1000 - fix * 120, width: 780, padding: '30px 40px', borderRadius: 30, background: PAPER, color: INK, opacity: Math.min(fix, fixOut), boxShadow: '0 40px 70px #000c', transform: `rotate(${(1 - fix) * 8 - 2}deg)` }}>
            <div style={{ fontFamily: F.cond, fontSize: 64 }}>WHAT TO FIX FIRST</div>
            <div style={{ marginTop: 16, height: 22, width: '88%', borderRadius: 11, background: `linear-gradient(90deg, ${SIG}66 ${ip(t, [at(7, 0.8), at(7, 1.8)], [0, 100])}%, #00000018 0)` }} />
            <div style={{ marginTop: 12, height: 22, width: '64%', borderRadius: 11, background: '#00000018' }} />
            <div style={{ marginTop: 18, fontFamily: F.lux, fontStyle: 'italic', fontSize: 38, color: '#555' }}>in plain words</div>
          </div>
        </Layer>
      )}
    </Camera>
  );
};

const End = ({ t }) => {
  const lt = t - END;
  const p = spring({ frame: lt * FPS, fps: FPS, config: S.snap });
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(900px 1000px at 50% 42%, #1b1e26, #050506 80%)', opacity: Math.min(1, p * 1.5), transform: `scale(${1.04 - 0.04 * Math.min(1, lt / 4)})` }}>
      <div style={{ position: 'absolute', left: 340, top: 250, width: 400, padding: '16px 0', borderRadius: 24, background: PAPER, display: 'flex', justifyContent: 'center' }}><Img src={staticFile('logo.png')} style={{ width: 340 }} /></div>
      <div style={{ position: 'absolute', left: 30, right: 30, top: 430, textAlign: 'center', fontFamily: F.cond, fontSize: 132, lineHeight: 1.02, color: '#fff' }}>SEE YOUR SITE<br />THE WAY<br /><span style={{ color: SIGL }}>AI READS IT.</span></div>
      <div style={{ position: 'absolute', left: 170, top: 900, width: 740, padding: '30px 0', borderRadius: 26, background: `linear-gradient(90deg, ${BLUE}, #4f86ff)`, color: '#fff', textAlign: 'center', fontFamily: F.tech, fontWeight: 700, fontSize: 56, boxShadow: `0 30px 60px ${BLUE}55`, transform: `scale(${0.85 + 0.15 * p})` }}>Scan my site free  →</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1080, textAlign: 'center', fontFamily: F.mono, fontSize: 48, color: '#fff' }}>addeity.com/audit</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1160, textAlign: 'center', fontFamily: F.lux, fontStyle: 'italic', fontSize: 42, lineHeight: 1.3, color: '#ffffffaa' }}>About a minute.<br />Nothing on your site changes.</div>
    </AbsoluteFill>
  );
};

const Caption = ({ t }) => {
  const l = L.find((x) => t >= x.at - 0.05 && t < x.to + 0.15);
  if (!l || l === L[9] || l === L[4]) return null;
  const groups = [];
  l.text.split(/(?<=[.?!,])\s+/).forEach((sent) => { const w = sent.split(' '); for (let i = 0; i < w.length;) { const n = w.length - i <= 6 ? w.length - i : 4; groups.push(w.slice(i, i + n).join(' ')); i += n; } });
  const g = groups[Math.max(0, Math.min(groups.length - 1, Math.floor(((t - l.at) / (l.to - l.at)) * groups.length)))];
  return (
    <div style={{ position: 'absolute', left: 80, right: 80, top: 1350, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: 'rgba(10,11,14,0.86)', borderRadius: 22, padding: '16px 32px', textAlign: 'center', fontFamily: F.tech, fontWeight: 700, fontSize: 48, color: C.white }}>{g}</div>
    </div>
  );
};

const Grain = () => {
  const f = useCurrentFrame();
  return <Img src={staticFile('court/Noise_paper_02.png')} style={{ position: 'absolute', inset: -60, width: 1200, height: 2040, objectFit: 'cover', mixBlendMode: 'overlay', opacity: 0.35, transform: `translate(${(random(`gx${f}`) - 0.5) * 60}px, ${(random(`gy${f}`) - 0.5) * 60}px)` }} />;
};

export const Launch = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(1200px 1300px at 50% 46%, #1d2028, ${INK} 70%)` }}>
      {t < REVEAL && <WorldA t={t} />}
      {t >= REVEAL && t < WORLD_B && <Reveal t={t} />}
      {t >= WORLD_B && t < END + 0.4 && <WorldB t={t} />}
      <Head t={t} from={0} to={at(1, 0)} lines={['TWO', 'READERS.']} size={190} />
      <Head t={t} from={at(1, 0)} to={at(2, 0)} lines={['PEOPLE SEE', <span style={{ color: SIGL }}>THE DESIGN.</span>]} size={140} />
      <Head t={t} from={at(2, 0)} to={at(3, 0)} lines={['AI READS', <span style={{ color: SIGL }}>THE WORDS.</span>]} size={140} />
      <Head t={t} from={at(3, 0)} to={REVEAL} lines={['WHAT DO THEY', 'FIND ON YOURS?']} size={118} />
      <Head t={t} from={at(5, 0)} to={at(6, 0)} lines={['TYPE YOUR', 'ADDRESS.']} size={150} />
      <Head t={t} from={at(6, 0)} to={at(7, 0)} lines={['ABOUT', 'A MINUTE.']} size={160} />
      <Head t={t} from={at(7, 0)} to={at(8, -0.2)} lines={['WHAT TO', <span style={{ color: SIGL }}>FIX FIRST.</span>]} size={150} />
      <Head t={t} from={at(8, -0.2)} to={END} lines={['NOTHING', 'CHANGES.']} size={160} color={PAPER} />
      {t >= END && <End t={t} />}
      <Grain />
      <Finish />
      <Caption t={t} />
      <Audio src={staticFile('audio/launch.wav')} />
      <QaProbe />
    </AbsoluteFill>
  );
};
