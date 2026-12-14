"""Speak any reel phrase by phrase and measure it.   python audio/addeity/voice_reel.py town"""
import json, os, sys
import numpy as np, soundfile as sf
K = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); sys.path.insert(0, os.path.join(K, 'audio', 'lib'))
from kokoro_voice import voice_line
R = sys.argv[1] if len(sys.argv) > 1 else 'town'; SR = 48000; D = json.load(open(f'{K}/src/addeity/films/{R}.json', encoding='utf-8')); v = np.zeros(int(D['total'] * SR)); T = []; t = 0
for b in D['beats']:
    if t > b['at']: print('LATE into', b['id'], round(t - b['at'], 2))
    t = max(t, b['at'])
    for text, gap in b['phrases']:
        t += gap; y = voice_line(text, *D['voice']); i = int(t * SR); v[i:i + len(y)] += y[:len(v) - i]
        T.append(dict(beat=b['id'], text=text, at=round(t, 3), to=round(t + len(y) / SR, 3))); t += len(y) / SR
os.makedirs(f'{K}/out/{R}-stems', exist_ok=True); sf.write(f'{K}/out/{R}-stems/voice-raw.wav', v, SR)
json.dump(T, open(f'{K}/out/{R}-stems/phrases.json', 'w'), indent=1)
for p in T: print(f"{p['at']:6.2f} {p['to']:6.2f} {p['beat']:7} {p['text']}")
