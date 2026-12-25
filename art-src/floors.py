"""다섯 층의 전투 배경 960x350. 장면 좌표는 대표 장면과 같다(가운데 x=320, 발 디디는 줄 y=246). 좁은 화면은 양옆과 위를 잘라 쓴다."""
from kit import *
import kit, scene as S
OX, OY, W, H = 160, 50, 960, 350; canvas(W, H); FL, GY = 178, 246
_y, _x = np.mgrid[0:H, 0:W].astype(float); X, Y = _x - OX, _y - OY; O_ = np.array([OX, OY], float)
class SP(P):
    """장면 좌표로 그리는 판."""
    def __init__(s, w=W, h=H): super().__init__(w, h); s.x, s.y = X, Y
    def poly(s, p): return super().poly([np.array(a, float) + O_ for a in p])
    def line(s, p, w=1): return super().line([np.array(a, float) + O_ for a in p], w)
    def dot(s, p, r, lv): super().dot([(a + OX, b + OY) for a, b in p], r, lv)
    def text(s, t, x, y, *a, **k): return super().text(t, x + OX, y + OY, *a, **k)
halo = lambda c, x, y, *a, **k: kit.halo(c, x + OX, y + OY, *a, **k)
lamp = lambda c, own, x, y, *a, **k: kit.lamp(c, own, x + OX, y + OY, *a, **k)
mirror = lambda c, y0, *a, **k: kit.mirror(c, y0 + OY, *a, **k)
shafts = lambda L, sun, *a, **k: kit.shafts(L, (sun[0] + OX, sun[1] + OY), *a, **k)
S.W, S.H, S.X, S.Y, S.P, S.halo, S.lamp, S.mirror, S.shafts = W, H, X, Y, SP, halo, lamp, mirror, shafts
blocks, books, candle, flame = S.blocks, S.books, S.candle, S.flame
NO = np.zeros((H, W), bool)
def put(c, s, shadow=4):
    L = s.layer()
    if shadow: q = roll(L.a, shadow, shadow) & ~L.a; c[q] *= .58
    c[L.a] = L.c[L.a]; return L.a
def ground(c, ramp, hz=104., vx=320, cell=47., rows=6.4, pat=None, seed=12, jn=.05, y0=FL):
    """원근 바닥. pat(i, j, u, w) 가 칸의 밝기나 색 번호를 돌려준다."""
    m = Y >= y0; z = 74. / np.maximum(Y - hz, 1); px = (X - vx) * z / cell + .5; py = z * rows; i, j = np.floor(px), np.floor(py); u, w = px - i, py - j
    r = np.random.default_rng(seed).random(9973)[(i * 71 + j * 337 + 5000).astype(int) % 9973]; v = .48 + (r - .5) * .20 + (fbm(22, 5, 41) - .5) * .42; v = np.where(w > .93, v + .18, v); q = (u > .97) | (w < jn); v = np.where(q, .05, v); c[m] = tones(v, ramp)[m]
    if pat is not None:
        k = pat(i, j, u, w)
        for a, rr in k: a = a & m & ~q; c[a] = tones(v, rr)[a]
    return m, i, j, u, w, v
def column(c, x0, x1, ramp, seed, top=-50, base=FL + 6, flute=6, cap=True, light=-.15):
    """둥근 기둥. 세로 홈, 받침과 머리."""
    w = x1 - x0; u = (X - x0) / w; m = (u >= 0) & (u <= 1) & (Y < base) & (Y > top); v = .62 - (u - .5 - light) ** 2 * 1.5 - (u > .7) * (u - .7) * .8 + (fbm(5, 24, seed) - .5) * .28 + (np.abs((np.arccos(np.clip(1 - 2 * u, -1, 1)) / np.pi * flute) % 1 - .5) - .3) * .30; c[m] = tones(v, ramp)[m]
    if cap:
        for a, b, e in ((base - 7, base + 3, 7), (base - 12, base - 7, 4), (top, top + 8, 7), (top + 8, top + 13, 4)): q = (X >= x0 - e) & (X <= x1 + e) & (Y >= a) & (Y < b); c[q] = tones(.80 - (Y - a) / (b - a) * .42 - abs((X - x0) / w - .4) * .22 + (fbm(9, 4, seed) - .5) * .2, ramp)[q]; l = q & (Y >= b - 1); c[l] = rgb(ramp[0])
    q = (X > x1) & (X < x1 + 14) & (Y < FL) & (Y > top); c[q] *= (.55 + .45 * np.clip((X - x1) / 14, 0, 1))[q][:, None]; return m
