"""Quarter-view (2:1) picture builder. Use: from pixelkit.iso import *. Every screen pixel is a ray into the room, so each solid gets exact faces, texture
coordinates, hiding and cast shadows at the game's own pixel size: nothing is ever scaled or rotated after drawing.
World: x runs to the lower right, y to the lower left, z up, 1 unit = 1 pixel. Ray through a pixel: (fx + t, fy + t, t); larger t = nearer."""
import numpy as np
from .layer import size, rgb, mix, smooth, roll, Layer

LAMP_MODEL = np.array([1., 1., .8]) / np.linalg.norm([1., 1., .8])
_tab = np.random.default_rng(77).random((64, 64))
def vn(u, v, seed=0):
    """Value noise at any coordinates, 0..1."""
    u, v = np.asarray(u, float) + seed * 7.31, np.asarray(v, float) + seed * 3.17; a, b = np.floor(u).astype(int), np.floor(v).astype(int); f, g = u - a, v - b
    f, g = f * f * (3 - 2 * f), g * g * (3 - 2 * g); T = lambda i, j: _tab[i % 64, j % 64]
    return (T(a, b) * (1 - f) + T(a + 1, b) * f) * (1 - g) + (T(a, b + 1) * (1 - f) + T(a + 1, b + 1) * f) * g
def pick(r, v):
    """Value 0..1 to a clean tone of ramp r."""
    r = np.asarray(r); return r[np.clip((np.clip(v, 0, .999) * len(r)).astype(int), 0, len(r) - 1)]
def rot(yaw=0, rx=0, ry=0):
    a, b, c = np.radians([yaw, rx, ry]); Z = np.array([[np.cos(a), -np.sin(a), 0], [np.sin(a), np.cos(a), 0], [0, 0, 1]]); X = np.array([[1, 0, 0], [0, np.cos(b), -np.sin(b)], [0, np.sin(b), np.cos(b)]]); Y = np.array([[np.cos(c), 0, np.sin(c)], [0, 1, 0], [-np.sin(c), 0, np.cos(c)]]); return Z @ X @ Y
def _tuple(o, n):
    """Texture result -> colour, mask, light."""
    if not isinstance(o, tuple): o = (o,)
    c = np.broadcast_to(np.asarray(o[0], float), (n, 3)); m = np.ones(n, bool) if len(o) < 2 or o[1] is None else o[1]; e = np.zeros((n, 3)) if len(o) < 3 or o[2] is None else np.broadcast_to(o[2], (n, 3)); return c, m, e

