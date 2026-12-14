"""Sound for In This Town, from real recordings.   python audio/addeity/mix_town.py   (after sound/fetch.py and voice_reel.py town)
Sources: CC0 wine glasses, air, keys, ice and street (sound/samples), VSCO 2 CE harp and string sections. Rooms: CC0 impulse
responses (sound/ir). Effects: pedalboard. Every hero sound = transient + body + room tail.
Idea: each shop's name is a three-note glass motif. Mine stops after two dull notes, until the sign changes.
Writes public/audio/town.wav, out/town-stems/*.wav, src/addeity/films/town.timeline.json, sound/qc/town-placement.csv"""
import glob, json, os, re, sys
import numpy as np, soundfile as sf
from scipy import signal
from pedalboard import Pedalboard, Compressor, Convolution, HighpassFilter, LowpassFilter, PeakFilter, HighShelfFilter, LowShelfFilter, Reverb
K = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); S = os.path.join(K, 'sound'); sys.path.insert(0, os.path.join(K, 'audio', 'lib')); os.makedirs(f'{S}/qc', exist_ok=True)
from kokoro_voice import master, lufs
SR = 48000; rng = np.random.default_rng(13); db = lambda g: 10 ** (g / 20)
D = json.load(open(f'{K}/src/addeity/films/town.json', encoding='utf-8')); T = json.load(open(f'{K}/out/town-stems/phrases.json')); TOTAL = D['total']; N = int(TOTAL * SR); tt = np.arange(N) / SR
P = {b['id']: [p for p in T if p['beat'] == b['id']] for b in D['beats']}; CUT = {b['id']: b['at'] for b in D['beats']}
fx = lambda x, *chain: Pedalboard(list(chain))(x.T.astype(np.float32), SR).T.astype(float)

def load(name, trim=True):
    y, sr = sf.read(f'{S}/samples/{name}.wav', always_2d=True); y = np.repeat(y, 2, 1) if y.shape[1] == 1 else y[:, :2]
    if sr != SR: y = signal.resample_poly(y, 160, 147, axis=0)
    if trim: e = np.abs(y).max(1); y = y[max(0, int(np.argmax(e > e.max() * .12)) - 48):]
    return y / np.abs(y).max()
def shift(y, r): n = int(len(y) / r); return np.stack([np.interp(np.arange(n) * r, np.arange(len(y)), y[:, c]) for c in (0, 1)], 1)
def fade(y, d, out=.15, a=.0005):
    y = y[:int(d * SR)].copy(); t = np.arange(len(y)) / SR; return y * (np.clip(t / a, 0, 1) * np.clip((t[-1] - t) / out, 0, 1) ** 1.5)[:, None]
hz = lambda m: 440 * 2 ** ((m - 69) / 12); NOTE = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
def bank(pattern, up=0):
    out = {}
    for f in glob.glob(f'{S}/samples/vsco/{pattern}'):
        m = re.search(r'_([A-G])(\d)_', os.path.basename(f)); out[12 * (int(m[2]) + 1 + up) + NOTE[m[1]]] = 'vsco/' + os.path.basename(f)[:-4]
    return out
HARP, CELLO, VIOLA = bank('KSHarp_*'), bank('susvib_*', 1), bank('ViolaEns_*', 1)
def play(b, m): k = min(b, key=lambda x: abs(x - m)); return shift(load(b[k]), 2 ** ((m - k) / 12))

BUS = {k: np.zeros((N, 2)) for k in ('music', 'fx', 'air')}; SEND = {k: np.zeros((N, 2)) for k in ('hall', 'plate', 'room')}; LOG = []
def put(name, y, at, peak, pan=0, send='plate', wet=.3, bus='fx', sync=0, log=True):
    """Place so sample `sync` (seconds into y) lands on `at`; `peak` is the dBFS peak before mastering."""
    y = y / np.abs(y).max() * db(peak) * np.array([np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)]) * 1.414; i = int(round((at - sync) * SR))
    if i < 0: y = y[-i:]; i = 0
    n = min(len(y), N - i)
    if n <= 0: return
    BUS[bus][i:i + n] += y[:n]; SEND[send][i:i + n] += y[:n] * wet
    if log: LOG.append((name, round(at, 3), round(at * 30, 1), peak))

