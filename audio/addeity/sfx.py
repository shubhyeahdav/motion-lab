"""Layered, original sound effects, built from scratch so they can be used anywhere.
Run to write the library to public/sfx/*.wav. Import to place them in a mix."""
import os
import numpy as np
import soundfile as sf
from scipy import signal

SR = 48000
rng = np.random.default_rng(21)


def t(d):
    return np.arange(int(SR * d)) / SR


def noise(d):
    return rng.standard_normal(len(t(d)))


def bp(x, lo, hi, order=2):
    return signal.sosfilt(signal.butter(order, [lo, min(hi, SR / 2 - 100)], 'bandpass', fs=SR, output='sos'), x)


def lp(x, hz):
    return signal.sosfilt(signal.butter(2, hz, fs=SR, output='sos'), x)


def norm(x, peak=0.9):
    return x * (peak / (np.max(np.abs(x)) + 1e-9))


def stereo(x, pan=0.0, pan_to=None, width=0.0):
    """mono -> stereo; pan can travel; width adds a short delay between the ears"""
    a = (np.linspace(pan, pan if pan_to is None else pan_to, len(x)) + 1) * np.pi / 4
    st = np.stack([x * np.cos(a), x * np.sin(a)], 1)
    if width:
        d = int(width * SR)
        st[d:, 1] = st[:-d, 1]
    return st


def reverb(st, size=1.2, amount=0.25, tone=6500):
    """two different decaying noise tails, one per ear, plus a few early reflections"""
    n = int(size * SR)
    out = np.zeros((len(st) + n, 2))
    out[:len(st)] += st
    for c in (0, 1):
        ir = bp(rng.standard_normal(n), 220, tone) * np.exp(-np.arange(n) / SR * (5.5 / size))
        for ms, g in ((11 + c * 3, 0.7), (23 + c * 5, 0.5), (37 - c * 4, 0.35)):
            ir[int(ms / 1000 * SR)] += g * 12
        wet = signal.fftconvolve(st[:, c], ir)
        out[:len(wet), c] += wet[:len(out)] * amount * 0.02
    return out


def doppler_whoosh(d=0.7, lo=180, hi=7000, left_to_right=True):
    x = noise(d)
    out = np.zeros_like(x)
    block = 384
    for i in range(0, len(x), block):
        p = i / len(x)
        f = lo * (hi / lo) ** (np.sin(np.pi * p) ** 1.4)
        seg = bp(x[i:i + block * 4], f * 0.55, f * 1.5)[:block]
        out[i:i + len(seg)] = seg
    env = np.sin(np.pi * np.linspace(0, 1, len(x)) ** 0.85) ** 2.2
    tone = np.sin(2 * np.pi * np.cumsum(np.linspace(240, 90, len(x))) / SR) * env * 0.12
    s = 1 if left_to_right else -1
    return reverb(stereo(norm(out * env + tone, 0.7), -s, s), 0.7, 0.2)


def impact(weight=1.0):
    x = t(1.4)
    sub = np.sin(2 * np.pi * np.cumsum(38 + 70 * np.exp(-x * 28)) / SR) * np.exp(-x * 3.2)
    body = bp(noise(1.4), 70, 320) * np.exp(-x * 14)
    snap = bp(noise(1.4), 1800, 9000) * np.exp(-x * 75)
    return reverb(stereo(norm(np.tanh(sub * 1.8) * weight + body * 0.9 + snap * 0.35), width=0.0), 1.6, 0.3, 3500)


def braam(d=1.8, root=55.0):
    x = t(d)
    saw = sum(signal.sawtooth(2 * np.pi * root * m * (1 + dt) * x + k) for k, (m, dt) in enumerate(((1, 0), (1, 0.006), (1, -0.007), (2, 0.003), (1.5, -0.002))))
    env = np.minimum(1, x / 0.05) * np.exp(-x * 1.5)
    bright = lp(saw, 1900) * np.exp(-x * 3) + lp(saw, 420)
    body = np.tanh(bright * env * 0.9)
    return reverb(stereo(norm(body, 0.85), width=0.012), 1.8, 0.35, 3000)


def sub_drop(d=1.6):
    x = t(d)
    return stereo(norm(np.sin(2 * np.pi * np.cumsum(110 * np.exp(-x * 1.9) + 28) / SR) * np.exp(-x * 1.8)))


