"""Brushes for people and animals with a coloured line. Use: from pixelkit.figure import *. Round parts lit once from the upper left, each part with a line in its own dark colour."""
import numpy as np
from .layer import rgb, mix, roll
from .rig import contour
LIGHT = np.array([-.48, -.62, .62]) / np.linalg.norm([-.48, -.62, .62])
def tone(r, v): r = np.asarray(r); return r[np.clip((np.clip(v, 0, .999) * len(r)).astype(int), 0, len(r) - 1)]
def ballv(L, cx, cy, rx, ry, bias=0.):
    """Light on an egg-shaped mass, 0..1, defined everywhere so several masks can share one light."""
    x, y = (L.x - cx) / rx, (L.y - cy) / ry; d = np.minimum(1, np.hypot(x, y)); k = np.maximum(1, np.hypot(x, y)); x, y = x / k, y / k; return np.clip(.40 + .60 * (x * LIGHT[0] + y * LIGHT[1] + np.sqrt(np.maximum(0, 1 - d * d)) * LIGHT[2]) + bias, 0, .999)
def part(L, m, r, v, ink=None):
    """One part: its line first (only over what is already there and just outside), then its tones."""
    if ink is not None: L.put(contour(m), ink)
    L.put(m, tone(r, np.broadcast_to(v, m.shape))); return m
def orb(L, cx, cy, rx, ry, r, ink=None, bias=0., clip=None):
    m = L.ell(cx, cy, rx, ry); m = m if clip is None else m & clip; return part(L, m, r, ballv(L, cx, cy, rx, ry, bias), ink)
def curve_pts(pts, n=60):
    p = np.array(pts, float); q = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]]); out = []
    for v in np.linspace(0, len(p) - 1 - 1e-6, n): j = int(v); u = v - j; a, b, c, d = q[j:j + 4]; out.append(.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3))
    return np.array(out)
def tube(L, pts, radii, r, ink=None, bias=0.):
    """Soft limb, ear, tail: circles along a curve. Returns mask, place along it (0..1), side (-1..1)."""
    c = curve_pts(pts); w = np.interp(np.linspace(0, 1, len(c)), np.linspace(0, 1, len(radii)), radii); d = np.hypot(L.x[..., None] - c[:, 0], L.y[..., None] - c[:, 1]) - w; i = d.argmin(-1); m = d.min(-1) <= 0
    tg = np.gradient(c, axis=0); tg /= np.linalg.norm(tg, axis=1, keepdims=True) + 1e-6; ex, ey = L.x - c[i, 0], L.y - c[i, 1]; side = (ex * tg[i, 1] - ey * tg[i, 0]) / w[i]; v = np.clip(.52 + .46 * (ex * LIGHT[0] + ey * LIGHT[1]) / w[i] + bias, 0, .999); part(L, m, r, v, ink); return m, i / (len(c) - 1), side
def rimline(L, c):
    """Final line round the whole figure."""
    m = L.a.copy(); o = contour(m) & ~m; L.put(o, c); return L
