#!/usr/bin/env python3
"""Dance edit from one photo: bodies bounce and sway to the beat, heads bop, the camera hits on the kick.

The players are a cut-out layer (matte.py: alpha, foreground colours, background plate). The layer is
bent like a puppet: a few rigid "handles" (feet, hips, upper body, joined hands) each get a motion every
frame, and the rest of the body (legs, waist, arms) follows smoothly (harmonic weights inside the
silhouette). The feet stay planted, so the legs squash and stretch as the hips go down and up.
On top of that the heads nod like headbop.py (same head polygons). Their motion in the dance comes from
"head_moves" in the rig: a small turn about the neck on the kick, so a head never slides off its neck.
With "camera": true the camera also zooms, shakes and flashes on the beat; "camera": false (or --nocam)
gives a still frame without any effects.

  dance.py RIG.json MATTE_DIR OUT.mp4 [--audio beat.wav]
  dance.py RIG.json MATTE_DIR --stills OUTDIR --frames 0,30,60   (check single frames)
  dance.py RIG.json MATTE_DIR --weights weights.png              (which handle moves what)

With moves.steady the groove is the same from the first to the last frame, and moves.shape "smooth" with
moves.bow gives a soft forward/back rock of the upper body on every kick instead of the knee bounce.
Otherwise the timeline (beats, 120 BPM = 0.5 s per beat) is 0-4 intro (heads, plus a gentle groove at
moves.intro), 4 drop, 4-20 groove A
(down on every kick, lean left/right), 20-28 groove B (double-time bounce, slow lean; with the camera
on, a close-up of the heads), 28-32 groove A again, the last beat calms down to the intro level so the
loop starts clean.
"""
import argparse, json, math, os, subprocess, sys
import numpy as np, cv2
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import splu
from scipy.ndimage import distance_transform_edt

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from headbop import Warper, polys, bop_shape  # noqa: E402


# ---------------------------------------------------------------- weights
def handle_weights(domain, handles, scale):
    """Harmonic weights inside the silhouette: 1 on a handle, 0 on the others, smooth in between.
    Pixels outside the silhouette get the weights of the nearest body pixel."""
    H, W = domain.shape
    sw, sh = int(round(W * scale)), int(round(H * scale))
    D = cv2.resize(domain.astype(np.float32), (sw, sh), interpolation=cv2.INTER_AREA) > 0.5
    K = len(handles)
    L = np.zeros((sh, sw), np.int32)
    for k, h in enumerate(handles):
        m = cv2.resize(polys((H, W), h['poly']).astype(np.float32), (sw, sh), interpolation=cv2.INTER_AREA) > 0.5
        L[m & D & (L == 0)] = k + 1
    static = next(k for k, h in enumerate(handles) if h.get('static')) + 1
    n, comp = cv2.connectedComponents(D.astype(np.uint8), connectivity=4)
    for c in range(1, n):          # specks without a handle stay where they are
        m = comp == c
        if not (L[m] > 0).any():
            L[m] = static
    unk = D & (L == 0)
    ui = np.nonzero(unk)
    N = len(ui[0])
    idx = -np.ones((sh, sw), np.int64)
    idx[ui] = np.arange(N)
    rows, cols, vals = [], [], []
    B = np.zeros((N, K))
    diag = np.zeros(N)
    for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
        ny, nx = ui[0] + dy, ui[1] + dx
        ok = (ny >= 0) & (ny < sh) & (nx >= 0) & (nx < sw)
        i = np.nonzero(ok)[0]
        ny, nx = ny[ok], nx[ok]
        ind = D[ny, nx]
        i, ny, nx = i[ind], ny[ind], nx[ind]
        diag[i] += 1
        j = idx[ny, nx]
        un = j >= 0
        rows.append(i[un]); cols.append(j[un]); vals.append(-np.ones(un.sum()))
        np.add.at(B, (i[~un], L[ny[~un], nx[~un]] - 1), 1)
    A = coo_matrix((np.concatenate(vals + [diag]),
                    (np.concatenate(rows + [np.arange(N)]), np.concatenate(cols + [np.arange(N)]))),
                   shape=(N, N)).tocsc()
    X = splu(A).solve(B) if N else np.zeros((0, K))
    Ws = np.zeros((K, sh, sw), np.float32)
    for k in range(K):
        Ws[k] = (L == k + 1)
        Ws[k][ui] = X[:, k]
    _, (iy, ix) = distance_transform_edt(~D, return_indices=True)
    Ws = Ws[:, iy, ix]
    Ws /= np.maximum(Ws.sum(0, keepdims=True), 1e-6)
    return Ws


