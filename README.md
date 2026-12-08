# motion-lab

Short-form motion films for Instagram Reels and YouTube Shorts, made in code: Remotion for picture,
Blender (Cycles) for 3D hero objects, Kokoro for voice, FFmpeg for analysis and muxing.

## Layout
- `src/fx/kit.jsx` – camera, textured grounds, kinetic captions, transitions.
- `src/films/` – one file per film, plus its `*.timeline.json` (voice timing) and `*.events.json` (sound events).
- `audio/` – voice and mix scripts. Picture reads the frames these scripts write.
- `blender/` – headless scripts that render the 3D hero PNGs in `public/hero`.
- `tools/analyze_ref.py` – measures a reference video: cuts, motion per second, loudness, onsets, cuts on onsets.
- `research/`, `LEARNINGS.md`, `REVISIONS.md` – what was measured, what we learnt, what changed.

## Addeity films (`src/addeity`)
Five 9:16 films for Addeity's free website check, ported from its editing kit (Dec 2026):
`Court` (Website court, ep 1), `Dec31` (31 December), `Saas` (SaaS introduction), `Reads` (Addy reads your website)
and `Launch` (the Addy launch film, from screens of the live addeity.com).
- `src/addeity/lib/` – their camera over depth layers, moves, effects, theme and fonts, and `qa.jsx` (layout probe).
- `src/addeity/films/` – one film each, its script (`*.json`) and voiced timeline (`*.timeline.json`).
- `audio/addeity/` – a soundtrack script per film (voice first; the picture reads the timeline) and `sfx.py`, the
  synthesised effects. Licensed library sounds are not in this repo; the scripts fall back to the synthesised set,
  or use your own files in `public/sfx-lib/`.
- `blender/addeity_sets_reads.py` – the stage and desk sets; `public/court`, `public/reads`, `public/launch` – rendered
  props, character poses, sets and site captures. The paper and grain textures in `public/court` are made here.
- `tools/addeity/` – `qa.mjs` (text under Instagram's interface or over other text), `motion.py` (quiet stretches,
  sheets per shot), `capture_site.mjs` (phone-size page captures), `frames_at.mjs` (stills).
- `docs/addeity/` – the composition and motion rules they were built to.

```
python audio/addeity/mix_launch.py
npx remotion render src/index.jsx Launch out/launch.mp4
```

```
npm install
npx remotion studio src/index.jsx
npx remotion render src/index.jsx A2 out/a2.mp4
```
The example businesses shown in films are fictional and labelled EXAMPLE.

## Licences
Code: MIT. Sound effects: Kenney (CC0), see `public/sfx/LICENSES.md`. Font in `blender/fonts`: SIL OFL.

## Second engines (8 Dec 2026)
- `canvas/` – Motion Canvas 3.17 (MIT) for code-first explainers: `cd canvas && npm install && npx vite`.
- `hyperframes` CLI (dev dependency) – HTML/GSAP to MP4 for fast caption and overlay pieces: `npx hyperframes --help`.
- `@theatre/core` + `@theatre/studio` (studio is AGPL, dev-only) for hand-tuning camera curves; `@lottiefiles/dotlottie-web` for Lottie assets.
