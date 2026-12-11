# OwnSect as the example: "We checked our own site" (draft, 11 Dec 2026)

Owner's decision, 11 Dec: OwnSect (ownsect.com) is ours. It is the example in every piece, shown by name, and every
finding is real. Nothing here is staged.

## What is real, and how we know (measured 11 Dec 2026, about 12:50 NPT)
| Fact | How it was measured | Film use |
|---|---|---|
| Every page has **16 main headlines** (`<h1>`), and one of them is "This page is not here." | Raw HTML of /, /pricing/, /contact/, /company/ and /solution/; Chrome count of `h1` after load | Ep 1 |
| The price odometer is **done right**: a screen reader gets "Small, $49, / month, billed monthly" (the digit reels are hidden from it). Only copied page text picks up the reels ("$49 $ 0 1 2 … 9 0") | Chrome accessibility tree on /pricing/; page text as the browser gives it | Ep 2 (a win) |
| Before scripts run, **/, /pricing/, /contact/, /company/ and /solution/ send the same 2,032 lines of text**. Only the title differs | Raw HTML, line diff (2 lines of 2,032 differ) | Ep 3 |
| What we got right: all **12 images have alt text**, the site has schema (Organization, SoftwareApplication, WebSite) and an `llms.txt` | Raw HTML | Ep 3 payoff, credibility |
| Screens in the films are real captures of the live site | `tools/capture_site.mjs`, `tools/capture_text.mjs` into `public/ownsect/` | All |

**[NEEDS SCAN]** These are my browser measurements, not output from the check. Before any film says "the check
found", run the real check on ownsect.com and use its wording and its numbers. If the site is fixed first, the films
become before-and-after stories (better), and the "before" must come from these dated captures.

**[NEEDS PROOF]** "Many AI readers don't run scripts" is not in the films; Ep 3 says only "a reader that doesn't run
scripts", which is what was measured.

## The story
One idea carries the series: **the cobbler checks his own shoes.** We sell a website check, so we ran it on our
proudest site first. The site is beautiful, which is the point: every flaw here is invisible to the eye and loud to a
reader. Each episode is one finding with the same shape:
1. **Pride** (frame 0): the real site, looking its best.
2. **The reader's view**: what a screen reader or a text reader actually gets.
3. **The number**, landing on the content word.
4. **The turn**: why it matters, in one plain line.
5. **The fix**, shown as a state change on the real page.
6. **CTA**: comment SCAN. The last beat is the longest.

Voice: the owner, first person plural, calm, a little self-mocking. Faceless; owner's screen and hands only.

## Episode 1: "Sixteen headlines" (about 32 s, job: Retain)
| # | Time | Line | Picture |
|---|---|---|---|
| 1 | 0:00-0:03 | Our homepage is beautiful. So we checked it. | Frame 0: the real desktop hero, the glass logo turning |
| 2 | 0:03-0:06 | A page gets one main headline. | The hero headline lifts off the page as a single card |
| 3 | 0:06-0:10 | Ours had sixteen. | Fifteen more cards stack behind it; counter lands on "sixteen". True of the page as sent (source); in the browser 4 to 8 show, the rest are hidden |
| 4 | 0:10-0:14 | One of them says: this page is not here. | The 404 card pulls forward; everything else dims |
| 5 | 0:14-0:22 | Sixteen headlines is no headline. Keep one. | The stack collapses into one card; the hero sits clean |
| 6 | 0:22-0:32 | We fixed ours. Check yours. Comment SCAN. | Shared CTA; the "fixed" line only once the fix is live |

## Episode 2: "The one we got right" (about 30 s, job: Spread)
A first count suggested the spinning price digits would be read out. The accessibility tree says they are not, so this
episode is the honest twist: we went looking for a flaw and the site passed. It earns trust for Ep 1 and Ep 3.
| # | Time | Line | Picture |
|---|---|---|---|
| 1 | 0:00-0:03 | Our price rolls into place. | Frame 0: the real pricing table |
| 2 | 0:03-0:07 | Spinning digits. We expected a mess. | Push in on $49; the two digit reels ghost below |
| 3 | 0:07-0:11 | So we listened, with a screen reader. | Dark reader view, waveform (owner records the real screen reader audio) |
| 4 | 0:11-0:16 | Forty-nine dollars a month. Once. | What the reader says, line by line; $49 / month lit |
| 5 | 0:16-0:22 | The roll is for eyes. The words are for readers. | Two ticks: eyes, readers |
| 6 | 0:22-0:30 | Does your price say itself? Comment SCAN. | Shared CTA |

## Episode 3: "Five addresses, one page" (about 34 s, job: Convert)
| # | Time | Line | Picture |
|---|---|---|---|
| 1 | 0:00-0:03 | Five pages. Pricing. Contact. About. | Frame 0: five real addresses typed into the bar |
| 2 | 0:03-0:07 | Before the scripts run, each sends this. | Five documents fan out; identical |
| 3 | 0:07-0:11 | The same text. Only the title changes. | Line diff: 2 of 2,032 lines differ, highlighted |
| 4 | 0:11-0:16 | A reader that doesn't run scripts sees one page, five times. | Five cards merge into one |
| 5 | 0:16-0:24 | What we got right: every image described. Now each page needs its own words. | Green ticks for alt text; then the five pages split apart |
| 6 | 0:24-0:34 | 145 checks, about a minute. Comment SCAN. | Shared CTA |

## OwnSect in the other pieces
| Piece | Use OwnSect for | Note |
|---|---|---|
| Dogfood (playbook) | Replace with this series | "101 passed" and DMARC still need the real scan |
| A2 street | The AI answer is filmed live; OwnSect appears only if it is really named or missed | Never fake the answer |
| E1 signal path | The 16-headline signal as the path that breaks | Real |
| D3 counter cascade | The counts: 16 headlines, 2,032 identical lines | Real, dated |
| D2 scoreboard | Only with real scores from real tools run on ownsect.com | Otherwise keep the EXAMPLE scores |
| C1 timer test | Real test: can a visitor reach you from the homepage in 30 s? OwnSect has a call link and "Book a demo" | Film the real attempt; the result is whatever happens |
| P1-P3, D5 | Swap the Kora screens for real OwnSect captures | Kora stays only where a staged flaw is the point, labelled EXAMPLE |

## Checks
- Company name: not in this file. The site footer shows it; captures crop or blur it (`desktop-0.png` footer blurred).
- A demo persona's name appears in the site's own headline list; it is blurred in the films.
