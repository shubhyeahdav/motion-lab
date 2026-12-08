// Layout probe. When a render is started with inputProps {qa: true}, logs the on-screen box of every readable
// piece of text for that frame; tools/qa.mjs turns the boxes into a report. Renders nothing.
// data-qa="ignore" skips decorative text; data-qa="group" stops parts of one design element flagging each other.
import { useLayoutEffect } from 'react';
import { continueRender, delayRender, getInputProps, useCurrentFrame } from 'remotion';
import { fontsReady } from './theme';

const measure = () => {
  const boxes = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const groups = new Map();
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const text = n.textContent.trim();
    const el = n.parentElement;
    if (!text || text.length < 2 || /^(STYLE|SCRIPT)$/.test(el.tagName) || el.closest('[data-qa="ignore"]')) continue;
    let opacity = 1, blur = 0;
    for (let a = el; a; a = a.parentElement) {
      const s = getComputedStyle(a);
      if (s.display === 'none' || s.visibility === 'hidden') opacity = 0;
      opacity *= Number(s.opacity);
      const m = /blur\(([\d.]+)px\)/.exec(s.filter);
      if (m) blur += Number(m[1]);
    }
    if (opacity < 0.45 || blur > 4) continue;   // still arriving, leaving, or background
    const range = document.createRange();
    range.selectNodeContents(n);
    const rects = [...range.getClientRects()].filter((r) => r.width > 1 && r.height > 1);
    if (!rects.length) continue;
    const group = el.closest('[data-qa="group"]') || el;
    if (!groups.has(group)) groups.set(group, groups.size);
    for (const r of rects) {
      const trim = r.height * 0.14;   // line boxes are taller than the letters
      boxes.push({ text: text.slice(0, 40), g: groups.get(group), x0: Math.round(r.left), y0: Math.round(r.top + trim), x1: Math.round(r.right), y1: Math.round(r.bottom - trim) });
    }
  }
  return boxes;
};

const Probe = () => {
  const frame = useCurrentFrame();
  useLayoutEffect(() => {
    const handle = delayRender('qa');
    fontsReady.then(() => document.fonts.ready).then(() => requestAnimationFrame(() => requestAnimationFrame(() => {
      console.log(`QA ${JSON.stringify({ frame, boxes: measure() })}`);
      continueRender(handle);
    })));
  }, [frame]);
  return null;
};

export const QaProbe = () => (getInputProps().qa ? <Probe /> : null);