# ---- layered palette: glass + air
def glass(m, d=1.5, dull=False, bright=1.0):
    src = [(81, 'glass_a5', 885.), (76, 'glass_e5', 660.2), (79, 'glass_g5', 790.2)]; k, n, f = min(src, key=lambda s: abs(s[0] - m))
    body = fade(shift(load(n), hz(m) / f), d, d * .7); tap = fade(load('glass_tap'), .12, .08); harp = fade(play(HARP, m), d, d * .6)
    y = body.copy(); y[:len(tap)] += tap * .30 * bright; y[:len(harp)] += harp[:len(y)] * .55
    return fx(y, HighpassFilter(220), LowpassFilter(1500 if dull else 12000), Compressor(-18, 2, 10, 160))
def whoosh(kind, rate=1.0, lo=180, hi=7500):
    y = shift(load(kind, False), rate); y = fx(y, HighpassFilter(lo), LowpassFilter(hi)); e = signal.sosfiltfilt(signal.butter(2, 30, fs=SR, output='sos'), np.abs(y).max(1)); return y, np.argmax(e) / SR
def huss():                                                 # the sigh: a real breath, warmed, with a soft felt thump under it
    y = fade(load('exhale'), .55, .3, .03); y = fx(y, HighpassFilter(260), LowpassFilter(5200), PeakFilter(900, 3, .8)); t = np.arange(len(y)) / SR
    low = np.sin(2 * np.pi * np.cumsum(82 - 30 * np.clip(t / .3, 0, 1)) / SR) * np.exp(-t / .10) * np.clip(t / .008, 0, 1); return y + low[:, None] * .35
def motif(name, at, notes, peak, step=.12, pan=0, **k):
    for j, m in enumerate(notes): put(f'{name} {j + 1}/{len(notes)}', glass(m, **k), at + j * step, peak - 1.2 * j, pan + .14 * (j - 1), 'hall', .42)

# ---- music: string sections, quiet, with a harp line; drops out under the key lines
def strings(notes, a, b, peak, cut=2600, up=.5, down=.7):
    n = int((b - a + down) * SR); y = np.zeros((n, 2))
    for j, m in enumerate(notes):
        z = play(CELLO if m < 58 else VIOLA, m)[int(.25 * SR):]; z = z[:n]; y[:len(z)] += z * (1 if j == 0 else .7) * np.array([1 - .18 * (j % 2), .82 + .18 * (j % 2)])
    t = np.arange(n) / SR; y *= (np.clip(t / up, 0, 1) ** .7 * np.clip((t[-1] - t) / down, 0, 1))[:, None]; y = fx(y, HighpassFilter(70), LowpassFilter(cut), PeakFilter(300, -2.5, .9))
    put('strings', y, a, peak, send='hall', wet=.35, bus='music')
def harp(m, at, peak=-21, pan=.15): put('harp', fade(play(HARP, m), 2.6, 1.6), at, peak, pan, 'hall', .35, 'music')
w, r, mi, se, ch, no = (P[k] for k in ('wide', 'row', 'mine', 'search', 'change', 'now')); F = D['frost']
strings([50, 57, 66], 0, w[2]['at'] - .5, -15, up=.25); strings([50, 57, 62, 66], CUT['row'], 8.1, -15)
strings([47, 54], CUT['mine'], 11.0, -17, 900); strings([43, 55, 62], CUT['search'], 15.6, -17, 1300); strings([45, 52, 62], CUT['change'], F[1] - .25, -18, 1100, .4, .3)
strings([38, 50, 57, 66, 69], F[1], 22.1, -12.5, 5200, .12, .8)
for i, m in enumerate((62, 69, 66, 74)): harp(m, .10 + i * .66, -22)
for i, m in enumerate((62, 69, 66, 74, 62, 67, 71)): harp(m, CUT['row'] + .06 + i * .60, -22)
for i, m in enumerate((62, 66, 69, 74, 78)): harp(m, F[1] + .5 + i * .58, -19)

