// Capture real screens of our own site for the films: waits in real time for the intro loader, then
// screenshots the viewport at given scroll positions. Usage: node tools/capture_site.mjs <url> <outPrefix> <w> <h> <scale> [scrollY...]
import puppeteer from 'puppeteer-core';
const [url, out, w, h, scale, ...ys] = process.argv.slice(2);
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--hide-scrollbars'] });
const page = await browser.newPage();
await page.setViewport({ width: +w, height: +h, deviceScaleFactor: +scale, isMobile: +w < 600, hasTouch: +w < 600 });
await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise((r) => setTimeout(r, 9000));
for (const y of (ys.length ? ys : ['0'])) {
  await page.evaluate((yy) => window.scrollTo(0, +yy), y);
  await new Promise((r) => setTimeout(r, 2500));
  await page.screenshot({ path: `${out}-${y}.png` });
  console.log('shot', `${out}-${y}.png`);
}
await browser.close();
