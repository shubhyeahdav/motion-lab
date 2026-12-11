// Measure facts about our own site for the films. Usage: node tools/measure_site.mjs <url> <w> <h>
import puppeteer from 'puppeteer-core';
const [url, w, h] = process.argv.slice(2);
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const page = await browser.newPage();
await page.setViewport({ width: +w, height: +h, isMobile: +w < 600, hasTouch: +w < 600 });
const t0 = Date.now();
await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
const dcl = Date.now() - t0;
let seen = -1;
for (let i = 0; i < 200; i++) {
  const ok = await page.evaluate(() => { const e = document.querySelector('h1'); if (!e) return false; const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.height > 0 && r.top < innerHeight && +s.opacity > 0.9 && s.visibility !== 'hidden' && document.elementFromPoint(r.left + 5, r.top + r.height / 2)?.closest('h1') === e; });
  if (ok) { seen = Date.now() - t0; break; }
  await new Promise((r) => setTimeout(r, 100));
}
const facts = await page.evaluate(() => {
  const h1 = [...document.querySelectorAll('h1')];
  const digits = [...document.querySelectorAll('*')].filter((e) => e.childElementCount === 0 && /^[0-9]$/.test(e.textContent.trim()));
  const hiddenDigits = digits.filter((e) => e.closest('[aria-hidden="true"]')).length;
  return { h1: h1.length, h1Visible: h1.filter((e) => e.getBoundingClientRect().height > 0).length, digitCells: digits.length, digitCellsAriaHidden: hiddenDigits, tel: document.querySelectorAll('a[href^="tel:"]').length, words: document.body.innerText.split(/\s+/).length };
});
console.log(JSON.stringify({ url, viewport: `${w}x${h}`, domContentLoadedMs: dcl, headlineReadableMs: seen, ...facts }));
await browser.close();