# ---------------------------------------------------------------- motion
HEAD_MOTION_KEYS = ('pivot', 'bop', 'sway', 'lag', 'amp_max')


def with_head_moves(heads, moves):
    """Dance motion of the heads over the headbop config: pivot, bop, sway, lag, amp_max from
    rig["head_moves"][name] replace the headbop values ("sway": {} switches the sway off).
    The polygons stay the same."""
    out = dict(heads)
    out['heads'] = []
    for h in heads['heads']:
        h = dict(h)
        for k, v in moves.get(h['name'], {}).items():
            if k not in HEAD_MOTION_KEYS:
                raise ValueError('head_moves.%s: unknown key %s' % (h['name'], k))
            h[k] = v
        out['heads'].append(h)
    return out


def smooth(x):
    x = np.clip(x, 0.0, 1.0)
    return x * x * (3 - 2 * x)


def bounce(b):
    """1 on the beat (lowest point, sharp landing like a ball), 0 half way between beats."""
    return 1 - abs(math.sin(math.pi * b)) ** 0.85


def window(b, b0, b1, rin=0.15, rout=0.25):
    """1 inside [b0, b1), quick ramps (in beats) on both sides."""
    return float(smooth((b - (b0 - rin)) / rin) * (1 - smooth((b - (b1 - rout)) / rout)))


