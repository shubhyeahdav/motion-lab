# Motion rules (29 Nov 2026)

Numbers gathered from the sources in `REFERENCES.md`. They are other people's working values, not tested on this
brand's audience: start here, then judge the render.

## Timing
- Arrivals ease out long (`E.out`), exits ease in and run 40–50% shorter, camera moves ease both ways (`E.inOut`).
- Stagger: letters about 1 frame, words 2–4 frames, list items 1–3 frames.
- Fast moves take 0.3–0.6 s. Blur peaks around 6–12 px on text, 15–20 px on a full frame.
- Position and size may overshoot. Opacity and colour never do.
- A title that has landed stops moving.

## Shots
- Storyboard first, numbered, and approved before any animation.
- Carry one object across a cut (C1 carries the stopwatch from the hook into the test) instead of cross-dissolving.
- One focal point, near the middle, so the eye does not have to hunt.
- Use 3–5 transition types, each caused by something on screen.
- In a long hold, change the question being asked (C1's prompts every two seconds).
- Real screenshots, logos and product shots. A drawn stand-in looks like a fake.

## Sound
- Picture first, sound last: a timing change breaks the sound design.
- The sound's peak lands on, or one frame after, the picture's hit.
- Effects sit 3–6 dB over the bed. About −14 LUFS, true peak −1 dBTP or lower.

## Checks, in order
1. `bash tools/render.sh check <Id>`: no text under Instagram's interface or over other text.
2. `bash tools/render.sh stills <Id>`: look for overlaps between objects, which the check cannot see.
3. `bash tools/render.sh video <Id>`: then read the movement report and open the per-shot sheets.
4. Watch it on a phone with sound, and once muted.

## Learning from a reference
Cut it into pieces of about five seconds (or at its scene changes), make a contact sheet of each
(`ffmpeg -i ref.mp4 -vf "fps=6,scale=270:-1,tile=6x5" sheet.jpg`), and write down what moves, when and how far.
Learn the motion; do not reuse the footage, art, music, logos or likeness.
