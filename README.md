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

## Run
```
npm install
npx remotion studio src/index.jsx
npx remotion render src/index.jsx A2 out/a2.mp4
```
The example businesses shown in films are fictional and labelled EXAMPLE.

## Licences
Code: MIT. Sound effects: Kenney (CC0), see `public/sfx/LICENSES.md`. Font in `blender/fonts`: SIL OFL.
