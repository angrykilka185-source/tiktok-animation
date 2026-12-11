#!/usr/bin/env python3
"""Our own phonk-style beat for the dance edit (everything synthesized, no samples).

Four-on-the-floor kick (the bodies land on every kick), claps on 2 and 4, open hats on the off-beats,
a distorted 808 with slides and a pitched 808-style cowbell riff. Structure in beats (120 BPM):
0-4 muffled intro with a riser, 4 drop (impact + crash), 4-20 full groove, 20-28 brighter part
(16th hats, cowbell an octave up, snare roll at the end), 28-32 full groove, then a clean stop.

  phonk.py OUT.wav [--rig RIG.json]   (tempo and section beats from the dance rig)
"""
import argparse, json, wave
import numpy as np
from scipy.signal import butter, sosfilt

SR = 44100
rng = np.random.default_rng(11)


def filt(x, kind, f, order=2):
    return sosfilt(butter(order, f, btype=kind, fs=SR, output='sos'), x)


def env_ad(n, a, d):
    t = np.arange(n) / SR
    return np.minimum(t / max(a, 1e-4), 1) * np.exp(-t / d)


def kick():
    t = np.arange(int(0.5 * SR)) / SR
    f = 44 + 150 * np.exp(-t / 0.025)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.24)
    click = filt(rng.standard_normal(len(t)), 'highpass', 3000) * np.exp(-t / 0.0025) * 0.35
    return np.tanh(2.2 * (body + click)) * 0.95


def clap():
    n = int(0.6 * SR); t = np.arange(n) / SR
    noise = filt(rng.standard_normal(n), 'bandpass', [900, 4200])
    e = np.zeros(n)
    for k, d in enumerate((0, 0.008, 0.017, 0.026)):
        e += (t >= d) * np.exp(-np.maximum(t - d, 0) / (0.005 if k < 3 else 0.16))
    tail = filt(rng.standard_normal(n), 'bandpass', [1500, 6000]) * np.exp(-t / 0.28) * 0.18   # room
    x = noise / np.abs(noise).max() * e + tail + np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.05) * 0.3
    return np.tanh(1.4 * x) * 0.6


def snare():
    n = int(0.25 * SR); t = np.arange(n) / SR
    x = filt(rng.standard_normal(n), 'bandpass', [1200, 7000]) * np.exp(-t / 0.06)
    x = x / np.abs(x).max() + np.sin(2 * np.pi * 210 * t) * np.exp(-t / 0.04) * 0.5
    return x * 0.45


def hat(open_=False):
    n = int((0.35 if open_ else 0.07) * SR); t = np.arange(n) / SR
    x = filt(rng.standard_normal(n), 'highpass', 8000 if not open_ else 6500, 4)
    return x / np.abs(x).max() * np.exp(-t / (0.11 if open_ else 0.016)) * (0.2 if open_ else 0.16)


def cowbell(f, dur=0.22):
    """808-style: two square waves (ratio ~1.48), band-passed, short decay."""
    n = int(dur * SR); t = np.arange(n) / SR
    sq = np.sign(np.sin(2 * np.pi * f * t)) + 0.8 * np.sign(np.sin(2 * np.pi * f * 1.483 * t))
    x = filt(sq, 'bandpass', [f * 0.9, min(f * 5, 9000)], 2)
    e = np.minimum(t / 0.001, 1) * (0.65 * np.exp(-t / 0.035) + 0.35 * np.exp(-t / 0.14))
    return x / np.abs(x).max() * e * 0.32


def bass808(notes, dur):
    """notes: list of (start_s, freq); the pitch slides into each new note; distorted sine."""
    n = int(dur * SR); t = np.arange(n) / SR
    f = np.full(n, notes[0][1], np.float64)
    env = np.zeros(n)
    for i, (st, fr) in enumerate(notes):
        a = int(st * SR)
        b = int(notes[i + 1][0] * SR) if i + 1 < len(notes) else n
        prev = notes[i - 1][1] if i else fr
        k = np.arange(b - a) / SR
        f[a:b] = fr + (prev - fr) * np.exp(-k / 0.03)          # glide
        env[a:b] = np.minimum(k / 0.004, 1) * np.exp(-k / 0.9)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) + 0.15 * np.sin(2 * ph)
    return np.tanh(3.0 * x) * env * 0.42


def riser(dur):
    n = int(dur * SR); t = np.arange(n) / SR
    x = rng.standard_normal(n)
    out = np.zeros(n)
    seg = 2048
    for i in range(0, n, seg):            # band-pass noise sweeping up
        p = i / n
        fc = 400 * (12000 / 400) ** p
        y = filt(x[max(0, i - 512):i + seg], 'bandpass', [fc * 0.7, min(fc * 1.4, 20000)])
        out[i:i + seg] = y[-len(out[i:i + seg]):]
    return out / np.abs(out).max() * (t / dur) ** 2 * 0.35


def impact():
    n = int(1.6 * SR); t = np.arange(n) / SR
    f = 32 + 90 * np.exp(-t / 0.08)
    boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.55)
    crash = filt(rng.standard_normal(n), 'highpass', 4000) * np.exp(-t / 0.7) * 0.25
    return np.tanh(1.8 * boom) * 0.8 + crash


def crash():
    n = int(1.8 * SR); t = np.arange(n) / SR
    return filt(rng.standard_normal(n), 'highpass', 4500) * np.exp(-t / 0.65) * 0.22


