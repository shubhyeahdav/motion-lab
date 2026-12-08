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

## From the company films (Nov–Dec 2026)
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

## From building D3 and E1
13. **Three numbers in a row need three different stagings.** 145 lands on a table, 14 heads columns, 1 turns in a
    spotlight. The same hero PNG in the same spot three times reads as a slide deck.
14. **3D heroes move as PNG sequences.** Blender renders a short turn or a looping flight (48 and 36 frames, RGBA);
    Remotion plays frame `f - start`, held or looped. Real light on a real turn sells "premium" more than any CSS tilt.
15. **Let one object carry the story.** The envelope is the subject of E1 from the Send click to the spam folder;
    the viewer follows it instead of reading labels.
16. **Hand-offs that share a ground can share a scene.** D3's hook and sort live in one component so the 145 tiles
    fly straight into their columns; a transition there would break the one idea.
17. **Storyboards are rendered from the build,** six stills on one sheet with words, staging, camera, sound and the
    dopamine-ladder tag, so the approval sheet and the film cannot disagree.
18. **A SaaS promo is a product reveal set to a beat.** Lock the voice, then lay a grid (120 bpm = 15 frames a beat)
    and land the biggest number on the drop; leave a bar of silence before the one answer.
19. **Show the product's point of view.** One page seen twice, as customers see it and as the check sees it, says
    more than a list of features.
20. **Captions over a busy page need a scrim** only while the camera is pushed in; fade it with the move.
21. **Calm 3D beats glossy 3D.** A real studio HDRI, matte materials and one soft light read as a product; glossy
    toys spinning on loops read as decoration. Play once, settle, hold.
22. **Numbers are type, not objects.** A large typeset count is cleaner than a 3D numeral and never fights the caption.
23. **Shadow-catcher planes have edges.** Fade the PNG's edges in CSS or the plane shows as a grey box.
24. **Thin extrusion reads as premium.** At 0.06 depth with a small bevel, a numeral is a satin object that sits
    on the page; at full depth it is a toy. Keep one key pose and let it settle, no turntables.
25. **One CTA component, four films.** A shared ending keeps the series consistent and a fix lands everywhere.
26. **Exits need anticipation.** A few frames of counter-motion before a push or whip makes the cut feel intended.
27. **`transform_apply(scale=True)` also applies location and rotation** in Blender, because their defaults are
    True. Pass `location=False, rotation=False` or objects jump to the origin.
28. **Text that matters belongs in screen space** when the camera tracks; otherwise it drifts to the edge.
