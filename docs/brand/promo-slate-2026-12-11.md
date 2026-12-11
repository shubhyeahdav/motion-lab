# Promotion slate, 11 Dec 2026 (drafts for the owner's approval)

Three new 9:16 Reels plus an upgraded EXAMPLE site. Mock-up gate: stills and boards only; no motion, voice or
sound is built until the owner approves. Approved claims only. Faceless. No robot in these cuts.

## The EXAMPLE site, upgraded (`src/fx/kora.jsx`)
The old example was a plain white card with three lines. Kora Homes is now a real-looking builder site, drawn in
code: a garden studio at golden hour (sky, tree line, lawn, oak cladding, lit interior, deck, plants), serif headline,
price and phone cards, reviews, feature tiles, a book-a-visit band and a footer. It has a phone layout.
- `baked`: the "beautiful" version; price, phone and promise painted into the picture.
- `check`: the check's view; readable parts boxed green, the picture dashed red, the footer-only phone flagged.
- `fixed`: after the fix; the facts sit in text under the picture.
Kora Homes, its prices, reviews and phone number are fictional and always labelled EXAMPLE.

## P1 "About a minute" (about 20 s, Convert)
| line | voice-over | picture |
|---|---|---|
| V01 | What can a website tell you in about a minute? | EXAMPLE phone inside a timer ring that has just started |
| V02 | The check reads it the way customers and AI do. | Reading line; readable parts box green, the picture dashes red |
| V03 | 145 checks. | Thin satin 145 lands |
| V04 | Then 14 questions, in plain English. | Three question cards with answers about the EXAMPLE site |
| V05 | And the one thing to fix first. | One FIX FIRST card stays |
| V06 | Comment SCAN. Free, about a minute. | Shared graphite CTA |

## P2 "Agreed first" (about 22 s, Convert)
| line | voice-over | picture |
|---|---|---|
| V01 | Most website fixes start with a guess. And a bill. | Open-ended invoice tape, amounts blurred |
| V02 | Here, the check comes first. | EXAMPLE phone, check view |
| V03 | Then a fixed price, agreed before any work starts. | Quote card signed Agreed, amount blurred; FIXED tag drops |
| V04 | The fix goes in. | Before and after phones, wipe |
| V05 | Then run it again. | Fixed page, all green; loop ring turns once |
| V06 | Comment SCAN. A fixed price, agreed first. | Shared graphite CTA |

## P3 "Plain English" (about 16 s, Spread)
| line | voice-over | picture |
|---|---|---|
| V01 | Website reports read like this. | Wall of generic technical findings |
| V02 | The check says it like this. | Wall blurs; one plain card comes forward |
| V03 | Your price is inside a picture, not in text. | EXAMPLE hero, dashed red |
| V04 | Your phone number only shows at the very bottom. | Footer flagged: PHONE, FOOTER ONLY |
| V05 | 14 questions. Plain English. One thing to fix first. | Three lines of type |
| V06 | Comment SCAN. Get yours in plain English. | Shared graphite CTA |

## Review (codeframes-film-director checklist, shot-director rules)
Round 1 found five leaks and fixed them:
- The site rendered at desktop width inside the phone, too small to read; it now has a phone layout and the phones
  are 30–35% larger.
- Two scrolled phones showed blank screens; the scroll now stops on content.
- CHECKS crowded the 145.
- The plain-English card was too weak; it is larger and carries the reason.
- "AI can't read it" overstated the case (some AI tools read text in images); now "inside a picture, not in text" and
  "customers and AI read text first".
Still open: the studio rubric (≥85) runs on the script the owner picks; voice and sound are not built.

Boards: `docs/p1-minute-storyboard.jpg`, `docs/p2-agreed-storyboard.jpg`, `docs/p3-plain-storyboard.jpg`.
Stills composition: `PromoSlateStills` (frames 0–1 show the EXAMPLE site; 2–19 the three Reels).
