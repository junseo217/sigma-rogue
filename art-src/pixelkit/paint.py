"""Painterly tools: rich skies, puffy masses, leaf and grass strokes, lamp light, halos and the final colour grade.
Everything works on float colour arrays (h, w, 3) at native size; the palette lock comes last. No subjects or colours live here."""
import numpy as np
from PIL import Image, ImageFilter
from .layer import size, rgb, mix, smooth, roll
from .brush import noise
_M1 = np.array([[.4122214708, .5363325363, .0514459929], [.2119034982, .6806995451, .1073969566], [.0883024619, .2817188376, .6299787005]])
_M2 = np.array([[.2104542553, .7936177850, -.0040720468], [1.9779984951, -2.4285922050, .4505937099], [.0259040371, .7827717662, -.8086757660]])

def to_lab(c):
    c = np.clip(np.asarray(c, float), 0, 255) / 255; c = np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4); return np.cbrt(c @ _M1.T) @ _M2.T
def from_lab(z):
    c = np.clip(((np.asarray(z) @ np.linalg.inv(_M2).T) ** 3) @ np.linalg.inv(_M1).T, 0, 1); return np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055) * 255
def _col(c): return rgb(c) if isinstance(c, str) else np.asarray(c, float)

def grad(v, stops):
    """Colour for every value of v. stops: [(position, colour)], blended in OKLab so the middle never turns grey.
    Give 5 or more stops whose HUE travels (indigo > violet > rose > peach), not one hue getting lighter."""
    p = [s[0] for s in stops]; z = np.array([to_lab(_col(s[1])) for s in stops]); return from_lab(np.stack([np.interp(v, p, z[:, i]) for i in range(3)], -1))
def fbm(sx, sy, seed, octaves=4, w=None, h=None, gain=.5):
    """Layered noise 0..1: big soft shapes carrying smaller ones."""
    o, a, t = 0, 1., 0.
    for k in range(octaves): o = o + noise(max(1, sx / 2 ** k), max(1, sy / 2 ** k), seed + k * 31, w, h) * a; t += a; a *= gain
    return np.clip((o / t - .5) * 1.5 + .5, 0, 1)
def warp(x, y, amp, scale, seed):
    """Bend coordinates so nothing painted with them has a compass-drawn edge."""
    h, w = x.shape; return x + (fbm(scale, scale, seed, 3, w, h) - .5) * 2 * amp, y + (fbm(scale, scale, seed + 500, 3, w, h) - .5) * 2 * amp

def puffs(x, y, balls, light=(-.5, -.75, .45), rough=2.5, scale=9, seed=1, soft=.35):
    """One mass built from balls [(cx, cy, r)]: cloud, tree crown, bush, smoke. Returns mask and light 0..1.
    Each ball is lit on its own and the whole mass once more, which is what makes it read as volume."""
    near = np.zeros(x.shape, bool)
    for a, q, r in balls: near |= (abs(x - a) < r + rough + 2) & (abs(y - q) < r + rough + 2)
    if not near.any(): return near, np.zeros(x.shape)
    ys, xs = np.where(near); box = (slice(ys.min(), ys.max() + 1), slice(xs.min(), xs.max() + 1)); full = x.shape; x, y = x[box], y[box]
    X, Y = warp(x.astype(float), y.astype(float), rough, scale, seed); L = np.array(light, float); L /= np.linalg.norm(L); z = np.full(x.shape, -1e9); v = np.zeros(x.shape)
    b = np.array(balls, float); lo, hi = (b[:, :2] - b[:, 2:]).min(0), (b[:, :2] + b[:, 2:]).max(0); c, e = (lo + hi) / 2, (hi - lo) / 2 + 1e-6
    for a, q, r in balls:
        dx, dy = (X - a) / r, (Y - q) / r; d = dx * dx + dy * dy; m = d < 1; zz = np.sqrt(np.maximum(0, 1 - d)); H = zz * r + r * .15; k = m & (H > z); z[k] = H[k]; v[k] = (dx * L[0] + dy * L[1] + zz * L[2])[k]
    gx, gy = np.clip((X - c[0]) / e[0], -1, 1), np.clip((Y - c[1]) / e[1], -1, 1); g = gx * L[0] + gy * L[1] + np.sqrt(np.maximum(0, 1 - np.minimum(1, gx * gx + gy * gy))) * L[2]
    M, V = np.zeros(full, bool), np.zeros(full); M[box] = z > -1e8; V[box] = np.clip(.42 + .30 * v + soft * g, 0, 1); return M, V
