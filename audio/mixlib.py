"""Shared mixing pieces for films after A2: timeline loading, word frames, samples, bed, ducking, master.
Each film's mix script plans its events (written for the picture to read) and places its own sounds."""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lib'))
import audio_kit as K  # noqa: E402
from kokoro_voice import lufs, master  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..')
SR = K.SR; FPS = 30
SFX = os.path.join(ROOT, 'public', 'sfx', 'kenney')
CLICKS = ['ui-audio/click2.ogg', 'ui-audio/click3.ogg', 'ui-audio/click4.ogg']
TICKS = ['interface-sounds/tick_001.ogg', 'interface-sounds/tick_002.ogg', 'interface-sounds/tick_004.ogg']

def t(f): return f / FPS

class Film:
    def __init__(self, name):
        self.name = name
        self.TL = json.load(open(os.path.join(ROOT, 'src', 'films', f'{name}.timeline.json')))
        self.SC = {s['key']: s for s in self.TL['scenes']}
        self.N = int(self.TL['frames'] / FPS * SR) + SR
        self.vo = np.zeros((2, self.N)); self.fx = np.zeros((2, self.N)); self.bed = np.zeros((2, self.N))
        v, _ = sf.read(os.path.join(HERE, f'{name}_vo.wav')); K.place(self.vo, K.hp(v, 90)[:self.N], 0, 1.0)
        self.E = {}

    def word(self, scene, w, nth=0, off=0):
        hits = [x['f'] for x in self.SC[scene]['words'] if x['w'].strip('.,?!:;').lower() == w.lower()]
        return hits[nth] + off

    def sample(self, rel, gain=1.0):
        x, sr = sf.read(os.path.join(SFX, rel))
        if x.ndim > 1: x = x.mean(axis=1)
        if sr != SR: x = signal.resample_poly(x, SR, sr)
        return x * gain

    def fxp(self, sig, f, gain=1.0, pan=0.0, width=0.0):
        K.place(self.fx, sig, t(f) if not isinstance(f, float) else f, gain, pan=pan, width=width)

    def pad_bed(self, prog, bar=2.4, cutoff=1400):
        tt = 0.0; k = 0
        while tt < self.N / SR:
            K.place(self.bed, K.pad(prog[k % len(prog)], bar + 0.6, cutoff, 0.6, 0.9), tt, 0.5, width=0.8); tt += bar; k += 1

    def finish(self, holes=(), bed_gain=0.22):
        env = signal.sosfiltfilt(signal.butter(2, 6, fs=SR, output='sos'), np.abs(self.vo[0]))
        duck = 1 - 0.55 * np.clip(env / (np.percentile(env, 95) + 1e-9), 0, 1)
        hole = np.ones(self.N)
        for f in holes:  # silence before a reveal: the bed falls away over 9 frames
            a = int(t(f - 9) * SR); b = int(t(f) * SR); hole[a:b] = np.linspace(1, 0.15, b - a); hole[b:b + int(0.25 * SR)] = 0.15
        self.bed *= duck * hole
        mix = self.vo + self.fx * 0.9 + self.bed * bed_gain
        mix = master(mix[:, :int(self.TL['frames'] / FPS * SR)], -14.0, -2.5)  # -2.5 dBFS leaves room for AAC overshoot
        sf.write(os.path.join(HERE, f'{self.name}_mix.wav'), mix.T, SR, subtype='PCM_24')
        json.dump(self.E, open(os.path.join(ROOT, 'src', 'films', f'{self.name}.events.json'), 'w'), indent=1)
        print(self.name, 'LUFS', round(lufs(mix), 2), 'peak dBFS', round(20 * np.log10(np.max(np.abs(mix))), 2), 'events', len(self.E))
