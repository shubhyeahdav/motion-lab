"""X-Ray events + mix: a SaaS launch-style score at 120 bpm (a beat every 15 frames) with a drop on 145,
a break before the one fix, and a pad-only call to action. Run: KOKORO_MODELS=... python audio/xray_mix.py"""
import numpy as np
from mixlib import Film, K, CLICKS, TICKS, t
F = Film('xray'); E = F.E; w = F.word; S = F.SC
E['xray'] = w('hook', 'This', 1); E['sees'] = w('hook', 'sees')
E['paste'] = w('run', 'Paste'); E['url'] = {'text': 'kora-homes.example', 'from': E['paste'] + 2, 'to': w('run', 'address') + 2}
E['enter'] = w('run', 'address') + 6; E['n145'] = w('run', '145'); E['minute'] = w('run', 'minute')
E['fan'] = w('questions', 'Fourteen'); E['plain'] = w('questions', 'plain')
E['one'] = w('fix', 'one'); E['fixfirst'] = w('fix', 'fix')
E['tag'] = w('price', 'fixed', 1); E['agreed'] = w('price', 'agreed'); E['again'] = w('price', 'again')
E['n25'] = w('proof', 'Twenty-five'); E['n13'] = w('proof', 'Thirteen')
E['scan_from'] = w('cta', 'SCAN'); E['scan_letters'] = [E['scan_from'] + 4 * i for i in range(4)]
E['reply'] = E['scan_from'] + 22; E['free'] = w('cta', 'Free'); E['loop_from'] = F.TL['frames'] - 10

# ── sound design (whoosh 2-4 f before a landing, tick on the frame, thud 1-2 f after) ──
F.fxp(K.lp(K.sine(40, 2.5) * K.env(int(2.5 * K.SR), 0.8, 1.2), 300), 0, 0.35)                  # low air under the hook
F.fxp(K.riser(t(E['sees'] - E['xray']) + 0.2, 300, 3000), E['xray'] - 6, 0.28, width=0.6)
F.fxp(K.bp(K.noise(1.0), 1800, 7000) * K.dec(1.0, 2.5), E['xray'], 0.18, width=0.8)            # the scan bar's hiss
F.fxp(F.sample('impact-sounds/impactSoft_medium_003.ogg', 0.7), E['sees'] + 1)
u = E['url']
for i in range(0, len(u['text']), 2):
    F.fxp(F.sample(CLICKS[i % 3], 0.2), int(u['from'] + (u['to'] - u['from']) * i / len(u['text'])), pan=0.15)
F.fxp(F.sample('ui-audio/click5.ogg', 0.5), E['enter'])
F.fxp(K.whoosh(0.45, 200, 6000, 1.3), E['enter'] + 1, 0.4, width=0.8)
F.fxp(K.lp(K.sine(48, 1.0) * K.dec(1.0, 4), 240), E['n145'] + 1, 0.6)
F.fxp(F.sample('impact-sounds/impactSoft_medium_002.ogg', 0.8), E['n145'] + 1)
F.fxp(K.bell(91, 1.0) * 0.16, E['minute'])
F.fxp(K.whoosh(0.4, 300, 7000), S['questions']['from'] - 3, 0.35, width=0.6)
for i in range(14): F.fxp(K.pluck(64 + (i % 7) * 2, 0.1, 6000) * 0.07, E['fan'] - 2 + i, pan=-0.6 + i / 11)
F.fxp(F.sample('interface-sounds/confirmation_001.ogg', 0.4), E['plain'])
F.fxp(K.riser(0.55, 300, 2400), t(E['one']) - 0.55, 0.25)
F.fxp(F.sample('impact-sounds/impactSoft_medium_002.ogg', 0.9), E['fixfirst'] + 1)
F.fxp(K.lp(K.sine(46, 1.2) * K.dec(1.2, 3.2), 220), E['fixfirst'] + 1, 0.6)
F.fxp(K.whoosh(0.35, 300, 6000), E['tag'] - 3, 0.35)
F.fxp(K.clank(0.5, 1.6) * 0.25, E['tag'] + 2)
F.fxp(F.sample(TICKS[0], 0.45), E['agreed'])
F.fxp(K.chirp(500, 1200, 0.35) * 0.1, E['again'] - 2)
F.fxp(K.whoosh(0.4, 300, 6500, 1.3), S['proof']['from'] - 3, 0.35, width=0.6)
F.fxp(F.sample('impact-sounds/impactSoft_medium_003.ogg', 0.7), E['n25'] + 1)
F.fxp(F.sample('impact-sounds/impactSoft_medium_001.ogg', 0.65), E['n13'] + 1)
F.fxp(K.whoosh(0.4, 300, 5000), S['cta']['from'] - 3, 0.35)
for i, f in enumerate(E['scan_letters']): F.fxp(F.sample(CLICKS[i % 3], 0.6), f); F.fxp(K.lp(K.kick(0.4, 0.15), 900), f, 0.25)
F.fxp(F.sample('interface-sounds/confirmation_003.ogg', 0.5), E['reply'])
F.fxp(K.whoosh(0.3, 500, 8000), E['loop_from'], 0.3)

# ── score: Fmaj9 / Am7 / Dm9 / Bbmaj7 pads all through; drums from Paste to the break, and again for price and proof ──
F.pad_bed([[41, 48, 52, 55, 60, 67], [45, 52, 55, 60, 64], [38, 45, 50, 53, 57, 64], [46, 53, 57, 60, 65]], bar=2.0, cutoff=1700)
ROOT = [29, 33, 26, 34]
def groove(a, b, full=True):
    beat = 0.5; t0 = t(a)
    for k, bt in enumerate(np.arange(t0, t(b), beat)):
        K.place(F.bed, K.kick(1.0, 0.35), bt, 0.55)
        K.place(F.bed, K.hat(0.04), bt + beat / 2, 0.16, pan=0.3)
        if full and k % 2 == 1: K.place(F.bed, K.clap(0.25), bt, 0.22, width=0.5)
        bar = int((bt) / 2.0) % 4
        K.place(F.bed, K.bass(ROOT[bar], beat * 0.9, 700), bt, 0.3)
groove(E['paste'] - 2, E['n145'] - 8, full=False)        # build: kick and hats
groove(E['n145'], S['fix']['from'] - 4)                   # drop on 145
groove(S['price']['from'], S['proof']['from'] + S['proof']['dur'] - 6)
F.finish(holes=[E['n145'], E['fixfirst']], bed_gain=0.26)
