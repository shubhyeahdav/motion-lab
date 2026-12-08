"""Voice, sound and timeline for the SaaS introduction. Lines are voiced back to back (each after its gap), so the
picture reads its timing from saas.timeline.json instead of guessed seconds.
Run: python audio/addeity/mix_saas.py
Library sounds come from public/sfx-lib (not in this repo; the synthesised set stands in); "kit" sounds from audio/sfx.py."""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal

HERE = os.path.dirname(os.path.abspath(__file__))
KIT = os.path.join(HERE, '..', '..')
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(HERE, '..', 'lib'))
import sfx
from kokoro_voice import voice_line, master

SR = 48000
data = json.load(open(os.path.join(KIT, 'src', 'addeity', 'films', 'saas.json'), encoding='utf-8'))

# 1. voice every line, back to back
t = data['start']
timeline, clips = [], []
for line in data['lines']:
    name, speed = data['voices'][line['who']]
    t += line['gap']
    y = voice_line(line['text'], name, speed)
    timeline.append({'who': line['who'], 'text': line['text'], 'at': round(t, 3), 'to': round(t + len(y) / SR, 3)})
    clips.append((t, y))
    t += len(y) / SR
speech_end = t
total = speech_end + 0.6 + data['endCard']
n = int(total * SR)
voice = np.zeros(n)
for at, y in clips:
    i = int(at * SR)
    voice[i:i + len(y)] += y[:n - i]

# 2. effects, placed on the timeline
fx = np.zeros((n, 2))
CACHE = {}
# stand-ins from the synthesised set when public/sfx-lib is absent
FALLBACK = {'mixkit-big-impact-788.wav': 'impact_heavy', 'znak-film-11.wav': 'click', 'znak-film-12.wav': 'click',
            'mixkit-small-sweep-166.wav': 'whoosh_lr', 'znak-text.wav': 'key', 'mixkit-bass-pulse-2298.wav': 'sub_drop',
            'znak-crt-16.wav': 'glitch', 'mixkit-trailer-riser-790.wav': 'riser', 'znak-texture-09.wav': 'pop',
            'znak-texture-14.wav': 'whoosh_rl', 'znak-vinyl-noise.wav': None}


def load(name):
    if name not in CACHE:
        if name.startswith('kit:'):
            y = sfx.norm(sfx.LIBRARY[name[4:]](), 0.89)
        elif not os.path.exists(os.path.join(KIT, 'public', 'sfx-lib', name)):
            y = sfx.norm(sfx.LIBRARY[FALLBACK.get(name, 'impact')](), 0.89)
        else:
            y, sr = sf.read(os.path.join(KIT, 'public', 'sfx-lib', name), always_2d=True)
            if sr != SR:
                y = signal.resample_poly(y, SR, sr, axis=0)
            y = y / max(1e-9, np.max(np.abs(y))) * 0.89
        CACHE[name] = y if y.ndim == 2 else np.stack([y, y], 1)
    return CACHE[name]


def place(name, at, gain=1.0, length=None):
    y = load(name)
    if y.shape[1] == 1:
        y = np.repeat(y, 2, 1)
    if length:
        y = y[:int(length * SR)] * np.minimum(1, np.linspace(length, 0, min(len(y), int(length * SR)))[:, None] / 0.15)
    i = max(0, int(at * SR))
    k = min(len(y), n - i)
    if k > 0:
        fx[i:i + k] += y[:k] * gain


L = timeline
# sound follows the camera: a swell into each move, a whoosh across it, a hit where it lands
place('kit:braam', 0.05, 0.28)
place('kit:whoosh_long', 0.1, 0.3)
place('kit:marker', L[1]['at'] + 0.1, 0.35)                     # the question mark lands
place('kit:reverse_swell', L[2]['at'] - 0.6, 0.35)
place('kit:whoosh_rl', L[2]['at'] - 0.1, 0.35)                  # orbit behind the page
place('znak-crt-16.wav', L[2]['at'] + 0.3, 0.3)                 # the messy back side
place('kit:glitch', L[2]['at'] + 1.0, 0.25)
place('mixkit-trailer-riser-790.wav', L[3]['at'] - 1.2, 0.35)   # fragments pull together
place('kit:impact', L[3]['at'] + 0.35, 0.45)                    # the dot becomes the check
place('kit:shimmer', L[3]['at'] + 0.4, 0.3)
place('kit:whoosh_lr', L[4]['at'] - 0.3, 0.35)                  # push into the field
text = 'kora-ceramics.example'
for k in range(len(text)):                                     # a key per letter
    place('kit:key', L[4]['to'] + 0.1 + k * 0.05, 0.2)
