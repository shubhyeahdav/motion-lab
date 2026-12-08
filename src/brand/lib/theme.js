// One place for colours, easings, springs and fonts. Components never inline these.
import { Easing, continueRender, delayRender, staticFile } from 'remotion';

export const FPS = 30;
export const C = { ink: '#0E0F12', ink2: '#171A20', paper: '#EEEDE9', white: '#FFFFFF', muted: '#8B9096', sig: '#E43018', sigLight: '#FF6A4D', green: '#2FCB87' };
export const E = { out: Easing.bezier(0.16, 1, 0.3, 1), in: Easing.bezier(0.7, 0, 0.84, 0), inOut: Easing.bezier(0.76, 0, 0.24, 1), drift: Easing.inOut(Easing.sin) };
export const S = { snap: { damping: 14, stiffness: 170, mass: 0.6 }, smooth: { damping: 20, stiffness: 95 }, heavy: { damping: 18, stiffness: 80, mass: 1.3 } };
export const F = { cond: 'KitAnton', sans: 'KitInter', serif: 'KitSerif', mono: 'KitMono', lux: 'KitFraunces', tech: 'KitSpace', wide: 'KitUnbounded', tall: 'KitShoulders' };

// local font files (public/fonts), so a render never depends on the network
const FILES = [[F.cond, 'Anton-Regular.ttf', {}], [F.sans, 'InterTight-Variable.ttf', { weight: '100 900' }],
  [F.serif, 'InstrumentSerif-Italic.ttf', { style: 'italic' }], [F.mono, 'JetBrainsMono-Variable.ttf', { weight: '100 800' }],
  [F.lux, 'Fraunces-Italic-Variable.ttf', { style: 'italic', weight: '100 900' }], [F.tech, 'SpaceGrotesk-Variable.ttf', { weight: '300 700' }],
  [F.wide, 'Unbounded-Variable.ttf', { weight: '200 900' }], [F.tall, 'BigShoulders-Variable.ttf', { weight: '100 900' }]];
export let fontsReady = Promise.resolve();
if (typeof document !== 'undefined') {
  const handle = delayRender('fonts');
  fontsReady = Promise.all(FILES.map(async ([family, file, desc]) => {
    const face = new FontFace(family, `url(${staticFile(`fonts/${file}`)})`, desc);
    await face.load();
    document.fonts.add(face);
  }));
  fontsReady.then(() => continueRender(handle));
}