def niche(c, cx, hw, y0, ramp, seed):
    """벽감 책장."""
    m = (abs(X - cx) < hw) & (Y < FL - 6) & ((Y > y0 + hw) | (np.hypot(X - cx, Y - y0 - hw) < hw)); r = kit.contour(kit.contour(kit.contour(m))) | kit.contour(kit.contour(m)); c[r | kit.contour(m)] = tones(.75 + (fbm(5, 5, seed) - .5) * .4, ramp)[r | kit.contour(m)]; c[m] = rgb(ramp[0]) * .7; g = np.random.default_rng(seed)
    for k, sy in enumerate(range(FL - 8, int(y0) + 14, -24)):
        q = m & (Y >= sy) & (Y < sy + 3); c[q] = tones(.7 - (Y - sy) * .15, ['#2c1620', '#54282a', '#8a4a34', '#bc7a48'])[q]; x = cx - hw + 3
        while x < cx + hw - 3:
            w, h = g.integers(3, 7), g.integers(11, 19); rr = [['#4a0f24', '#86182c', '#c22e2e'], ['#1e2148', '#303a70', '#4c5c9c'], ['#1e4a58', '#328070', '#68b48c'], ['#6a4c4c', '#a07450', '#d4a868']][g.integers(4)]; b = m & (X >= x) & (X < x + w) & (Y < sy) & (Y >= sy - h)
            if g.random() < .85: c[b] = tones(.75 - (X - x) / w * .5, rr)[b]; b &= (abs(Y - sy + h - 3) < .6); c[b] = rgb('#e0a848')
            x += w + 1
    return m
def light_up(own, keep, amb, dark=.42):
    c = own * amb / 255; c[keep] = own[keep]; return c
def bank(c, fm, k=.62, seed=7, skip=NO): mirror(c, FL + 4, fm & ~skip, np.clip(fbm(60, 7, 91) * .9, .12, .7) * smooth(FL, FL + 14, Y) * (.75 - .35 * smooth(230, 300, Y)) * k, 2.2, 1.0, seed)
def roof(c, k=.42, a=30, b=-50): c *= (1 - k * smooth(a, b, Y))[..., None]

def f1():
    """1층 아리스메틱 지하실: 달빛, 주판, 가마 통로. 넓은 화면에서는 양옆에 책장 벽감이 더 보인다."""
    pi0, bk0 = S.piers, S.back
    def back(c, emi): bk0(c, emi); niche(c, -78, 34, 40, S.STONE, 3); niche(c, 706, 34, 46, S.STONE, 6)
    def piers(c):
        for i, x in enumerate((-158, 764)): column(c, x, x + 34, S.STONE, 40 + i, flute=1)
        pi0(c)
    S.piers, S.back = piers, back; c, own, keep, fm, sh = S.room(); S.piers, S.back = pi0, bk0
    halo(c, 706, 120, 70, '#ff9a50', .22); roof(c, .35, 0, -50); return S.after(c, NO, sh)

