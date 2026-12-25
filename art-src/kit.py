"""Σ-ROGUE 도트: 모든 그림이 함께 쓰는 재질 색과 붓."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from pixelkit import *
import numpy as np
FONT = '/usr/share/fonts/opentype/unifont/unifont.otf'
R = Ramps(
    gown=['#4a0f24', '#86182c', '#c22e2e', '#ec5636', '#ff8f56', '#ffc890'],     # 주인공만 쓰는 주홍
    ink=['#12122a', '#1e2148', '#303a70', '#4c5c9c', '#7c90c8'],
    hair=['#4a3a5e', '#86749a', '#c0b0c4', '#ece2dc', '#fffaf0'],
    skin=['#7a3a3c', '#b8685a', '#e8a07a', '#ffd0a4', '#ffeccc'],
    gold=['#4c2618', '#8c4c1c', '#cc8424', '#f6be3c', '#ffe88c', '#fffbe0'],
    steel=['#1e2038', '#454c70', '#7684a4', '#b0c0d0', '#f0f8fa'],
    leath=['#2c1620', '#54282a', '#8a4a34', '#bc7a48'],
    bron=['#1c1a2c', '#3a3044', '#6a4c4c', '#a07450', '#d4a868', '#f8dca0'],
    verd=['#14283c', '#1e4a58', '#328070', '#68b48c', '#bce4b4'],
    blue=['#102450', '#1c4a8c', '#2f7cc4', '#5cb4ec', '#a8e4fc', '#eefcff'],     # 고블린
    viol=['#2a1254', '#50269a', '#7c46cc', '#a878f0', '#d4b0ff', '#fbf0ff'],     # 슬라임
    pink=['#8a1c5c', '#d8407c', '#ff8a9c', '#ffd0c4'],
    bone=['#54403c', '#947860', '#ccb48c', '#f0e0b8', '#fffbe6'],
    paper=['#6a4a3c', '#b08c64', '#dcc094', '#f6e6c0', '#fffbe8'],
    dark=['#0e0c1c', '#1a182e', '#2a2844', '#424064'],
    grn=['#0c3038', '#1a5c4c', '#2e9460', '#66c878', '#b0f0a0', '#f0ffe0'],     # 박쥐·히드라
    rose=['#4a0c2c', '#94204a', '#d83c54', '#ff7468', '#ffb498', '#fff0dc'],    # 임프·악마
    stone=['#1c2238', '#3c4664', '#626f90', '#8f9cb8', '#c2ccd8', '#f2f6f6'],
    clay=['#3a2430', '#6c4a4a', '#9c7460', '#c8a07c', '#ecd0a4', '#fff2d4'],
    ember=['#8c1c1c', '#e0481c', '#ff8c2c', '#ffcc58', '#fff6c8'],
    red=['#3c0c1c', '#8c1c2c', '#dc3a38', '#ff8060'])
class P(Spr):
    def __init__(s, w, h): super().__init__(w, h, R)
    def at(s, o, ang=0.):
        a = np.radians(ang); dx, dy = s.x - o[0], s.y - o[1]; return dx * np.cos(a) + dy * np.sin(a), -dx * np.sin(a) + dy * np.cos(a)
    def part(s, m, r, v, lo=1, hi=None, line=True):
        if not m.any(): return m
        if line: s.flat(contour(m), r, 0)
        s.shade(m, r, v, lo, None if hi is None else min(hi, s.R.n[r] - 1)); return m
    def bar(s, a, b, r0, r, r1=None, v=.55, lo=1, hi=None, line=True):
        a, b = np.array(a, float), np.array(b, float); d = b - a; q = np.clip(((s.x - a[0]) * d[0] + (s.y - a[1]) * d[1]) / (d @ d + 1e-6), 0, 1)
        ex, ey = s.x - a[0] - q * d[0], s.y - a[1] - q * d[1]; w = r0 + ((r0 if r1 is None else r1) - r0) * q; m = np.hypot(ex, ey) <= w
        return s.part(m, r, v - (ex * .45 + ey * .75) / np.maximum(w, .6) * .42, lo, hi, line)
    def disc(s, c, rad, r, v=.55, lo=1, hi=None, line=True, ry=None):
        ex, ey = (s.x - c[0]) / rad, (s.y - c[1]) / (ry or rad); return s.part(ex * ex + ey * ey <= 1, r, v - (ex * .42 + ey * .72) * .45, lo, hi, line)
    def rows(s, x, y, rows, key):
        for j, r in enumerate(rows):
            for i, q in enumerate(r):
                if q in key: s.dot([(x + i, y + j)], *key[q])
    def text(s, t, x, y, r, lv, size=16, line=None, align='left', bold=False, k=1):
        m = letters(t, size, bold, FONT); m = np.kron(m, np.ones((k, k), bool)) if k > 1 else m; h, w = m.shape; x = int(round(x - (w / 2 if align == 'center' else w if align == 'right' else 0))); y = int(round(y))
        a = np.zeros((s.h, s.w), bool); ys, xs = np.where(m); q = (ys + y >= 0) & (ys + y < s.h) & (xs + x >= 0) & (xs + x < s.w); a[ys[q] + y, xs[q] + x] = True
        if line: s.flat(contour(a) | roll(contour(a), 1, 0), *line)
        s.flat(a, r, lv); return w, a
class F(P):
    """발밑 가운데가 (0,0), 위가 +y 인 좌표로 그리는 캐릭터 판."""
    def __init__(s, w, h, cx=None, g=None):
        super().__init__(w, h); s.cx, s.g = cx or w // 2, g or h - 8; s.u, s.v = s.x - s.cx, s.g - 1 - s.y
    def q(s, x, y): return np.array([s.cx + x, s.g - 1 - y], float)
    def Q(s, *p): return s.poly([s.q(*a) for a in p])
    def B(s, a, b, r0, r, r1=None, **k): return s.bar(s.q(*a), s.q(*b), r0, r, r1, **k)
    def D(s, c, rad, r, v=.55, lo=1, hi=None, line=True, ry=None): return s.disc(s.q(*c), rad, r, v, lo, hi, line, ry)
    def T(s, t, x, y, r, lv, size=16, line=None, bold=True, k=1):
        m = letters(t, size, bold, FONT) if k == 1 else None; h = (m.shape[0] if m is not None else 12 * k); a = s.q(x, y); return s.text(t, a[0] + .5, a[1] - h / 2 + .5, r, lv, size, line, 'center', bold, k)
    def dotu(s, pts, r, lv): s.dot([tuple(np.round(s.q(*p)).astype(int)) for p in pts], r, lv)
    def L_(s, pts, w=1): return s.line([s.q(*p) for p in pts], w)
    def chain(s, pts, radii, r, v=.55, lo=1, hi=None, light=(-.45, -.75)):
        """굽은 관: 목, 꼬리, 뿔. 점을 지나는 곡선을 따라 원을 깐다. 마스크와 자리(0..1), 옆(-1..1) 을 준다."""
        from pixelkit.figure import curve_pts
        c = curve_pts([s.q(*p) for p in pts], 70); w = np.interp(np.linspace(0, 1, 70), np.linspace(0, 1, len(radii)), radii); d = np.hypot(s.x[..., None] - c[:, 0], s.y[..., None] - c[:, 1]) - w; i = d.argmin(-1); m = d.min(-1) <= 0
        tg = np.gradient(c, axis=0); tg /= np.linalg.norm(tg, axis=1, keepdims=True) + 1e-6; ex, ey = s.x - c[i, 0], s.y - c[i, 1]; side = (ex * tg[i, 1] - ey * tg[i, 0]) / np.maximum(w[i], .6)
        s.part(m, r, v + (ex * light[0] + ey * light[1]) / np.maximum(w[i], .6) * .42, lo, hi); return m, i / 69., side
    def orb(s, c, rx, ry, r, v=.55, lo=1, hi=None, p=2.0, line=True):
        o = s.q(*c); ex, ey = (s.x - o[0]) / rx, (s.y - o[1]) / ry; m = abs(ex) ** p + abs(ey) ** p <= 1; return s.part(m, r, v - (ex * .40 + ey * .72) * .42, lo, hi, line)
    def eye(s, c, rx, ry, r='gold', look=0, mad=0, pupil=True, hurt=False):
        o = s.q(*c); m = s.ell(o[0], o[1], rx, ry); s.flat(contour(m), 'dark', 0)
        if hurt: s.flat(m, 'bone', 4); [s.flat(s.line([o + [-rx * .6 * hurt, sg * ry * .6], o + [rx * .5 * hurt, 0]], 2), 'dark', 0) for sg in (-1, 1)]; return
        s.flat(m, r, 4); s.flat(m & (s.y > o[1] + ry * .3), r, 3)
        if pupil: s.flat(s.ell(o[0] + look, o[1] + 1, max(1.1, rx * .34), ry * .62), 'dark', 0)
        s.dot([(round(o[0] - rx * .4), round(o[1] - ry * .4))], r, 5)
        if mad: s.flat(m & ((s.y - o[1]) < -ry * .35 + (s.x - o[0]) * mad), 'dark', 0)
    def done(s, lit_=True, kw=.5, kc=.25): s.px[s.g:] = -1; return lit(s.layer(), kw=kw, kc=kc) if lit_ else s.layer()
def world(o, ang, u, v): a = np.radians(ang); return np.array([o[0] + u * np.cos(a) - v * np.sin(a), o[1] + u * np.sin(a) + v * np.cos(a)])
def lit(L, warm='#ffb060', cool='#c4d0ff', kw=.55, kc=.40):
    """왼쪽 위 달빛은 윗선에, 오른쪽 통로의 호박빛은 오른쪽 선에. 움직이는 모든 것에 똑같이 건다."""
    a = L.a; lum = L.c @ [.299, .587, .114]
    right = a & ~roll(a, 0, -2) & roll(a, 0, 3) & roll(a, 0, -1); L.c[right] = mix(L.c, rgb(warm), kw)[right]
    top = a & ~roll(a, 2, 0) & roll(a, 1, 0) & roll(a, -3, 0) & (lum > 30); L.c[top] = mix(L.c, rgb(cool), kc)[top]; return L
def view(rows, path, bg=('#262a5c', '#58305c', '#b0644c'), scale=3, gap=4):
    """동작표나 물건을 게임 바탕색 위에 늘어놓는다."""
    rows = [[f[0] if isinstance(f, tuple) else f for f in r] for r in rows]; w = max(sum(f.w + gap for f in r) for r in rows) + gap; h = sum(max(f.h for f in r) + gap for r in rows) + gap
    y, x = np.mgrid[0:h, 0:w]; c = grad(x / w + (fbm(80, 40, 3, 3, w, h) - .5) * .3, [(0, bg[0]), (.5, bg[1]), (1.1, bg[2])]); L = Layer(w, h); y0 = gap
    for r in rows:
        x0 = gap; b = max(f.h for f in r)
        for f in r: L.over(f, x0, y0 + b - f.h); x0 += f.w + gap
        y0 += b + gap
    c[L.a] = L.c[L.a]; return finish(c, path, hero=L.a, scale=scale, n=72)