def tones(v, ramp, jitter=0., seed=0):
    """Value 0..1 to a list of colours, cut into clean steps."""
    r = np.array([_col(c) for c in ramp]); v = np.asarray(v, float)
    if jitter: v = v + (np.random.default_rng(seed).random(v.shape) - .5) * jitter
    return r[np.clip((np.clip(v, 0, .999) * len(r)).astype(int), 0, len(r) - 1)]

LEAF = [[(0, 0), (1, 0), (0, 1)], [(0, 0), (1, 0), (1, 1)], [(0, 0), (1, 0), (2, 0), (1, 1)], [(0, 0), (-1, 1), (0, 1)], [(0, 0), (1, 0), (0, 1), (1, 1), (2, 1)]]
NEEDLE = [[(0, 0), (1, 1), (2, 1)], [(0, 0), (-1, 1), (-2, 1)], [(0, 0), (0, 1), (1, 1)], [(0, 0), (1, 0), (2, 1), (3, 1)], [(0, 0), (-1, 0), (-2, 1), (-3, 1)]]
BLADE = [[(0, 0), (0, -1), (0, -2)], [(0, 0), (0, -1), (1, -2)], [(0, 0), (0, -1), (-1, -2), (-1, -3)], [(0, 0), (0, -1), (0, -2), (1, -3), (1, -4)], [(0, 0), (0, -1)]]
def dabs(c, m, v, ramp, n, shapes=LEAF, seed=0, jitter=.22, spill=False, own=None):
    """Paint mask m with n small strokes whose tone follows v. This is how foliage and grass get texture without noise:
    every mark is a leaf or a blade. spill: strokes may poke out of the mask, giving a living outline. own: mask to grow."""
    g = np.random.default_rng(seed); ys, xs = np.where(m); r = np.array([_col(q) for q in ramp]); h, w = m.shape
    if not len(ys): return c
    i = g.integers(0, len(ys), n); i = i[np.lexsort((g.random(n), v[ys[i], xs[i]] + g.random(n) * .5))]; J = g.normal(0, jitter / 2, n); K = g.integers(0, len(shapes), n)
    for q, j, k in zip(i, J, K):
        y, x = ys[q], xs[q]; t = r[int(np.clip((v[y, x] + j) * len(r), 0, len(r) - 1))]
        for a, b in shapes[k]:
            X, Y = x + a, y + b
            if 0 <= X < w and 0 <= Y < h and (spill or m[Y, X]):
                c[Y, X] = t
                if own is not None: own[Y, X] = True
    return c

def cobbles(c, m, size, ramp, seed=0, squash=.62, tries=9000, grow=None):
    """Fill mask m with separate stones that do not overlap: dark joint, lit top, shaded foot. size: (min, max) half width.
    grow: optional field multiplying the size, for paths that come toward the viewer. Paths, plazas, dry walls, scales."""
    g = np.random.default_rng(seed); h, w = m.shape; r = np.array([_col(q) for q in ramp]); c[m] = r[0]; ys, xs = np.where(m); used = np.zeros((h, w), bool)
    if not len(ys): return c
    for i, u in zip(g.integers(0, len(ys), tries), np.sort(g.random(tries))[::-1]):
        y, x = ys[i], xs[i]
        if used[y, x]: continue
        a = (size[0] + (size[1] - size[0]) * u) * (1 if grow is None else grow[y, x]); b = a * squash; y0, y1, x0, x1 = max(0, int(y - b - 2)), min(h, int(y + b + 3)), max(0, int(x - a - 2)), min(w, int(x + a + 3)); Y, X = np.mgrid[y0:y1, x0:x1]; d = (abs(X - x) / a) ** 2.6 + (abs(Y - y) / b) ** 2.6; q = (d < 1) & m[y0:y1, x0:x1]
        if (used[y0:y1, x0:x1] & q).any() or q.sum() < 3: continue
        used[y0:y1, x0:x1] |= ((abs(X - x) / (a + .8)) ** 2.6 + (abs(Y - y) / (b + .8)) ** 2.6) < 1; v = .60 + g.uniform(-.13, .13) - (Y - y) / b * .20 - (X - x) / a * .08; c[y0:y1, x0:x1][q] = r[np.clip((np.clip(v, 0, .999) * len(r)).astype(int), 1, len(r) - 1)][q]
    return c