T2 = ['#14263a', '#1f4656', '#33707a', '#5a9e98', '#94cbb8', '#d6f0dc']
def f2():
    """2층 기하학의 미궁: 모자이크 바닥, 떠 있는 정다면체, 컴퍼스가 벽에 그리는 빛의 작도."""
    own = np.zeros((H, W, 3)); emi = NO.copy(); v, j = blocks(X, Y, 44, 22, 5); own[:] = tones(v, T2)
    # 겹겹이 멀어지는 사각 문: 미궁
    for cx, sg in ((-66, 1), (706, -1)):
        for k in range(6):
            w, h = 62 * .78 ** k, 150 * .80 ** k; ox = cx + sg * k * 7; m = (abs(X - ox) < w) & (Y > FL - h) & (Y < FL + 1); own[m] = tones(.78 - k * .10 + (fbm(7, 7, k) - .5) * .35 - (abs(X - ox) / w > .92) * .3, T2)[m]; m = (abs(X - ox) < w - 9 * .8 ** k) & (Y > FL - h + 9 * .8 ** k) & (Y < FL + 1); own[m] = rgb(T2[0]) * (1.0 + k * .1)
        m = (abs(X - cx - sg * 40) < 9) & (Y > FL - 34) & (Y < FL + 1); own[m] = rgb('#c8fff0'); emi |= m
    # 가운데 벽: 큰 원형 석판에 삼평방 작도가 빛난다
    cx, cy, R0 = 320, 66, 98; d = np.hypot(X - cx, Y - cy); m = d < R0 + 12; own[m] = tones(.70 - (X - cx) * .002 - (Y - cy) * .003 + (fbm(8, 6, 9) - .5) * .4 - (np.floor(np.degrees(np.arctan2(Y - cy, X - cx)) / 12) % 2) * .08, T2)[m]; m = d < R0; own[m] = tones(.22 + (fbm(30, 12, 3) - .5) * .35, T2)[m]; own[(abs(d - R0) < 2)] = rgb(T2[0]); s = SP(); s.flat(abs(d - R0 - 6) < 1.2, 'gold', 3)
    for a in range(0, 360, 15): p = (cx + (R0 + 6) * np.cos(np.radians(a)), cy + (R0 + 6) * np.sin(np.radians(a))); s.disc(p, 3 if a % 45 == 0 else 1.6, 'gold', .6, 1, 4)
    put(own, s, 0); g = SP(); A, B, C = np.array([282., 92.]), np.array([330., 92.]), np.array([330., 56.])
    sq = lambda p, q: [p, q, q + [(q - p)[1], -(q - p)[0]], p + [(q - p)[1], -(q - p)[0]]]; ln = NO.copy(); fills = []
    for p, q in ((B, A), (C, B), (A, C)): z = sq(p, q); ln |= g.line(z + [z[0]], 2); fills.append(g.poly(z))
    for f, col in zip(fills, ('#2f9aa0', '#e0a040', '#d8604c')): own[f] = rgb(col) * .62
    f = g.poly([A, B, C]); own[f] = rgb('#d8fff0') * .5; ln |= g.line([A, B, C, A], 2) | (abs(d - 84) < 1) | (abs(np.hypot(X - A[0], Y - A[1]) - 60) < .8) & (d < 84); own[ln & (d < R0)] = rgb('#dcfff2'); emi |= ln & (d < R0)
    # 거대한 컴퍼스: 석판에 기대어 원을 긋는다
    s = SP(); h_ = (420, -30)
    for e, w in (((372, 62), 5), ((476, FL + 8), 6)): s.bar(h_, e, w, 'bron', w * .6, v=.62, hi=4); s.bar((h_[0] * .3 + e[0] * .7, h_[1] * .3 + e[1] * .7), e, w * .7, 'gold', 1, v=.62, hi=4)
    s.bar((394, 18), (446, 22), 3, 'gold', v=.6, hi=4); s.disc(h_, 13, 'gold', .56, 1, 4); s.disc(h_, 6, 'bron', .5, 1, 4); put(own, s, 6); emi |= np.hypot(X - 372, Y - 62) < 3; own[np.hypot(X - 372, Y - 62) < 3] = rgb('#ffffff')
    for i, (a, b) in enumerate(((-150, -118), (20, 50), (178, 204), (560, 592), (640, 652), (762, 796))): b - a > 15 and column(own, a, b, T2, 60 + i, flute=1, light=-.1)
    def pat(i, j, u, w): dg = (u + w) % 1 < .5; k = (i + j) % 2 == 0; return [(k & (abs(u - .5) + abs(w - .5) < .42), ['#6a4c30', '#a8743c', '#d8a452', '#f6d684']), (~k & (abs(u - .5) + abs(w - .5) < .42), ['#1a3050', '#285c88', '#4c94b8', '#9cd8e0']), ((abs(u - .5) + abs(w - .5) < .20), ['#d8f0dc', '#f4fff0'])]
    fm, i, j, u, w, v = ground(own, T2, pat=pat)
    # 떠 있는 정다면체
    s = SP(); solids = []
    def solid(c, r, n, rr):
        """정다면체: 바깥 다각형과 안쪽 삼각형을 이은 면마다 다른 밝기."""
        c = np.array(c, float); out = [c + r * np.array([np.cos(a), np.sin(a)]) for a in np.arange(n) * 2 * np.pi / n - np.pi / 2]; k = 3 if n == 6 else n; inn = [c + r * .52 * np.array([np.cos(a), np.sin(a)]) for a in np.arange(k) * 2 * np.pi / k + (np.pi / 2 if n == 6 else -np.pi / 2)]; faces = [inn]
        if n == 4: inn = [c + [r * .22, r * .12]]; faces = [[out[i], out[(i + 1) % 4], inn[0]] for i in range(4)]
        elif n == 3: inn = [c + [r * .12, r * .10]]; faces = [[out[i], out[(i + 1) % 3], inn[0]] for i in range(3)]
        elif n == 6: faces += [[inn[i], inn[(i + 1) % 3], out[(2 * i + 4) % 6]] for i in range(3)] + [[inn[i], out[(2 * i + 3) % 6], out[(2 * i + 4) % 6]] for i in range(3)] + [[inn[i], out[(2 * i + 3) % 6], out[(2 * i + 2) % 6]] for i in range(3)]
        else: faces += [[inn[i], inn[(i + 1) % n], out[(i + 1) % n], out[i]] for i in range(n)]
        m = s.poly(out); s.flat(contour(m), rr, 0); hi = R.n[rr] - 1
        for f in faces: g_ = np.mean(f, 0) - c; q = s.poly(f); s.shade(q & m, rr, .62 - (g_[0] * .5 + g_[1] * .8) / r * .75 - (X - c[0] + Y - c[1]) / r * .06, 1, hi)
        for f in faces: s.flat(s.line(list(f) + [f[0]]) & m, rr, hi)
        solids.append((c, r))
    solid((112, 54), 27, 6, 'blue'); solid((166, 112), 17, 4, 'rose'); solid((526, 46), 25, 5, 'gold'); solid((604, 98), 19, 3, 'grn'); solid((-10, 34), 17, 4, 'viol'); solid((648, 14), 17, 6, 'pink')
    POLY = s
    amb = grad(X / 640 + (fbm(150, 80, 71, 3) - .5) * .2, [(-.25, '#5a78c0'), (.1, '#5c9cc8'), (.45, '#a8dcc8'), (.7, '#e0c890'), (1, '#9a7ab8'), (1.25, '#5a5cae')]) * (.66 + .34 * smooth(-30, 150, Y))[..., None]; c = light_up(own, emi, amb); nr = ~emi
    lamp(c, own, 320, 70, 230, '#b8ffe4', .60, .9, nr); halo(c, 320, 70, 150, '#7cf0d0', .34); halo(c, 372, 62, 50, '#e8fff8', .7); lamp(c, own, 330, FL + 24, 260, '#c8ffe0', .60, .30, nr & fm)
    for (a, b), r in solids: halo(c, a, b, r * 2.8, '#ffe0a0', .30); lamp(c, own, a, FL + 26, 60, '#ffe8b0', .35, .3, nr & fm)
    for x in (-26, 666): halo(c, x, FL - 18, 80, '#80ffe0', .45); lamp(c, own, x, FL, 110, '#90ffe0', .5, .5, nr)
    put(c, POLY, 0); bank(c, fm, .85); roof(c, .5); return S.after(c, emi, np.ones((H, W)), 4, tint='#2a4a80')

