"""Spr: a sprite whose every pixel is (ramp, level). Light and shade move along a ramp, so no stray colours appear,
and swapping the Ramps redraws the same object for another game."""
import numpy as np
from .layer import Layer, rgb
from .brush import noise as _noise

class Ramps:
    """Ramps(wood=['darkest', ..., 'lightest'], ...). 4-6 tones each; shadows drift cool, lights drift warm (or as the brief says)."""
    def __init__(s, **r):
        s.off, s.n, pal, own = {}, {}, [], []
        for k, v in r.items():
            s.off[k], s.n[k] = len(pal), len(v)
            for i, c in enumerate(v): pal.append(rgb(c)); own.append((s.off[k], len(v)))
        s.pal = np.array(pal); s.lo = np.array([a for a, _ in own]); s.hi = np.array([a + n - 1 for a, n in own])

class Spr(Layer):
    def __init__(s, w, h, R): super().__init__(w, h); s.R = R; s.px = np.full((h, w), -1, int)
    @property
    def solid(s): return s.px >= 0
    def noise(s, sx, sy, seed): return _noise(sx, sy, seed, s.w, s.h)
    def flat(s, m, r, lv): s.px[m] = s.R.off[r] + min(max(lv, 0), s.R.n[r] - 1)
    def shade(s, m, r, v, lo=0, hi=None):
        """v (0 dark .. 1 light, number or array) becomes a level of ramp r between lo and hi."""
        hi = s.R.n[r] - 1 if hi is None else hi; lv = np.clip(lo + np.floor(np.clip(v, 0, .999) * (hi - lo + 1)), lo, hi).astype(int); s.px[m] = s.R.off[r] + np.broadcast_to(lv, s.px.shape)[m]
    def shift(s, m, d): m = m & s.solid; p = s.px[m]; s.px[m] = np.clip(p + d, s.R.lo[p], s.R.hi[p])
    def dot(s, pts, r, lv):
        for a, b in pts:
            if 0 <= a < s.w and 0 <= b < s.h: s.px[int(b), int(a)] = s.R.off[r] + min(max(lv, 0), s.R.n[r] - 1)
    def bevel(s, m, up=1, down=-1):
        """Lit top/left edge, dark bottom/right edge of one part."""
        p = np.pad(m, 1); s.shift(m & (~p[:-2, 1:-1] | ~p[1:-1, :-2]), up); s.shift(m & (~p[2:, 1:-1] | ~p[1:-1, 2:]), down)
    def cast(s, m, dy=2, dx=1, d=-1, on=None):
        """Shadow that part m throws on what lies behind it."""
        from .layer import roll
        q = roll(m, dy, dx) & ~m & s.solid; s.shift(q if on is None else q & on, d)
    def tidy(s, protect=None):
        """Absorb single stray pixels into the commonest neighbour. Pass small intended details in `protect`."""
        src = s.px.copy()
        for y in range(1, s.h - 1):
            for x in range(1, s.w - 1):
                c = src[y, x]
                if c < 0 or (protect is not None and protect[y, x]): continue
                if (src[y - 1:y + 2, x - 1:x + 2] == c).sum() == 1:
                    n = [v for v in (src[y - 1, x], src[y + 1, x], src[y, x - 1], src[y, x + 1]) if v >= 0]
                    if n: s.px[y, x] = max(set(n), key=n.count)
    def drop_islands(s):
        """Keep only the largest connected shape: removes crumbs left by noisy brushes."""
        left = s.solid.copy(); best = []
        while left.any():
            q = [tuple(np.argwhere(left)[0])]; left[q[0]] = False; comp = []
            while q:
                a, b = q.pop(); comp.append((a, b))
                for c in ((a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1)):
                    if 0 <= c[0] < s.h and 0 <= c[1] < s.w and left[c]: left[c] = False; q.append(c)
            if len(comp) > len(best): best = comp
        k = np.zeros_like(left); k[tuple(np.array(best).T)] = True; s.px[~k] = -1
    def edge(s, lit=1, shade=0):
        """Inner contour in each material's own dark tone: `shade` below/right, `lit` above/left. Never plain black."""
        a = np.pad(s.solid, 1); me = s.solid; dark = me & (~a[2:, 1:-1] | ~a[1:-1, 2:]); light = me & (~a[:-2, 1:-1] | ~a[1:-1, :-2]) & ~dark
        for m, lv in ((light, lit), (dark, shade)): p = s.px[m]; s.px[m] = np.minimum(p, s.R.lo[p] + lv)
    def blit(s, o, x, y): ys, xs = np.where(o.solid); Y, X = ys + y, xs + x; k = (Y >= 0) & (Y < s.h) & (X >= 0) & (X < s.w); s.px[Y[k], X[k]] = o.px[ys[k], xs[k]]
    def rgba(s): return s.layer().rgba()
    def layer(s): L = Layer(s.w, s.h); L.a = s.solid.copy(); L.c[L.a] = s.R.pal[s.px[L.a]]; return L

def facets(s, m, r, seed, n=11, amp=1., lo=0, hi=None, bias=0., light=(-.55, -.68, .48)):
    """Chiselled planes: every cell gets one normal and one tone. Stone, ice, crystal, ore, paper folds."""
    g = np.random.default_rng(seed); ys, xs = np.where(m); x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max(); pts = []; L = np.array(light, float); L /= np.linalg.norm(L)
    while len(pts) < n:
        i = g.integers(len(xs)); p = (xs[i], ys[i])
        if all((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 > ((x1 - x0) * (y1 - y0) / n) * .45 for q in pts) or g.random() < .02: pts.append(p)
    cell = np.stack([(s.x - a) ** 2 + 1.25 * (s.y - b) ** 2 for a, b in pts]).argmin(0); val = []
    for a, b in pts:
        nx = (a - (x0 + x1) / 2) / max(1, (x1 - x0) / 2) * amp + g.normal(0, .16); ny = (b - (y0 + y1) / 2) / max(1, (y1 - y0) / 2) * amp + g.normal(0, .16); q = np.array([nx, ny, np.sqrt(max(.12, 1.25 - nx * nx - ny * ny))]); val.append(.36 + .56 * (q / np.linalg.norm(q)) @ L)
    val = np.array(val)[cell]; s.shade(m, r, val + bias + (s.noise(4, 3, seed + 1) - .5) * .16, lo, hi)
    e = m & ((cell != np.roll(cell, -1, 1)) | (cell != np.roll(cell, -1, 0))); s.shift(e & (val > .5), 1); s.shift(e & (val < .34), -1); return cell, val

def plank(s, m, r, seed, v=.6, vertical=False):
    """One board: long grain, lit top/left edge, dark bottom/right edge."""
    s.shade(m, r, v + (s.noise(*((1.4, 12) if vertical else (12, 1.4)), seed) - .5) * .42); p = np.pad(m, 1)
    s.shift(m & ~p[:-2, 1:-1], 1); s.shift(m & ~p[1:-1, :-2], 1); s.shift(m & ~p[2:, 1:-1], -2); s.shift(m & ~p[1:-1, 2:], -1)
