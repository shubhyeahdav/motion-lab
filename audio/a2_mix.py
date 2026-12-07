"""Stage 2 for film A2: plan every sound event from the voice timeline, write the event frames the picture
animates to (src/films/a2.events.json), and mix VO + sound design + bed to -14 LUFS, true peak <= -1 dBTP.

Sound rules (studio master §7.4): whoosh 2-4f before an element lands; tick on the frame text appears;
pitched tick on number changes; riser ends on the cut; thud 1-2f after an impact; <= 3 accents per 2 s
(a counter run counts as one). Silence before the reveal.
Run: python audio/a2_mix.py"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lib'))
import audio_kit as K  # noqa: E402
from kokoro_voice import lufs, master  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..')
SR = K.SR; FPS = 30
TL = json.load(open(os.path.join(ROOT, 'src', 'films', 'a2.timeline.json')))
SC = {s['key']: s for s in TL['scenes']}
SFX = os.path.join(ROOT, 'public', 'sfx', 'kenney')

def word(scene, w, nth=0):
    hits = [x['f'] for x in SC[scene]['words'] if x['w'].strip('.,?!:;').lower() == w.lower()]
    return hits[nth]

def sample(rel, gain=1.0):
    x, sr = sf.read(os.path.join(SFX, rel))
    if x.ndim > 1: x = x.mean(axis=1)
    if sr != SR: x = signal.resample_poly(x, SR, sr)
    return x * gain

# ── event plan (frames). The picture reads these; the mix places sounds on them. ──
E = {}
h = SC['hook']; r = SC['read']; n = SC['named']; c = SC['check']; s5 = SC['side']; cta = SC['cta']
q = "Why doesn't ChatGPT recommend you?"
pre = len("Why doesn't ")  # already typed on frame 1 so the first frame reads as a hook
q_end = word('hook', 'you')
E['hook_type'] = {'text': q, 'pre': pre, 'from': 2, 'to': q_end}
E['cards_rise'] = word('hook', 'Two')
E['bar_lift'] = word('hook', 'One')
E['push'] = word('hook', 'Watch')
E['scan_lines'] = [word('read', 'Headline'), word('read', 'price'), word('read', 'phone')]
E['dolly_right'] = word('read', 'Right')
E['baked_fail'] = word('read', 'baked')
E['pull_back'] = word('read', 'Guess')
E['vs_drop'] = word('read', 'names') + 2
E['named'] = word('named', 'named')
E['skipped'] = word('named', 'skipped')
E['unreadable'] = word('named', 'unreadable')
E['ring_from'] = c['from'] + 18
E['n145'] = word('check', '145')
E['ring_ticks'] = [int(E['ring_from'] + (E['n145'] - E['ring_from']) * i / 13) for i in range(14)]
E['n14'] = word('check', '14')
E['minute'] = word('check', 'minute')
E['which_side'] = word('check', 'which')
E['side_named'] = word('side', 'named')
E['scan_from'] = word('cta', 'SCAN')
E['scan_letters'] = [E['scan_from'] + 3 * i for i in range(4)]
E['reply'] = E['scan_from'] + 18
E['loop_from'] = TL['frames'] - 10
json.dump(E, open(os.path.join(ROOT, 'src', 'films', 'a2.events.json'), 'w'), indent=1)

# ── mix ──
N = int(TL['frames'] / FPS * SR) + SR
vo_bus = np.zeros((2, N)); fx = np.zeros((2, N)); bed = np.zeros((2, N))
vo, _ = sf.read(os.path.join(HERE, 'a2_vo.wav'))
vo = K.hp(vo, 90)
K.place(vo_bus, vo[:N], 0, 1.0)
t = lambda f: f / FPS

clicks = ['ui-audio/click2.ogg', 'ui-audio/click3.ogg', 'ui-audio/click4.ogg']
ticks = ['interface-sounds/tick_001.ogg', 'interface-sounds/tick_002.ogg', 'interface-sounds/tick_004.ogg']
# hook: keys under the typed question, quiet, two letters per click
ht = E['hook_type']; letters = len(ht['text']) - ht['pre']
for i in range(0, letters, 2):
    f = ht['from'] + (ht['to'] - ht['from']) * i / letters
    K.place(fx, sample(clicks[i % 3], 0.22), t(f), pan=0.1)
K.place(fx, K.whoosh(0.5, 200, 4000), t(E['cards_rise'] - 4), 0.35, width=0.5)
K.place(fx, K.lp(K.sine(48, 0.9) * K.dec(0.9, 5), 300), t(E['cards_rise'] + 6), 0.5)          # sub under the cards
K.place(fx, K.riser(0.55), t(E['push']) - 0.55 + 0.1, 0.32, width=0.6)                         # riser ends on the push
K.place(fx, K.whoosh(0.4, 400, 9000, 1.5), t(h['from'] + h['dur'] - 6), 0.5, width=0.7)
# read: one tick per line the AI reads, a stutter where it can't
for i, f in enumerate(E['scan_lines']):
    K.place(fx, sample(ticks[i % 3], 0.5) , t(f))
    K.place(fx, K.chirp(900 + 180 * i, 1400 + 180 * i, 0.07) * 0.18, t(f))
K.place(fx, K.whoosh(0.45, 300, 5000), t(E['dolly_right'] - 3), 0.38, pan=0.4, width=0.4)
K.place(fx, sample('interface-sounds/error_004.ogg', 0.45), t(E['baked_fail']))
for k in range(5):  # digital stutter
    K.place(fx, K.bp(K.noise(0.03), 1500, 6000) * 0.25, t(E['baked_fail']) + 0.045 * k)
K.place(fx, K.whoosh(0.5, 250, 3000), t(E['pull_back'] - 3), 0.3, width=0.6)
K.place(fx, sample('impact-sounds/impactSoft_medium_000.ogg', 0.8), t(E['vs_drop'] + 2))
K.place(fx, K.lp(K.sine(55, 0.7) * K.dec(0.7, 6), 250), t(E['vs_drop'] + 2), 0.6)
# named: silence before the verdict, then the thud and a rising tick
K.place(fx, sample('impact-sounds/impactSoft_medium_002.ogg', 0.9), t(E['named'] + 1))
K.place(fx, K.bell(84, 0.8) * 0.22, t(E['named'] + 1))
K.place(fx, sample('interface-sounds/confirmation_001.ogg', 0.4), t(E['named'] + 6))
K.place(fx, K.chirp(500, 260, 0.35) * 0.18, t(E['skipped']))
for k in range(6):
    K.place(fx, K.bp(K.noise(0.025), 2000, 7000) * 0.22, t(E['unreadable']) + 0.04 * k, pan=0.3)
# check: riser into the ring, pitched ticks up to 145, thud on the landing
K.place(fx, K.whoosh(0.5, 200, 6000), t(c['from'] - 4), 0.4, width=0.6)
for i, f in enumerate(E['ring_ticks']):
    K.place(fx, K.pluck(72 + i, 0.18, 5000) * 0.16, t(f), pan=-0.6 + 1.2 * i / 13)
K.place(fx, sample('impact-sounds/impactSoft_medium_003.ogg', 0.8), t(E['n145'] + 1))
K.place(fx, K.lp(K.sine(46, 1.0) * K.dec(1.0, 4), 220), t(E['n145'] + 1), 0.55)
K.place(fx, sample(ticks[1], 0.5), t(E['n14']))
K.place(fx, sample('interface-sounds/confirmation_003.ogg', 0.35), t(E['minute']))
K.place(fx, K.riser(0.5), t(s5['from']) - 0.5, 0.25, width=0.6)
# side: pull back, a soft hit on "named"
K.place(fx, K.whoosh(0.45, 300, 7000, 1.4), t(s5['from'] - 3), 0.45, width=0.7)
K.place(fx, sample('impact-sounds/impactSoft_medium_000.ogg', 0.55), t(E['side_named'] + 1))
# cta: S C A N, then the reply
K.place(fx, K.whoosh(0.4, 300, 5000), t(cta['from'] - 3), 0.35)
for i, f in enumerate(E['scan_letters']):
    K.place(fx, sample(clicks[i % 3], 0.5), t(f))
K.place(fx, sample('interface-sounds/confirmation_003.ogg', 0.55), t(E['reply']))
K.place(fx, K.whoosh(0.3, 500, 8000), t(E['loop_from']), 0.3)

# bed: a slow pad (Dm9 -> Bbmaj7 -> F -> C), a soft pulse that enters at the read, out under the verdict
prog = [[50, 57, 60, 64, 69], [46, 53, 57, 62, 69], [41, 53, 57, 60, 65], [48, 55, 59, 62, 67]]
bar = 2.4; tt = 0.0; k = 0
while tt < N / SR:
    p = K.pad(prog[k % 4], bar + 0.6, 1400, 0.6, 0.9)
    K.place(bed, p, tt, 0.5, width=0.8); tt += bar; k += 1
for b in np.arange(t(r['from']), t(n['from']) + 0.2, 0.6):
    K.place(bed, K.lp(K.kick(0.6, 0.3), 1200), b, 0.35)
for b in np.arange(t(c['from']), t(s5['from']), 0.3):
    K.place(bed, K.hat(0.04) , b, 0.12, pan=0.3)
# duck the bed under the voice (sidechain from the VO envelope), and leave a hole before the verdict
envv = np.abs(signal.hilbert(vo_bus[0][:N])) if False else np.abs(vo_bus[0])
envv = signal.sosfiltfilt(signal.butter(2, 6, fs=SR, output='sos'), envv)
duck = 1 - 0.55 * np.clip(envv / (np.percentile(envv, 95) + 1e-9), 0, 1)
hole = np.ones(N); a = int(t(E['named'] - 9) * SR); b = int(t(E['named']) * SR); hole[a:b] = np.linspace(1, 0.15, b - a)
bed *= duck * hole

mix = vo_bus * 1.0 + fx * 0.9 + bed * 0.22
mix = mix[:, :int(TL['frames'] / FPS * SR)]
mix = master(mix, -14.0, -1.5)
sf.write(os.path.join(HERE, 'a2_mix.wav'), mix.T, SR, subtype='PCM_24')
print('LUFS', round(lufs(mix), 2), 'peak dBFS', round(20 * np.log10(np.max(np.abs(mix))), 2), 'events', len(E))