T3 = ['#3a2348', '#64406a', '#94647c', '#c8948c', '#f0c4a0', '#fff0cc']
def f3():
    """3층 무한의 첨탑: 구름 위로 열린 테라스, 노을. 황금 나선으로 감겨 올라가는 계단탑."""
    sun = (418, 104); d = np.hypot((X - sun[0]) / 1.5, Y - sun[1]); sky = grad((Y + 50) / 236 + (fbm(120, 14, 3) - .5) * .16 + d * -.0002, [(0, '#2c2a78'), (.24, '#5c3c9c'), (.46, '#b04c98'), (.64, '#f0707c'), (.80, '#ffa868'), (.95, '#ffe0a0')]); own = sky.copy(); q = np.clip(1 - d / 170, 0, 1)[..., None]; own = own + q ** 2 * rgb('#ffb060') * .7
    stars(own, .0022, 5, [rgb('#ffffff'), rgb('#d8c8ff')], m=Y < 40); m = np.hypot(X - sun[0], Y - sun[1]) < 26; own[m] = rgb('#fffbe0'); emi = m & (Y < 0)
    # 구름: 뒤에서부터 세 겹, 해 쪽 테가 밝다
    for k, (yb, amp, col, ed, sd) in enumerate(((112, 34, '#d8648c', '#ffc08c', 3), (142, 30, '#a84c94', '#ff9c84', 6), (166, 24, '#6c3c8c', '#f0789c', 9))):
        n = fbm(46 - k * 6, 20, sd, 3); top = yb - (fbm(70, 400, sd + 1, 3) - .2) * amp * 2; f = Y - top + (n - .5) * 26; m = f > 0; own[m] = tones(np.clip(.9 - f / 44 + (n - .5) * .5, 0, 1), [mix(rgb(col), rgb('#3c2468'), .45), rgb(col), mix(rgb(col), rgb(ed), .55), rgb(ed)])[m]
    # 나선 계단탑: 층마다 1.618 배로 좁아진다
    def tower(cx, base, w0, n, dark=0., seed=2):
        y, w = base, w0
        for k in range(n):
            h = w * 1.25; m = (abs(X - cx) < w * (1 - (y - Y) / h * .10)) & (Y <= y) & (Y > y - h); u = (X - cx) / w; own[m] = mix(tones(.62 + u * .30 - (abs(u) > .8) * .1 + (fbm(7, 5, seed + k) - .5) * .35, T3), rgb('#a04c90'), dark)[m]
            st = m & (((Y - y) / h * -1 - (u * .5 + .5) * .75) % 1 < .13); own[st] = mix(rgb('#ffe8b0'), rgb('#c06090'), dark); st = roll(st, 2, 0) & m & ~st; own[st] *= .6
            for a in (-.45, .05, .5): z = m & (abs(X - cx - a * w) < w * .09) & (abs(Y - y + h * .55 + a * 6) < h * .15); own[z] = rgb('#ffd070'); 
            e = (abs(X - cx) < w * 1.12) & (Y <= y - h + 3) & (Y > y - h - 3); own[e] = mix(tones(.8 + u * .2, T3), rgb('#a04c90'), dark)[e]; y -= h; w /= 1.45
        m = (abs(X - cx) < w * 1.2 * (1 - (y - Y) / (w * 4))) & (Y <= y) & (Y > y - w * 4); own[m] = mix(tones(.5 + (X - cx) / w * .3, ['#4a1c50', '#8c2c5c', '#d8485c', '#ff8c64']), rgb('#a04c90'), dark)[m]; return y
    tower(560, 172, 34, 4, .30, 4); tower(-60, 176, 40, 4, .35, 7); tower(700, 178, 54, 4, .12, 5); tower(262, 170, 18, 4, .55, 9)
    # 큰 나선 창틀이 달린 앞쪽 아치 세 칸
    s = SP(); g_ = np.exp(-.3063 * np.linspace(0, 11, 200)); th = np.linspace(0, 11, 200); cen = np.array([150, 66]); pts = [cen + np.array([np.cos(a + 2.4), np.sin(a + 2.4)]) * 104 * k for a, k in zip(th, g_)]
    m = NO.copy(); 
    for k in range(199): m |= np.hypot(X - pts[k][0], Y - pts[k][1]) < 7.5 * (.35 + .65 * g_[k])
    s.part(m, 'gold', .55 - ((X - cen[0]) * -.003 + (Y - cen[1]) * .004) + (s.noise(8, 8, 4) - .5) * .3, 1, 4)
    for k, a in ((6, '1'), (38, '2'), (70, '3'), (104, '5')): s.disc(pts[k], 8 * (.5 + .5 * g_[k]), 'red', .55, 1, 3)
    put(own, s, 0)
    r = abs(np.hypot((X - 150) / 1.0, Y - 66) - 116) < 5; r &= Y < 176; own[r] = tones(.6 - (X - 150) * -.002 + (fbm(6, 6, 2) - .5) * .4, T3)[r]
    bal = (Y > FL - 20) & (Y < FL + 1); post = (abs((X + 1000) % 15 - 7.5) < 3.4 + 1.6 * np.sin((Y - FL) * .45)) & bal; own[post] = tones(.6 - ((X + 1000) % 15 - 7.5) * -.05 + (fbm(5, 5, 5) - .5) * .2, T3)[post]; q = (Y > FL - 25) & (Y < FL - 18); own[q] = tones(.9 - (Y - FL + 25) * .08 + (fbm(12, 3, 8) - .5) * .3, T3)[q]
    for i, (a, b) in enumerate(((-152, -118), (4, 30), (274, 302), (590, 616), (756, 790))): column(own, a, b, T3, 20 + i, flute=7, light=.18)
    def pat(i, j, u, w): return [((i + j) % 2 == 0, ['#4a2a5c', '#7c4878', '#b0708c', '#e0a49c']), ((abs(u - .5) < .10) & ((i + j) % 2 == 1), ['#a86434', '#e8a848', '#ffe08c'])]
    fm, i, j, u, w, v = ground(own, T3, vx=418, pat=pat); out = Y < FL
    amb = np.where(fm[..., None], grad(X / 640, [(-.25, '#6a58b0'), (.2, '#9c70b8'), (.6, '#ffc098'), (.9, '#e88c8c'), (1.25, '#7050a0')]), 255.); arch = r | (m & out); amb = np.where((column_mask := ((abs(((X - 17) + 2000) % 1 - .5) < 2) & NO))[..., None], amb, amb); c = own * amb / 255
    lamp(c, own, sun[0], sun[1], 330, '#ffb070', .34, 1., out & ~emi); halo(c, sun[0], sun[1], 120, '#ffd890', .55); lamp(c, own, sun[0], FL + 6, 300, '#ffc078', 1., .34, fm)
    for k in range(-2, 5):                                                       # 난간 그림자가 이쪽으로 길게 눕는다
        x0 = 418 + (k * 90 - 130); sh = fm & (abs((X - 418) - (x0 - 418) * (1 + (Y - FL) / 60)) < 7 + (Y - FL) * .16); c[sh] = c[sh] * rgb('#a878c8') / 255
    bank(c, fm, .8, 5); roof(c, .25); return S.after(c, emi, np.ones((H, W)), 8, dust=140, tint='#6a3a90')

