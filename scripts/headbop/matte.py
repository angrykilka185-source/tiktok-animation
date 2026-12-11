#!/usr/bin/env python3
"""Cut the players out of the photo: alpha matte, foreground colours and a background plate.

  matte.py MODEL.onnx PHOTO RIG.json OUTDIR

MODEL is isnet-general-use.onnx (DIS segmentation, 1024x1024 input; run.sh downloads it from the rembg
releases on GitHub). The photo is segmented whole and as overlapping squares (closer to full
resolution), the two are combined, then cleaned with the rig's "matte" section:
  zone      polygon: everything outside is not a player (referee, crowd)
  exclude   polygons of background people that touch the players
and the head cores of the head config are made opaque (hair otherwise comes out see-through).
Writes alpha.png, fg.png (colours with the old background taken out of soft edges, extended past the
edge so resampling never pulls in garbage) and bg.png (players filled in; only thin bands of it ever
show, next to a moving body).
"""
import sys, os, json
import numpy as np, cv2
import onnxruntime as ort
from scipy.ndimage import distance_transform_edt


def segment(sess, rgb):
    h, w = rgb.shape[:2]
    im = cv2.resize(rgb, (1024, 1024), interpolation=cv2.INTER_LANCZOS4).astype(np.float32)
    im /= max(im.max(), 1e-6)
    im -= np.array([0.485, 0.456, 0.406], np.float32)
    out = sess.run(None, {sess.get_inputs()[0].name: im.transpose(2, 0, 1)[None]})[0][0, 0]
    out = (out - out.min()) / max(out.max() - out.min(), 1e-6)
    return cv2.resize(out, (w, h), interpolation=cv2.INTER_CUBIC).clip(0, 1)


def polys(shape, plist):
    m = np.zeros(shape, np.uint8)
    for pts in plist:
        cv2.fillPoly(m, [np.round(np.array(pts, np.float64)).astype(np.int32)], 1)
    return m


def main():
    model, photo, rigp, out = sys.argv[1:5]
    os.makedirs(out, exist_ok=True)
    rig = json.load(open(rigp))
    mcfg = rig.get('matte', {})
    img = cv2.imread(photo)
    rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
    H, W = img.shape[:2]
    if hasattr(ort, 'disable_telemetry_events'):
        ort.disable_telemetry_events()
    sess = ort.InferenceSession(model, providers=['CPUExecutionProvider'])
    full = segment(sess, rgb)
    acc = np.zeros((H, W), np.float32); wsum = np.zeros((H, W), np.float32)
    S = min(W, H)
    tops = list(range(0, H - S + 1, max(1, (H - S) // 2))) if H > S else [0]
    for t in tops:
        a = segment(sess, rgb[t:t + S, :S])
        ramp = np.ones(S, np.float32); f = 120
        if t > 0: ramp[:f] = np.linspace(0, 1, f)
        if t + S < H: ramp[-f:] = np.linspace(1, 0, f)
        acc[t:t + S, :S] += a * ramp[:, None]; wsum[t:t + S, :S] += ramp[:, None]
    crops = acc / np.maximum(wsum, 1e-6)
    lv = lambda a, lo: np.clip((a - lo) / (1 - lo), 0, 1)
    A = np.maximum(lv(full, 0.16), lv(crops, 0.04))   # the whole-photo pass has a faint haze
    keep = 1 - polys((H, W), mcfg.get('exclude', [])).astype(np.float32)
    if 'zone' in mcfg:
        keep *= polys((H, W), [mcfg['zone']])
    A *= cv2.GaussianBlur(keep, (0, 0), 0.8)
    heads = rig['heads']
    if isinstance(heads, str):
        heads = json.load(open(os.path.join(os.path.dirname(os.path.abspath(rigp)), heads)))
    core = np.zeros((H, W), np.uint8)
    for h in heads['heads']:
        core |= polys((H, W), h['core'])
    core = cv2.erode(core, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (11, 11)))
    A = np.maximum(A, cv2.GaussianBlur(core.astype(np.float32), (0, 0), 2.0))
    A[A < 0.02] = 0
    cv2.imwrite(os.path.join(out, 'alpha.png'), (A * 255 + .5).astype(np.uint8))
    # background plate
    mask = cv2.dilate((A > 0.02).astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15)))
    bg = cv2.inpaint(img, mask * 255, 9, cv2.INPAINT_TELEA)
    bg = np.where(mask[..., None] > 0, bg, img)
    cv2.imwrite(os.path.join(out, 'bg.png'), bg)
    # foreground colours: I = F*a + B*(1-a)  ->  F = (I - B*(1-a)) / a, then extended past the edge
    a = A[..., None]
    I = img.astype(np.float32); B = bg.astype(np.float32)
    F = (I - B * (1 - a)) / np.maximum(a, 0.15)
    F = np.where(a > 0.97, I, F).clip(0, 255)
    solid = A >= 0.6
    _, (iy, ix) = distance_transform_edt(~solid, return_indices=True)
    Fext = cv2.GaussianBlur(F[iy, ix], (0, 0), 1.0)
    w = np.clip((A - 0.15) / 0.45, 0, 1); w = (w * w * (3 - 2 * w))[..., None]
    F = np.where(solid[..., None], F, F * w + Fext * (1 - w))
    cv2.imwrite(os.path.join(out, 'fg.png'), (F + .5).astype(np.uint8))
    prev = F * a + np.array([255, 0, 255], np.float32) * (1 - a)
    cv2.imwrite(os.path.join(out, 'cutout-preview.jpg'), cv2.resize(prev, None, fx=0.5, fy=0.5).clip(0, 255).astype(np.uint8))
    print('matte ready:', out)


if __name__ == '__main__':
    main()
