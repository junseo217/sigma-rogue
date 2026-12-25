"""Light and colour correction, done after drawing and before the palette lock. Pick only the passes this game's light needs."""
import os
import numpy as np
from PIL import Image, ImageFilter
from .layer import Layer, roll, mix, smooth, step, size

def screen(a, b): return 255 - (255 - a) * (255 - np.clip(b, 0, 255)) / 255

def air(c, haze, t): """Distance: pull a layer toward the colour of the air. Far layers more."""; return mix(c, haze, t)
def rim(L, color, k, side=-1, up=True, depth=3):
    """Edge that faces the light catches it. side -1: light from the left, +1 right, 0 from above only. Thin parts are skipped."""
    a = L.a; o = np.zeros_like(a)
    if up: o |= ~roll(a, 1, 0)
    if side: o |= ~roll(a, 0, -side)
    m = a & o & roll(a, -depth, 0); L.c[m] = mix(L.c[m], color, k); return L
def pool(c, m, d, own, rings, color):
    """Lamp light: hard rings (radius, strength) that reveal each surface's own colour warmed by the lamp. d: distance map, m: surfaces only."""
    for r, k in rings: q = m & (d < r); c[q] = mix(c[q], np.clip(own[q] * color, 0, 255), k)
    return c
def shafts(L, sun, angles, seed=4, bands=3, reach=(60, 330)):
    """Beams from a point. angles: [(degrees, half width)]. Returns 0..1 strength; keep them few and uneven."""
    a = np.degrees(np.arctan2(L.y - sun[1], L.x - sun[0])); r = np.hypot(L.x - sun[0], L.y - sun[1]); g = np.random.default_rng(seed); v = np.zeros((L.h, L.w))
    for c, w in angles: v = np.maximum(v, np.clip(1.5 - abs(a - c) / w, 0, 1) * g.uniform(.6, 1))
    return step(v * smooth(14, reach[0], r) * (1 - smooth(reach[0] * 2, reach[1], r)), bands)
def bloom(c, emit, radii=((2, .55), (7, .50), (20, .55)), n=18):
    """Light that spills from glowing pixels (Layer.e), quantised into bands."""
    for r, k in radii:
        b = np.stack([np.array(Image.fromarray(np.clip(emit[..., i], 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), float) for i in range(3)], 2); c = screen(c, step(b / 255 * k * (1 + r / 7), n) * 255)
    return c
def vignette(c, color, k=.4, center=(.5, .5), start=.62, end=1.15, bands=6):
    h, w = c.shape[:2]; y, x = np.mgrid[0:h, 0:w]; d = np.hypot((x - w * center[0]) / (w * .7), (y - h * center[1]) / (h * .8)); return mix(c, c * np.asarray(color) / 200, step(smooth(start, end, d) * k, bands))
def curve(c, contrast=.4, sat=1., lift=None):
    """Final grade: gentle S-curve, saturation, and a tinted floor so shadows are never pure black."""
    l = (c @ [.299, .587, .114])[..., None]; c = l + (c - l) * sat; t = np.clip(c / 255, 0, 1); c = (t * (1 - contrast) + t * t * (3 - 2 * t) * contrast) * 255; return c if lift is None else mix(c, np.maximum(c, lift), .55)
def outline(L, c, thick=False):
    """Outer contour in one colour. Some styles want it, many do not."""
    m = L.a.copy(); o = roll(m, 1, 0) | roll(m, -1, 0) | roll(m, 0, 1) | roll(m, 0, -1)
    if thick: o |= roll(m, 1, 1) | roll(m, -1, -1) | roll(m, 1, -1) | roll(m, -1, 1)
    L.put(o & ~m, c); return L

def _lab(c):
    c = np.asarray(c, float) / 255; c = np.where(c <= .04045, c / 12.92, ((np.maximum(c, 0) + .055) / 1.055) ** 2.4); m = c @ np.array([[.4122, .2119, .0883], [.5363, .6807, .2817], [.0514, .1074, .6300]])
    return np.cbrt(m) @ np.array([[.2105, 1.9780, .0259], [.7936, -2.4286, .7828], [-.0041, .4506, -.8087]]) * [1, 1.6, 1.6]
def make_palette(px, n=64, reserve=None):
    """Up to n colours for a pile of pixels, chosen by k-means in OKLab so small saturated accents survive.
    reserve: colours that must stay exactly as they are (usually the hero's)."""
    px = np.clip(np.asarray(px, float).reshape(-1, 3), 0, 255); keep = np.zeros((0, 3)) if reserve is None else np.unique(np.asarray(reserve, float).round().reshape(-1, 3), axis=0); n -= len(keep); assert n > 0, 'reserve leaves no room for the rest of the scene'
    u, inv, ct = np.unique((px // 6).astype(int) @ [4096, 64, 1], return_inverse=True, return_counts=True); m = np.zeros((len(u), 3)); np.add.at(m, inv.ravel(), px); m /= ct[:, None]; z = _lab(m); w = ct ** .45; k = min(n, len(u)); C = [z[np.argmax(w)]]
    for _ in range(k - 1): d = np.min([((z - c) ** 2).sum(1) for c in C], 0); C.append(z[np.argmax(d * w)])
    C = np.array(C)
    for _ in range(40):
        a = ((z[:, None] - C[None]) ** 2).sum(2).argmin(1)
        for i in range(k):
            if (a == i).any(): C[i] = np.average(z[a == i], axis=0, weights=w[a == i])
    a = ((z[:, None] - C[None]) ** 2).sum(2).argmin(1); pal = np.array([np.average(m[a == i], axis=0, weights=ct[a == i]) for i in range(k) if (a == i).any()]).round(); return np.unique(np.vstack([keep, pal]), axis=0)
def snap(c, pal):
    """Every pixel becomes its nearest palette colour."""
    c = np.asarray(c); q = np.clip(c, 0, 255).reshape(-1, 3).round(); u, i = np.unique(q, axis=0, return_inverse=True); zp, near = _lab(pal), []
    for k in range(0, len(u), 4096): near.append(((_lab(u[k:k + 4096])[:, None] - zp[None]) ** 2).sum(2).argmin(1))
    return np.asarray(pal)[np.concatenate(near)][i.ravel()].reshape(c.shape).astype(np.uint8)
def lock(c, n=64, reserve=None): return snap(c, make_palette(c, n, reserve))
def save(c, path, n=64, scale=4, reserve=None):
    """Lock, then write path.png (native) and path_big.png (integer enlargement)."""
    f = lock(c, n, reserve); im = Image.fromarray(f); os.makedirs(os.path.dirname(path) or '.', exist_ok=True); im.save(path + '.png'); im.resize((im.width * scale, im.height * scale), 0).save(path + '_big.png'); return f
