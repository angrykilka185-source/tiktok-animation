#!/usr/bin/env python3
"""A long version whose new paragraphs were voiced on their own: splice them into the old voice-over.

The old recording and where its lines are (the short version's alignment, its lines put in the order of the long
script), a new recording of only the new paragraphs (in script order), and voice-lines.json of the long version (a
line with `cut` has a second paragraph: the words after `cut`). Out comes one narration in script order — every old
line with the pause it had after it in the old recording, and where a line has a second paragraph: the old words, a
short pause, the new paragraph, then the old pause. The new paragraphs are brought to the old loudness. Then the
usual pipeline runs on the result
(align_tts.py with the long voice-lines.json, fit-voiceover.py).

usage: python3 scripts/splice-voice.py assets/fakty-1.mp3 assets/fakty-1-found.json new.mp3 \\
           src/x1/voice-lines.json assets/fakty-2.mp3
"""
import json
import os
import subprocess
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from align_tts import SR, align, read_wav  # noqa: E402

GAP = 0.45  # the pause between an old paragraph and its new one, s
TAIL = 0.12  # sound kept after a paragraph's last word (the word's decay), s
HEAD = 0.04  # and before its first word


def rms(x):
    x = x[np.abs(x) > 0.02]  # speech only, not the pauses
    return float(np.sqrt((x ** 2).mean())) if len(x) else 1.0


def main():
    old_mp3, old_found, new_mp3, lines_json, out = sys.argv[1:6]
    lines = json.load(open(lines_json, encoding='utf-8'))['lines']
    found = json.load(open(old_found, encoding='utf-8'))['lines']
    assert len(found) == len(lines), f'{len(found)} old lines found, the script has {len(lines)}'
    old = read_wav(old_mp3)
    new = read_wav(new_mp3)
    merged = [i for i, l in enumerate(lines) if l.get('cut')]
    texts = [' '.join(lines[i]['text'].replace('*', '').split()[lines[i]['cut']:]) for i in merged]
    print(f'{len(merged)} new paragraphs; aligning the new recording …')
    res = align(new_mp3, texts)
    paras = {i: res['lines'][k] for k, i in enumerate(merged)}
    for k, i in enumerate(merged):
        a, b = paras[i]
        print(f'  shot {lines[i]["shot"]:2d}: {a:7.2f}-{b:7.2f}  {texts[k][:50]}')
    gain = min(4.0, rms(old) / rms(new))
    print(f'new paragraphs ×{gain:.2f} to match the old loudness')
    sec = lambda t: int(round(t * SR))
    pieces = []
    for i, l in enumerate(lines):
        a, b = found[i]
        # the pause after a line is the one it has in the old recording (the script may be in another order now)
        nxt = min([st for st, _ in found if st > a + 0.01], default=len(old) / SR)
        if i not in paras:
            pieces.append(old[sec(a):sec(nxt)])  # the line and the pause after it, as recorded
            continue
        end = min(b + TAIL, nxt)
        pieces.append(old[sec(a):sec(end)])
        pieces.append(np.zeros(sec(GAP)))
        na, nb = paras[i]
        pieces.append(np.clip(new[sec(max(0.0, na - HEAD)):sec(nb + TAIL)] * gain, -1, 1))
        pieces.append(np.zeros(sec(max(0.3, nxt - end))))
    y = np.concatenate(pieces)
    pcm = (y * 32767).astype(np.int16).tobytes()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '192k', out], input=pcm, check=True)
    print(f'wrote {out}: {len(y) / SR:.1f} s')


if __name__ == '__main__':
    main()