NOTE = {'C4': 261.63, 'D4': 293.66, 'Eb4': 311.13, 'F4': 349.23, 'G4': 392.0, 'A4': 440.0, 'Bb4': 466.16,
        'C5': 523.25, 'D5': 587.33, 'Eb5': 622.25, 'F5': 698.46, 'G5': 783.99}
# two-bar cowbell riff on a 16th grid (step, note)
RIFF = [(0, 'G4'), (3, 'D4'), (6, 'G4'), (8, 'F4'), (10, 'D4'), (12, 'C4'), (14, 'D4'),
        (16, 'G4'), (19, 'D4'), (22, 'Bb4'), (24, 'A4'), (26, 'F4'), (28, 'D4'), (30, 'C4')]
ROOTS = [49.0, 49.0, 38.89, 38.89, 43.65, 43.65, 36.71, 36.71]   # G, Eb, F, D (two bars each)


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('out'); ap.add_argument('--rig')
    a = ap.parse_args()
    rig = json.load(open(a.rig)) if a.rig else {}
    sec = rig.get('sections', {'drop': 4, 'b': 20, 'a2': 28, 'end': 32})
    beat = 60 / rig.get('bpm', 120); s16 = beat / 4
    DROP, B, A2, END = sec['drop'], sec['b'], sec['a2'], sec['end']
    n = int(END * beat * SR)
    L = np.zeros(n + 2 * SR); R = np.zeros(n + 2 * SR)
    kick_track = np.zeros_like(L)

    def put(x, at, g=1.0, pan=0.0, track=None):
        i = int(round(at * SR))
        m = len(x) if i + len(x) <= len(L) else len(L) - i
        if track is not None:
            track[i:i + m] += g * x[:m]
            return
        L[i:i + m] += g * x[:m] * (1 - max(pan, 0))
        R[i:i + m] += g * x[:m] * (1 + min(pan, 0))

    K, C, S, H, O = kick(), clap(), snare(), hat(), hat(True)
    intro = np.zeros_like(L)          # the intro is muffled (low-passed) afterwards
    for b in range(END):
        t = b * beat
        bar, pos = divmod(b, 4)
        full = b >= DROP
        bright = B <= b < A2
        if full:
            put(K, t, 1.0, track=kick_track)
            if pos in (1, 3):
                put(C, t, 0.9)
            put(O, t + beat / 2, 0.8, 0.15)
            for k in range(4 if bright else 2):
                put(H, t + k * (beat / (4 if bright else 2)), 0.8 if k % 2 == 0 else 0.55, -0.2)
        else:
            put(K, t, 0.45, track=intro)
            put(H, t + beat / 2, 0.6, track=intro)
    # snare roll into the last part, 32nds in the last beat
    for k in range(8):
        put(S, (A2 - 2) * beat + k * beat / 4, 0.35 + 0.08 * k)
    for k in range(8):
        put(S, (A2 - 1) * beat + k * beat / 8, 0.6 + 0.04 * k)
    # cowbell riff (an octave up in the bright part)
    for b2 in range(0, END, 8):
        for step, note in RIFF:
            t = b2 * beat + step * s16
            if t >= END * beat:
                continue
            b = t / beat
            f = NOTE[note] * (2 if B <= b < A2 else 1)
            x = cowbell(f)
            if b < DROP:
                put(x, t, 0.9, track=intro)
            else:
                put(x, t, 1.0, -0.25)
                put(x, t + 0.012, 0.6, 0.6)            # cheap width
    # 808: root on beat 1 of every bar, slides on the off-beats
    notes = []
    for bar in range(DROP // 4, END // 4):
        r = ROOTS[bar % len(ROOTS)]
        t0 = bar * 4 * beat - DROP * beat
        notes += [(t0, r), (t0 + 1.5 * beat, r), (t0 + 2.5 * beat, r * 1.5 if bar % 2 else r * 2), (t0 + 3.0 * beat, r)]
    put(bass808(notes, (END - DROP) * beat), DROP * beat, 0.8)
    # intro: muffled + riser into the drop, impact and crashes
    lp = filt(intro, 'lowpass', 700, 4)
    L += lp * 0.9; R += lp * 0.9
    put(riser(DROP * beat), 0.0, 1.0)
    put(impact(), DROP * beat, 1.0)
    for b in (B, A2):
        put(crash(), b * beat, 1.0, 0.3)
    # sidechain: everything ducks under the kick
    duck = np.ones_like(L)
    tt = np.arange(len(L)) / SR
    for b in range(DROP, END):
        k = tt - b * beat
        m = (k >= 0) & (k < beat)
        duck[m] = np.minimum(duck[m], 1 - 0.5 * np.exp(-k[m] / 0.11) * np.minimum(k[m] / 0.004, 1))
    L = L * duck + kick_track; R = R * duck + kick_track
    L, R = L[:n], R[:n]
    fade = int(0.006 * SR)
    for ch in (L, R):
        ch[:fade] *= np.linspace(0, 1, fade); ch[-fade:] *= np.linspace(1, 0, fade)
    peak = max(np.abs(L).max(), np.abs(R).max())
    st = np.stack([L, R], 1) / peak * 0.89
    with wave.open(a.out, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((st * 32767).astype(np.int16).tobytes())


if __name__ == '__main__':
    main()
