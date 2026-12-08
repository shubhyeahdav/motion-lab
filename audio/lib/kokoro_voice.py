"""Speak a line with Kokoro (open source, Apache 2.0), locally through ONNX
Runtime, at 48 kHz, cached by text, voice and speed, with the silence at both
ends trimmed. Used by the soundtrack scripts; run them with .venv-tts's Python.

Kokoro's voices: af_heart (its best), am_michael, am_fenrir, am_puck (American
male), bm_george, bm_fable (British male), and more: Kokoro.get_voices().
"""
import hashlib, os
import numpy as np
import soundfile as sf
from scipy import signal

SR = 48000
ROOT = os.path.join(os.path.dirname(__file__), '..')
CACHE = os.path.join(ROOT, 'out', 'voice', 'cache')
_kokoro = None
# model files are large and stay out of git: set KOKORO_MODELS to the folder holding kokoro-v1.0.onnx and voices-v1.0.bin
MODELS = os.environ.get('KOKORO_MODELS', os.path.join(ROOT, 'models', 'kokoro'))

def style(name):
    """a voice name, or a mix of voices as 'am_michael*0.5+am_liam*0.5' (Kokoro voices are style vectors)"""
    if '+' not in name and '*' not in name:
        return name
    parts = [p.split('*') for p in name.split('+')]
    return sum(_kokoro.get_voice_style(v) * float(w[0] if w else 1) for v, *w in parts)


def voice_line(text, name='am_michael', speed=1.0, trim_db=-42):
    os.makedirs(CACHE, exist_ok=True)
    key = hashlib.sha1(f'{name}|{speed}|{text}'.encode()).hexdigest()[:16]
    path = os.path.join(CACHE, key + '.wav')
    if not os.path.exists(path):
        global _kokoro
        if _kokoro is None:
            from kokoro_onnx import Kokoro
            _kokoro = Kokoro(os.path.join(MODELS, 'kokoro-v1.0.onnx'), os.path.join(MODELS, 'voices-v1.0.bin'))
        audio, sr = _kokoro.create(text, voice=style(name), speed=speed, lang='en-us')
        sf.write(path, signal.resample_poly(audio, SR, sr), SR)
    x, _ = sf.read(path)
    db = 20 * np.log10(np.abs(x) + 1e-9)
    on = np.where(db > trim_db)[0]
    if len(on):
        x = x[max(0, on[0] - int(0.025 * SR)):min(len(x), on[-1] + int(0.025 * SR))]
    return x

def lufs(x):
    """Integrated loudness (ITU-R BS.1770: K-weighting, 400 ms blocks, gated) of a (2, n) signal at 48 kHz."""
    b1, a1 = [1.53512485958697, -2.69169618940638, 1.19839281085285], [1.0, -1.69065929318241, 0.73248077421585]
    b2, a2 = [1.0, -2.0, 1.0], [1.0, -1.99004745483398, 0.99007225036621]
    y = signal.lfilter(b2, a2, signal.lfilter(b1, a1, x, axis=1), axis=1)
    blk, hop = int(0.4 * SR), int(0.1 * SR)
    ms = np.array([np.mean(y[:, i:i + blk] ** 2, axis=1).sum() for i in range(0, y.shape[1] - blk, hop)])
    ms = ms[-0.691 + 10 * np.log10(ms + 1e-12) > -70]
    rel = -0.691 + 10 * np.log10(ms.mean()) - 10
    ms = ms[-0.691 + 10 * np.log10(ms) > rel]
    return -0.691 + 10 * np.log10(ms.mean())

def master(mix, target=-14.0, ceiling_db=-1.5):
    """Bring a (2, n) mix to the target loudness with a gentle look-ahead limiter under the ceiling."""
    ceiling = 10 ** (ceiling_db / 20)
    for _ in range(3):
        mix = mix * 10 ** ((target - lufs(mix)) / 20)
        peak = np.max(np.abs(mix), axis=0)
        win = int(0.005 * SR)
        env = signal.convolve(np.pad(peak, (win, win), mode='edge'), np.ones(2 * win + 1) / (2 * win + 1), mode='valid')
        env = np.maximum(env, peak)
        g = np.minimum(1.0, ceiling / np.maximum(env, 1e-9))
        g = signal.sosfiltfilt(signal.butter(2, 25, 'lowpass', fs=SR, output='sos'), g)
        mix = mix * np.minimum(g, ceiling / np.maximum(peak, 1e-9))
    return mix