# ---- effects, on the picture
tap = fade(load('glass_tap'), .12, .07); put('tick: headline', tap, w[0]['at'], -22, -.2)
put('my missing note', glass(69, .9, True), w[2]['to'] + .02, -22, .35, 'hall', .5)
y, s = whoosh('whoosh_air'); put('whoosh: to the neighbours', y, CUT['row'] - 3 / 30, -17, -.2, 'room', .2, sync=s)
motif('Bakery name', r[1]['at'], (74, 78, 81), -16.5, pan=.35); motif('Florist name', r[3]['at'], (76, 79, 83), -16.5, pan=-.35)
put('huss', huss(), r[4]['at'] - .02, -19, .1, 'room', .25)
y, s = whoosh('whoosh_deep', 1.5, 60, 2600); put('whoosh: to my shop', fade(y, 1.1, .6, .02), CUT['mine'] - 3 / 30, -17, .15, 'room', .25, sync=s)
motif('my name, unfinished', mi[1]['to'] - .02, (74, 73), -17, .19, 0, dull=True, d=1.0)
for j, z in enumerate((0, .5)): put('huss', huss(), mi[2]['at'] - .02 + z * (mi[2]['to'] - mi[2]['at']), -19 - j, (-.2, .2)[j], 'room', .25)
y, s = whoosh('whoosh_swipe', .9, 300, 6000); put('card slides in', y, D['card'] + .10, -20, 0, 'room', .2, sync=s); put('card lands', tap, D['card'] + .30, -20, .05)
put('search shows the wrong name', glass(71, 1.1, True), se[1]['to'] - .75, -19, 0, 'hall', .5)
y, s = whoosh('whoosh_slow', 1.1, 200, 4500); put('whoosh: closer', y, CUT['change'] - 3 / 30, -19, -.1, 'room', .2, sync=s)
# typing: single strokes cut out of a real keyboard recording
k = load('keys', False); e = signal.sosfiltfilt(signal.butter(2, 120, fs=SR, output='sos'), np.abs(k).max(1)); pk, _ = signal.find_peaks(e, height=np.percentile(e, 97), distance=int(.11 * SR)); pk = [p for p in pk if p > 2000 and p + 6000 < len(k)][:60]
code = D['code']; a, b = D['type']; keys = [a + (b - a) * (i + (.30 * rng.uniform(-1, 1) if 0 < i < len(code) - 1 else 0)) / (len(code) - 1) for i in range(len(code))]
for i, at in enumerate(keys):
    p = pk[int(rng.integers(len(pk)))]; z = k[p - 600:p + 4200].copy(); z *= (np.clip(np.arange(len(z)) / 150, 0, 1) * np.clip((len(z) - np.arange(len(z))) / 1800, 0, 1))[:, None]; last = i == len(code) - 1
    put('last key' if last else 'key', fx(z, HighpassFilter(150), HighShelfFilter(6000, -3)), at, -17 if last else rng.uniform(-25, -21), rng.uniform(-.15, .15), 'room', .12, sync=600 / SR, log=last or i == 0)
ice = [fade(load(n), .5, .3) for n in ('ice1', 'ice2')]
for j, at in enumerate((F[0], F[0] + .17, F[0] + .36, F[0] + .52)): put('frost cracks', fx(shift(ice[j % 2], 1 + .18 * j), HighpassFilter(700)), at, -21 + j, (-.4, .4, -.2, .2)[j], 'plate', .4)
rev = glass(86, .62)[::-1]; put('swell into the name', rev * np.linspace(0, 1, len(rev))[:, None] ** 1.5, F[1], -20, 0, 'hall', .4, sync=len(rev) / SR)
motif('my name, complete', F[1], (74, 78, 81, 86), -15.4, .105, bright=1.2, d=2.2)
t = np.arange(int(.5 * SR)) / SR; thud = np.sin(2 * np.pi * np.cumsum(90 - 45 * np.clip(t / .25, 0, 1)) / SR) * np.exp(-t / .13) * np.clip(t / .004, 0, 1); put('soft thud', np.stack([thud] * 2, 1), F[1] + 1 / 30, -16.5, 0, 'room', .15)
bt = load('vsco/BellTree_Stroke1_v1_Sum', False); put('light on', fx(fade(bt, 2.2, 1.2), HighpassFilter(2500)), F[1] + .1, -26, .2, 'hall', .5)
y, s = whoosh('whoosh_air', .85); put('whoosh: back to the street', y, CUT['now'] - 3 / 30, -19, .2, 'room', .2, sync=s)
put('open question', glass(88, 1.4), no[1]['to'] + .08, -20, .25, 'hall', .55)

