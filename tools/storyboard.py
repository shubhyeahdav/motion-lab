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
 'd3': {
  'title': 'D3  The sorting room',
  'line': 'Hook: "What do I fix first? 145 checks run. One answer."  25.5 s, loops to frame 1.',
  'shots': [
   (45, '0:00-0:02', 'What do I fix first?', 'Question typed at the head of a blueprint table; 145 tiles wave out from the centre.', 'Starts tight on the type (1.4x), eases back to the table.', 'Keys on each letter, soft air under.', 'STOP: single question, key visual first'),
   (80, '0:02-0:04', '145 checks run.', 'Ceramic 145 lands on the table; the tiles dim behind it.', 'Settles at 1.0, small handheld drift.', 'Whoosh 3 f before, thud 2 f after.', 'STUN: the number'),
   (198, '0:05-0:08', 'What to fix first, and what it couldn\'t check.', 'Tiles fly into 14 numbered columns. Column 1 lights blue, FIX FIRST. Column 14 goes dashed, COULDN\'T CHECK.', 'Push to column 1 on "what", slide to column 14 on the second "what".', 'Tick on each column, 2 accents in 2 s.', 'LEAN: order out of noise'),
   (335, '0:08-0:13', 'One fix.', 'Lights out. The hundred-line list folds flat into one tile, which turns into the 3D 1 under a spotlight.', 'Push in on the fold, settle on the 1.', 'Fold swish, thud on "fix".', 'STUN: one answer'),
   (455, '0:13-0:16', 'Free. Plain English. About a minute.', 'Iris into glass. A timer ring sweeps once; three chips land on the three words.', 'Pulls back as the chips stack.', 'Tick per chip, ring riser.', 'SNAPBACK: low cost to try'),
   (670, '0:20-0:25', 'Comment SCAN. What do you fix first?', 'Whip up to warm cream. SCAN typed letter by letter; the check replies. Longest beat; fades to the blueprint so the loop is seamless.', 'Slow ease from 1.4x to 1.16x.', 'Key per letter, soft chime on the reply.', 'CTA: comment keyword'),
  ]},
 'e1': {
  'title': 'E1  The envelope\'s journey',
  'line': 'Hook: "Send yourself an enquiry. Right now. Did it arrive?"  30.3 s, loops to frame 1.',
  'shots': [
   (62, '0:00-0:04', 'Send yourself an enquiry. Right now.', 'Opens on the Send button being clicked (frame 6). The EXAMPLE form folds into a 3D envelope that lifts off.', 'Starts at 1.75x on the button, pulls back to the form.', 'Click on frame 6, paper fold, lift whoosh.', 'STOP: a test you can do now'),
   (138, '0:04-0:05', 'Watch where this one lands.', 'Night. The envelope flies over the lit INBOX folder.', 'Tracks the envelope left to right.', 'Air whoosh past the inbox.', 'LEAN: where will it go'),
   (162, '0:05-0:06', '... lands.', 'It drops into SPAM and the folder snaps shut.', 'Pushes in on the shut folder, then lights out.', 'Thud 2 f after the shut.', 'STUN: the drop'),
   (265, '0:06-0:12', 'Eight months of enquiries. In a folder nobody opens.', 'Slate. Inside spam, JAN to AUG stack up with envelopes; UNOPENED stamp. Inbox panel reads 0.', 'Slow dolly down the months, then across to the inbox.', 'Tick per month, stamp thud.', 'STUN: the cost'),
   (575, '0:12-0:20', 'The free check shows what customers and AI can reach. 145 checks, 14 questions. Then send the test.', 'Iris into blueprint. A beam reads the form line by line; 145 lands, swaps to 14; a TEST envelope pops beside it.', 'Pulls back for the numbers, eases right to the test.', 'Scan hum, ticks on each line, thud on 145 and 14.', 'SNAPBACK: the fix'),
   (800, '0:24-0:30', 'Comment SCAN. Free, about a minute. Did yours arrive?', 'Whip up to warm cream. SCAN typed and answered; fades back to paper for the loop.', 'Slow ease from 1.4x to 1.16x.', 'Key per letter, soft chime on the reply.', 'CTA: comment keyword'),
  ]},
 'xray': {
  'title': 'X-Ray  SaaS launch promo  rev 2',
  'line': 'Hook: "This is your website. This is what the check sees."  24 s, 120 bpm score with a drop on 145, loops to frame 1.',
  'shots': [
   (22, '0:00-0:01', 'This is your website.', 'Studio ground. The EXAMPLE page rises in a glass browser, tilted toward camera.', 'Settles from 1.08x to 1.0.', 'Low air, nothing else: room for the voice.', 'STOP: your own site, key visual first'),
   (62, '0:01-0:03', 'This is what the check sees.', 'A scan bar sweeps down; above it the page turns to structure: readable text boxed, the picture crossed out, check points lit.', 'Small push as the bar lands on "sees".', 'Riser under the bar, hiss of the scan, thud on "sees".', 'STUN: the X-ray reveal'),
   (178, '0:03-0:07', 'Paste your address. 145 checks, in about a minute.', 'Address typed; the page leaves the browser and opens into five layers; one large typeset 145 counts up and settles on the drop.', 'Push to the address bar, pull back for the stack.', 'Keys, enter click, kick and hats build, drop on 145.', 'STUN: the number on the drop'),
   (345, '0:07-0:12', 'Fourteen questions, in plain English. Then the one thing to fix first.', 'Fourteen cards fan out; one flips to a plain-English answer; the rest fall away and the EXAMPLE fix card is stamped FIX FIRST.', 'Rises with the flip, settles on the stamp.', 'Pluck run across the fan, break before the stamp.', 'LEAN then STUN: one answer'),
   (440, '0:12-0:16', 'A fixed price, agreed first. Then run it again.', 'On paper, a keyframed Blender paper tag (studio HDRI) drops, bounces once and settles; "agreed first" writes in; a matte loop ring turns once on "again" and holds.', 'Locked, slow drift.', 'Clank on the tag, tick on "agreed", groove back in.', 'SNAPBACK: no surprise cost'),
   (630, '0:20-0:24', 'Comment SCAN. Free. About a minute.', 'A graphite key row lit by the studio HDRI presses S, C, A, N on the beat; the comment is answered. Fades to the studio so the loop is seamless.', 'Fades in, eases from 0.96x to 1.0.', 'Key clicks with a soft kick, chime on the reply.', 'CTA: comment keyword'),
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
for n, (fr, tc, say, stage, cam, snd, tag) in enumerate(bd['shots']):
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
d.text((PAD, PH - 50), 'Kora names are fictional and labelled EXAMPLE. Faceless. The robot is not used in these cuts. Approved claims only.', font=MS, fill='#6B7280')
os.makedirs(OUT, exist_ok=True)
page.save(os.path.join(OUT, f'{FILM}-storyboard.png'))
page.save(os.path.join(OUT, f'{FILM}-storyboard.pdf'), resolution=200)
print('wrote', FILM, page.size)
