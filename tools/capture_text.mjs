// Scroll our own site to the first element containing a text, screenshot it, and save the page's visible text
// (what a reader that takes the rendered text gets). Usage: node tools/capture_text.mjs <url> <text> <out.png> <w> <h> <scale>
import puppeteer from 'puppeteer-core';
import fs from 'fs';
const [url, text, out, w, h, scale] = process.argv.slice(2);
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--hide-scrollbars'] });
const page = await browser.newPage();
await page.setViewport({ width: +w, height: +h, deviceScaleFactor: +scale, isMobile: +w < 600, hasTouch: +w < 600 });
await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise((r) => setTimeout(r, 9000));
const y = await page.evaluate((t) => {
  const el = [...document.querySelectorAll('h1,h2,h3,p,div,span')].find((e) => e.childElementCount === 0 && e.textContent.includes(t));
  if (!el) return -1; el.scrollIntoView({ block: 'start' }); window.scrollBy(0, -80); return window.scrollY;
}, text);
await new Promise((r) => setTimeout(r, 3000));
await page.screenshot({ path: out });
fs.writeFileSync(out.replace(/\.png$/, '.txt'), await page.evaluate(() => document.body.innerText));
console.log('shot', out, 'y', y);
await browser.close();
