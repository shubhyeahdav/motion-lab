"""Instruments, effects and mixing tools for the synthesised soundtracks: the
same building blocks as make_premium_audio.py, as a module the Intro uses.
Nothing sampled, nothing licensed."""
import numpy as np
from scipy import signal

SR = 48000
rng = np.random.default_rng(7)

# ── building blocks ──
def T(d): return np.arange(int(d * SR)) / SR
def hz(m): return 440.0 * 2 ** ((m - 69) / 12)
def env(n, a=0.005, r=0.2, curve=2.0):
    e = np.ones(n); a = max(1, int(a * SR)); r = max(1, min(n, int(r * SR)))
    e[:a] = np.linspace(0, 1, a); e[-r:] *= np.linspace(1, 0, r) ** curve
    return e
def dec(d, k): return np.exp(-k * T(d))
def phase(f, n):
    f = np.broadcast_to(np.asarray(f, float), (n,)); return 2 * np.pi * np.cumsum(f) / SR
def sine(f, d): n = int(d * SR); return np.sin(phase(f, n))
def saw(f, d):
    n = int(d * SR); p = phase(f, n) / (2 * np.pi); return 2 * (p - np.floor(p + 0.5))
def square(f, d, duty=0.5):
    n = int(d * SR); p = (phase(f, n) / (2 * np.pi)) % 1; return np.where(p < duty, 1.0, -1.0)
def noise(d): return rng.uniform(-1, 1, int(d * SR))
def sos(kind, fc, order=2):
    fc = np.clip(fc, 20, SR / 2 - 200); return signal.butter(order, fc, kind, fs=SR, output='sos')
def lp(x, fc, order=2): return signal.sosfilt(sos('lowpass', fc, order), x)
def hp(x, fc, order=2): return signal.sosfilt(sos('highpass', fc, order), x)
def bp(x, lo, hi, order=2): return signal.sosfilt(signal.butter(order, [max(20, lo), min(SR / 2 - 200, hi)], 'bandpass', fs=SR, output='sos'), x)
def sweep_lp(x, f0, f1, block=256, curve=1.0):
    """A low-pass whose cutoff moves from f0 to f1 over the signal."""
    y = np.zeros_like(x); zi = None; n = len(x)
    for i in range(0, n, block):
        u = (i / max(1, n - 1)) ** curve; fc = f0 * (f1 / f0) ** u
        s = sos('lowpass', fc); zi = signal.sosfilt_zi(s) * 0 if zi is None or zi.shape != signal.sosfilt_zi(s).shape else zi
        y[i:i + block], zi = signal.sosfilt(s, x[i:i + block], zi=zi)
    return y
def stereo(x, pan=0.0, width=0.0):
    l = np.cos((pan + 1) * np.pi / 4); r = np.sin((pan + 1) * np.pi / 4)
    out = np.vstack([x * l, x * r]) * np.sqrt(2)
    if width:
        d = int(0.011 * SR); out[1] = (1 - width) * out[1] + width * np.concatenate([np.zeros(d), out[1][:-d]])
    return out
def place(bus, sig, t, gain=1.0, pan=0.0, width=0.0):
    if sig.ndim == 1: sig = stereo(sig, pan, width)
    i = int(round(t * SR))
    N = bus.shape[1]
    if i >= N: return
    j = min(N, i + sig.shape[1]); s0 = max(0, -i)
    bus[:, max(0, i):j] += sig[:, s0:j - i] * gain


# reverb: an impulse response of decaying, decorrelated noise
def ir(d=2.2, k=3.0, bright=6000):
    t = T(d); e = np.exp(-k * t)
    return np.vstack([lp(rng.normal(0, 1, len(t)) * e, bright), lp(rng.normal(0, 1, len(t)) * e, bright)]) * 0.06
IR_BIG, IR_ROOM = ir(2.6, 2.4), ir(1.0, 6.0, 4500)
def verb(x, impulse, mix=0.3):
    wet = np.vstack([signal.fftconvolve(x[0], impulse[0])[:x.shape[1]], signal.fftconvolve(x[1], impulse[1])[:x.shape[1]]])
    return x * (1 - mix) + wet * mix * 3


