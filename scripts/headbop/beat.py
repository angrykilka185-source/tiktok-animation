#!/usr/bin/env python3
"""A simple synthesized drum beat (kick on every beat) so the head bops land on the kick.

  beat.py OUT.wav [--bpm 120] [--seconds 16]
"""
import argparse, wave
import numpy as np

SR = 44100
rng = np.random.default_rng(7)


def biquad(x, b, a):
    y = np.zeros_like(x); x1 = x2 = y1 = y2 = 0.0
    b0, b1, b2 = b; a1, a2 = a
    for i in range(len(x)):
        v = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2
        x2, x1, y2, y1 = x1, x[i], y1, v
        y[i] = v
    return y


def bandpass(x, f, q):
    w = 2 * np.pi * f / SR; al = np.sin(w) / (2 * q); a0 = 1 + al
    return biquad(x, (al / a0, 0, -al / a0), (-2 * np.cos(w) / a0, (1 - al) / a0))


def highpass(x, f, q=0.7):
    w = 2 * np.pi * f / SR; al = np.sin(w) / (2 * q); a0 = 1 + al; c = np.cos(w)
    return biquad(x, ((1 + c) / 2 / a0, -(1 + c) / a0, (1 + c) / 2 / a0), (-2 * c / a0, (1 - al) / a0))


def kick():
    t = np.arange(int(0.45 * SR)) / SR
    f = 46 + 120 * np.exp(-t / 0.028)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.2)
    click = highpass(rng.standard_normal(len(t)), 2500) * np.exp(-t / 0.002) * 0.3
    return np.tanh(1.6 * (body + click)) * 0.9


def clap():
    t = np.arange(int(0.35 * SR)) / SR
    n = bandpass(rng.standard_normal(len(t)), 1600, 0.9)
    env = np.zeros_like(t)
    for k, d in enumerate((0, 0.009, 0.018)):
        env += (t >= d) * np.exp(-np.maximum(t - d, 0) / (0.006 if k < 2 else 0.13))
    body = np.sin(2 * np.pi * 185 * t) * np.exp(-t / 0.06) * 0.35
    return (n / np.abs(n).max() * env + body) * 0.55


def hat(open_=False):
    t = np.arange(int((0.3 if open_ else 0.08) * SR)) / SR
    n = highpass(rng.standard_normal(len(t)), 7500)
    return n / np.abs(n).max() * np.exp(-t / (0.12 if open_ else 0.018)) * (0.22 if open_ else 0.18)


def bass(freq, dur):
    t = np.arange(int(dur * SR)) / SR
    env = np.minimum(t / 0.008, 1) * np.exp(-t / (dur * 0.6))
    x = np.sin(2 * np.pi * freq * t) + 0.25 * np.sin(4 * np.pi * freq * t)
    return np.tanh(1.8 * x) * env * 0.45


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('out')
    ap.add_argument('--bpm', type=float, default=120); ap.add_argument('--seconds', type=float, default=16)
    a = ap.parse_args()
    beat = 60 / a.bpm; n = int(a.seconds * SR)
    mix = np.zeros(n + SR)
    def put(x, at, g=1.0):
        i = int(round(at * SR)); mix[i:i + len(x)] += g * x[:len(mix) - i]
    K, C, H, O = kick(), clap(), hat(), hat(True)
    roots = [55.0, 55.0, 43.65, 43.65, 65.41, 65.41, 49.0, 49.0]   # A, F, C, G (two bars each)
    beats = int(round(a.seconds / beat))
    for b in range(beats):
        t = b * beat; bar, pos = divmod(b, 4)
        put(K, t)
        if pos in (1, 3): put(C, t)
        put(H, t + beat / 2)
        put(H, t + beat * 0.75, 0.5)
        if pos == 3 and bar % 2 == 1: put(O, t + beat / 2)
        put(bass(roots[bar % len(roots)], beat * 0.45), t + beat / 2)
    mix = mix[:n]
    fade = int(0.004 * SR); mix[:fade] *= np.linspace(0, 1, fade)
    mix = mix / np.abs(mix).max() * 0.89
    st = np.stack([mix, mix], 1)
    with wave.open(a.out, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((st * 32767).astype(np.int16).tobytes())


if __name__ == '__main__':
    main()
