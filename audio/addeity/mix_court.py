"""Voice, sound and timeline for Website court. Lines are voiced back to back (each after its gap), so the
picture reads its timing from court.timeline.json instead of guessed seconds.
Run: python audio/addeity/mix_court.py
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
data = json.load(open(os.path.join(KIT, 'src', 'addeity', 'films', 'court.json'), encoding='utf-8'))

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
place('mixkit-big-impact-788.wav', 0.02, 0.55, 2.5)           # the gavel on frame 0
place('kit:whoosh_lr', L[1]['at'] - 0.3, 0.3)
place('znak-film-11.wav', L[1]['at'] + 0.1, 0.45)              # Exhibit A appears
place('mixkit-small-sweep-166.wav', L[2]['at'] - 0.15, 0.4)
place('kit:whoosh_rl', L[3]['at'] - 0.3, 0.3)
place('znak-film-11.wav', L[3]['at'] + 0.05, 0.4)              # Exhibit B
dur = L[4]['to'] - L[4]['at']
for k in range(3):                                             # each "click here" lights a link
    place('znak-text.wav', L[4]['at'] + dur * k / 3, 0.35, 0.6)
place('kit:pop', L[5]['at'] - 0.05, 0.25)
place('mixkit-bass-pulse-2298.wav', L[6]['at'], 0.28, L[6]['to'] - L[6]['at'] + 0.6)
place('kit:pop', L[7]['to'] - 0.6, 0.3)                        # "Can I appeal?"
place('mixkit-big-impact-788.wav', L[8]['at'] + 0.02, 0.45, 2.0)
place('kit:shimmer', speech_end + 0.6, 0.45)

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
sf.write(os.path.join(KIT, 'public', 'audio', 'court.wav'), master(mix.T).T, SR)
json.dump({'lines': timeline, 'speechEnd': round(speech_end, 3), 'total': round(total, 3)},
          open(os.path.join(KIT, 'src', 'addeity', 'films', 'court.timeline.json'), 'w', encoding='utf-8'), indent=1)
for l in timeline:
    print(f"{l['at']:6.2f}-{l['to']:6.2f} {l['who']} {l['text']}")
print('total', round(total, 2))
