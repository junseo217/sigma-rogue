"""Pose helpers. A frame is redrawn from joint positions at pixel resolution; finished art is never rotated or scaled."""
import numpy as np
from .layer import roll

def seg(L, a, b, r, t, r2=None, light=(-.7, -.7)):
    """Limb from a to b, radius r (tapering to r2). t = (shade, mid, light), or 4 to 6 tones for limbs thicker than about 5px. light: where the light comes from; (.7, -.7) for upper right."""
    a, b = np.array(a, float), np.array(b, float); d = b - a; q = np.clip(((L.x - a[0]) * d[0] + (L.y - a[1]) * d[1]) / (d @ d + 1e-6), 0, 1)
    ex, ey = L.x - a[0] - q * d[0], L.y - a[1] - q * d[1]; R = r + ((r if r2 is None else r2) - r) * q; m = np.hypot(ex, ey) <= R; s = (ex * light[0] + ey * light[1]) / R
    if len(t) == 3: L.put(m, t[1]); L.put(m & (s > .35), t[2]); L.put(m & (s < -.45), t[0]); return m
    L.put(m, np.array(t, float)[np.clip(((s * .5 + .5) * len(t)).astype(int), 0, len(t) - 1)]); return m

def ik(hip, foot, l1, l2, bend):
    """Two-bone reach. Returns (knee, foot). bend +1/-1 picks the side the joint folds to. The foot stays where you planted it."""
    h, f = np.array(hip, float), np.array(foot, float); d = f - h; n = np.hypot(*d); D = min(n, l1 + l2 - .01); u = d / (n + 1e-6); a = (l1 * l1 - l2 * l2 + D * D) / (2 * D + 1e-6); return h + u * a + np.array([-u[1], u[0]]) * np.sqrt(max(0, l1 * l1 - a * a)) * bend, h + u * D

def contour(m):
    """The mask grown by one pixel: put it first in the line colour, then the part itself on top."""
    return m | roll(m, 1, 0) | roll(m, -1, 0) | roll(m, 0, 1) | roll(m, 0, -1)

def cloth(dx, dy, amp, phase, n=9, sp=2.6, k=.95):
    """Points of a scarf, tail or ribbon as offsets from its root. The wave runs root to tip, so the tip always arrives late.
    Step phase by 2*pi/frames for a seamless loop."""
    return [(dx * sp * i, dy * sp * i + amp * (i / n) ** .8 * np.sin(k * i - phase)) for i in range(n)]

def gait(p, stride=22, bob=1.6, lift=5, swing=30, run=False):
    """One moment p (0..1) of a walk or run, for a body seen from the side. Forward is +x, up is +y, the near foot lands at p = 0.
    Everything in the body answers the feet, which is what keeps the upper half from looking like a statue on legs:
    feet: [far, near] as (x, lift, pitch). pitch in degrees, minus = toe up (heel strike), plus = heel up (push off). Give each to foot().
    hip: how far the pelvis has risen (lowest just after landing). hips / shoulders: how far the NEAR side is ahead of the middle; they always oppose each other.
    arms: [far, near] angle of the upper arm from straight down, + forward. elbows: [far, near] extra bend. lean: degrees. head: rise of the head, later and smaller than the hip.
    late: same clock a little behind, for hair, coat, bag: use sin(2*pi*late)."""
    T = 2 * np.pi; st = .36 if run else .60; ease = lambda u: u * u * (3 - 2 * u)
    def one(p):
        p %= 1
        if p < st: u = p / st; return stride * (.5 - u) if not run else stride * (.42 - u * .9), 0., float(np.interp(u, [0, .16, .62, 1], [-16 if not run else -4, 0, 0, 34]))
        u = (p - st) / (1 - st); a, b = (-.5, .5) if not run else (-.48, .42); return stride * (a + (b - a) * ease(u)), lift * np.sin(np.pi * u) ** (.8 if run else 1.1), float(np.interp(u, [0, .35, .8, 1], [34, 46 if run else 24, -8, -16 if not run else -4]))
    c = np.cos(T * p); low = .12 if not run else .14; up = lambda q: -bob * np.cos(2 * T * (q - low))
    arm = lambda s: s * swing * np.cos(T * (p - .04)); bend = lambda a: (74 if run else 14) + max(0, a) * .7
    return dict(feet=[one(p + .5), one(p)], hip=up(p), hips=1.4 * c, shoulders=-2.2 * c, arms=[arm(1), arm(-1)], elbows=[bend(arm(1)), bend(arm(-1))], lean=12 if run else 4, head=up(p - .07) * .7, late=(p - .13) % 1)
def foot(x, lift, pitch, heel=3.5, toe=6., ankle=4.):
    """Sole and ankle of a foot from gait(), forward +x and up +y. It turns about the toe when pushing off and about the heel when landing, so the planted part never slides. Returns (heel, toe, ankle) points."""
    a = np.radians(-pitch); R = np.array([[np.cos(a), -np.sin(a)], [np.sin(a), np.cos(a)]]); pts = np.array([[-heel, 0], [toe, 0], [0, ankle]], float); piv = np.array([toe if pitch > 0 else -heel, 0.]); q = (pts - piv) @ R.T + piv; return [tuple(v + [x, lift]) for v in q]
def arm(shoulder, angle, bend, l1, l2):
    """Elbow and hand from angles (gait's arms and elbows), forward +x and up +y."""
    a, b = np.radians(angle), np.radians(angle + bend); e = np.array(shoulder, float) + l1 * np.array([np.sin(a), -np.cos(a)]); return e, e + l2 * np.array([np.sin(b), -np.cos(b)])