class Show:
    """All time functions of the edit (b = time in beats)."""

    def __init__(self, cfg, camera=True):
        self.use_camera = camera
        m = cfg.get('moves', {})
        self.dip = m.get('dip', 24.0)            # px the hips go down on the kick
        self.lean = m.get('lean', 2.4)           # degrees the upper body leans left/right
        self.hips = m.get('hips', 7.0)           # px the hips shift opposite to the lean
        self.pump = m.get('pump', 9.0)           # px the joined hands push up on the kick
        self.accent = m.get('accent', 1.0)       # first beat of every bar goes deeper
        self.lean_b = m.get('lean_b', 1.35)      # slow lean of groove B, relative to lean
        self.intro = m.get('intro', 0.0)         # groove level before the drop and on the last beat (0..1)
        self.bow = m.get('bow', 0.0) / 100.0     # forward bow on the kick: the upper body shortens by this share
        self.steady = m.get('steady', False)     # one groove level from the first to the last frame (no parts)
        self.shape = m.get('shape', 'bounce')    # 'bounce': sharp landing on the kick, 'smooth': soft rock
        if self.shape not in ('bounce', 'smooth'):
            raise ValueError('moves.shape must be "bounce" or "smooth"')
        self.sections = cfg.get('sections', {'drop': 4, 'b': 20, 'a2': 28, 'end': 32})
        self.head_scale = cfg.get('head_amp', 1.0)   # scales every head motion (same in all parts)

    def env(self, b):
        if self.steady:
            return 1.0, 0.0
        s = self.sections
        a = window(b, s['drop'], s['b'], 0.15, 0.25) + window(b, s['a2'], s['end'] - 0.75, 0.25, 0.75)
        # a gentle groove before the drop; the end calms down to the same level, so the loop is seamless
        a += self.intro * (1 - smooth((b - (s['drop'] - 0.15)) / 0.15))
        a += self.intro * smooth((b - (s['end'] - 1.5)) / 0.75)
        bb = window(b, s['b'], s['a2'], 0.25, 0.25)
        return a, bb

    def body(self, b):
        """Hip dip (px), lean (degrees), hip shift (px), hands pump (px), forward bow (share)."""
        a, bb = self.env(b)
        bar_pos = (round(b) % 4 == 0)
        pulse = bounce(b) if self.shape == 'bounce' else 0.5 + 0.5 * math.cos(2 * math.pi * b)
        down = a * pulse * (self.accent if bar_pos else 1.0) + bb * 0.65 * bounce(2 * b)
        side = a * math.cos(math.pi * b) + bb * self.lean_b * math.cos(math.pi * b / 2)
        return self.dip * down, self.lean * side, -self.hips * side, -self.pump * down, self.bow * a * pulse

    def head_amp(self, b):
        # constant on purpose: a head that turns more than its neck allows looks like it comes off
        return self.head_scale

    def camera(self, b, fps_beat):
        if not self.use_camera:
            return dict(zoom=1.0, cx=540, cy=960, sx=0, sy=0, roll=0, flash=0, punch=0, off=True)
        s = self.sections
        a, bb = self.env(b)
        intro = smooth(b / s['drop'])
        end = smooth((b - (s['end'] - 1)) / 1.0)
        zoom = 1.0 + 0.07 * intro
        zoom += 0.15 * window(b, s['b'], s['a2'], 0.25, 0.25)
        zoom -= 0.07 * end
        close = window(b, s['b'], s['a2'], 0.25, 0.25)
        cx = 540 + 45 * close
        cy = 1000 - 240 * close
        # kick punches: fast in, quick decay
        punch = 0.0
        bi = math.floor(b)
        for k in (bi, bi - 1):
            if k < s['drop'] or k >= s['end']:
                continue
            tau = b - k
            amp = 0.035 if k % 4 else 0.07
            if k == s['drop']:
                amp = 0.12
            if s['b'] <= k < s['a2']:
                amp *= 0.8
            punch += amp * (1 - math.exp(-tau / 0.03)) * math.exp(-tau / 0.22)
        zoom *= 1 + punch * (1 - end)
        # shake and roll on the big hits
        sx = sy = roll = flash = 0.0
        for hb in (s['drop'], s['b'], s['a2']):
            tau = b - hb
            if tau < 0:
                continue
            e = math.exp(-tau / 0.7)
            sx += 14 * e * math.sin(tau * 23.0 + 1.3) * math.sin(tau * 7.1)
            sy += 11 * e * math.sin(tau * 19.0 + 0.4)
            roll += 1.8 * e * math.sin(tau * 9.0)
            flash += 0.5 * math.exp(-tau / 0.14)
        if s['drop'] < b < s['end'] and bi % 4 == 0 and bi not in (s['b'], s['a2']):
            flash += 0.12 * math.exp(-(b - bi) / 0.15)
        roll += 1.1 * bb * math.sin(math.pi * b / 2)
        return dict(zoom=zoom, cx=cx, cy=cy, sx=sx, sy=sy, roll=roll, flash=min(flash, 0.6), punch=punch)

    @staticmethod
    def contain(cam, W, H):
        """Keep the view inside the photo: enough zoom for the roll and shake, centre clamped."""
        th = abs(math.radians(cam['roll']))
        need = max(math.cos(th) + (H / W) * math.sin(th), math.cos(th) + (W / H) * math.sin(th))
        z = max(cam['zoom'], need + 2 * max(abs(cam['sx']) / W, abs(cam['sy']) / H))
        # half size of the rotated view in scene units (plus the shake)
        hw = (W / 2 * math.cos(th) + H / 2 * math.sin(th) + abs(cam['sx'])) / z
        hh = (H / 2 * math.cos(th) + W / 2 * math.sin(th) + abs(cam['sy'])) / z
        cam['zoom'] = z
        cam['cx'] = min(max(cam['cx'], hw), W - hw) if hw < W / 2 else W / 2
        cam['cy'] = min(max(cam['cy'], hh), H - hh) if hh < H / 2 else H / 2
        return cam


