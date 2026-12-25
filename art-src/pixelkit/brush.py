"""Brushes. Each breaks up a shape so it reads as a material instead of a geometric primitive."""
import numpy as np
from .layer import size, roll

def noise(sx, sy, seed, w=None, h=None):
    """Smooth value noise in 0..1. sx, sy: size of a patch in pixels."""
    W, H = size(); w, h = w or W, h or H
    r = np.random.default_rng(int(seed) & 0xffffffff); g = r.random((int(h / sy) + 3, int(w / sx) + 3)); y, x = np.mgrid[0:h, 0:w]; fx, fy = x / sx, y / sy
    ix, iy = fx.astype(int), fy.astype(int); tx, ty = fx - ix, fy - iy; tx, ty = tx * tx * (3 - 2 * tx), ty * ty * (3 - 2 * ty)
    return (g[iy, ix] * (1 - tx) + g[iy, ix + 1] * tx) * (1 - ty) + (g[iy + 1, ix] * (1 - tx) + g[iy + 1, ix + 1] * tx) * ty

def jag(n, step, amp, seed):
    """Broken line made of uneven straight facets, for ridges and torn edges."""
    r = np.random.default_rng(seed); x = [0]
    while x[-1] < n: x.append(x[-1] + max(1, r.integers(max(1, int(step * .5)), int(step * 1.6) + 1)))
    return np.interp(np.arange(n), x, r.uniform(-amp, amp, len(x)))

def toothed(L, cx, cy, rx, ry, seed, tooth=4, period=7, wob=.14, droop=0.):
    """Blob whose rim is torn into leaf-like teeth: the basic foliage brush."""
    r = np.random.default_rng(seed); n = 260; th = np.linspace(0, 2 * np.pi, n, endpoint=False)
    low = sum(np.sin(th * k + r.uniform(0, 6.28)) * wob / k ** .6 for k in (2, 3, 5))
    per = max(4, int(2 * np.pi * (rx + ry) / 2 / period)); cuts = np.sort(r.uniform(0, 2 * np.pi, per))
    idx = np.searchsorted(cuts, th) % per; a = cuts[idx - 1]; ln = (cuts[idx] - a) % (2 * np.pi) + 1e-6
    f = ((th - a) % (2 * np.pi)) / ln
    saw = np.where(np.cos(th) > 0, f, 1 - f) * r.uniform(.35, 1.3, per)[idx] * tooth
    return L.poly([(cx + np.cos(t) * (rx * (1 + q) + s_), cy + np.sin(t) * (ry * (1 + q) + s_) + max(0, np.sin(t)) * droop * s_) for t, q, s_ in zip(th, low, saw)])

def clump(L, cx, cy, rx, ry, tones, seed, tooth=4, period=7, dither=False, droop=.4, edge=None):
    """Foliage mass: each lighter tone is a smaller toothed shape pushed toward the upper-left light."""
    base = toothed(L, cx, cy, rx, ry, seed, tooth, period, droop=droop)
    if edge is not None: L.put(base | roll(base, 1, 0) | roll(base, 0, 1), edge)
    L.put(base, tones[0]); n = len(tones)
    g = np.random.default_rng(seed + 99); prev = base; q = (n - 1) / 4
    seeds = [(g.uniform(-.85, .75), g.uniform(-.75, .25)) for _ in range(9)]
    seeds.sort(key=lambda s: s[0] * .7 + s[1])          # closest to the light first
    for i in range(1, n):
        f = i / (n - 1); m = np.zeros_like(base)
        for j, (u, v) in enumerate(seeds[:max(2, round(9 - 6.5 * f))]):   # broken patches, never one oval
            k = g.uniform(.34, .52) * (1.25 - .62 * f)
            m |= toothed(L, cx + (u - .20 * f) * rx * .82, cy + (v - .34 * f) * ry * .9, rx * k * 1.15, ry * k * 1.1, seed + i * 17 + j, tooth * .8, period * .7, .2, droop)
        m &= prev & (roll(base, 1, 1) if i > 1 else base); L.put(m, tones[i]); prev = m
        if dither and i < n - 1:
            r = np.random.default_rng(seed + i); a, b = cx + r.uniform(-.5, .2) * rx, cy + r.uniform(-.4, .3) * ry
            L.put(L.ell(a, b, 5, 3) & ((L.x + L.y) % 2 == 0) & m, tones[i + 1])
    return base

def limb(L, pts, w0, w1, tones, seed=0, tex=True):
    """Tapered branch along a smooth path. Lit on the upper-left side."""
    p = np.array(pts, float); t = np.linspace(0, 1, 90); k = np.linspace(0, 1, len(p))
    # Catmull-Rom style smoothing through the control points
    q = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]]); out = []
    for v in t:
        j = min(int(v * (len(p) - 1)), len(p) - 2); u = v * (len(p) - 1) - j; a, b, c, d = q[j:j + 4]
        out.append(.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3))
    out = np.array(out); r = np.random.default_rng(seed)
    d = np.full((L.h, L.w), 1e9); sd = np.zeros((L.h, L.w)); wd = np.zeros((L.h, L.w)); al = np.zeros((L.h, L.w))
    for i, (a, b) in enumerate(out):
        w = w0 + (w1 - w0) * t[i]; e = np.hypot(L.x - a, L.y - b); m = e < d
        tg = out[min(i + 1, 89)] - out[max(i - 1, 0)]; nn = np.array([tg[1], -tg[0]]) / (np.hypot(*tg) + 1e-6)
        if nn @ np.array([-.7, -.6]) < 0: nn = -nn
        d[m] = e[m]; wd[m] = w; sd[m] = ((L.x - a) * nn[0] + (L.y - b) * nn[1])[m] / max(w, .5); al[m] = i
    m = d <= np.maximum(wd, .55)
    L.put(m, tones[1]); L.put(m & (sd < -.25), tones[0])
    if tex:
        g = r.random((L.h, L.w)); st = (np.sin(al * .55 + sd * 5 + jag(L.w, 5, 2, seed)[None, :]) > .15)
        L.put(m & (sd > .15) & st & (wd > 1.6), tones[2]); L.put(m & (sd > .62) & (wd > 2.2) & (g > .3), tones[3])
    return m, out

def dither(L, m, level):
    """Ordered 4x4 pattern: True on roughly `level` (0..1, number or array) of mask m. For retro or grainy styles only."""
    b = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 + 1 / 32; return m & (b[L.y % 4, L.x % 4] < level)