def stars(c, density, seed, colors, big=(), m=None):
    """density: 0..1 field, so stars gather in the milky way and thin out near the horizon. big: [(x, y, arm, colour)]."""
    g = np.random.default_rng(seed); h, w = c.shape[:2]; k = g.random((h, w)) < density
    if m is not None: k &= m
    col = np.array([_col(q) for q in colors])[g.integers(0, len(colors), (h, w))]; b = g.random((h, w)) ** 2.2 * .85 + .15; c[k] = mix(c, col, b)[k]
    for x, y, r, q in big:
        q = _col(q); halo(c, x, y, r * 2.2, q, .35)
        for d in range(-r, r + 1):
            f = 1 - abs(d) / (r + 1)
            for X, Y in ((x + d, y), (x, y + d)):
                if 0 <= X < w and 0 <= Y < h and (m is None or m[Y, X]): c[Y, X] = np.maximum(c[Y, X], mix(c[Y, X], q, f ** .7))
    return c

def _fall(h, w, x, y, r, squash=1.): Y, X = np.mgrid[0:h, 0:w]; d = np.hypot(X - x, (Y - y) / squash) / r; return np.clip(1 - d, 0, 1) ** 2 * (1 / (1 + 2.2 * d * d))
def _box(c, x, y, r, squash): h, w = c.shape[:2]; a, b = max(0, int(y - r * squash) - 1), max(0, int(x - r) - 1); return a, max(a, min(h, int(y + r * squash) + 2)), b, max(b, min(w, int(x + r) + 2))
def halo(c, x, y, r, color, k=.6, m=None, squash=1.):
    """Air glowing round a light source. Screen blend, so it can not burn out. Changes c in place."""
    a, b, d, e = _box(c, x, y, r, squash); q = c[a:b, d:e]; f = (_fall(b - a, e - d, x - d, y - a, r, squash) * k)[..., None]
    if m is not None: f = f * m[a:b, d:e, None]
    q[:] = 255 - (255 - q) * (1 - f * _col(color) / 255); return c
def lamp(c, own, x, y, r, color, k=1., squash=.5, m=None, wash=.7):
    """Light that lands on a surface: brings back the surface's OWN daylight colour, tinted by the lamp. own: colours before the night tint.
    squash .5 for ground seen at an angle, 1 for a wall. wash: how far the surface leans to the lamp's hue (0 turns grass neon green under an orange lamp). This is what makes a lit window or a street lamp belong to the place."""
    a, b, d, e = _box(c, x, y, r, squash); q = c[a:b, d:e]; f = (_fall(b - a, e - d, x - d, y - a, r, squash) * k)[..., None]
    if m is not None: f = f * m[a:b, d:e, None]
    o = own[a:b, d:e]; o = mix(o * _col(color) / 255, (o @ [.299, .587, .114])[..., None] * _col(color) / 190, wash); q[:] = np.clip(q + o * f * 1.35, 0, 255); return c
