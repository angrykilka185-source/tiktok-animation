#!/usr/bin/env python3
"""Headbop: heads on a still photo bob to the beat, like TikTok "headbop" edits.

Each head has a core polygon (moves rigidly) and a free polygon (where the picture may
stretch: background, neck). Outside the free zones nothing moves, so arms and shirts stay
put. Between core and free edge the weight falls off smoothly (harmonic interpolation),
and every frame the photo is warped by weight * (rigid head motion).

Per head (config JSON, photo pixel coordinates):
  pivot            point the head turns around (degrees: + is clockwise on screen)
  bop {rot,dx,dy}  motion at the middle of every beat; on the beat the head is back in place
  sway {rot,dx,dy} slow sine over 4 beats
  lag              hair follows a fraction of a beat later
  rigid            also paste the head as a sharp cut-out (no smear where it touches an arm)
  front            false: the cut-out goes behind the shirt/arm (clipped by the free zone)
  band             width of the stretch zone inside the head where it touches the body
  amp_max          cap for --amp on this head (warp-only heads smear when pushed too far)

  headbop.py CONFIG PHOTO OUT.mp4 [--seconds 16] [--fps 30] [--audio beat.wav]
  headbop.py CONFIG PHOTO --stills OUTDIR --frames 0,4,8   (check single frames)
"""
import argparse, json, math, os, subprocess, sys
import numpy as np, cv2
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import spsolve


def polys(shape, plist):
    m = np.zeros(shape, np.uint8)
    for pts in plist:
        cv2.fillPoly(m, [np.round(np.array(pts, np.float64)).astype(np.int32)], 1)
    return m


def harmonic(free, core, scale=0.5):
    """W = 1 on core, 0 outside free, Laplace equation in between (solved at `scale`)."""
    h, w = free.shape
    sw, sh = max(2, int(round(w * scale))), max(2, int(round(h * scale)))
    fa = cv2.resize(free.astype(np.float32), (sw, sh), interpolation=cv2.INTER_AREA)
    ca = cv2.resize(core.astype(np.float32), (sw, sh), interpolation=cv2.INTER_AREA)
    fs, cs = fa > 0.999, (ca > 0.5) & (fa > 0.999)
    unk = fs & ~cs
    idx = -np.ones((sh, sw), np.int64)
    ys, xs = np.nonzero(unk)
    idx[ys, xs] = np.arange(len(ys))
    rows, cols, vals = [np.arange(len(ys))], [np.arange(len(ys))], [np.full(len(ys), 4.0)]
    rhs = np.zeros(len(ys))
    for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
        ny, nx = ys + dy, xs + dx
        ok = (ny >= 0) & (ny < sh) & (nx >= 0) & (nx < sw)
        nyc, nxc = np.clip(ny, 0, sh - 1), np.clip(nx, 0, sw - 1)
        nb_unk = ok & unk[nyc, nxc]
        rows.append(np.nonzero(nb_unk)[0]); cols.append(idx[nyc, nxc][nb_unk]); vals.append(-np.ones(nb_unk.sum()))
        rhs += (ok & cs[nyc, nxc]).astype(np.float64)
    A = coo_matrix((np.concatenate(vals), (np.concatenate(rows), np.concatenate(cols))), shape=(len(ys), len(ys))).tocsr()
    sol = spsolve(A, rhs)
    Ws = cs.astype(np.float32)
    Ws[ys, xs] = sol
    W = cv2.resize(Ws, (w, h), interpolation=cv2.INTER_CUBIC)
    # exact zero at the free edge, exact one deep in the core
    dist = cv2.distanceTransform(free, cv2.DIST_L2, 5)
    W = cv2.GaussianBlur(np.clip(W, 0, 1), (0, 0), 1.5)
    W *= np.clip(dist / 4.0, 0, 1)
    return np.clip(W, 0, 1).astype(np.float32)


def bop_shape(x, peak=0.55):
    """0 on the beat, 1 at `peak` of the beat, smooth both ways (like the reference)."""
    x = x % 1.0
    up = (1 - np.cos(np.pi * np.minimum(x / peak, 1))) / 2
    down = (1 + np.cos(np.pi * np.clip((x - peak) / (1 - peak), 0, 1))) / 2
    return np.where(x < peak, up, down)


def head_params(head, t, beat):
    t = t - head.get('lag', 0) * beat
    b = float(bop_shape(t / beat))
    s = math.sin(2 * math.pi * t / (4 * beat) + head.get('sway', {}).get('phase', 0))
    bp, sw = head.get('bop', {}), head.get('sway', {})
    rot = bp.get('rot', 0) * b + sw.get('rot', 0) * s
    dx = bp.get('dx', 0) * b + sw.get('dx', 0) * s
    dy = bp.get('dy', 0) * b + sw.get('dy', 0) * s
    return rot, dx, dy


