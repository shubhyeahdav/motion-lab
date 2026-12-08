# Asset catalogue

Reusable pieces for any film. Every file here is original. 3D renders come from scripts in `blender/`, and
code parts live in `src/fx/`.

## 3D heroes (`public/hero/`, RGBA PNG)
| Asset | Made by | Use |
|---|---|---|
| `num-*-ceramic.png`, `num-*-ink.png` (145, 14, 1, 0, 8) | `blender/heroes.py` (v3: thin, 0.06 extrude, satin, studio HDRI) | numbers that land on a beat |
| `num-25plus-ceramic.png`, `num-13plus-ceramic.png` | `blender/promo_kit.py nums` | proof numbers |
| `coin-tick.png`, `coin-cross.png`, `vs-badge.png` | `blender/heroes.py coins` (v3: half depth) | verdict badges |
| `one-turn/` (48 frames) | `blender/turntables.py` (v3: thin 1 settles at −8°) | the one answer |
| street plates `public/longform/lf-*.png` (16:9) | `blender/longform/street.py` | long-form 59 street, mock-up stage |
| `key-s.png`, `key-c.png`, `key-a.png`, `key-n.png` | `blender/promo_kit.py keys` | comment-keyword CTA; any letter: `keycap('X', 'key-x')` |
| `tag-fixed.png` | `blender/promo_kit.py tag` | fixed price, agreed first |
| `one-turn/` (48 frames) | `blender/turntables.py one` | the "1" turning into its spotlight |
| `envelope-fly/` (36 frames, loops) | `blender/turntables.py envelope` | an enquiry in flight |
| `loop-ring/` (40 frames, loops) | `blender/promo_kit.py loop` | run it again |

### Calm set v2 (studio HDRI, matte, keyframed, plays once and holds)
`blender/promo_kit_v2.py <out> keys|tag|loop [test]`. Lit by `blender/hdri/studio_small_09_1k.hdr`
(Poly Haven, CC0, see `blender/hdri/SOURCES.txt`), look AgX Base Contrast.

| Asset | Keys | Use |
|---|---|---|
| `key-row/` (24 frames) | graphite keys press one after another, 4 frames apart | comment-keyword CTA; mask the shadow plane's edges in CSS |
| `tag-drop/` (24 frames) | paper tag drops, bounces once at frame 13, settles by 23 | fixed price, agreed first |
| `loop-once/` (28 frames) | 12 degree anticipation, one turn, 6 degree settle | run it again |

The v1 glossy pieces above stay for reference; prefer the calm set in launch work.

Play a sequence with `<Seq name count start f loop size />` from `src/fx/ui.jsx`.

Shared CTA: `ScanCta` in `src/fx/ui.jsx` (graphite key row + comment box), used by A2, D3, E1 and X-Ray.

## Grounds
- `src/fx/kit.jsx`: night, paper, stage, glass, split, warm.
- `src/fx/ui.jsx`: blueprint, slate.
- `src/fx/promo.jsx`: studio (launch keynote), aurora (dark or light).

## Parts
- `src/fx/ui.jsx`:
  - `CommentBox`, `Ghost` (big type behind the subject), `HairlineFrame`, `Folder`, `Env`, `At`, `look`, `Pic`.
- `src/fx/promo.jsx`:
  - `BrowserChrome` (glass browser with a typed address);
  - `SitePage` (the EXAMPLE page in five layers: flat, X-rayed, or exploded);
  - `KeyRow` (3D keys that press on frames);
  - `swing()` (a damped pendulum).
- `tools/storyboard.py`: six stills per film become one approval sheet (PNG and PDF).

## Rules for new assets
- Write a test frame first and look at it, then render the full set.
- The camera stays still and the object moves.
- Output paths are absolute.
- No real brand, logo or person appears.
- Example businesses are fictional and labelled EXAMPLE.