st = load('street', False); st = st[int(8 * SR):int(8 * SR) + N + 2 * SR]; x = np.linspace(0, 1, 2 * SR)[:, None]; st = np.concatenate([st[N:N + 2 * SR] * np.sqrt(1 - x) + st[:2 * SR] * np.sqrt(x), st[2 * SR:N]])   # seamless over the loop
st = fx(st, HighpassFilter(160), LowpassFilter(6500), Compressor(-30, 3, 5, 200)); cold = np.interp(tt, [0, 8.4, 8.7, F[0], F[1] + .2, TOTAL], [1, 1, .4, .4, 1, 1])[:, None]; BUS['air'] += st / np.sqrt((st ** 2).mean()) * db(-43) * cold

# ---- voice: clean, close, even, in a very small room
v, _ = sf.read(f'{K}/out/town-stems/voice-raw.wav'); v = np.stack([v, v], 1); v = v / np.abs(v).max() * .7
v = fx(v, HighpassFilter(80), PeakFilter(260, -2.5, .9), PeakFilter(3200, 1.5, .8), HighShelfFilter(8500, 2.5), Compressor(-22, 2.5, 8, 120), Compressor(-12, 4, 2, 60)); v = v / np.abs(v).max() * db(-3)
room = fx(np.pad(v, ((0, SR), (0, 0))), Convolution(f'{S}/ir/room.wav', 1.0))[:N]; room = fx(room, HighpassFilter(250), LowpassFilter(6000)); v = v + room / np.sqrt((room ** 2).mean()) * np.sqrt((v ** 2).mean()) * db(-25)
# ---- shared rooms (sends), 30 ms pre-delay so the hits stay clear
wet = np.zeros((N, 2))
for name, x in SEND.items():
    y = fx(np.roll(np.pad(x, ((0, SR * 2), (0, 0))), int(.03 * SR), 0), Convolution(f'{S}/ir/{name}.wav', 1.0))[:N]; y = fx(y, HighpassFilter(200), LowpassFilter(9000)); g = np.sqrt((x ** 2).mean()) / max(1e-9, np.sqrt((y ** 2).mean())); wet += y * g * .8
env = signal.sosfiltfilt(signal.butter(2, 5, fs=SR, output='sos'), np.abs(v).max(1)); act = np.clip(env / (.3 * np.percentile(env, 95)), 0, 1)[:, None]
music = BUS['music'] * (1 - .44 * act); eff = (BUS['fx'] + wet) * (1 - .30 * act); air = BUS['air'] * (1 - .3 * act)
end = np.interp(tt, [0, TOTAL - .55, TOTAL - .12, TOTAL], [1, 1, 0, 0])[:, None]; music, eff = music * end, eff * end           # tails close before the loop; the street carries on
pre = v + music + eff + air; mix = master(pre.T, -14, -2.0).T; gain = 20 * np.log10(np.sqrt((mix ** 2).mean() / (pre ** 2).mean()))
for k_, x in dict(voice=v, music=music, fx=eff, air=air).items(): sf.write(f'{K}/out/town-stems/{k_}.wav', x, SR, subtype='PCM_24')
os.makedirs(f'{K}/public/audio', exist_ok=True); sf.write(f'{K}/public/audio/town.wav', mix, SR, subtype='PCM_24')
json.dump(dict(phrases=T, keys=[round(x, 3) for x in keys], frost=F, card=D['card'], code=code, cuts=list(CUT.values()), total=TOTAL), open(f'{K}/src/addeity/films/town.timeline.json', 'w', encoding='utf-8'), indent=1)
open(f'{S}/qc/town-placement.csv', 'w').write('sound,seconds,frame,peak_dbfs_in_mix\n' + '\n'.join(f'{n},{a},{f},{p + gain:.1f}' for n, a, f, p in sorted(LOG, key=lambda l: l[1])))
on = act[:, 0] > .8; rms = lambda x: 20 * np.log10(np.sqrt((x[on] ** 2).mean()) + 1e-9); tp = 20 * np.log10(np.abs(signal.resample_poly(mix, 4, 1, axis=0)).max()); mono = mix.mean(1)
print(f'LUFS {lufs(mix.T):.1f} | true peak {tp:.1f} | master gain {gain:+.1f} dB | voice over the rest {rms(v) - rms(music + eff + air):.1f} dB | mono drop {20 * np.log10(np.sqrt((mix ** 2).mean()) / np.sqrt((mono ** 2).mean())):.1f} dB')
print('accents in mix:', [(n, round(p + gain, 1)) for n, a, f, p in LOG if p > -20 and n not in ('strings', 'harp')])
