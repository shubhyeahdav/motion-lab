// Screenshots of a live page at phone width, at chosen scroll positions, after animations settle.
// node tools/capture_site.mjs <url> <outPrefix> <scrollY...>   (cookie banner: the "Essential only" choice is clicked if present)
import fs from 'node:fs';
import { openBrowser } from '@remotion/renderer';

const [url, prefix, ...ys] = process.argv.slice(2);
const browser = await openBrowser('chrome');
const page = await browser.newPage({ context: () => null, logLevel: 'error', indent: false, pageIndex: 0, onBrowserLog: null, onLog: () => {} });
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 3 });
await page.goto({ url, timeout: 60000, options: { waitUntil: 'load' } });
await new Promise((r) => setTimeout(r, 4000));
await page.evaluate(() => {
  const b = [...document.querySelectorAll('button')].find((x) => /essential only/i.test(x.textContent));
  if (b) b.click();
});
await new Promise((r) => setTimeout(r, 800));
for (const y of ys) {
  await page.evaluate((v) => window.scrollTo(0, v), Number(y));
  await new Promise((r) => setTimeout(r, 3500));
  const shot = await page._client().send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(`${prefix}-${y}.png`, Buffer.from((shot.value || shot).data, 'base64'));
  console.log('shot', y);
}
await browser.close({ silent: true });
