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

## From the Addeity films (Nov–Dec 2026)
13. **Measure the layout, don't eyeball it.** A probe logs every text box per frame; a check fails on text under
    Instagram's own interface (top 220, bottom 420, the right buttons) or on text over text, shown twice in a row.
    It caught captions and headlines our eyes had passed.
14. **Headlines cut, they never cross-fade.** A 0.25 s fade between two headlines read as overlapping type.
15. **Characters sit behind the set.** Redraw the desk or rail in front of a character, give it a contact shadow, tint
    it to the room's light and add a rim from the key side; otherwise it floats.
16. **Real screens beat mock-ups.** A launch film built from phone-size captures of the live site, with the typing
    overlaid on the real field, reads as the product; a drawn panel reads as a promise.
17. **Only licensed files leave the machine.** Library sounds and textures whose licences allow use only inside your
    own project stay out of a public repo; keep stand-ins that anyone may use.

18. **Layer real recordings.** A synthesised effect sounds cheap next to a voice. Each hit is a sharp recorded start, a body
    with weight, and a shared room.
19. **Let a background sound carry the story.** When a hum stops with the light, the silence makes the point.
20. **Look, then motion, then quality.** Approve stills; run the whole film at a fifth of the size (about a minute); only
    then render it properly. The small pass catches hidden parts, objects crossing the headline and shots that stand still.
21. **Study two or three premium references first** and write down why each looks expensive. Copy the reason, never the
    footage.
22. **One colour per product, one light per state.** Warm means alive, cold means expired; the change lands on the key word.
23. **The first frame is the cover.** The full hook line is readable at frame 0 and at 120 px wide.
24. **Say the noun again.** A pronoun that points two shots back is lost on a phone.
25. **Read the finished file three times.** If the checksums differ, suspect the machine, not the edit.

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
