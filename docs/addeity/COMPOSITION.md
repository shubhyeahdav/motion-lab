# Composition rules for 9:16 reels (30 Nov 2026)

From vertical-framing guides ([Tone Production](https://toneproduction.net/shooting-vertical-video-framing-9-16/),
[Axis](https://www.axisaistudios.com/blog/how-to-shoot-for-the-vertical-frame-a-cinematography-guide),
[Loopdesk](https://loopdesk.ai/blog/vertical-video-guide)) and eye-trace editing
([Artlist](https://artlist.io/blog/eye-trace-and-rule-of-six-editing/),
[PremiumBeat on Murch](https://www.premiumbeat.com/blog/when-and-where-to-make-the-cut-inspired-by-walter-murchs-in-the-blink-of-an-eye/)).
Commercial blogs mostly; numbers are starting points, checked against our own stills and `tools/addeity/qa.mjs`.

## Bands (1080×1920)
| Band | y | What goes there |
|---|---|---|
| Instagram top bar | 0–220 | nothing readable |
| Headline | 230–560 | one headline, one or two lines |
| Subject | 560–1300 | the one thing to look at; eyes near y 700 (the upper third line) |
| Captions | 1340–1460 | the spoken line |
| Instagram bottom | 1500–1920 | floor, foreground, texture: nothing readable |

## Shots
- Medium shots and close-ups. A wide only to establish a place, never for dialogue.
- Singles, not two-shots: cut between the founder and Addy rather than squeezing both in.
- Move vertically (rise, tilt, crane). Sideways pans feel exaggerated in a narrow frame.
- Stack depth vertically: foreground at the bottom, subject in the middle, background behind and above.

## Eye trace
- The focal point of the next shot lands where the eye already is (within about a third of the frame).
- One point of highest contrast per frame: the brightest, sharpest or most saturated thing is the subject.
- Fast cuts make the eye dart; hold a shot at least 1.2 s unless the cut is the joke.

## Characters
- Each line gets its own pose; a pose change lands with the first word.
- The speaking character moves a little (bob, breathe); the listener holds still.

## Added 13 Dec 2026 (In This Town direction sheet)
- One text carrier per beat: a headline or a caption, never both saying the same line.
- A headline sits on clear sky or a cream scrim, never on a building. Measure contrast on the plate pixels (4.5:1 or more); the layout checker only sees text boxes.
- In wide shots the hero object spans at least 45% of the width and still reads at 120 px wide.
- Foreground objects stay soft and inside the outer 12% of the width.
- 3D cameras are solved from these numbers (`blender/town/sets_town_v2.py`, `solve`), not placed by eye.
