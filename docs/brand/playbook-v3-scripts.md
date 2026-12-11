# Playbook v3 scripts and animation guide (owner's brief, 11 Dec 2026)

Source: the owner's "Playbook-Improved Scripts + Claude Animation Guide" (pasted 11 Dec). Kept here as the brief;
the mascot is "the robot". Mode CONVERT. Scores in the brief are predicted, not measured.

## Universal animation rules
- Frame 0 = the subject already in the scene, mid-motion (it is the poster).
- The picture changes ON the content word (±2 f); at least one new visual per sentence, three in the hook sentences.
- Show state changes, don't label them.
- Holds: a headline at least 30 f, a sentence at least 45 f.
- Stillness QC with ffmpeg `freezedetect`: report % still, the first held span, visuals per sentence.
- Sound: whoosh before an entrance, tick on text and numbers, silence before reveals, −14 LUFS.
- 1080×1920, 30 fps, safe zones 150/170/60. Truth: AI answers are filmed live, EXAMPLE labels, a claim trace per beat.

## The eight pieces, with what each needs before it can be built
| # | Piece | Hook (brief) | Truth flags (studio rules) |
|---|---|---|---|
| 1 | A2 Why doesn't ChatGPT recommend you? (34 s, street) | "I asked ChatGPT for the best in Kathmandu. It named three. Yours wasn't one." | The ChatGPT answer must be filmed live by the owner (never faked); the named businesses are blurred. "59 characters" is [NEEDS PROOF] until a real scan. |
| 2 | E1 Send yourself an enquiry (33 s, signal path) | "Your form says 'thank you.' Your inbox says nothing. Send yourself one enquiry. I'll wait." | No exclamation marks; the em dash in the brief becomes a full stop. Truth line kept verbatim. |
| 3 | D3 What do I fix first? (30 s, counter cascade) | "145 checks. 14 questions. One answer. What do you fix first?" | Approved claims only. The fix-order card (reachability, readability, trust, traffic) needs the owner's OK as a claim. |
| 4 | C1 Can a customer reach you in 30 seconds? (33 s, timer test) | "30 seconds to reach you. Timer starts now. Still scrolling? Your customer left at five." | "left at five" is [NEEDS PROOF] or must read as a dare, not a statistic. The phone scroll is filmed real. |
| 5 | D2 Four checked the paint (30 s, scoreboard) | "Five checkers tested this site. Four checked the paint. One checked the shop." | Third-party checker names and scores blurred; report wording filmed real. "92" is an EXAMPLE score. |
| 6 | D5 What does AI read? (30 s, kinetic type 3D) | "What does AI read on your site? Not what you see. FINE. NO PRICE. NO PHONE. NO PROOF. SOMEONE ELSE." | Existing 3D word assets (`public/hero/d5-*`). |
| 7 | Q1 Don't run another ad (30 s, UGC) | "Don't run another ad until you send yourself one enquiry. Ads can't fix a leak. They pour water in." | Conflicts with faceless: needs the owner's decision (hands-only screen recording keeps it faceless). AI voice must be labelled if used. |
| 8 | Dogfood: Google sees your site, AI sees 59 characters (30 s) | "...We checked our own: 101 passed. One fix." | "101 passed", "59" and the DMARC result are [NEEDS PROOF]: re-scan our own site on production day. |

## Blender layer (from the brief)
- Story in depth (foreground blur, midground hero, background world); one camera move per beat; warm = readable,
  cold/frosted = invisible.
- One 3D hero per piece. Bevel every visible edge; metallic 0 or 1; roughness 0.15–0.4; studio HDRI + three-point
  light; 50–85 mm lens; AgX; transparent PNG sequences into Remotion.
- Materials: frosted glass (transmission, roughness 0.35) for the invisible shop; brushed metal (anisotropy 0.6) for
  the badge; matte paper for envelope and signs.
- QC per 3D job: silhouette readable as a thumbnail, bevels catch light, no pure-black shadows, hero change on the
  word ±2 f, clean alpha edges, stillness check after composite.
- Tools named in the brief: BlenderMCP (an MCP for Blender is already connected here), blendmcp (not installed),
  Blender MCP Pro (paid, not installed), EL4CTEO/blender-skills and blender-kiln (installed 8 Dec).

## Order of work (brief §session guide)
Stills in batches A2 → E1 → D3 → C1 → D2 → D5 → Dogfood, each approved at the director gate (story in 3 s, depth,
light, frame-0 subject); builds in the same order, each ending with a stillness QC report; fix the top two leaks only.

## Stillness QC on the current builds (11 Dec, ffmpeg freezedetect n=0.003, d=0.5 s)
| Film | Length | % still | Holds | First hold | Longest |
|---|---|---|---|---|---|
| A2 rev 3 | 42.5 s | 7% | 5 | 38.8 s | 0.7 s |
| D3 rev 3 | 25.5 s | 4% | 2 | 12.4 s | 0.6 s |
| E1 rev 3 | 30.3 s | 6% | 3 | 20.9 s | 0.6 s |
| X-Ray rev 3 | 24.0 s | 0% | 0 | none | 0 s |
Reading: the films almost never hold still; grain and camera drift keep every frame moving, so the brief's held
spans (headline ≥30 f, sentence ≥45 f) are not met. Fix in the next builds: zero drift and no grain motion during
holds, and lock the camera on each content word's picture for its hold. No reference clip was given, so "% still ≤
reference" is not measured yet.

## First stills batch (A2, C1, D2): `PlaybookStills`, boards in `docs/`
- A2 street: portrait Blender plates (`blender/longform/street.py` a2street, a2pair, a2clear, a2glass): a warm
  readable shop beside a frosted one (rough glass 0.42, set 0.55 m in front of the window so it blurs).
- C1 timer test and D2 scoreboard on the Kora EXAMPLE site.
- Director-gate review fixed: the live-answer placeholder covering the sign, a Named chip on the frosted shop, a
  dark 0 lost on the sky, the ring crowding the phone, a clipped 0:12, a missed highlight, cards colliding.
- Draft lines that are mine, not the brief's: C1 "Put the number where a thumb can reach it.", D2 "That's the
  score that rings." and the D2/C1 CTA lines.
- Next batch: E1, D3, D5 (hook and word-sync updates to the existing builds), then Dogfood after a real re-scan.