class Warper:
    def __init__(self, cfg, img):
        self.img = img
        H, W = img.shape[:2]
        frees = [polys((H, W), h['free']) for h in cfg['heads']]
        allfree = np.maximum.reduce(frees)
        ys, xs = np.nonzero(allfree)
        pad = 8
        self.x0, self.y0 = int(max(0, xs.min() - pad)), int(max(0, ys.min() - pad))
        self.x1, self.y1 = int(min(W, xs.max() + pad + 1)), int(min(H, ys.max() + pad + 1))
        sl = (slice(self.y0, self.y1), slice(self.x0, self.x1))
        self.heads = []
        for h, free in zip(cfg['heads'], frees):
            band = int(h.get('band', cfg.get('band', 14)))
            k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * band + 1, 2 * band + 1))
            poly = polys((H, W), h['core'])
            Wm = harmonic(free[sl].copy(), (poly & cv2.erode(free, k))[sl].copy())
            # rigid heads are also pasted as a cut-out layer: sharp edges where they touch an arm
            # the cut-out never takes pixels from outside the free zone (no slivers of shirt or arm)
            cut = poly & cv2.erode(free, np.ones((3, 3), np.uint8))
            alpha = cv2.GaussianBlur(cut.astype(np.float32), (0, 0), h.get('feather', 1.2)) if h.get('rigid') else None
            # a head behind the body (front: false) is clipped by its free zone, so the shirt and arm stay on top
            clip = None if h.get('front', True) else cv2.GaussianBlur(free[sl].astype(np.float32), (0, 0), 0.8)[..., None]
            self.heads.append((h, Wm, alpha, clip))
        gy, gx = np.mgrid[self.y0:self.y1, self.x0:self.x1].astype(np.float32)
        self.qx, self.qy = gx, gy

    def motions(self, t, beat, amp=1.0):
        """Rigid motion of every head at time t: (weights, cos, sin, pivot x, y, dx, dy, cut-out alpha, clip)."""
        mots = []
        for h, Wm, alpha, clip in self.heads:
            rot, dx, dy = head_params(h, t, beat)
            k = min(amp, h.get('amp_max', amp))   # a warp-only head stretches its neighbourhood: cap it
            a = math.radians(rot * k)
            mots.append((Wm, math.cos(a), math.sin(a), h['pivot'][0], h['pivot'][1], dx * k, dy * k, alpha, clip))
        return mots

    def inverse(self, mots):
        """Where every pixel of the ROI takes its colour from (fixed-point inversion of the warp)."""
        qx, qy = self.qx, self.qy
        px, py = qx.copy(), qy.copy()
        for _ in range(4):
            ux = np.zeros_like(qx); uy = np.zeros_like(qy)
            for Wm, c, s, cx, cy, dx, dy, _, _ in mots:
                w = cv2.remap(Wm, px - self.x0, py - self.y0, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
                rx, ry = px - cx, py - cy
                ux += w * (c * rx - s * ry + cx + dx - px)
                uy += w * (s * rx + c * ry + cy + dy - py)
            px, py = (qx - ux).astype(np.float32), (qy - uy).astype(np.float32)
        return px, py

    def frame(self, t, beat, amp=1.0):
        qx, qy = self.qx, self.qy
        mots = self.motions(t, beat, amp)
        px, py = self.inverse(mots)
        roi = cv2.remap(self.img, px, py, cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REFLECT).astype(np.float32)
        for Wm, c, s, cx, cy, dx, dy, alpha, clip in mots:
            if alpha is None:
                continue
            # inverse of the rigid motion: p = R^-1 (q - c - d) + c
            rx, ry = qx - cx - dx, qy - cy - dy
            hx = (c * rx + s * ry + cx).astype(np.float32)
            hy = (-s * rx + c * ry + cy).astype(np.float32)
            head = cv2.remap(self.img, hx, hy, cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REFLECT).astype(np.float32)
            al = cv2.remap(alpha, hx, hy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)[..., None]
            if clip is not None:
                al = al * clip
            roi = head * al + roi * (1 - al)
        out = self.img.copy()
        out[self.y0:self.y1, self.x0:self.x1] = np.clip(roi + 0.5, 0, 255).astype(np.uint8)
        return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('config'); ap.add_argument('photo'); ap.add_argument('out', nargs='?')
    ap.add_argument('--seconds', type=float, default=16); ap.add_argument('--fps', type=int, default=30)
    ap.add_argument('--bpm', type=float); ap.add_argument('--amp', type=float, default=1.0)
    ap.add_argument('--audio'); ap.add_argument('--crf', type=int, default=16)
    ap.add_argument('--stills'); ap.add_argument('--frames', default='0,4,8,12')
    ap.add_argument('--weights')
    a = ap.parse_args()
    cfg = json.load(open(a.config))
    img = cv2.imread(a.photo)
    beat = 60.0 / (a.bpm or cfg.get('bpm', 120))
    wp = Warper(cfg, img)
    if a.weights:
        vis = img.copy().astype(np.float32)
        for (h, Wm, _, _), col in zip(wp.heads, ((0, 0, 255), (255, 0, 255), (255, 128, 0))):
            roi = vis[wp.y0:wp.y1, wp.x0:wp.x1]
            roi[:] = roi * (1 - 0.6 * Wm[..., None]) + np.array(col, np.float32) * 0.6 * Wm[..., None]
        cv2.imwrite(a.weights, vis.astype(np.uint8))
    if a.stills:
        os.makedirs(a.stills, exist_ok=True)
        for f in map(int, a.frames.split(',')):
            cv2.imwrite(os.path.join(a.stills, 'f%04d.png' % f), wp.frame(f / a.fps, beat, a.amp))
        return
    if not a.out:
        return
    H, W = img.shape[:2]
    n = int(round(a.seconds * a.fps))
    cmd = ['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', '%dx%d' % (W, H), '-r', str(a.fps), '-i', '-']
    if a.audio:
        cmd += ['-i', a.audio, '-c:a', 'aac', '-b:a', '192k', '-shortest']
    cmd += ['-c:v', 'libx264', '-preset', 'slow', '-crf', str(a.crf), '-pix_fmt', 'yuv420p', '-movflags', '+faststart', a.out]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for f in range(n):
        p.stdin.write(wp.frame(f / a.fps, beat, a.amp).tobytes())
        if f % 60 == 0:
            print('frame', f, '/', n, file=sys.stderr)
    p.stdin.close(); sys.exit(p.wait())


if __name__ == '__main__':
    main()
