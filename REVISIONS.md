# Revisions

## Addeity films, ported (8 Dec 2026)
- Five films from Addeity's editing kit: Website court ep 1 (25 s), 31 December (24 s), SaaS introduction (25 s),
  Addy reads your website (22 s), Addy launch film (32 s). Each was made voice first, checked in rounds of stills
  plus `tools/addeity/qa.mjs`, then rendered once; all measured at −14.1 to −14.4 LUFS.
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
