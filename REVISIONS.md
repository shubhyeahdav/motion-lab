# Revisions

## Company films, ported (8 Dec 2026)
- Five films from the company's editing kit: Website court ep 1 (25 s), 31 December (24 s), SaaS introduction (25 s),
  Addy reads your website (22 s), Addy launch film (32 s). Each was made voice first, checked in rounds of stills
  plus `tools/brand/qa.mjs`, then rendered once; all measured at −14.1 to −14.4 LUFS.
- In this repo: library sounds replaced by the synthesised set (their licences forbid sharing the files); textures
  replaced by ones generated with FFmpeg; private notes removed from comments.
- Checked here: all five bundle and render with this repo's Remotion 4.0.546.

## A2 rev 1 (7 Dec 2026)
- Voice (Kokoro, am_michael, 1.14×) and full sound design first; 23 timed events; −14.0 LUFS, −1.5 dBFS peak.
- Six story scenes in one take: night chat bar → paper read with scan beam → stage verdict → glass ring of 14 →
  split world → warm comment box, looping back to night.
- Transitions: push-through, lights-out, dot-to-ring iris, crash out, whip up.
- Camera: keyframed with ease in/out, handheld noise drift, speed blur.
- QC: 42.5 s, −14.4 LUFS, −1.0 dBTP after a limiter (AAC pushed the raw −1.5 dBFS master to +0.1 dBTP).
  Motion per second breathes like the references: 0.4 hook, bursts of 20 and 26 at hand-offs, 0.3 hold at the end.
- Fixed after the first frame check: card overlapping the caption (camera framed lower), winner cropped on the
  verdict (camera moves less), empty top half on the call to action (SCAN in big type behind the box).
- Frames: `docs/a2-rev1-frames.jpg`.

## D3 and E1 rev 1 (8 Dec 2026)
- D3 "The sorting room" (25.5 s): blueprint table, 145 tiles sort into 14 columns, a hundred-line list folds into
  one tile that turns into the Blender 1, a timer ring, kept and lost piles, comment box. Loops to the blueprint.
- E1 "The envelope's journey" (30.3 s): Send pressed on frame 6, the form folds into a Blender envelope that flies
  over the inbox into spam, eight months stack up, the check reads the page, two paths, comment box. Loops to paper.
- New grounds: blueprint and slate; hairline frame for the editorial scenes (`src/fx/ui.jsx`).
- Voice and mix first (`audio/voice.py`, `audio/mixlib.py`, `audio/d3_mix.py`, `audio/e1_mix.py`): −14.0 LUFS before
  encoding; 21 and 20 timed events.
- Storyboards: `tools/storyboard.py` renders six stills per film from the build into a PNG and PDF sheet.

## X-Ray rev 1 (8 Dec 2026)
- A SaaS launch-style promo (24 s): this is your website, then what the check sees. A scan bar X-rays the EXAMPLE
  page, the page explodes into five layers while 145 checks light, fourteen cards fan out, one fix is stamped, a
  3D FIXED tag swings, the loop ring spins on "run it again", 25+ and 13+ land, four 3D keys press SCAN.
- Score at 120 bpm with a build, a drop on 145 and a break before the fix; −14.0 LUFS, −1.9 dBTP after encoding.
- New reusable assets: keycaps, fixed tag, loop ring, 25+ and 13+ (`blender/promo_kit.py`); studio and aurora
  grounds, glass browser, layered example page, key row (`src/fx/promo.jsx`). Catalogue: `docs/assets.md`.

## X-Ray rev 2 (8 Dec 2026)
- Owner note: the 3D was distracting. Glossy toys replaced with a calm set lit by a CC0 studio HDRI, matte
  materials and real Blender keyframes that play once and hold (`blender/promo_kit_v2.py`).
- Numbers are type now: one typeset 145 on the drop; 25+ and 13+ count up in a masked rise.
- Paper tag drops and settles; loop ring turns once; graphite key row presses SCAN. Camera drift lowered to 0.3–0.4,
  FIX FIRST stamp lands from 1.25x.
- Pacing checked against the 8 Dec direction pack: beats 61–132 frames, CTA longest, no three equal beats.
- ArtCraft was not used: Windows Application Control blocks it.

## Rev 3: A2, D3, E1, X-Ray (8 Dec 2026)
- Owner note: reduce the 3D extrusion; better composition, keyframes, transitions and elements across all four.
- 3D heroes re-rendered thin (`blender/heroes.py`, `THIN`): numbers 0.06 extrude, 0.011 bevel, satin ceramic and
  ink under the studio HDRI; coins half as deep; one-turn sequence re-keyed to settle at −8° instead of spinning.
- One CTA for all four (`ScanCta` in `src/fx/ui.jsx`): the graphite key row presses S, C, A, N on the typed letters,
  then the comment box rises and is answered. Camera on the CTA eases from 1.25x to 1.0, drift 0.3.
- Transitions softer: push and crash enter from 1.25x and 1.4x with less blur, and every exit gets a few frames of
  anticipation before it leaves. Default camera drift halved (0.45).
- Composition: A2's cropped ghost word removed, the 1–0 score lifted clear of the cards, heroes centred on their
  anchor; D3's 14 held in screen space so it stops drifting into the corner while the camera tracks.
- Storyboards: `docs/<film>-rev3-storyboard.jpg`.