def riser(d=2.0):
    x = t(d)
    p = x / d
    air = bp(noise(d), 1200, 11000) * p ** 2.4
    tone = sum(np.sin(2 * np.pi * np.cumsum(f * (1 + 2.6 * p ** 2)) / SR) for f in (220, 223, 330)) / 3 * p ** 1.6
    trem = 0.75 + 0.25 * np.sin(2 * np.pi * np.cumsum(4 + 22 * p) / SR)
    return reverb(stereo(norm((air * 0.7 + tone * 0.5) * trem, 0.75), width=0.008), 0.8, 0.2)


def reverse_swell(d=1.1):
    x = t(d)
    hit = bp(noise(d), 900, 10000) * np.exp(-x * 4.5)
    return reverb(stereo(norm(hit[::-1], 0.7), width=0.01), 0.3, 0.15)


def shimmer(root=1318.5, d=1.8):
    x = t(d)
    y = np.zeros_like(x)
    for k, ratio in enumerate((1, 1.25, 1.5, 2, 2.5, 3)):
        start = int(k * 0.035 * SR)
        y[start:] += np.sin(2 * np.pi * root * ratio * x[:len(x) - start]) * np.exp(-x[:len(x) - start] * (2.2 + k * 0.5)) / (1 + k * 0.4)
    return reverb(stereo(norm(y, 0.6), width=0.014), 2.0, 0.45, 9000)


def click(f=2400):
    x = t(0.09)
    y = (np.sin(2 * np.pi * f * x) * 0.5 + np.sin(2 * np.pi * f * 0.31 * x) * 0.5) * np.exp(-x * 120) + bp(noise(0.09), 3000, 12000) * np.exp(-x * 260)
    return reverb(stereo(norm(y, 0.7)), 0.25, 0.12)


def pop(f=520):
    x = t(0.18)
    return reverb(stereo(norm(np.sin(2 * np.pi * np.cumsum(f * (1 + 1.4 * np.exp(-x * 60))) / SR) * np.exp(-x * 26), 0.75)), 0.5, 0.2)


def key_press():
    x = t(0.07)
    y = bp(noise(0.07), 900, 5200) * np.exp(-x * 150) + np.sin(2 * np.pi * (170 + rng.random() * 40) * x) * np.exp(-x * 90) * 0.6
    return stereo(norm(y, 0.6))


def glitch(d=0.28):
    y = np.zeros(int(d * SR))
    i = 0
    while i < len(y):
        n = int(rng.uniform(0.008, 0.035) * SR)
        f = rng.uniform(200, 4200)
        seg = np.sign(np.sin(2 * np.pi * f * np.arange(n) / SR)) * (rng.random() > 0.35)
        y[i:i + n] = seg[:len(y) - i]
        i += n
    return stereo(norm(bp(y, 200, 8000), 0.45), -0.6, 0.6)


def marker(d=0.65):
    x = t(d)
    y = bp(noise(d), 1700, 6000) * (0.55 + 0.45 * np.sin(2 * np.pi * 17 * x)) * np.hanning(len(x))
    return stereo(norm(y, 0.45), -0.5, 0.5)


LIBRARY = {
    'whoosh_lr': lambda: doppler_whoosh(), 'whoosh_rl': lambda: doppler_whoosh(left_to_right=False),
    'whoosh_long': lambda: doppler_whoosh(1.3, 140, 4200), 'impact': lambda: impact(), 'impact_heavy': lambda: impact(1.5),
    'braam': lambda: braam(), 'sub_drop': lambda: sub_drop(), 'riser': lambda: riser(), 'riser_long': lambda: riser(3.2),
    'reverse_swell': lambda: reverse_swell(), 'shimmer': lambda: shimmer(), 'click': lambda: click(), 'pop': lambda: pop(),
    'key': lambda: key_press(), 'glitch': lambda: glitch(), 'marker': lambda: marker(),
}

if __name__ == '__main__':
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'sfx')
    os.makedirs(out, exist_ok=True)
    for name, make in LIBRARY.items():
        y = norm(make(), 0.89)
        sf.write(os.path.join(out, name + '.wav'), y, SR, subtype='PCM_24')
        print(f'{name:14s} {len(y) / SR:4.1f}s')
