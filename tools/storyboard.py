"""Lay six stills per film out as a storyboard sheet (PNG + PDF): time, words, staging, camera, sound, ladder tag.
Usage: python -I tools/storyboard.py <film> <stills_dir> <out_dir>   (stills named <film>_sb<N>.png)"""
import sys, os, json
from PIL import Image, ImageDraw, ImageFont

FILM, SD, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
F = 'C:/Windows/Fonts/'
def font(name, size):
    return ImageFont.truetype(F + name, size)
H1, B, R, M, MS = font('segoeuib.ttf', 46), font('segoeuib.ttf', 25), font('segoeui.ttf', 24), font('consolab.ttf', 21), font('consola.ttf', 20)

BOARDS = {
 'os-1': {
  'title': 'OwnSect 1  Sixteen headlines  "We checked our own site" (draft)',
  'line': 'Real captures of ownsect.com, measured 11 Dec 2026. About 32 s, 9:16. Owner voice, faceless. Confirm with the real check scan before saying "the check found".',
  'shots': [
   (0, '0:00-0:03', 'Our homepage is beautiful. So we checked it.', 'Frame 0: the real desktop hero in a browser, glass logo turning.', 'Slow push, slight turn.', 'Room tone, one key tap.', 'STOP: pride'),
   (1, '0:03-0:06', 'A page gets one main headline.', 'The real hero headline lifts off the page as one card; the page dims.', 'Locked.', 'Soft lift.', 'LEAN: the rule'),
   (2, '0:06-0:10', 'Ours had sixteen.', 'Fifteen more headline cards stack behind (real text, a demo name blurred); 16 lands on "sixteen". Source count; 4 to 8 show in the browser.', 'Small pull back.', 'Fifteen quick ticks, pitched up.', 'STUN: the count'),
   (3, '0:10-0:14', 'One of them says: this page is not here.', 'The site\u2019s own 404 headline pulls forward, red; the rest dim.', 'Push to the card.', 'Silence, then one low note.', 'STUN: the joke on us'),
   (4, '0:14-0:22', 'Sixteen headlines is no headline. Keep one.', 'The stack collapses into the page; one tick: h1 \u00d7 1.', 'Settle.', 'Thud 2 f after.', 'SNAPBACK: the fix'),
   (5, '0:22-0:32', 'We fixed ours. Check yours. Comment SCAN.', 'Shared CTA. "We fixed ours" only once the fix is live.', 'Eases from 1.25x to 1.0.', 'Key per letter, chime.', 'CTA: comment keyword'),
  ]},
 'os-2': {
  'title': 'OwnSect 2  The one we got right  the price (draft)',
  'line': 'Real captures and the Chrome accessibility tree of ownsect.com/pricing, 11 Dec 2026. About 30 s. The owner records the real screen reader audio.',
  'shots': [
   (6, '0:00-0:03', 'Our price rolls into place.', 'Frame 0: the real pricing table.', 'Slow push.', 'Digit roll whir.', 'STOP: the show-off'),
   (7, '0:03-0:07', 'Spinning digits. We expected a mess.', 'Close on $49; its two digit reels ghost below.', 'Push in.', 'Whir stops dead.', 'LEAN: suspicion'),
   (8, '0:07-0:11', 'So we listened, with a screen reader.', 'Dark reader view, a waveform.', 'Locked.', 'The real screen reader voice.', 'LEAN: the test'),
   (9, '0:11-0:16', 'Forty-nine dollars a month. Once.', 'What the reader says, line by line; $49 / month lit green.', 'Locked.', 'Clean tick on "Once".', 'STUN: the relief'),
   (10, '0:16-0:22', 'The roll is for eyes. The words are for readers.', 'Two ticks under the real page: eyes, readers.', 'Settle.', 'Two soft ticks.', 'SNAPBACK: the principle'),
   (11, '0:22-0:30', 'Does your price say itself? Comment SCAN.', 'Shared CTA.', 'Eases from 1.25x to 1.0.', 'Key per letter, chime.', 'CTA: comment keyword'),
  ]},
 'os-3': {
  'title': 'OwnSect 3  Five addresses, one page (draft)',
  'line': 'Raw HTML of five ownsect.com pages, 11 Dec 2026: 2 of 2,032 lines differ. About 34 s.',
  'shots': [
   (12, '0:00-0:03', 'Five pages. Pricing. Contact. About.', 'Frame 0: five real addresses, typed one per word.', 'Locked.', 'Key taps on each page name.', 'STOP: the setup'),
   (13, '0:03-0:07', 'Before the scripts run, each sends this.', 'Five documents fan out, identical.', 'Small pull back.', 'Paper fan.', 'LEAN: wait'),
   (14, '0:07-0:11', 'The same text. Only the title changes.', '2,032 lines; the only difference is the title, red and green.', 'Push to the diff.', 'Tick on "title".', 'STUN: the proof'),
   (15, '0:11-0:16', 'A reader that doesn\u2019t run scripts sees one page, five times.', 'Five cards merge into one: \u00d75.', 'Locked.', 'Low thud.', 'STUN: the cost'),
   (16, '0:16-0:24', 'What we got right: every image described. Now each page needs its own words.', 'Ticks: 12 of 12 images, schema, llms.txt; then the open item.', 'Settle.', 'Three ticks, one rising note.', 'SNAPBACK: fair and fixable'),
   (17, '0:24-0:34', '145 checks, about a minute. Comment SCAN.', 'Shared CTA.', 'Eases from 1.25x to 1.0.', 'Key per letter, chime.', 'CTA: comment keyword'),
  ]},
 'a2-street': {
  'title': 'A2 v4  Why doesn’t ChatGPT recommend you?  street treatment (draft)',
  'line': 'Playbook v3 brief. 34 s, 9:16. Warm readable shop vs frosted invisible shop (Blender, rough glass). OWNER FILMS the live ChatGPT answer.',
  'shots': [
   (0, '0:00-0:03', 'I asked ChatGPT for the best in Kathmandu.', 'Frame 0: dusk street, the Reader already walking; the live ChatGPT answer (owner films, names blurred) sits above.', 'Slow push along the street, 30 mm.', 'Street air, one key tap.', 'STOP: the question'),
   (1, '0:03-0:05', 'It named three.', 'The Reader’s list: three ticks land on "named" and "three"; the warm shop gets a Named chip. The frosted shop gets nothing.', 'Locked.', 'Tick per name.', 'LEAN: am I on it'),
   (2, '0:05-0:07', 'Yours wasn’t one.', 'Front-on pair: warm Pine Row vs the frosted shop. 1 over the warm one, 0 dims over the frosted one on "wasn’t".', 'Locked; the frosted half darkens.', 'Low thud on "wasn’t".', 'STUN: the loss'),
   (3, '0:07-0:12', 'Not worse. Unreadable. Fifty-nine characters.', 'Close on the frosted glass; 59 lands on "fifty-nine". NEEDS PROOF until a real scan.', 'Push in 1.0 to 1.08.', 'Silence 8 f, then the number.', 'STUN: the mechanism'),
   (4, '0:12-0:20', '145 checks. 14 questions.', 'The glass clears; both shops warm; counters land on the spoken numbers.', 'Slow pull back.', 'Pitched ticks on each number.', 'SNAPBACK: the fix exists'),
   (5, '0:20-0:34', 'Which side are you on? Comment SCAN.', 'Shared graphite CTA; loops to the frame-0 street.', 'Eases from 1.25x to 1.0.', 'Key per letter, chime on the reply.', 'CTA: comment keyword'),
  ]},
 'c1-timer': {
  'title': 'C1  Can a customer reach you in 30 seconds?  timer test (draft)',
  'line': 'Playbook v3 brief. 33 s, 9:16. The phone scroll is filmed real by the owner; the Kora phone here is a stand-in. Ticks only at 30, 5 and 0.',
  'shots': [
   (6, '0:00-0:03', '30 seconds to reach you. Timer starts now.', 'Frame 0: the timer ring full at 30 above the EXAMPLE phone; it starts to drain on "now".', 'Locked.', 'Tick at 30.', 'STOP: a dare'),
   (7, '0:03-0:07', 'Still scrolling?', 'The scroll hunt speeds up on "scrolling"; the clock reads 0:12.', 'Follows the scroll.', 'Scroll whir, no ticks.', 'LEAN: tension'),
   (8, '0:07-0:10', 'Your customer left at five.', 'Freeze; the ring turns red at 5. NEEDS PROOF as a statistic, or keep it as a dare.', 'Hard freeze.', 'Silence, then one tick at 5.', 'STUN: the cost'),
   (9, '0:10-0:15', 'Put the number where a thumb can reach it.', 'The fixed EXAMPLE page: the call card at the top pulses green on "reach".', 'Small push to the call card.', 'Soft pulse.', 'SNAPBACK: the fix'),
   (10, '0:15-0:22', 'The check finds the number problem. The test finds the rest.', 'Check view: the footer-only phone boxed red.', 'Locked.', 'Tick on the red box.', 'LEAN: two tools'),
   (11, '0:22-0:33', 'Your time? Comment it. Or comment SCAN.', 'Shared graphite CTA.', 'Eases from 1.25x to 1.0.', 'Key per letter, chime.', 'CTA: comment engine'),
  ]},
 'd2-score': {
  'title': 'D2  Four checked the paint  scoreboard (draft)',
  'line': 'Playbook v3 brief. 30 s, 9:16. Checker names blurred; real report wording filmed by the owner; scores are EXAMPLE scores.',
  'shots': [
   (12, '0:00-0:03', 'Five checkers tested this site.', 'Frame 0: five report cards already landing; names blurred.', 'Slight settle.', 'Five ticks, pitched up.', 'STOP: the setup'),
   (13, '0:03-0:06', 'Four checked the paint.', 'Four cards grey out on "paint" (state change, no label).', 'Locked.', 'Four soft drops.', 'LEAN: which one'),
   (14, '0:06-0:11', 'High score. But scores don’t answer phones.', 'The gauge sweeps to 92, then cracks on "phones".', 'Push in on the crack.', 'Sweep riser, crack.', 'STUN: the turn'),
   (15, '0:11-0:15', 'One checked the shop.', 'The fifth card comes forward: No, phone in the footer only.', 'Pull forward with the card.', 'Thud 2 f after.', 'STUN: the answer'),
   (16, '0:15-0:22', 'Can a customer reach you? That’s the score that rings.', 'Before and after phones: the footer-only number, then the call card at the top.', 'Locked.', 'Soft swish.', 'SNAPBACK: the fix'),
   (17, '0:22-0:30', 'Comment SCAN. The check reads the shop.', 'Shared graphite CTA.', 'Eases from 1.25x to 1.0.', 'Key per letter, chime.', 'CTA: comment keyword'),
  ]},
 'p1-minute': {
  'title': 'P1  About a minute  (draft for approval)',
  'line': 'Hook: "What can a website tell you in about a minute?"  about 20 s, 9:16, Convert. Kora Homes is a fictional EXAMPLE.',
  'shots': [
   (2, '0:00-0:03', 'What can a website tell you in about a minute?', 'Warm paper. The EXAMPLE phone fills the frame inside a thin timer ring that has just started.', 'Opens composed on frame 0 (the poster); slow push in 1.0 to 1.06.', 'Room tone, one clock tick on "minute".', 'STOP: the question'),
   (3, '0:03-0:06', 'The check reads it the way customers and AI do.', 'Slate. A reading line passes down the page; readable parts box green, the hero picture dashes red: text inside can’t be read.', 'Locked; the line does the moving.', 'Scan hiss under the line, tick per box.', 'LEAN: what does it see'),
   (4, '0:06-0:08', '145 checks.', 'Thin satin 145 lands above the dimmed phone; CHECKS settles under it.', 'Small settle from 1.04 to 1.0 on the land.', 'Whoosh 3 f before, thud 2 f after.', 'STUN: the number'),
   (5, '0:08-0:12', 'Then 14 questions, in plain English.', 'Glass. Three question cards drop in a loose fan with answers about the EXAMPLE site; a 14 sits top right.', 'Slow rise up the fan.', 'Pluck per card.', 'LEAN: my questions'),
   (6, '0:12-0:15', 'And the one thing to fix first.', 'Paper. One card stays: FIX FIRST, put the price and phone in text. Ink 1 beside it.', 'Hold. Longest stillness before the CTA.', 'Half a beat of silence, then the card lands.', 'STUN: one answer'),
   (7, '0:15-0:20', 'Comment SCAN. Free, about a minute.', 'Shared graphite key row presses S, C, A, N; the comment box rises and is answered. Longest beat.', 'Eases from 1.25x to 1.0.', 'Key per letter, soft chime on the reply.', 'CTA: comment keyword'),
  ]},
 'p2-agreed': {
  'title': 'P2  Agreed first  (draft for approval)',
  'line': 'Hook: "Most website fixes start with a guess. And a bill."  about 22 s, 9:16, Convert. Amounts blurred; no prices for the service.',
  'shots': [
   (8, '0:00-0:03', 'Most website fixes start with a guess. And a bill.', 'Paper. An invoice tape with open-ended lines unrolls from the top of frame; every amount blurred.', 'Tilt down along the tape, then stop.', 'Printer chatter, cut dead on "bill".', 'STOP: a cost everyone knows'),
   (9, '0:03-0:06', 'Here, the check comes first.', 'Hard cut to slate. The EXAMPLE phone, check view: hero dashed red, findings tagged.', 'Locked.', 'Room tone, one tick.', 'SNAPBACK: a different order'),
   (10, '0:06-0:11', 'Then a fixed price, agreed before any work starts.', 'A quote card slides in: the fix in one line, a blurred fixed price, Agreed signed in ink. The paper FIXED tag drops beside it.', 'Settles from 1.06 to 1.0 with the tag.', 'Pen stroke on "agreed", tag thud.', 'LEAN: no surprise cost'),
   (11, '0:11-0:14', 'The fix goes in.', 'Before and after phones; a blue wipe line moves left to right, and the facts come out of the picture into text.', 'Locked; the wipe moves.', 'Soft swish on the wipe.', 'STUN: before and after'),
   (12, '0:14-0:17', 'Then run it again.', 'Slate. The fixed page, check view, all green; the loop ring turns once.', 'Small push to the green boxes.', 'Ring riser, tick per green box.', 'SNAPBACK: proof'),
   (13, '0:17-0:22', 'Comment SCAN. A fixed price, agreed first.', 'Shared graphite CTA. Longest beat.', 'Eases from 1.25x to 1.0.', 'Key per letter, chime on the reply.', 'CTA: comment keyword'),
  ]},
 'p3-plain': {
  'title': 'P3  Plain English  (draft for approval)',
  'line': 'Hook: "Website reports read like this."  about 16 s, 9:16, Spread. Generic technical terms only; findings are about the EXAMPLE site.',
  'shots': [
   (14, '0:00-0:02', 'Website reports read like this.', 'Slate. A wall of technical findings in mono type, uneven brightness.', 'Slow drift up the wall.', 'Low data hum.', 'STOP: recognition'),
   (15, '0:02-0:05', 'The check says it like this.', 'The wall blurs back; one plain card comes forward: customers can’t find your price.', 'Rack focus from wall to card.', 'Hum drops out; a single clean tone.', 'SNAPBACK: relief'),
   (16, '0:05-0:08', 'Your price is inside a picture, not in text.', 'Paper. The EXAMPLE hero, check view: dashed red box, PICTURE: TEXT INSIDE CAN’T BE READ.', 'Push to the tag.', 'Tick on "picture".', 'STUN: the finding'),
   (17, '0:08-0:11', 'Your phone number only shows at the very bottom.', 'The phone scrolled to the footer; the footer line is boxed red: PHONE: FOOTER ONLY.', 'Scroll down the page, stop on the footer.', 'Scroll whir, tick on "bottom".', 'STUN: second finding'),
   (18, '0:11-0:13', '14 questions. Plain English. One thing to fix first.', 'Glass. Three lines of type, the middle one in blue.', 'Locked.', 'Three soft hits, one per line.', 'LEAN: the promise'),
   (19, '0:13-0:16', 'Comment SCAN. Get yours in plain English.', 'Shared graphite CTA. Longest beat.', 'Eases from 1.25x to 1.0.', 'Key per letter, chime on the reply.', 'CTA: comment keyword'),
  ]},
 'a2': {
  'title': 'A2  Two sites, one question  rev 3',
  'line': 'Hook: "Why doesn’t ChatGPT recommend you?"  42.5 s, loops to frame 1. Rev 3: thin satin 3D, shared graphite CTA.',
  'shots': [
   (100, '0:00-0:05', 'Why doesn’t ChatGPT recommend you? Two sites. One question.', 'Night chat bar with the question typed; two EXAMPLE cards rise below it.', 'Settles from 1.18x to 1.0, then pushes into the left card.', 'Keys on the letters, low air, whoosh into the push.', 'STOP: the question'),
   (300, '0:05-0:14', 'Left: plain words. Right: a beautiful image, with the words baked in.', 'Paper. A scan beam reads the left card line by line; on the right it hits baked-in pixels and a glitch ? appears. A thin VS coin drops between them.', 'Dolly left to right at 1.5x, pull back on "guess".', 'Tick per line, glitch hiss, thud on the coin.', 'LEAN: guess which'),
   (520, '0:14-0:21', 'It named the left one. The right one got skipped.', 'Stage. Spotlight on the left; thin satin 1 over 0 above the cards, tick and cross coins under them.', 'Slight push to the winner, slide to the skipped card.', 'Thud on "named", cross click on "skipped".', 'STUN: the verdict'),
   (760, '0:21-0:30', 'The free check reads what AI reads. 145 checks, 14 questions, about a minute.', 'Glass. A ring of 14 ticks fills; 145 lands and swaps to 14; a timer sweeps once.', 'Pushes in on 145, settles back for the sweep.', 'Tick per segment, riser, thud on 145.', 'SNAPBACK: the fix exists'),
   (988, '0:30-0:33', 'Same app. Same price. One side gets named.', 'Split world: plain side stamped NAMED in green.', 'Eases toward the named side.', 'Stamp thud 2 f after impact.', 'STUN: the restatement'),
   (1180, '0:33-0:42', 'Comment SCAN. Free, about a minute.', 'Warm cream. The graphite key row presses S, C, A, N; the comment box rises and is answered. Longest beat; fades to night for the loop.', 'Eases from 1.25x to 1.0.', 'Key per letter, soft chime on the reply.', 'CTA: comment keyword'),
  ]},
 'd3': {
  'title': 'D3  The sorting room  rev 3',
  'line': 'Hook: "What do I fix first? 145 checks run. One answer."  25.5 s, loops to frame 1.',
  'shots': [
   (45, '0:00-0:02', 'What do I fix first?', 'Question typed at the head of a blueprint table; 145 tiles wave out from the centre.', 'Starts tight on the type (1.4x), eases back to the table.', 'Keys on each letter, soft air under.', 'STOP: single question, key visual first'),
   (80, '0:02-0:04', '145 checks run.', 'Thin satin 145 lands on the table; the tiles dim behind it.', 'Settles at 1.0, small handheld drift.', 'Whoosh 3 f before, thud 2 f after.', 'STUN: the number'),
   (198, '0:05-0:08', 'What to fix first, and what it couldn\'t check.', 'Tiles fly into 14 numbered columns. Column 1 lights blue, FIX FIRST. Column 14 goes dashed, COULDN\'T CHECK.', 'Push to column 1 on "what", slide to column 14 on the second "what".', 'Tick on each column, 2 accents in 2 s.', 'LEAN: order out of noise'),
   (335, '0:08-0:13', 'One fix.', 'Lights out. The hundred-line list folds flat into one tile, which turns into a thin satin 1 under a spotlight.', 'Push in on the fold, settle on the 1.', 'Fold swish, thud on "fix".', 'STUN: one answer'),
   (455, '0:13-0:16', 'Free. Plain English. About a minute.', 'Iris into glass. A timer ring sweeps once; three chips land on the three words.', 'Pulls back as the chips stack.', 'Tick per chip, ring riser.', 'SNAPBACK: low cost to try'),
   (670, '0:20-0:25', 'Comment SCAN. What do you fix first?', 'Whip up to warm cream. The graphite key row presses S, C, A, N; the comment box rises and the check replies. Longest beat; fades to the blueprint so the loop is seamless.', 'Eases from 1.25x to 1.0.', 'Key per letter, soft chime on the reply.', 'CTA: comment keyword'),
  ]},
 'e1': {
  'title': 'E1  The envelope\'s journey  rev 3',
  'line': 'Hook: "Send yourself an enquiry. Right now. Did it arrive?"  30.3 s, loops to frame 1.',
  'shots': [
   (62, '0:00-0:04', 'Send yourself an enquiry. Right now.', 'Opens on the Send button being clicked (frame 6). The EXAMPLE form folds into a 3D envelope that lifts off.', 'Starts at 1.75x on the button, pulls back to the form.', 'Click on frame 6, paper fold, lift whoosh.', 'STOP: a test you can do now'),
   (138, '0:04-0:05', 'Watch where this one lands.', 'Night. The envelope flies over the lit INBOX folder.', 'Tracks the envelope left to right.', 'Air whoosh past the inbox.', 'LEAN: where will it go'),
   (162, '0:05-0:06', '... lands.', 'It drops into SPAM and the folder snaps shut.', 'Pushes in on the shut folder, then lights out.', 'Thud 2 f after the shut.', 'STUN: the drop'),
   (265, '0:06-0:12', 'Eight months of enquiries. In a folder nobody opens.', 'Slate. Inside spam, JAN to AUG stack up with envelopes; UNOPENED stamp. Inbox panel reads 0.', 'Slow dolly down the months, then across to the inbox.', 'Tick per month, stamp thud.', 'STUN: the cost'),
   (575, '0:12-0:20', 'The free check shows what customers and AI can reach. 145 checks, 14 questions. Then send the test.', 'Iris into blueprint. A beam reads the form line by line; 145 lands, swaps to 14; a TEST envelope pops beside it.', 'Pulls back for the numbers, eases right to the test.', 'Scan hum, ticks on each line, thud on 145 and 14.', 'SNAPBACK: the fix'),
   (800, '0:24-0:30', 'Comment SCAN. Free, about a minute. Did yours arrive?', 'Whip up to warm cream. The graphite key row presses S, C, A, N; the comment box rises and is answered; fades back to paper for the loop.', 'Eases from 1.25x to 1.0.', 'Key per letter, soft chime on the reply.', 'CTA: comment keyword'),
  ]},
 'xray': {
  'title': 'X-Ray  SaaS launch promo  rev 3',
  'line': 'Hook: "This is your website. This is what the check sees."  24 s, 120 bpm score with a drop on 145, loops to frame 1.',
  'shots': [
   (22, '0:00-0:01', 'This is your website.', 'Studio ground. The EXAMPLE page rises in a glass browser, tilted toward camera.', 'Settles from 1.08x to 1.0.', 'Low air, nothing else: room for the voice.', 'STOP: your own site, key visual first'),
   (62, '0:01-0:03', 'This is what the check sees.', 'A scan bar sweeps down; above it the page turns to structure: readable text boxed, the picture crossed out, check points lit.', 'Small push as the bar lands on "sees".', 'Riser under the bar, hiss of the scan, thud on "sees".', 'STUN: the X-ray reveal'),
   (178, '0:03-0:07', 'Paste your address. 145 checks, in about a minute.', 'Address typed; the page leaves the browser and opens into five layers; one large typeset 145 counts up and settles on the drop.', 'Push to the address bar, pull back for the stack.', 'Keys, enter click, kick and hats build, drop on 145.', 'STUN: the number on the drop'),
   (345, '0:07-0:12', 'Fourteen questions, in plain English. Then the one thing to fix first.', 'Fourteen cards fan out; one flips to a plain-English answer; the rest fall away and the EXAMPLE fix card is stamped FIX FIRST.', 'Rises with the flip, settles on the stamp.', 'Pluck run across the fan, break before the stamp.', 'LEAN then STUN: one answer'),
   (440, '0:12-0:16', 'A fixed price, agreed first. Then run it again.', 'On paper, a keyframed Blender paper tag (studio HDRI) drops, bounces once and settles; "agreed first" writes in; a matte loop ring turns once on "again" and holds.', 'Locked, slow drift.', 'Clank on the tag, tick on "agreed", groove back in.', 'SNAPBACK: no surprise cost'),
   (630, '0:20-0:24', 'Comment SCAN. Free. About a minute.', 'A graphite key row lit by the studio HDRI presses S, C, A, N on the beat; the comment is answered. Fades to the studio so the loop is seamless.', 'Fades in, eases from 0.96x to 1.0.', 'Key clicks with a soft kick, chime on the reply.', 'CTA: comment keyword'),
  ]},
'lf59-1': {
  'wide': True,
  'title': 'The 59-Character Website  Scene 1: The Reader  (16:9 long-form, mock-up gate)',
  'line': 'Dusk street; every shop is a website; an AI Reader writes the shortlist. 1500 f at 30 fps. Robot on the end card only. Kokoro voice.',
  'shots': [
   (60, '0:00-0:03', 'This street is the internet.', 'Dusk street wide, soft 3D shops, warm windows as the key, cool rim. Slow dolly forward.', 'L1 stimulation'),
   (300, '0:08-0:12', 'Someone else walks it too: an AI Reader.', 'The faceless Reader in a long coat walks right to left, notebook under the arm, past two customers.', 'L2 who is this'),
   (620, '0:18-0:22', 'The Reader stops. Opens the notebook.', 'The Reader stops at the most beautiful shop (EXAMPLE), notebook open at the chest.', 'L2 the question'),
   (760, '0:24-0:27', 'And writes... fifty-nine characters.', 'Notebook fills the frame; 59 lands on the word; name, price, phone all blank. Silence 10 f before, thud after.', 'L3 stun'),
   (900, '0:28-0:32', 'Not the name. Not the price. Not the phone number.', 'Close on the hero sign: its letters turn into grey blocks the Reader cannot read.', 'L3 contrast'),
   (1380, '0:44-0:50', 'Two problems. Opposite fixes. One test.', 'Title card over the blurred street: THE 59-CHARACTER WEBSITE, lesson 1. Longest hold.', 'L4 promise'),
  ]},
 'lf59-2': {
  'wide': True,
  'title': 'The 59-Character Website  Scene 2: Two streets  (16:9 long-form, mock-up gate)',
  'line': 'Split stage: the same street twice. 2100 f at 30 fps. Demo shop labelled EXAMPLE.',
  'shots': [
   (90, '0:50-0:55', 'Every struggling website lives on one of two streets.', 'Split stage: left street dim and empty, right street busy. Two hairline boxes, mono titles.', 'L1'),
   (420, '1:01-1:06', 'Street one: nobody comes.', 'Left box lit, right dimmed. Shops fine, street empty.', 'L2'),
   (800, '1:14-1:19', 'Street two: people come... and leave.', 'Right box lit; customers look in the window and turn away (arrows).', 'L3'),
   (1150, '1:24-1:28', 'Same silence at the till.', 'The EXAMPLE shop card drops into the right box: price missing, phone in the footer, proof an image.', 'L3'),
   (1500, '1:35-1:40', 'Owners guess wrong all the time.', 'Wrong fixes crossed out: more ads for a page problem, a redesign for an empty street.', 'L3 contrast'),
   (1950, '1:55-2:00', 'Three tests. You can run all three while you watch.', 'Cream editorial reset: "diagnose" in the accent; three test cards fan out. Longest hold.', 'L4 promise'),
  ]},
}

