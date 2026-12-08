// Named camera moves. Each returns keys for <Camera>; t = start second, d = length.
import { E } from './theme';

const at = (t, v, ease) => ({ t, ...v, ...(ease ? { ease } : {}) });

export const moves = {
  craneUp: (t = 0, d = 1.5) => [at(t, { y: 330, z: 260, rx: 16 }), at(t + d, { y: 0, z: 0, rx: 0 }, E.out)],
  crashZoom: (t = 0, d = 0.35, from = -1400) => [at(t, { z: from }), at(t + d, { z: 40 }, E.in), at(t + d + 0.25, { z: 0 }, E.out)],
  // vertigo: the lens widens while the camera closes in, so the subject holds and the background stretches
  dollyZoom: (t = 0, d = 2) => [at(t, { p: 2600, z: 0 }), at(t + d, { p: 760, z: 90 }, E.inOut)],
  orbit: (t = 0, d = 3, from = -24, to = 24, tilt = 12) => [at(t, { ry: from, rx: tilt }), at(t + d, { ry: to, rx: tilt * 0.4 }, E.drift)],
  dutchSnap: (t = 0, from = -10) => [at(t, { rz: from, z: 320 }), at(t + 0.5, { rz: from / 3, z: 0 }, E.out), at(t + 2.4, { rz: 0, z: 110 }, E.drift)],
  parallaxTrack: (t = 0, d = 3, from = -220, to = 220) => [at(t, { x: from }), at(t + d, { x: to }, E.drift)],
  spiralIn: (t = 0, d = 2) => [at(t, { z: -1500, rz: 70 }), at(t + d, { z: 0, rz: 0 }, E.out)],
  pullBack: (t = 0, d = 2.2) => [at(t, { z: 520, y: 140 }), at(t + d, { z: 0, y: 0 }, E.out), at(t + d + 2.4, { z: -130, rx: -3 }, E.drift)],
  rollThrough: (t = 0, d = 3.2, depth = 3100) => [at(t, { z: -200, rz: -8, f: 200 }), at(t + d, { z: depth, rz: 20, f: -depth + 300 }, E.inOut)],
  tiltDown: (t = 0, d = 1, by = 420) => [at(t, { y: 0 }), at(t + d, { y: by }, E.inOut)],
};
