// node tools/qa.mjs <CompId> [stepSeconds]   (after bundling into out/build, or set KIT_BUILD)
// Checks text against Instagram Reel safe zones and against other text. A fault is reported only when it shows in
// two samples in a row, so entrance animations do not count. Writes out/qa-<CompId>.json; exit code 1 on faults.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openBrowser, renderStill, selectComposition } from '@remotion/renderer';

const KIT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const serveUrl = path.resolve(KIT, process.env.KIT_BUILD || 'out/build');
const id = process.argv[2];
const step = Number(process.argv[3] || 0.5);
// covered by Instagram's own interface (see the instagram-content-pro skill)
const TOP = 220, BOTTOM = 1500, LEFT = 30, RIGHT = 1050, BUTTONS_X = 920, BUTTONS_Y = 900;

const inputProps = { qa: true };
const browser = await openBrowser('chrome');
const composition = await selectComposition({ serveUrl, id, inputProps, puppeteerInstance: browser });
const tmp = path.join(KIT, 'out', 'qa-frame.png');
const samples = [];
for (let s = step; s * composition.fps < composition.durationInFrames; s += step) {
  const frame = Math.round(s * composition.fps);
  let boxes = null;
  await renderStill({
    composition, serveUrl, inputProps, frame, output: tmp, logLevel: 'error', scale: 0.25, puppeteerInstance: browser,
    onBrowserLog: ({ text }) => {
      if (!text.startsWith('QA ')) return;
      const d = JSON.parse(text.slice(3));
      if (d.frame === frame) boxes = d.boxes;
    },
  });
  if (!boxes) throw new Error(`no layout probe at ${s}s: is <QaProbe /> in the composition?`);
  samples.push({ s, boxes });
}
await browser.close({ silent: true });
fs.rmSync(tmp, { force: true });

const faults = ({ boxes }) => {
  const out = new Set();
  for (const b of boxes) {
    if (b.x1 < 0 || b.x0 > 1080 || b.y1 < 0 || b.y0 > 1920) continue;
    if (b.y0 < TOP) out.add(`under the top bar: "${b.text}"`);
    if (b.y1 > BOTTOM) out.add(`under the bottom caption area: "${b.text}"`);
    if (b.x0 < LEFT || b.x1 > RIGHT) out.add(`cut off at a side: "${b.text}"`);
    else if (b.x1 > BUTTONS_X && b.y1 > BUTTONS_Y) out.add(`under the like/share buttons: "${b.text}"`);
  }
  boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b) => {
    if (a.g === b.g) return;
    const w = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), h = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
    const small = Math.min((a.x1 - a.x0) * (a.y1 - a.y0), (b.x1 - b.x0) * (b.y1 - b.y0));
    if (w > 0 && h > 0 && w * h > small * 0.08) out.add(`text over text: "${a.text}" / "${b.text}"`);
  }));
  return out;
};

const found = new Map();
let previous = new Set();
for (const sample of samples) {
  const now = faults(sample);
  for (const f of now) if (previous.has(f)) found.set(f, [...(found.get(f) || [sample.s - step]), sample.s]);
  previous = now;
}
const report = [...found].map(([fault, at]) => ({ fault, from: Math.min(...at), to: Math.max(...at) }));
fs.writeFileSync(path.join(KIT, 'out', `qa-${id}.json`), JSON.stringify(report, null, 1));
for (const r of report) console.log(`${r.from.toFixed(1)}-${r.to.toFixed(1)}s  ${r.fault}`);
console.log(report.length ? `${report.length} layout fault(s)` : `layout ok (${samples.length} samples)`);
process.exit(report.length ? 1 : 0);
