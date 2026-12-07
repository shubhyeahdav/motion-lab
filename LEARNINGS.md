# Learnings

Rules this repo works to. Each one names where it came from. New rules are added after every revision.

## From the reference measurements (Dec 2026)
1. **One take beats cuts for product ads.** The two biggest SaaS outliers have a single shot each (33 s and 20 s).
   Scenes hand over through a motivated move: push through an object, a shape becoming the next shape, a crash out,
   a whip. Hard cuts are kept for kinetic-type pieces, and there they land on an audio onset (8 of 13, 12 of 31).
2. **Motion breathes.** Profiles go calm (about 1) for 3–5 s, burst (15–25) for one second, then calm again.
   A constantly moving frame reads as noise. Design each scene as hold → burst → hold.
3. **The end is still.** Every reference ends with 2–3 s at almost zero motion. The last beat is the longest.
4. **Type belongs to the scene.** Small, high-contrast type beside or behind the object, light grey with one ink or
   accent word. Not labels stacked on top.
5. **Depth from planes and light, not speed.** Tilted UI planes, depth of field, volumetric light and glow carry the
   premium feel even when motion is slow.
6. **Loudness.** Product spots sit at −14 to −13.7 LUFS; kinetic type is pushed to −10 to −12. We master to
   −14 LUFS, true peak at or below −1 dBTP.
7. **Hook motion is either very calm or very busy,** never medium. Calm hooks (0.1–0.8) rely on a question or a typed
   line; busy hooks (7–37) rely on cuts. Pick one on purpose.

## From building A2 (rev 1)
8. **Audio first.** Voice and sound are generated before picture; the mixer writes the frame of every event to
   `*.events.json`, and the picture reads it. Picture and sound cannot drift.
9. **Each scene gets its own ground.** Night, paper, stage, glass, split and warm grounds give the eye a new world
   every 4–9 s without a cut.
10. **Captions are word-synced and chunked on punctuation,** at most three words, the spoken word in the accent colour,
    so the caption keeps time with the voice instead of sitting as a block.
11. **Master for the codec, not the WAV.** AAC adds about 1.6 dB of inter-sample peak. Limit to −2.5 dBFS before
    encoding, then measure the true peak on the encoded file.
12. **Check the caption lane on every camera key.** At 1.5× zoom a card's bottom edge moves into the caption at
    y 1452; frame the subject so it ends above about y 1380.
