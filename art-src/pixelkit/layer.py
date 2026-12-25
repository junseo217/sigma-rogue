"""Canvas, colour helpers and Layer: an RGB sheet with a hard on/off mask (pixel art has no soft edges)."""
import numpy as np
from PIL import Image, ImageDraw
_S = [320, 180]

def canvas(w, h):
    """Choose this game's native resolution. Call once, before drawing. Returns (W, H)."""
    _S[:] = [int(w), int(h)]; return _S[0], _S[1]
def size(): return _S[0], _S[1]

def rgb(c): return np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)], float)
def ramp(*c): return [rgb(x) for x in c]                       # dark -> light
def mix(a, b, t):
    """a to b. t: one number, a field (h, w), or the same field already shaped (h, w, 1)."""
    if np.ndim(t): t = np.asarray(t); t = t if t.ndim > 2 and t.shape[-1] == 1 else t[..., None]
    return a * (1 - t) + b * t
def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def step(v, n): return np.round(v * n) / n                     # quantise light so it stays in visible bands
def roll(m, dy, dx):
    """Shift without wrapping around the edge."""
    o = np.zeros_like(m); h, w = m.shape[:2]
    o[max(dy, 0):h + min(dy, 0), max(dx, 0):w + min(dx, 0)] = m[max(-dy, 0):h + min(-dy, 0), max(-dx, 0):w + min(-dx, 0)]; return o

class Layer:
    """c: colour, a: is there a pixel, e: light this pixel gives off (used by bloom)."""
    def __init__(s, w=None, h=None):
        s.w, s.h = w or _S[0], h or _S[1]; s.c = np.zeros((s.h, s.w, 3)); s.e = np.zeros((s.h, s.w, 3)); s.a = np.zeros((s.h, s.w), bool); s.y, s.x = np.mgrid[0:s.h, 0:s.w]
    # masks
    def poly(s, pts): im = Image.new('1', (s.w, s.h)); ImageDraw.Draw(im).polygon([(round(float(a)), round(float(b))) for a, b in pts], fill=1); return np.array(im)
    def line(s, pts, w=1): im = Image.new('1', (s.w, s.h)); ImageDraw.Draw(im).line([(round(float(a)), round(float(b))) for a, b in pts], fill=1, width=w); return np.array(im)
    def ell(s, cx, cy, rx, ry): return ((s.x - cx) / rx) ** 2 + ((s.y - cy) / ry) ** 2 <= 1
    def rect(s, a, b, c, d): return (s.x >= a) & (s.x <= c) & (s.y >= b) & (s.y <= d)
    # paint
    def put(s, m, c):
        m = m & np.ones((s.h, s.w), bool); s.c[m] = c[m] if getattr(c, 'ndim', 1) == 3 else c; s.e[m] = 0; s.a |= m
    def glow(s, m, c, k=1.): s.put(m, c); s.e[m & np.ones((s.h, s.w), bool)] = np.asarray(c) * k
    def dots(s, pts, c):
        for a, b in pts:
            a, b = int(round(a)), int(round(b))
            if 0 <= a < s.w and 0 <= b < s.h: s.c[b, a] = c; s.e[b, a] = 0; s.a[b, a] = True
    def tint(s, m, c, t): m = m & s.a; s.c[m] = s.c[m] * (1 - t) + np.asarray(c) * t
    def over(s, o, dx=0, dy=0):
        """Stamp another layer on top, moved by whole pixels."""
        ys, xs = np.where(o.a); Y, X = ys + int(dy), xs + int(dx); k = (Y >= 0) & (Y < s.h) & (X >= 0) & (X < s.w)
        s.c[Y[k], X[k]] = o.c[ys[k], xs[k]]; s.e[Y[k], X[k]] = o.e[ys[k], xs[k]]; s.a[Y[k], X[k]] = True; return s
    def art(s, x, y, rows, key):
        """Hand-placed pixels: rows of characters, key maps a character to a colour. '.' and ' ' are empty."""
        for j, r in enumerate(rows): [s.dots([(x + i, y + j)], key[q]) for i, q in enumerate(r) if q in key]
    def flip(s): o = Layer(s.w, s.h); o.c, o.e, o.a = s.c[:, ::-1].copy(), s.e[:, ::-1].copy(), s.a[:, ::-1].copy(); return o
    def crop(s):
        ys, xs = np.where(s.a); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; o = Layer(x1 - x0, y1 - y0); o.c, o.e, o.a = s.c[y0:y1, x0:x1].copy(), s.e[y0:y1, x0:x1].copy(), s.a[y0:y1, x0:x1].copy(); return o
    def rgba(s): return Image.fromarray(np.dstack([np.clip(s.c, 0, 255), s.a * 255]).round().astype(np.uint8), 'RGBA')