def beam(c, own, x, y, angle, reach, spread, color, k=1., m=None, wash=.7, air=.3):
    """Torch, headlight, projector, light through a door: a cone from (x, y). angle: degrees, 0 = right, 90 = down. spread: half width in degrees.
    Surfaces in the cone get their own colour back (like lamp) and the air inside glows a little (air). m: surfaces that can be hit. Returns the cone 0..1, useful for dust specks and for darkening what stands in shadow."""
    h, w = c.shape[:2]; Y, X = np.mgrid[0:h, 0:w]; r = np.hypot(X - x, Y - y); d = abs((np.degrees(np.arctan2(Y - y, X - x)) - angle + 180) % 360 - 180)
    f = smooth(spread, spread * .7, d) * (.6 + .4 * np.exp(-(d / (spread * .4)) ** 2)) * smooth(1, 6, r) * np.clip(1 - r / reach, 0, 1) ** .8; g = f if m is None else f * m; q = _col(color)
    o = mix(own * q / 255, (own @ [.299, .587, .114])[..., None] * q / 190, wash); c[:] = np.clip(c + o * (g * k * 1.35)[..., None], 0, 255); c[:] = 255 - (255 - c) * (1 - (f * air * k)[..., None] * q / 255); return f
def mirror(c, y0, m, k=.45, ripple=1.5, squash=1., seed=0):
    """Wet or polished floor: what stands above row y0 appears upside down in mask m below it. ripple: sideways wobble in pixels, growing toward the viewer. squash > 1 shortens the reflection."""
    h, w = c.shape[:2]; Y, X = np.mgrid[0:h, 0:w]; s = (noise(max(6, w // 28), 1.6, seed, w, h) - .5) * 2 * ripple * np.clip((Y - y0) / max(1, h - y0) * 1.5 + .3, 0, 2)
    r = c[np.clip(y0 - (Y - y0) * squash, 0, h - 1).astype(int), np.clip(X + np.round(s), 0, w - 1).astype(int)]; f = (np.asarray(k) * (m & (Y > y0)) * np.clip(1 - (Y - y0) / (h * .7), 0, 1))[..., None]; c[:] = 255 - (255 - c * (1 - f * .45)) * (1 - r / 255 * f); return c
def night(own, ambient, keep=None):
    """Ambient tint of the hour: own colours multiplied by a coloured ambient, never by grey. keep: mask of things that shine by themselves."""
    c = own * _col(ambient) / 255
    if keep is not None: c[keep] = own[keep]
    return c
def glare(c, thr=175, radii=((2, .35), (8, .35), (22, .30)), warm=1.):
    """Soft bloom taken from the brightest pixels of the finished picture."""
    l = c @ [.299, .587, .114]; e = c * smooth(thr, 250, l)[..., None]
    for r, k in radii: b = np.stack([np.array(Image.fromarray(np.clip(e[..., i], 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), float) for i in range(3)], -1); c = 255 - (255 - c) * (1 - np.clip(b * k * warm, 0, 255) / 255)
    return c
def grade(c, shadow, light, amount=.18, contrast=.25, sat=1.12, black=8, white=250):
    """Colour correction of the whole picture. Shadows lean to one hue and lights to another (split tone), then contrast, saturation
    and black/white points. Use it on EVERY screen; it is what makes separately drawn things look photographed together."""
    z = to_lab(c); l = np.clip(z[..., 0], 0, 1); a, b = to_lab(_col(shadow)), to_lab(_col(light)); w = smooth(.15, .85, l)[..., None]; z[..., 1:] = z[..., 1:] * sat + amount * ((1 - w) * (a[1:] - .0) + w * b[1:])
    lo, hi = np.percentile(l, [.5, 99.7]); A, B = to_lab([black] * 3)[0], to_lab([white] * 3)[0]; t = np.clip((l - lo) / (hi - lo + 1e-6), 0, 1); s = t * (1 - contrast) + t * t * (3 - 2 * t) * contrast; z[..., 0] = mix(l, A + s * (B - A), .75); return from_lab(z)

_B = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 - .47
def settle(c, pal, dither=.0):
    """Lock to a palette. dither (about .012 to .03, a field is allowed) breaks up bands in skies and glows; keep it 0 on objects."""
    from .light import snap
    h, w = c.shape[:2]; y, x = np.mgrid[0:h, 0:w]
    if np.any(dither): z = to_lab(c); z[..., 0] += _B[y % 4, x % 4] * dither; c = from_lab(z)
    return snap(c, pal)