class Iso:
    def __init__(s, w, h, ox, oy):
        s.w, s.h, s.ox, s.oy = w, h, ox, oy; s.Y, s.X = np.mgrid[0:h, 0:w]; a, b = s.X + .5 - ox, s.Y + .5 - oy
        s.fx, s.fy = b + a / 2, b - a / 2; s.t = np.full((h, w), -1e6); s.alb = np.zeros((h, w, 3)); s.nor = np.zeros((h, w, 3)); s.emi = np.zeros((h, w, 3)); s.flat = np.zeros((h, w)); s.id = np.zeros((h, w), int); s.n = 0; s.occ = []; s.noline = set(); s.group = None
    def scr(s, x, y, z=0): return s.ox + x - y, s.oy + (x + y) / 2 - z
    def _box(s, pts):
        q = np.array([s.scr(*p) for p in pts]); x0, y0 = np.floor(q.min(0)).astype(int) - 1; x1, y1 = np.ceil(q.max(0)).astype(int) + 2; return slice(max(0, y0), max(0, min(s.h, y1))), slice(max(0, x0), max(0, min(s.w, x1)))
    def _write(s, sl, m, t, c, n, e, flat=0.):
        """m: mask inside window sl; the rest are per-masked-pixel arrays."""
        T = s.t[sl]; ys, xs = np.where(m); k = t > T[ys, xs]; ys, xs = ys[k], xs[k]
        if s.group is None: s.n += 1; i = s.n
        else: i = s.group
        T[ys, xs] = t[k]; s.alb[sl][ys, xs] = c[k]; s.nor[sl][ys, xs] = n[k]; s.emi[sl][ys, xs] = e[k]; s.flat[sl][ys, xs] = flat; s.id[sl][ys, xs] = i; return i
    def box(s, c, size, tex, R=None, cast=True, line=True):
        """c: centre of the base. tex(face, u, v, W, H) -> colour[, mask[, light]]; face 'l' looks to the lower left, 'r' to the lower right, 't' up.
        u runs left to right on screen, v up (for 't': u along x, v along y)."""
        R = np.eye(3) if R is None else R; w, d, h = size; c = np.array(c, float); hs = np.array([w / 2, d / 2, h / 2]); mid = np.array([0, 0, h / 2])
        P = [c + R @ (mid + hs * np.array(k)) for k in np.ndindex(2, 2, 2) for k in [np.array(k) * 2 - 1]]; sl = s._box(P); fx, fy = s.fx[sl], s.fy[sl]
        if fx.size == 0: return
        o = np.stack([fx - c[0], fy - c[1], np.zeros_like(fx) - c[2]], -1) @ R - mid; d_ = np.ones(3) @ R; d_ = np.where(abs(d_) < 1e-7, 1e-7, d_); a, b = (-hs - o) / d_, (hs - o) / d_; near, far = np.minimum(a, b), np.maximum(a, b); t0, t1 = near.max(-1), far.min(-1); m = t1 > t0 + 1e-6
        if cast: s.occ.append((c + R @ mid, R, hs - .05))
        if not m.any(): return
        ax = far.argmin(-1)[m]; t = t1[m]; q = o[m] + t[:, None] * d_ + mid; C, M, E, N = np.zeros((len(t), 3)), np.zeros(len(t), bool), np.zeros((len(t), 3)), np.zeros((len(t), 3))
        for i, f in enumerate('rlt'):
            k = ax == i
            if not k.any(): continue
            sg = np.sign(d_[i]); p = q[k]; u, v, W_, H_ = ((d / 2 - p[:, 1] * sg, p[:, 2], d, h) if i == 0 else (p[:, 0] * sg + w / 2, p[:, 2], w, h) if i == 1 else (p[:, 0] + w / 2, p[:, 1] + d / 2, w, d)); C[k], M[k], E[k] = _tuple(tex(f, u, v, W_, H_), k.sum()); e = np.zeros(3); e[i] = sg; N[k] = R @ e
        m2 = m.copy(); m2[m] = M; i = s._write(sl, m2, t[M], C[M], N[M], E[M])
        if not line: s.noline.add(i)
        return i
    def bx(s, x, y, z, w, d, h, tex, yaw=0, **k): return s.box((x + w / 2, y + d / 2, z), (w, d, h), tex, rot(yaw) if yaw else None, **k)
    def rev(s, c, prof, tex, R=None, cast=True, line=True, step=.22):
        """Surface of revolution. prof: [(height, radius)...] bottom to top. tex(u angle -pi..pi (0 faces the viewer), v height, n) -> colour[, mask[, light]]."""
        R = np.eye(3) if R is None else R; c = np.array(c, float); hh, rr = np.array(prof, float).T; r = rr.max(); lo, hi = hh[0], hh[-1]; mid = np.array([0, 0, (lo + hi) / 2])
        P = [c + R @ np.array([r * a, r * b, z]) for a in (-1, 1) for b in (-1, 1) for z in (lo, hi)]; sl = s._box(P); fx, fy = s.fx[sl], s.fy[sl]
        if cast: s.occ.append((c + R @ mid, R, np.array([r * .72, r * .72, (hi - lo) / 2 - .05])))
        if fx.size == 0: return
        o = np.stack([fx - c[0], fy - c[1], np.full_like(fx, -c[2])], -1) @ R; d = np.ones(3) @ R; rb = np.hypot(r, (hi - lo) / 2) / 1.732 + .5; tc = ((mid - o) @ d) / 3; hit = np.full(fx.shape, -1e9); cap = np.zeros(fx.shape, bool); done = np.zeros(fx.shape, bool)
        for k in np.arange(rb, -rb, -step):
            t = tc + k; z = o[..., 2] + d[2] * t; ins = ~done & (z >= lo) & (z <= hi)
            if not ins.any(): continue
            q = np.hypot(o[..., 0] + d[0] * t, o[..., 1] + d[1] * t); ins &= q <= np.interp(z, hh, rr); hit[ins] = t[ins]; cap |= ins & (((z + d[2] * step) > hi) | ((z + d[2] * step) < lo)); done |= ins
        if not done.any(): return
        t = hit[done]; p = o[done] + t[:, None] * d; rad = np.maximum(np.hypot(p[:, 0], p[:, 1]), 1e-6); e = .4; sl_ = (np.interp(p[:, 2] + e, hh, rr) - np.interp(p[:, 2] - e, hh, rr)) / (2 * e); n = np.stack([p[:, 0] / rad, p[:, 1] / rad, -sl_], -1); n /= np.linalg.norm(n, axis=1, keepdims=True); cp = cap[done]; n[cp] = [0, 0, np.sign(d[2])]
        view = R.T @ np.array([1., 1., 0]); an = np.arctan2(view[1], view[0]); u = (np.arctan2(p[:, 1], p[:, 0]) - an + np.pi) % (2 * np.pi) - np.pi; C, M, E = _tuple(tex(-u, p[:, 2], n), len(t)); m = done.copy(); m[done] = M; i = s._write(sl, m, t[M], C[M], (n @ R.T)[M], E[M])
        if not line: s.noline.add(i)
        return i
    def ball(s, c, r, tex, sq=1., **k): a = np.linspace(-1, 1, 25); return s.rev((c[0], c[1], c[2]), [(q * r * sq, r * np.sqrt(max(0, 1 - q * q)) + .02) for q in a], tex, **k)
    def rod(s, a, b, r, tex, **k):
        """Round stick from a to b."""
        a, b = np.array(a, float), np.array(b, float); z = b - a; n = np.linalg.norm(z); z /= n; x = np.cross([0, 0, 1.], z); x = np.array([1., 0, 0]) if np.linalg.norm(x) < 1e-6 else x / np.linalg.norm(x); return s.rev(a, [(0, r), (n, r)], tex, np.stack([x, np.cross(z, x), z], 1), **k)
    def sprite(s, L, x, y, z=0, foot=(0, 0), light=.75, wide=8, tall=40, lift=0.):
        """Stand a drawn Layer in the room: foot (pixel inside the layer) lands on world point (x, y, z). light: how much the room's light tints it."""
        px, py = s.scr(x, y, z); dx, dy = int(round(px - foot[0])), int(round(py - foot[1])); ys, xs = np.where(L.a); Y, X = ys + dy, xs + dx; k = (Y >= 0) & (Y < s.h) & (X >= 0) & (X < s.w); ys, xs, Y, X = ys[k], xs[k], Y[k], X[k]
        # upright card through the foot that faces the viewer: x + y stays constant
        t = (x + y - (s.fx + s.fy)[Y, X]) / 2 + lift; s.n += 1; q = t > s.t[Y, X]; ys, xs, Y, X, t = ys[q], xs[q], Y[q], X[q], t[q]
        s.t[Y, X] = t; s.alb[Y, X] = L.c[ys, xs]; s.emi[Y, X] = L.e[ys, xs]; s.nor[Y, X] = LAMP_MODEL; s.flat[Y, X] = 1 - light; s.id[Y, X] = s.n; s.noline.add(s.n); s.occ.append((np.array([x, y, z + tall / 2]), np.eye(3), np.array([wide / 2, wide / 2, tall / 2]))); m = np.zeros((s.h, s.w), bool); m[Y, X] = True; return s.n, m
    # ---- light ----
    def pos(s): return np.stack([s.fx + s.t, s.fy + s.t, s.t], -1)
    def blocked(s, P, N, L, m, skip=0.):
        """True where something stands between P and the light at L: one point, or a whole field (h, w, 3) of points for sunlight."""
        out = np.zeros(m.shape, bool); ys, xs = np.where(m); p = P[ys, xs] + N[ys, xs] * .9; one = np.ndim(L) == 1; d = (L if one else L[ys, xs]) - p; b = np.zeros(len(ys), bool)
        for c, R, h in s.occ:
            if one and (abs(c - L).max() < skip or (abs((L - c) @ R) < h + .3).all()): continue
            o = (p - c) @ R; e = d @ R; e = np.where(abs(e) < 1e-6, 1e-6, e); a, q = (-h - o) / e, (h - o) / e; t0, t1 = np.minimum(a, q).max(1), np.maximum(a, q).min(1); b |= (t1 > t0) & (t1 > .02) & (t0 < .97)
        out[ys, xs] = b; return out
    def ao(s, r=11, n=28, k=1.):
        """Darkness of corners and of the places where things stand on other things."""
        P, o, w = s.pos(), np.zeros((s.h, s.w)), 0; g = np.random.default_rng(3)
        for i in range(n):
            a = i * 2.39996; q = r * np.sqrt((i + .5) / n); dx, dy = int(round(np.cos(a) * q)), int(round(np.sin(a) * q))
            if dx == dy == 0: continue
            Q = np.roll(P, (dy, dx), (0, 1)); v = Q - P; l = np.linalg.norm(v, axis=-1) + 1e-6; o += np.clip((v * s.nor).sum(-1) / l - .08, 0, 1) * np.clip(1.6 - l / (r * 1.5), 0, 1); w += 1
        return np.clip(1 - o / w * 2.6 * k, .25, 1)
    def edges(s, near=2.6):
        """dark: outline on the nearer thing. lit: edges that catch light (top of a box, its front corner)."""
        T, I, N = s.t, s.id, s.nor; nl = np.isin(I, list(s.noline)); sh = lambda A, dy, dx: np.roll(A, (dy, dx), (0, 1)); dark = np.zeros(T.shape, bool)
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)): dark |= (T - sh(T, dy, dx) > near + .5) & (I != sh(I, dy, dx)) & (T > -1e5)
        below, right = sh(N, -1, 0), sh(N, 0, -1); same = I == sh(I, -1, 0); lit = same & (N[..., 2] > .7) & (below[..., 2] < .5) & (abs(T - sh(T, -1, 0)) < 3)
        lit |= (I == sh(I, 0, -1)) & (N[..., 1] > .9) & (right[..., 0] > .9) & (abs(T - sh(T, 0, -1)) < 3); return dark & ~nl, lit & ~nl & ~dark
    def light(s, ambient, lamps, sun=None, soft=True, gain=1.55, line=(.50, .42, .58)):
        """Colours of the finished room: ambient * corner darkness + every lamp with real cast shadows + an optional sun or moon, then outlines and lit edges.
        ambient: (r, g, b) around .3 for a night interior, .7 for day. lamps: [((x, y, z), (r, g, b), power about 1, reach in units)]. sun: ((x, y, z) direction TOWARD the light, (r, g, b)).
        soft: three samples per lamp (three times slower; use False for drafts). Returns (colour, own colour); add halo() at scr(lamp position) and grade() afterwards."""
        P, N = s.pos(), s.nor; ao = s.ao(); E = (np.array(ambient, float) * (.62 + .5 * (.5 + .5 * N[..., 2]))[..., None]) * ao[..., None]; jit = [(0, 0, 0), (3, -2, 2), (-2, 3, -2)] if soft else [(0, 0, 0)]; seen = s.t > -1e5
        for pos, col, pw, reach in lamps:
            L = np.array(pos, float); d = L - P; r = np.linalg.norm(d, axis=-1); m = seen & (r < reach)
            if not m.any(): continue
            nl = np.clip((d * N).sum(-1) / (r + 1e-6) * .85 + .15, 0, 1); f = np.clip(1 - r / reach, 0, 1) ** 1.3 / (1 + (r / 46) ** 2) * 2.1; vis = sum(~s.blocked(P, N, L + np.array(j), m, 16.) for j in jit) / len(jit); E += (pw * nl * f * vis * m * (.55 + .45 * ao))[..., None] * np.array(col, float)
        if sun is not None:
            M = np.array(sun[0], float); M /= np.linalg.norm(M); vis = ~s.blocked(P, N, P + M * 160, seen); E += (vis * np.clip(N @ M, 0, 1) * seen)[..., None] * np.array(sun[1], float)
        fl = s.flat[..., None]; E = E * (1 - fl) + (np.array([.80, .66, .60]) + E * .25) * fl; c = np.clip(1 - np.exp(-(np.clip(s.alb, 0, 255) / 255) ** 2 * E * gain * 1.25), 0, 1) ** .5 * 255
        dark, lit = s.edges(); c[dark] = c[dark] * np.array(line); c[lit] = 255 - (255 - c[lit]) * [.84, .88, .93]; return np.maximum(c, np.minimum(s.emi, 255)), s.alb.copy()
