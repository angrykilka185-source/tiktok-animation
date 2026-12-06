#!/usr/bin/env python3
"""Shorten the silent holds between voice lines in the final cut.

fit-voiceover.py lays the picture out on the voice; a line with "holdAfter" keeps a beat of silence after it so the
action can play out. This step squeezes every such silence (any gap between the end of one line's speech and the
start of the next one's longer than --pause) in the time remap only: the picture of the hold is played faster (a quick
speed ramp), while everything spoken stays 1:1, so the scenes, the words they are timed on, the voice-timings and
the shot lengths are untouched. Run it after fit-voiceover.py (which rewrites edit.json); running it again is safe:
the remap from the fit is kept in edit.json under "base" and the squeeze is always applied to that.

usage: python3 scripts/tighten-pauses.py --part z7 [--pause 0.4]
"""
import json
import os
import subprocess
import sys

import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FPS = 30
PART = sys.argv[sys.argv.index('--part') + 1]
PAUSE = float(sys.argv[sys.argv.index('--pause') + 1]) if '--pause' in sys.argv else 0.4
KEEP_AFTER = 0.12  # the end of the speech plays at normal speed this long before the ramp (s)
KEEP_BEFORE = 0.08  # and the picture is back to normal speed this long before the next line (s)
SILENCE_DB = -42.0

LINES = os.path.join(ROOT, f'src/{PART}/voice-lines.json')
TIMINGS = os.path.join(ROOT, f'src/{PART}/voice-timings.json')
EDIT = os.path.join(ROOT, f'src/{PART}/edit.json')
CLIPS = os.path.join(ROOT, f'public/voice-{PART}')


def speech_span(path, hop=0.01):
    """(first, last) second of the clip that is louder than SILENCE_DB."""
    pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
    h = int(16000 * hop)
    k = len(x) // h
    e = 10 * np.log10((x[:k * h].reshape(k, h) ** 2).mean(1) + 1e-10)
    on = np.nonzero(e > SILENCE_DB)[0]
    return on[0] * hop, (on[-1] + 1) * hop


def piecewise(points):
    """a function through the (x, y) points, straight lines between them and 1:1 after the last one"""
    def f(x):
        for (a, b), (c, d) in zip(points, points[1:]):
            if x <= c:
                return b + (x - a) * (d - b) / (c - a)
        return points[-1][1] + x - points[-1][0]
    return f


def main():
    cfg = json.load(open(LINES, encoding='utf-8'))
    lines = cfg['lines'] if isinstance(cfg, dict) else cfg
    timings = json.load(open(TIMINGS, encoding='utf-8'))['lines']
    edit = json.load(open(EDIT, encoding='utf-8'))
    base = edit.get('base') or {'anchors': edit['anchors'], 'total': edit['total']}
    base_fwd = piecewise([tuple(a) for a in base['anchors']])

    # where the speech of every line starts and ends, in the authored (old) frames the scenes are timed on
    spoken = []
    for l in lines:
        t = timings.get(l['id'])
        clip = os.path.join(CLIPS, l['id'] + '.mp3')
        if not t or not os.path.exists(clip):
            continue
        s0, s1 = speech_span(clip)
        spoken.append({'id': l['id'], 'at': t['at'], 'from': t['at'] + s0 * FPS, 'to': t['at'] + s1 * FPS})
    spoken.sort(key=lambda x: x['from'])

    # the holds to squeeze: [a, b] in old frames → new length
    zones = []
    for cur, nxt in zip(spoken, spoken[1:]):
        gap = (nxt['from'] - cur['to']) / FPS
        if gap <= PAUSE + 0.05:
            continue
        a = cur['to'] + KEEP_AFTER * FPS
        b = min(nxt['from'] - KEEP_BEFORE * FPS, nxt['at'])  # the next clip starts outside the ramp
        new_len = max(1.0, PAUSE * FPS - (a - cur['to']) - (nxt['from'] - b))
        if b - a > new_len + 1:
            zones.append({'after': cur['id'], 'gap': round(gap, 2), 'old': [round(a, 2), round(b, 2)], 'len': round(new_len, 2)})

    # the squeeze works on the fit's new frames: C(x) for x = base_fwd(old)
    cuts = [(base_fwd(z['old'][0]), base_fwd(z['old'][1]), z['len']) for z in zones]

    def squeeze(x):
        shift = 0.0
        for a, b, n in cuts:
            if x <= a:
                break
            if x < b:
                return x - shift - (x - a) + (x - a) * n / (b - a)
            shift += (b - a) - n
        return x - shift

    old_pts = sorted({a[0] for a in base['anchors']} | {z['old'][0] for z in zones} | {z['old'][1] for z in zones})
    anchors = [[round(o, 2), round(squeeze(base_fwd(o)), 2)] for o in old_pts]
    total = round(squeeze(base['total']))
    json.dump({'anchors': anchors, 'total': total, 'base': base, 'tight': {'pause': PAUSE, 'zones': zones}},
              open(EDIT, 'w', encoding='utf-8'), indent=1)
    saved = (base['total'] - total) / FPS
    for z in zones:
        print(f"  after {z['after']}: {z['gap']:.2f}s of silence → {PAUSE:.2f}s "
              f"(picture {(z['old'][1] - z['old'][0]) / z['len']:.1f}x for {z['len'] / FPS:.2f}s)")
    print(f'{len(zones)} holds squeezed: {base["total"] / FPS:.1f}s → {total / FPS:.1f}s (−{saved:.1f}s)')


if __name__ == '__main__':
    main()