def wrap(d, text, fnt, width):
    words, lines, cur = text.split(), [], ''
    for w in words:
        t = (cur + ' ' + w).strip()
        if d.textlength(t, font=fnt) <= width: cur = t
        else: lines.append(cur); cur = w
    if cur: lines.append(cur)
    return lines

bd = BOARDS[FILM]
PW, PH, CW, CH, IW, IH, PAD = 2480, 1754, 786, 760, 360, 640, 40
page = Image.new('RGB', (PW, PH), '#F4EEE3')
d = ImageDraw.Draw(page)
d.text((PAD, 34), bd['title'], font=H1, fill='#0A1628')
d.text((PAD, 96), bd['line'] + '  Mock-up-first gate: approve these 6 stills before any change to the build.', font=R, fill='#4A5568')
WIDE = bd.get('wide', False)
for n, shot in enumerate(bd['shots']):
    if WIDE:
        fr, tc, say, stage, tag = shot
        cx, cy = PAD + (n % 3) * (CW + 20), 160 + (n // 3) * (CH + 20)
        d.rounded_rectangle((cx, cy, cx + CW, cy + CH), 18, fill='#FFFFFF')
        im = Image.open(os.path.join(SD, f'{FILM}_sb{n+1}.png')).convert('RGB').resize((746, 420), Image.LANCZOS)
        page.paste(im, (cx + 20, cy + 56))
        d.text((cx + 20, cy + 16), f'{n+1:02d}', font=M, fill='#2563EB'); d.text((cx + 70, cy + 16), f'{tc}   f{fr}', font=MS, fill='#6B7280')
        tx, ty, tw = cx + 20, cy + 492, CW - 40
        for label, body, fnt in (('SAY', say, B), ('STAGING', stage, R), ('LADDER', tag, R)):
            d.text((tx, ty), label, font=M, fill='#2563EB'); ty += 28
            for ln in wrap(d, body, fnt, tw):
                d.text((tx, ty), ln, font=fnt, fill='#0A1628'); ty += 31
            ty += 8
        continue
    fr, tc, say, stage, cam, snd, tag = shot
    cx, cy = PAD + (n % 3) * (CW + 20), 160 + (n // 3) * (CH + 20)
    d.rounded_rectangle((cx, cy, cx + CW, cy + CH), 18, fill='#FFFFFF')
    im = Image.open(os.path.join(SD, f'{FILM}_sb{n+1}.png')).convert('RGB').resize((IW, IH), Image.LANCZOS)
    page.paste(im, (cx + 20, cy + 60))
    d.text((cx + 20, cy + 18), f'{n+1:02d}', font=M, fill='#2563EB')
    d.text((cx + 70, cy + 18), f'{tc}   f{fr}', font=MS, fill='#6B7280')
    tx, ty, tw = cx + IW + 44, cy + 60, CW - IW - 64
    for label, body, fnt in (('SAY', say, B), ('STAGING', stage, R), ('CAMERA', cam, R), ('SOUND', snd, R), ('LADDER', tag, R)):
        d.text((tx, ty), label, font=M, fill='#2563EB'); ty += 28
        for ln in wrap(d, body, fnt, tw):
            d.text((tx, ty), ln, font=fnt, fill='#0A1628'); ty += 31
        ty += 12
d.text((PAD, PH - 50), ('Demo shops are fictional and labelled EXAMPLE. [NEEDS PROOF] 59 characters: confirm with a real scan before production. Faceless; the robot appears on the end card only.' if WIDE else 'Kora names are fictional and labelled EXAMPLE. Faceless. The robot is not used in these cuts. Approved claims only.'), font=MS, fill='#6B7280')
os.makedirs(OUT, exist_ok=True)
page.save(os.path.join(OUT, f'{FILM}-storyboard.png'))
page.save(os.path.join(OUT, f'{FILM}-storyboard.pdf'), resolution=200)
print('wrote', FILM, page.size)