T4 = ['#251c34', '#4a3448', '#7a5a5c', '#ae8a74', '#dcbe98', '#fbeccc']
def f4():
    """4층 정리의 회랑: 정리를 그린 색유리 창에서 색빛이 떨어지는 긴 회랑. 붉은 양탄자."""
    own = np.zeros((H, W, 3)); emi = NO.copy(); v, _ = blocks(X, Y, 38, 19, 15); own[:] = tones(v + .02, T4); g = np.random.default_rng(6); wins = []
    cols = ['#e84838', '#f6b03c', '#38a878', '#3c84dc', '#9054d8', '#f4e8c8', '#28b4c8']
    for n, cx in enumerate((-66, 110, 530, 706)):
        hw, yb, yt = 50, 140, -20; m = (abs(X - cx) < hw) & (Y < yb) & ((Y > yt + hw) | (np.hypot(X - cx, Y - yt - hw) < hw)); fr = m.copy()
        for _ in range(7): fr |= contour(fr)
        own[fr] = tones(.78 - (Y - yt) * .0016 + (X - cx) * -.002 + (fbm(6, 5, 21 + n) - .5) * .4, T4)[fr]; e = contour(m); own[e] = rgb(T4[0]); U, V = (X - cx) / hw, (Y - 60) / 80; a = np.degrees(np.arctan2(Y - 50, X - cx)); d = np.hypot(X - cx, Y - 50)
        if n == 0: k = (np.floor(a / 30) + np.floor(d / 14) * 3) % 6                                                       # 장미창
        elif n == 1: k = np.where(d < 34, (np.floor((X - cx + 60) / 12) + np.floor((Y - 50 + 60) / 12) * 2) % 3, 3 + (np.floor(a / 20) % 3))   # 격자수
        elif n == 2: L = SP(); A, B, C = (cx - 16, 68), (cx + 14, 68), (cx + 14, 46); k = np.full((H, W), 3.); k = np.where(L.poly([A, B, (cx + 14, 98), (cx - 16, 98)]), 1, k); k = np.where(L.poly([B, C, (cx + 36, 46), (cx + 36, 68)]), 2, k); k = np.where(L.poly([A, C, (cx - 8, 16), (cx - 38, 38)]), 0, k); k = np.where(L.poly([A, B, C]), 5, k); k = np.where(k == 3, 3 + (np.floor((X + Y) / 26) % 2), k)                                       # 피타고라스
        else: k = np.where(abs(d - 12 * np.exp(np.radians(a % 360) * .25)) < 5, 1, (np.floor(a / 45) + (d > 30)) % 2 * 1 + 3)
        k = k.astype(int) % 7; gl = np.stack([rgb(q) for q in cols])[k] * (1.02 + (fbm(5, 5, 31 + n) - .5) * .55)[..., None]; lead = (k != roll_i(k, 1, 0)) | (k != roll_i(k, 0, 1)) | (abs(X - cx) < .8) | (abs((Y - 20) % 40) < 1); gl[lead] = rgb('#1c1428'); own[m] = np.clip(gl, 0, 255)[m]; emi |= m & ~lead; wins.append((cx, m, gl))
    # 가운데: 끝없이 이어지는 회랑
    vx, vy = 320, 130
    for k in range(9):
        z = .80 ** k; w, h = 88 * z, 150 * z; b = vy + (FL - vy) * z; m = (abs(X - vx) < w) & (Y < b + 1) & ((Y > b - h + w) | (np.hypot(X - vx, Y - (b - h + w)) < w)); own[m] = tones(.80 - (abs(X - vx) / w > .9) * .25 + (fbm(6, 6, 40 + k) - .5) * .35 + k * .02, T4 if k < 6 else ['#a8643c', '#f0a850', '#ffe08c'])[m]; w2 = w - 13 * z; m = (abs(X - vx) < w2) & (Y < b + 1) & ((Y > b - h + 13 * z + w2) | (np.hypot(X - vx, Y - (b - h + 13 * z + w2)) < w2)); own[m] = tones(.20 + k * .09 + (fbm(9, 9, 50 + k) - .5) * .2, ['#251c34', '#54384c', '#a86848', '#f0b060', '#ffe8a8'])[m]
        q = m & (Y > vy + (FL - vy) * z * .80); own[q] = tones(np.full((H, W), .5 + k * .05), T4)[q]; q &= abs(X - vx) < 40 * z; own[q] = tones(np.full((H, W), .6 + k * .04), ['#5c1428', '#a02430', '#e05038'])[q]
    m = (abs(X - vx) < 14) & (Y < vy + 9) & (Y > vy - 14); own[m] = rgb('#fff4c8'); emi |= m
    for i, (a, b) in enumerate(((-156, -122), (4, 36), (188, 218), (422, 452), (604, 636), (762, 796))): column(own, a, b, T4, 70 + i, flute=8, light=-.05)
    s = SP()                                                                     # 기둥 깃발
    for x, r, t in ((20, 'red', '∴'), (203, 'verd', '∃'), (437, 'viol', '∀'), (620, 'ink', '∵')): m = s.poly([(x - 14, 12), (x + 14, 12), (x + 14, 78), (x, 92), (x - 14, 78)]); s.part(m, r, .62 - (s.x - x) * .02 + np.sin((s.x - x) * .6) * .08, 1, 3); s.flat((abs(s.x - x) > 11) & m, 'gold', 2); s.part(s.rect(x - 17, 9, x + 17, 12), 'gold', .6, 1, 4); s.text(t, x + .5, 34, 'gold', 4, 32, align='center', bold=True)
    put(own, s, 4)
    def pat(i, j, u, w): return [((i + j) % 2 == 0, ['#3a2a40', '#64485a', '#8c6a6c', '#b89880']), ((abs(X - 320) < 74 * (Y - 104) / 74.), ['#4c1024', '#8c1c30', '#c83438', '#f06848']), ((abs(abs(X - 320) - 67 * (Y - 104) / 74.) < 3 * (Y - 104) / 74.), ['#a86428', '#e8b048', '#ffe898'])]
    fm, i, j, u, w, v = ground(own, T4, pat=pat, vx=320)
    amb = grad(X / 640 + (fbm(150, 80, 71, 3) - .5) * .1, [(-.25, '#7468b0'), (.2, '#a090c4'), (.5, '#f0c8a0'), (.8, '#b494b8'), (1.25, '#7468b0')]) * (.62 + .38 * smooth(-30, 150, Y))[..., None]; c = light_up(own, emi, amb); nr = ~emi
    halo(c, 320, 126, 110, '#ffc070', .60); lamp(c, own, 320, 130, 210, '#ffc078', .60, .9, nr); lamp(c, own, 320, FL + 20, 220, '#ffc880', .8, .36, nr & fm)
    for cx, m, gl in wins:                                                       # 색유리 빛이 바닥에 떨어진다
        sg = 1 if cx < 320 else -1; halo(c, cx, 50, 90, '#ffd8a8', .26)
        yy = (Y - 192) / 84.; sx = np.clip((X - (cx + sg * 46 + (Y - 192) * .5 * sg)) * .82 + cx, -159, 799); sy = np.clip(yb - yy * 0 + (Y - 192) * -1.75, -49, 299); a, b = (sx + OX).astype(int), (sy + OY).astype(int); k = m[b, a] & fm & (Y > 190); pr = gl[b, a]; c = np.where(k[..., None], np.clip(c * .9 + own * pr / 255 * .85, 0, 255), c)
        L = NO.copy(); u_ = (X - cx - sg * (Y - 20) * .30) / 42; bm = np.clip(1 - abs(u_), 0, 1) * smooth(20, 80, Y) * (1 - smooth(150, 250, Y)) * (.6 + .4 * np.sin(u_ * 9)); c = 255 - (255 - c) * (1 - bm[..., None] * rgb('#ffe0b8') / 255 * .24)
    bank(c, fm, .7, 6); roof(c, .5); return S.after(c, emi & NO, np.ones((H, W)), 12, tint='#4a3a80')
