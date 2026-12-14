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
Six 9:16 films for Addeity's free website check, ported from its editing kit (Dec 2026):
`Court` (Website court, ep 1), `Dec31` (31 December), `Saas` (SaaS introduction), `Reads` (Addy reads your website),
`Launch` (the Addy launch film, from screens of the live addeity.com) and `Town` (In This Town: a shop sign that still says the
starter title).
- `src/addeity/lib/` – their camera over depth layers, moves, effects, theme and fonts, and `qa.jsx` (layout probe).
- `src/addeity/films/` – one film each, its script (`*.json`) and voiced timeline (`*.timeline.json`).
- `audio/addeity/` – a soundtrack script per film (voice first; the picture reads the timeline) and `sfx.py`, the
  synthesised effects. Licensed library sounds are not in this repo; the scripts fall back to the synthesised set,
  or use your own files in `public/sfx-lib/`.
- `blender/addeity_sets_reads.py` – the stage and desk sets; `public/court`, `public/reads`, `public/launch` – rendered
  props, character poses, sets and site captures. The paper and grain textures in `public/court` are made here.
- `tools/addeity/` – `qa.mjs` (text under Instagram's interface or over other text), `motion.py` (quiet stretches,
  sheets per shot), `capture_site.mjs` (phone-size page captures), `frames_at.mjs` (stills).
- `docs/addeity/` – composition and motion rules, plus `3D.md` (ray-traced product shots) and `SOUND.md` (effects layered from
  real recordings).
- `sound/` – the list of CC0 recordings with authors and links, and `fetch.py`, which downloads them. The audio is not in git.
- `blender/town/` – the street for `Town`, with real camera moves; `anim_town.sh` renders its clips.
- `tools/addeity/finish.sh` – layout check, render, grain, untouched master, then checks of the finished file.

```
python audio/addeity/mix_launch.py
npx remotion render src/index.jsx Launch out/launch.mp4
```

`Town`, from nothing:
```
pip install -r audio/requirements-sound.txt
python sound/fetch.py
bash blender/town/anim_town.sh
python audio/addeity/voice_reel.py town
python audio/addeity/mix_town.py
bash tools/addeity/finish.sh Town
```
The voice also needs Kokoro (see `audio/lib/kokoro_voice.py`).

```
npm install
npx remotion studio src/index.jsx
npx remotion render src/index.jsx A2 out/a2.mp4
```
The example businesses shown in films are fictional and labelled EXAMPLE.

## Licences
Code: MIT. Sound effects: Kenney (CC0), see `public/sfx/LICENSES.md`. Font in `blender/fonts`: SIL OFL.
