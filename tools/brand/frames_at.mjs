// node tools/frames_at.mjs <bundleDir> <outDir> <prefix> <CompId> <second...>  : stills of any composition (WebGL on)
import path from 'node:path';
import { openBrowser, renderStill, selectComposition } from '@remotion/renderer';
const [bundle, out, prefix, id, ...secs] = process.argv.slice(2);
const chromiumOptions = { gl: 'angle' };
const serveUrl = path.resolve(bundle);
const browser = await openBrowser('chrome', { chromiumOptions });
const composition = await selectComposition({ serveUrl, id, puppeteerInstance: browser, chromiumOptions, timeoutInMilliseconds: 120000 });
for (const [i, s] of secs.entries()) {
  await renderStill({ composition, serveUrl, frame: Math.round(Number(s) * composition.fps), scale: 0.5, puppeteerInstance: browser, chromiumOptions, logLevel: 'error', timeoutInMilliseconds: 120000, output: path.resolve(out, `${prefix}-${String(i).padStart(2, '0')}.png`) });
}
await browser.close({ silent: true });