def rot_about(deg, px, py, tx=0.0, ty=0.0):
    a = math.radians(deg)
    c, s = math.cos(a), math.sin(a)
    return np.array([[c, -s, px - c * px + s * py + tx], [s, c, py - s * px - c * py + ty]], np.float64)


def compose(a, b):
    """2x3 affine a after b."""
    return np.hstack([a[:, :2] @ b[:, :2], a[:, :2] @ b[:, 2:] + a[:, 2:]])


# ---------------------------------------------------------------- renderer
class Dance:
    def __init__(self, rig, mdir, scale=0.5, camera=True):
        self.rig = rig
        self.F = cv2.imread(os.path.join(mdir, 'fg.png'))
        self.A = cv2.imread(os.path.join(mdir, 'alpha.png'), 0).astype(np.float32) / 255
        self.BG = cv2.imread(os.path.join(mdir, 'bg.png'))
        H, W = self.A.shape
        self.H, self.W = H, W
        heads = rig['heads']
        if isinstance(heads, str):
            heads = json.load(open(os.path.join(rig['_dir'], heads)))
        heads = with_head_moves(heads, rig.get('head_moves', {}))
        self.heads_cfg = heads
        self.warper = Warper(heads, self.F)
        dom = cv2.dilate((self.A > rig.get('domain_alpha', 0.05)).astype(np.uint8), np.ones((5, 5), np.uint8))
        self.handles = rig['handles']
        self.scale = scale
        self.Ws = handle_weights(dom, self.handles, scale)
        sh, sw = self.Ws.shape[1:]
        gy, gx = np.mgrid[0:sh, 0:sw].astype(np.float32)
        self.hx = (gx + 0.5) / scale - 0.5          # full-res position of every weight sample
        self.hy = (gy + 0.5) / scale - 0.5
        oy, ox = np.mgrid[0:H, 0:W].astype(np.float32)
        self.ox, self.oy = ox, oy
        self.show = Show(rig, camera)
        self.beat = 60.0 / rig.get('bpm', 120)
        # rest boxes of the rigid heads (to limit their work per frame)
        self.head_boxes = []
        for h in heads['heads']:
            pts = np.concatenate([np.array(p, np.float32) for p in h['core']])
            self.head_boxes.append((pts[:, 0].min() - 30, pts[:, 1].min() - 30, pts[:, 0].max() + 30, pts[:, 1].max() + 30))
        vy = (oy - H / 2) / (H / 2); vx = (ox - W / 2) / (W / 2)
        self.vignette = (1 - 0.22 * np.clip(vx * vx * 0.6 + vy * vy * 0.5, 0, 1) ** 1.5)[..., None].astype(np.float32)

    def transforms(self, b):
        dip, lean, hip, pump, bow = self.show.body(b)
        d = self.rig['dancers']
        M = {}
        for name, dd in d.items():
            wx, wy = dd['waist']
            M[name + ':hips'] = rot_about(0, wx, wy, hip, dip)
            # bowing forward (towards or away from the camera) shortens the upper body towards the waist
            bend = np.array([[1, 0, 0], [0, 1 - bow, bow * wy]], np.float64)
            M[name + ':upper'] = compose(rot_about(lean, wx, wy, hip * 0.4, dip * 1.1), bend)
        hc = self.rig['hands_center']
        tips = [M[n + ':upper'] @ np.array([hc[0], hc[1], 1.0]) for n in d]
        mx, my = np.mean(tips, 0)
        M['hands'] = rot_about(0, 0, 0, mx - hc[0], my - hc[1] + pump)
        out = []
        for h in self.handles:
            if h.get('static'):
                out.append(np.array([[1, 0, 0], [0, 1, 0]], np.float64))
            else:
                out.append(M[h['move']])
        return out, M

    def body_inverse(self, mats):
        """Inverse body warp on the weight grid: v such that a rest point p = s + v(s)."""
        T = np.stack([m.reshape(-1) for m in mats])            # K x 6
        C = np.tensordot(T.T.astype(np.float32), self.Ws, axes=1)   # 6 x h x w
        X, Y = self.hx, self.hy

        def disp(px, py, Cs):
            return Cs[0] * px + Cs[1] * py + Cs[2] - px, Cs[3] * px + Cs[4] * py + Cs[5] - py
        ux, uy = disp(X, Y, C)
        # fixed point p = s - u(p), u sampled on the grid
        px, py = X.copy(), Y.copy()
        sc = self.scale
        for _ in range(6):
            mx = (px + 0.5) * sc - 0.5
            my = (py + 0.5) * sc - 0.5
            wx = cv2.remap(ux, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
            wy = cv2.remap(uy, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
            px, py = X - wx, Y - wy
        return (px - X).astype(np.float32), (py - Y).astype(np.float32)

    def frame(self, t):
        b = t / self.beat
        mats, M = self.transforms(b)
        vx, vy = self.body_inverse(mats)
        H, W = self.H, self.W
        cam = self.show.contain(self.show.camera(b, self.beat), W, H)
        # output -> scene (camera inverse)
        a = math.radians(cam['roll'])
        c, s = math.cos(a), math.sin(a)
        qx = (self.ox - W / 2 - cam['sx']) / cam['zoom']
        qy = (self.oy - H / 2 - cam['sy']) / cam['zoom']
        s1x = (c * qx + s * qy + cam['cx']).astype(np.float32)
        s1y = (-s * qx + c * qy + cam['cy']).astype(np.float32)
        # scene -> body rest frame
        sc = self.scale
        gx, gy = (s1x + 0.5) * sc - 0.5, (s1y + 0.5) * sc - 0.5
        s2x = s1x + cv2.remap(vx, gx, gy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        s2y = s1y + cv2.remap(vy, gx, gy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        # head bops (in the rest frame)
        wp = self.warper
        mots = wp.motions(t, self.beat, self.show.head_amp(b))
        hpx, hpy = wp.inverse(mots)
        dhx, dhy = hpx - wp.qx, hpy - wp.qy
        rx, ry = s2x - wp.x0, s2y - wp.y0
        s3x = s2x + cv2.remap(dhx, rx, ry, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
        s3y = s2y + cv2.remap(dhy, rx, ry, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
        fg = cv2.remap(self.F, s3x, s3y, cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REFLECT).astype(np.float32)
        al = cv2.remap(self.A, s3x, s3y, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)[..., None]
        bg = cv2.remap(self.BG, s1x, s1y, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT).astype(np.float32)
        out = fg * al + bg * (1 - al)
        # rigid head cut-outs
        for (Wm, cc, ss, pcx, pcy, ddx, ddy, alpha, clip), box in zip(mots, self.head_boxes):
            if alpha is None:
                continue
            inb = (s2x >= box[0]) & (s2x <= box[2]) & (s2y >= box[1]) & (s2y <= box[3])
            ys, xs = np.nonzero(inb)
            if not len(ys):
                continue
            y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
            bx, by = s2x[y0:y1, x0:x1], s2y[y0:y1, x0:x1]
            rx_, ry_ = bx - pcx - ddx, by - pcy - ddy
            hx = (cc * rx_ + ss * ry_ + pcx).astype(np.float32)
            hy = (-ss * rx_ + cc * ry_ + pcy).astype(np.float32)
            head = cv2.remap(self.F, hx, hy, cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REFLECT).astype(np.float32)
            ha = cv2.remap(alpha, hx, hy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
            ha = ha * cv2.remap(self.A, hx, hy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
            if clip is not None:
                ha = ha * cv2.remap(clip[..., 0], bx - wp.x0, by - wp.y0, cv2.INTER_LINEAR,
                                    borderMode=cv2.BORDER_CONSTANT, borderValue=0)
            ha = ha[..., None]
            out[y0:y1, x0:x1] = head * ha + out[y0:y1, x0:x1] * (1 - ha)
        return self.effects(out, cam)

    def effects(self, out, cam):
        if cam.get('off'):
            return np.clip(out + 0.5, 0, 255).astype(np.uint8)
        k = 9.0 * min(cam['punch'] / 0.07, 1.6)
        if k > 0.3:   # colour split on the hits
            H, W = self.H, self.W
            sc_ = 1 + k / (W / 2)
            for ch, sgn in ((2, 1), (0, -1)):
                f = 1 + sgn * (sc_ - 1)
                Mx = np.array([[f, 0, (1 - f) * W / 2], [0, f, (1 - f) * H / 2]], np.float32)
                out[..., ch] = cv2.warpAffine(out[..., ch], Mx, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        # grade: a bit more contrast and colour, vignette, flash
        mean = out.mean(2, keepdims=True)
        out = mean + (out - mean) * 1.12
        out = (out - 128) * 1.06 + 128
        out *= self.vignette
        if cam['flash'] > 0.002:
            out = out + (255 - out) * cam['flash']
        return np.clip(out + 0.5, 0, 255).astype(np.uint8)

    def weights_png(self, path):
        cols = np.array([[90, 90, 90], [0, 140, 255], [255, 160, 0], [0, 220, 120], [220, 60, 220], [60, 220, 255], [255, 255, 255]], np.float32)
        K = self.Ws.shape[0]
        vis = np.tensordot(self.Ws.transpose(1, 2, 0), cols[:K], axes=1)
        vis = cv2.resize(vis, (self.W, self.H))
        base = (self.F.astype(np.float32) * 0.5 + vis * 0.5) * self.A[..., None] + self.BG.astype(np.float32) * 0.25 * (1 - self.A[..., None])
        cv2.imwrite(path, base.clip(0, 255).astype(np.uint8))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('rig'); ap.add_argument('matte'); ap.add_argument('out', nargs='?')
    ap.add_argument('--seconds', type=float); ap.add_argument('--fps', type=int, default=30)
    ap.add_argument('--audio'); ap.add_argument('--crf', type=int, default=17)
    ap.add_argument('--stills'); ap.add_argument('--frames', default='0,60,128,140,330,420')
    ap.add_argument('--weights')
    ap.add_argument('--nocam', action='store_true', help='no camera moves or effects, whatever the rig says')
    a = ap.parse_args()
    rig = json.load(open(a.rig))
    rig['_dir'] = os.path.dirname(os.path.abspath(a.rig))
    d = Dance(rig, a.matte, camera=rig.get('camera', True) and not a.nocam)
    if a.weights:
        d.weights_png(a.weights)
    if a.stills:
        os.makedirs(a.stills, exist_ok=True)
        for f in [int(x) for x in a.frames.split(',')]:
            cv2.imwrite(os.path.join(a.stills, 'f%04d.png' % f), d.frame(f / a.fps))
    if not a.out:
        return
    beats = rig.get('sections', {}).get('end', 32)
    secs = a.seconds or beats * d.beat
    n = int(round(secs * a.fps))
    cmd = ['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{d.W}x{d.H}',
           '-r', str(a.fps), '-i', '-']
    if a.audio:
        cmd += ['-i', a.audio, '-c:a', 'aac', '-b:a', '192k', '-shortest']
    cmd += ['-c:v', 'libx264', '-preset', 'slow', '-crf', str(a.crf), '-pix_fmt', 'yuv420p', '-movflags', '+faststart', a.out]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for i in range(n):
        p.stdin.write(d.frame(i / a.fps).tobytes())
        if i % 60 == 0:
            print('frame', i, '/', n, flush=True)
    p.stdin.close()
    sys.exit(p.wait())


if __name__ == '__main__':
    main()