def roll_i(k, dy, dx): return np.roll(np.roll(k, dy, 0), dx, 1)

T5 = ['#1a1444', '#33286e', '#5a48a0', '#8c7ccc', '#c4baf0', '#f6f0ff']
def f5():
    """5층 공리의 성역: 별바다 위에 뜬 성소. 가운데 거대한 천구의가 모든 증명을 돌린다."""
    n = fbm(110, 60, 3, 4); n2 = fbm(50, 34, 8, 4); own = grad((Y + 50) / 260 + (n - .5) * .7, [(0, '#0c0a2c'), (.3, '#1c1450'), (.6, '#40206c'), (.85, '#7c3084'), (1.05, '#e0608c')]); q = np.clip((n2 - .52) * 4, 0, 1)[..., None]; own = 255 - (255 - own) * (1 - q * rgb('#5070e0') / 255 * .5); q = np.clip((fbm(70, 26, 14, 4) - .56) * 4, 0, 1)[..., None]; own = 255 - (255 - own) * (1 - q * rgb('#ff80b0') / 255 * .5)
    stars(own, .010, 5, [rgb('#ffffff'), rgb('#a8c8ff'), rgb('#ffd8a8')], big=((40, 10), (250, -20), (520, 20), (690, 60), (-90, 70), (600, -30)) and (), m=Y < FL); emi = NO.copy(); g = np.random.default_rng(3)
    for x, y in ((40, 6), (236, -24), (470, -30), (596, 30), (690, 54), (-92, 60), (-30, -20), (640, -20)): m = (abs(X - x) * abs(Y - y) < 1.2) & (np.hypot(X - x, Y - y) < 7); own[m] = rgb('#ffffff'); emi |= m
    # 별자리로 이은 공리의 그물
    s = SP(); P_ = [(-130, 40), (-84, 84), (-30, 52), (20, 96), (62, 40), (108, 74)]; Q_ = [(532, 66), (574, 30), (612, 84), (664, 104), (706, 40), (752, 90)]
    for pp in (P_, Q_): s.flat(s.line(pp, 1), 'viol', 2); [s.disc(p, 2.4, 'gold', .9, 3, 5) for p in pp]
    put(own, s, 0)
    # 천구의
    cx, cy = 320, 62; d = np.hypot(X - cx, Y - cy); s = SP()
    def ring(rx, ry, ang, r, w, half):
        a = np.radians(ang); U, V = (X - cx) * np.cos(a) + (Y - cy) * np.sin(a), -(X - cx) * np.sin(a) + (Y - cy) * np.cos(a); q = np.hypot(U / rx, V / ry); m = (abs(q - 1) < w / rx) & ((V > 0) if half else (V <= 0)); s.part(m, r, .56 - (Y - cy) * .003 - (X - cx) * .002 + ((np.floor(np.degrees(np.arctan2(V / ry, U / rx)) / 6) % 2) - .5) * .16, 1, 4)
    ring(128, 128, 0, 'bron', 7, 0); ring(128, 128, 0, 'bron', 7, 1); ring(118, 38, -20, 'gold', 5, 0); ring(104, 30, 36, 'steel', 5, 0); ring(90, 88, 0, 'gold', 4, 0); put(own, s, 0)
    m = d < 34; own[m] = tones(1.05 - d / 60 + (fbm(9, 9, 5) - .5) * .4, ['#ff9a48', '#ffc864', '#fff0a8', '#fffef0'])[m]; emi |= m
    s = SP(); ring(90, 88, 0, 'gold', 4, 1); ring(104, 30, 36, 'steel', 5, 1); ring(118, 38, -20, 'gold', 5, 1)
    for a, rx, ry, an, r, rr in ((200, 118, 38, -20, 'blue', 11), (330, 104, 30, 36, 'red', 9), (75, 118, 38, -20, 'verd', 8), (120, 128, 128, 0, 'viol', 10), (-50, 128, 128, 0, 'pink', 8)): t, q = np.radians(a), np.radians(an); p = (cx + rx * np.cos(t) * np.cos(q) - ry * np.sin(t) * np.sin(q), cy + rx * np.cos(t) * np.sin(q) + ry * np.sin(t) * np.cos(q)); s.disc(p, rr, r, .55, 1, 4)
    for a in range(0, 360, 30): s.disc((cx + 128 * np.cos(np.radians(a)), cy + 128 * np.sin(np.radians(a))), 3, 'gold', .7, 1, 5)
    put(own, s, 0)
    # 다섯 공리의 비석이 떠 있다
    s = SP()
    for i, (x, y, w, h, t) in enumerate(((-88, 128, 26, 72, 'I'), (56, 120, 24, 66, 'II'), (586, 118, 24, 66, 'IV'), (726, 128, 26, 72, 'V'))):
        m = s.poly([(x - w, y + h * .5), (x - w, y - h * .6), (x, y - h * .85), (x + w, y - h * .6), (x + w, y + h * .5), (x + 6, y + h * .74), (x - 9, y + h * .66)]); s.part(m, 'viol', .52 - (X - x) / w * .16 * (1 if x < 320 else -1) + (s.noise(9, 8, i) - .5) * .4, 0, 3); s.bevel(m, 1, -1); s.flat(contour(s.poly([(x - w + 5, y + h * .4), (x - w + 5, y - h * .5), (x + w - 5, y - h * .5), (x + w - 5, y + h * .4)])), 'viol', 0); s.text(t, x + .5, y - 26, 'gold', 4, 32, align='center', bold=True)
        [s.flat(s.rect(x - 14, y + 12 + k * 7, x + 14 - (k % 2) * 7, y + 13 + k * 7), 'gold', 3) for k in range(3)]
    a = put(own, s, 0); emi |= a & (abs(own - R.pal[R.off['gold'] + 4]).sum(-1) < 2)
    # 성소의 가장자리: 계단 두 단과 짧은 기둥
    for y0, y1, e in ((FL - 12, FL - 6, 0), (FL - 6, FL + 1, 0)): m = (Y >= y0) & (Y < y1); own[m] = tones(.85 - (Y - y0) / (y1 - y0) * .5 + (fbm(16, 3, 3) - .5) * .4, T5)[m]
    for i, x in enumerate((-20, 138, 502, 660)): column(own, x - 13, x + 13, T5, 30 + i, top=FL - 74, base=FL + 4, flute=6); m = np.hypot(X - x, (Y - FL + 84)) < 9; own[m] = tones(1 - np.hypot(X - x, Y - FL + 84) / 11, ['#ff9ac8', '#ffd8f0', '#ffffff'])[m]; emi |= m
    def pat(i, j, u, w):
        z = 74. / np.maximum(Y - 104, 1); a, b = (X - 320) * z / 47., (z - .66) * 6.4; r_ = np.hypot(a, b * 1.0); th = np.degrees(np.arctan2(b, a)); return [((i + j) % 2 == 0, ['#241a58', '#443484', '#6c5cb4', '#a89ce0']), ((abs(r_ - 3.0) < .10) | (abs(r_ - 2.4) < .05) | ((r_ < 2.4) & (abs((th % 72) - 36) < 2.2)), ['#c87c30', '#ffd060', '#fff8d0'])]
    fm, i, j, u, w, v = ground(own, T5, pat=pat)
    amb = np.where((Y < FL)[..., None] & ~a[..., None], 255., grad(X / 640, [(-.25, '#7070d0'), (.25, '#a898e8'), (.5, '#ffe0c0'), (.8, '#c890dc'), (1.25, '#7060c8')])); c = own * amb / 255; c[emi] = own[emi]; nr = ~emi
    halo(c, cx, cy, 170, '#ffa860', .40); halo(c, cx, cy, 70, '#fff0b8', .6); lamp(c, own, cx, cy, 260, '#ffd090', .45, .9, nr & (Y < FL)); lamp(c, own, cx, FL + 16, 280, '#ffd8a0', 1., .34, nr & fm)
    for x in (-20, 138, 502, 660): halo(c, x, FL - 84, 40, '#ffa0e0', .5); lamp(c, own, x, FL + 4, 80, '#ffb0e8', .6, .4, nr)
    bank(c, fm, 1., 6); roof(c, .3); return S.after(c, emi, np.ones((H, W)), 21, dust=150, tint='#3a2a90')
FLOORS = [f1, f2, f3, f4, f5]
if __name__ == '__main__':
    import sys
    from PIL import Image
    Z = '/tmp/claude-0/s/932324183274/scratchpad/px/'
    for n in map(int, sys.argv[1:] or '12345'): c = FLOORS[n - 1](); print(n, finish(c, Z + f'bg{n}', scale=2, n=112, dither=.010))