# ── instruments ──
def kick(punch=1.0, d=0.45):
    t = T(d); f = 48 + 110 * np.exp(-t * 32)
    body = np.sin(phase(f, len(t))) * np.exp(-t * (7 / punch))
    click = hp(noise(d), 2500) * np.exp(-t * 180) * 0.35
    return np.tanh((body + click) * 1.6) * 0.9
def snare(d=0.3, bright=1.0):
    t = T(d); tone = np.sin(phase(185, len(t))) * np.exp(-t * 22)
    nz = bp(noise(d), 1500, 9000) * np.exp(-t * (14 / bright))
    return tone * 0.5 + nz * 0.9
def clap(d=0.32):
    t = T(d); nz = bp(noise(d), 900, 6000); e = np.zeros(len(t))
    for o in (0, 0.011, 0.022): i = int(o * SR); e[i:] += np.exp(-T(d)[:len(t) - i] * 30)
    return nz * e * 0.6
def hat(d=0.05, open_=False):
    dd = 0.32 if open_ else d; t = T(dd)
    return hp(noise(dd), 7000) * np.exp(-t * (9 if open_ else 70)) * 0.35
def pad(notes, d, cutoff=1800, att=0.4, rel=0.8):
    x = sum(saw(hz(m) * (1 + det), d) for m in notes for det in (-0.004, 0.0, 0.0045)) / (3 * len(notes))
    return lp(x, cutoff, 2) * env(len(x), att, rel, 1.5)
def supersaw(notes, d, cutoff=5200):
    x = sum(saw(hz(m) * (1 + det), d) for m in notes for det in (-0.011, -0.005, 0.0, 0.006, 0.012)) / (5 * len(notes))
    return lp(x, cutoff, 2) * env(len(x), 0.004, min(d * 0.5, 0.25), 1.2)
def bass(m, d, cutoff=900):
    x = saw(hz(m), d) * 0.6 + sine(hz(m) / 2, d) * 0.7
    return lp(x, cutoff, 2) * env(len(x), 0.004, 0.08)
def pluck(m, d=0.35, bright=4000):
    t = T(d); x = square(hz(m), d, 0.3) * 0.5 + sine(hz(m) * 2, d) * 0.3
    return lp(x, bright, 2) * np.exp(-t * 9)
def bell(m, d=1.2):
    t = T(d); f = hz(m)
    return (np.sin(2 * np.pi * f * t) + 0.45 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 3) + 0.25 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 6)) * np.exp(-t * 3.2) * 0.5
def clank(d=0.5, pitch=1.0):
    t = T(d); x = sum(np.sin(2 * np.pi * f * pitch * t) * np.exp(-t * k) for f, k in ((320, 9), (547, 12), (1120, 16), (1830, 22)))
    return x * 0.25
def footstep(heavy=1.0, pitch=1.0):
    d = 0.32; t = T(d)
    thud = np.sin(phase(95 * pitch + 60 * np.exp(-t * 40), len(t))) * np.exp(-t * 22) * heavy
    return thud + clank(d, pitch * (1 + 0.04 * rng.uniform(-1, 1))) * 0.55 + hp(noise(d), 3000) * np.exp(-t * 80) * 0.15
def chirp(f0, f1, d, vib=0.0):
    t = T(d); f = f0 * (f1 / f0) ** (t / d) * (1 + vib * np.sin(2 * np.pi * 9 * t))
    return np.sin(phase(f, len(t))) * env(len(t), 0.01, 0.05)
def whoosh(d, f0=300, f1=6000, curve=1.0):
    x = noise(d); y = sweep_lp(x, f0, f1, curve=curve)
    return y * np.sin(np.pi * np.linspace(0, 1, len(y))) ** 1.3
def riser(d, f0=200, f1=1800):
    t = T(d); nz = sweep_lp(noise(d), 400, 9000, curve=2)
    tone = np.sin(phase(f0 * (f1 / f0) ** (t / d), len(t)))
    return (nz * 0.6 + tone * 0.25) * (t / d) ** 2