place('kit:click', L[4]['to'] + 0.1 + len(text) * 0.05 + 0.15, 0.5)
place('kit:riser_long', L[5]['at'] - 0.2, 0.25)                 # the scan
for k in range(6):
    place('kit:pop', L[5]['at'] + 0.6 + k * 0.55, 0.16)
place('kit:whoosh_long', L[6]['at'] - 0.4, 0.3)                 # the result card flies forward
place('kit:marker', L[6]['at'] + 0.9, 0.4)
place('kit:shimmer', L[6]['at'] + 1.0, 0.3)
# silence before the honest line, then one soft low note
place('kit:sub_drop', L[7]['at'] + 0.05, 0.18)
place('kit:whoosh_lr', L[8]['at'] - 0.3, 0.3)
place('kit:impact_heavy', L[8]['at'] + 0.02, 0.4)               # the logo lands
place('kit:shimmer', L[8]['at'] + 0.05, 0.45)

# a pulse bed at 100 BPM (made here, no outside music), off for the honest line
bpm = 100
pulse = np.zeros(n)
kick = sfx.norm(sfx.LIBRARY['sub_drop']()[:int(0.25 * SR)], 0.7)
kick = kick if kick.ndim == 1 else kick.mean(1)
for b in np.arange(0, total - 3, 60 / bpm):
    if L[7]['at'] - 0.4 < b < L[8]['at']:
        continue
    i = int(b * SR); k = min(len(kick), n - i)
    pulse[i:i + k] += kick[:k] * (0.5 if int(round(b / (60 / bpm))) % 2 else 0.8)
x = np.arange(n) / SR
pad = sum(np.sin(2 * np.pi * f * x + p) for f, p in ((110, 0), (164.8, 1), (220, 2), (277.2, 0.5))) / 4
pad *= np.minimum(1, x / 2) * np.minimum(1, (total - x) / 2)
fx[:, 0] += pulse * 0.12 + pad * 0.05
fx[:, 1] += np.roll(pulse, int(0.01 * SR)) * 0.12 + np.roll(pad, int(0.012 * SR)) * 0.05

# 3. a quiet room bed under everything, ducked under the voice
BED = os.path.join(KIT, 'public', 'sfx-lib', 'znak-vinyl-noise.wav')
if os.path.exists(BED):
    bed, sr = sf.read(BED, always_2d=True)
    bed = signal.resample_poly(bed, SR, sr, axis=0) if sr != SR else bed
else:   # a soft brown-noise room tone of our own
    w = np.cumsum(np.random.default_rng(7).normal(size=(SR * 4, 2)), axis=0)
    bed = signal.sosfiltfilt(signal.butter(2, [40, 2000], 'bandpass', fs=SR, output='sos'), w, axis=0)
bed = np.tile(bed, (int(np.ceil(n / len(bed))), 1))[:n]
bed = bed[:, :2] if bed.shape[1] >= 2 else np.repeat(bed, 2, 1)
duck = 1 - 0.6 * np.minimum(1, signal.sosfiltfilt(signal.butter(2, 4, fs=SR, output='sos'), np.abs(voice)) * 14)
fx += bed / max(1e-9, np.max(np.abs(bed))) * 0.05 * duck[:, None]

fx *= 0.5 / max(1e-9, np.max(np.abs(fx)))
mix = fx * (0.55 + 0.45 * duck[:, None]) + voice[:, None] * (0.8 / np.max(np.abs(voice)))
os.makedirs(os.path.join(KIT, 'public', 'audio'), exist_ok=True)
sf.write(os.path.join(KIT, 'public', 'audio', 'saas.wav'), master(mix.T).T, SR)
json.dump({'lines': timeline, 'speechEnd': round(speech_end, 3), 'total': round(total, 3)},
          open(os.path.join(KIT, 'src', 'addeity', 'films', 'saas.timeline.json'), 'w', encoding='utf-8'), indent=1)
for l in timeline:
    print(f"{l['at']:6.2f}-{l['to']:6.2f} {l['who']} {l['text']}")
print('total', round(total, 2))
