"""정예 3종과 보스 6종. 규칙은 normals.py 와 같다. 일반 적보다 크고, 저마다 한눈에 알아볼 큰 물건을 하나씩 지닌다."""
from kit import *
from normals import P2, inf, sin, cos, pi
def crown(s, h, w, ht, r='gold', gem='red', n=5):
    b = s.Q(h + [-w, 0], h + [w, 0], h + [w + 1, 6], h + [-w - 1, 6]); pts = [h + [-w - 1, 5]]
    for i in range(n): x = -w + (i + .5) * 2 * w / n; pts += [h + [x, 5 + ht * (1.25 if i == n // 2 else .9)], h + [x + w / n, 9]]
    k = s.Q(*pts[:-1], h + [w + 1, 5]) | b; s.part(k, r, .66 - (s.u - h[0]) / w * .2 + (s.v - h[1]) / ht * .06, 1, 5); s.flat(s.L_([h + [-w, 5.5], h + [w, 5.5]]), r, 1)
    for i in range(n): x = -w + (i + .5) * 2 * w / n; s.D(h + [x, 7 + ht * (1.25 if i == n // 2 else .9)], 2.4, r, .7, 2, 5)
    s.D(h + [0, 6], 3.4, gem, .7, 1, 3)
def plate(s, pts, r, v=.6, lo=1, hi=4, k=.012, bev=True):
    a = np.array(pts, float); c = a.mean(0); m = s.Q(*pts); s.part(m, r, v - (s.u - c[0]) * k + (s.v - c[1]) * k * .8 + (s.noise(9, 6, int(abs(c).sum()) % 97) - .5) * .12, lo, hi); bev and s.bevel(m, 1, -1); return m
def slit(s, h, xs, hit, r, w=5, col=4):
    for i, x in enumerate(xs):
        a = h + [x, 0]
        if hit: s.flat(s.L_([a + [-w, 2], a + [w, -2]], 2) | s.L_([a + [-w, -2], a + [w, 2]], 2), r, 3)
        else: s.flat(s.Q(a + [-w, 3 if i == 0 else 0], a + [w, 0 if i == 0 else 3], a + [w - 2, -3], a + [-w + 2, -3]), r, col); s.dotu([a + [-1, 0], a], r, 5)

def sentinel(t=0, hit=0, atk=0):
    """모듈로 파수꾼. 머리가 다섯 눈금 시계, 방패에 mod 5."""
    s = F(220, 188); f = sin(t); O = np.array([-10 * atk + 6 * hit, f * .8])
    sp = O + [52 - 36 * atk, 60 + 6 * atk]; a = 90 + 68 * atk; d = P2(a, 1); s.B(sp - d * 58, sp + d * 74, 2.4, 'leath', v=.6, hi=3); tp = sp + d * 74; n = np.array([-d[1], d[0]]); s.part(s.Q(tp - n * 7 + d * 2, tp + d * 26, tp + n * 7 + d * 2, tp - d * 4), 'steel', .7 - (s.u - tp[0]) * .04, 1, 4); s.D(tp - d * 4, 4, 'gold', .6)
    for sg in (1, -1): plate(s, [(O[0] + sg * 15 - 11, 40), (O[0] + sg * 15 + 11, 40), (O[0] + sg * 16 + 9, 12), (O[0] + sg * 16 - 9, 12)], 'steel', .5 if sg > 0 else .62); plate(s, [(O[0] + sg * 17 - 17, 0), (O[0] + sg * 17 + 10, 0), (O[0] + sg * 17 + 9, 12), (O[0] + sg * 17 - 8, 13)], 'steel', .5 if sg > 0 else .6); s.D((O[0] + sg * 15 - 1, 27), 6, 'gold', .6)
    s.B(O + [30, 92], O + [46, 74], 8, 'steel', 7, v=.45, hi=3); s.B(O + [46, 74], sp, 7, 'steel', 6, v=.45, hi=3); s.D(sp, 8, 'gold', .5)
    plate(s, [O + p for p in [(-20, 38), (20, 38), (32, 70), (34, 98), (18, 106), (-18, 106), (-34, 98), (-32, 70)]], 'steel', .62)
    s.part(s.Q(O + [-24, 42], O + [24, 42], O + [27, 54], O + [-27, 54]), 'leath', .6, 1, 3); [s.D(O + [x, 48], 4, 'gold', .65) for x in (-14, 0, 14)]; s.flat(s.L_([O + [-26, 92], O + [0, 72], O + [26, 92]], 3), 'gold', 2); s.flat(s.L_([O + [-26, 93], O + [0, 73], O + [26, 93]]), 'gold', 4)
    for sg in (1, -1): s.orb(O + [sg * 36, 96], 17, 14, 'steel', .5 if sg > 0 else .66, 1, 4); s.orb(O + [sg * 36, 100], 11, 7, 'gold', .6, 1, 4)
    c = O + [-3, 135]; tk = np.arctan2(s.v - c[1], s.u - c[0]); dd = np.hypot(s.u - c[0], s.v - c[1]); g = dd < 31 + 4 * (cos(tk * 20 + t) > .1); s.part(g, 'gold', .55 - (s.u - c[0]) * .010 + (s.v - c[1]) * .012, 1, 4); s.D(c, 26, 'bron', .5, 1, 3); s.D(c, 23, 'bone', .84, 2, 4)
    for i in range(5): p = c + P2(90 - i * 72, 17); s.T(str(i), p[0], p[1], 'gown' if i == 2 else 'ink', 1 if i == 2 else 0, 12)
    slit(s, c + [0, 3], (-7, 7), hit, 'gown', 4, 3); h1 = P2(90 - 144 + 6 * f, 12); s.flat(s.L_([c + [0, -3], c + [0, -3] + h1 * .8], 2), 'ink', 0); s.D(c + [0, -3], 2.4, 'gold', .6)
    k = O + [-44 - 6 * atk, 66 + 2 * f]; s.B(O + [-32, 92], k, 8, 'steel', 7, v=.6, hi=4); s.D(k, 29, 'bron', .60, 1, 4); s.D(k, 25, 'gold', .5, 1, 4); s.D(k, 21, 'ink', .52, 1, 3); [s.D(k + P2(i * 45, 27), 2, 'gold', .8, 2, 5, False) for i in range(8)]; s.T('mod', k[0], k[1] + 8, 'gold', 4, 16, line=('ink', 0)); s.T('5', k[0], k[1] - 7, 'gold', 5, 16, line=('ink', 0)); return s.done()

def warden(t=0, hit=0, atk=0):
    """유클리드 호제 거인. 가슴 석판이 정사각형으로 쪼개지고 봉인 12 가 사슬에 묶였다. 긴 팔과 짧은 팔."""
    s = F(236, 196, 126); f = sin(t); O = np.array([-9 * atk + 6 * hit, f * .8]); n_ = lambda sd: s.noise(7, 6, sd) - .5
    def slab(pts, v, r='clay', hi=4): return plate(s, pts, r, v, 1, hi, .010)
    for sg in (1, -1): x = O[0] + sg * 24; slab([(x - 15, 14), (x + 14, 14), (x + 15, 48), (x - 16, 48)], .48 if sg > 0 else .6); slab([(x - 23, 0), (x + 17, 0), (x + 15, 16), (x - 18, 16)], .5 if sg > 0 else .64)
    def arm(sg, L, up): a = O + [sg * 54, 118]; w = O + [sg * 66 - (30 if up else 0), 118 - L + up]; m = (a + w) / 2; slab([a + [-13, 6], a + [13, 6], m + [12, -2], m + [-12, -2]], .5 if sg > 0 else .62); s.part(s.Q(m + [-14, 3], m + [14, 3], m + [14, -5], m + [-14, -5]), 'gold', .6, 1, 4); slab([m + [-15, -5], m + [15, -5], w + [18, -6], w + [-18, -6]], .5 if sg > 0 else .66); [slab([w + [-19 + i * 9.4, -6], w + [-11 + i * 9.4, -6], w + [-11 + i * 9.4, -18], w + [-18 + i * 9.4, -18]], .6, hi=5) for i in range(4)]
    arm(1, 52, 0)
    slab([O + p for p in [(-44, 46), (44, 46), (54, 82), (54, 128), (-54, 128), (-54, 82)]], .58)
    x0, y0 = -34, 66                                                           # 34x21 직사각형을 정사각형으로 쪼갠 그림
    for a, b, w, r in ((0, 0, 42, 'clay'), (42, 16, 26, 'gold'), (42, 0, 16, 'clay'), (58, 6, 10, 'gold'), (58, 0, 6, 'clay'), (64, 0, 4, 'gold')): m = s.Q(O + [x0 + a, y0 + b], O + [x0 + a + w, y0 + b], O + [x0 + a + w, y0 + b + w], O + [x0 + a, y0 + b + w]); s.flat(contour(m), 'clay', 0); s.shade(m, r, .52 - (s.v - O[1] - y0 - b) / w * -.18 + n_(4) * .3, 1, 3 if r == 'clay' else 4); s.bevel(m, 1, -1)
    c = O + [-13, 87]; s.D(c, 17, 'dark', .5, 0, 2); s.D(c, 15, 'gold', .5, 1, 3); s.D(c, 12, 'dark', .4, 0, 1, False); s.T('12', c[0], c[1], 'ember', 4, line=('ember', 0))
    for p in ((-54, 124), (54, 124), (-46, 48), (46, 48)):
        e = O + p; n = int(np.hypot(*(e - c)) / 7)
        for i in range(3, n): q = c + (e - c) * i / n; (s.orb(q, 4.2, 2.6, 'steel', .6, 1, 3) if i % 2 else s.D(q, 2, 'steel', .7, 1, 4))
    for sg in (1, -1): slab([O + [sg * 54 - 19, 118], O + [sg * 54 + 19, 118], O + [sg * 54 + 16, 138], O + [sg * 54 - 16, 138]], .52 if sg > 0 else .7, hi=5)
    h = O + [-6, 146]; slab([h + [-26, -18], h + [22, -18], h + [24, 18], h + [-28, 18]], .64); slab([h + [-32, 14], h + [28, 14], h + [24, 27], h + [-26, 27]], .7, hi=5); s.part(s.Q(h + [-8, 27], h + [4, 27], h + [-2, 38]), 'gold', .6)
    s.flat(s.Q(h + [-24, 6], h + [19, 6], h + [19, -4], h + [-24, -4]), 'dark', 0); slit(s, h + [0, 1], (-13, 8), hit, 'ember'); [s.flat(s.L_([h + [-18 + i * 7, -10], h + [-18 + i * 7, -16]], 2), 'clay', 0) for i in range(6)]
    mo = (n_(15) > .16) & s.solid & (s.v > O[1] + 96); s.shade(mo & (s.px >= R.off['clay']) & (s.px < R.off['clay'] + 6), 'grn', .5 + n_(8), 1, 3)
    arm(-1, 88, 58 * atk); return s.done()

def laplace(t=0, hit=0, atk=0):
    """라플라스의 결정자. 모든 것을 내다보는 눈과 도는 고리, 예언 카드 세 장."""
    s = F(220, 186); f = sin(t); O = np.array([-12 * atk + 7 * hit, 92 + 4 * f])
    def ring(rx, ry, ang, r, half):
        th = np.linspace(0, pi, 50) + (0 if half else pi); a = np.radians(ang); p = [O + [rx * cos(q) * cos(a) - ry * sin(q) * sin(a), rx * cos(q) * sin(a) + ry * sin(q) * cos(a)] for q in th]; l = s.L_(p, 5); s.flat(contour(l), r, 0); s.shade(l, r, .55 + (s.v - O[1]) * .008, 1, 4); s.flat(s.L_(p), r, 5 if half == 0 else 4)
        for i in range(4, 50, 9): s.dotu([p[i]], r, 0)
    for i in range(9): a = 90 + (i - 4) * 19; b = O + P2(a, 46) * [1.25, 1]; e = O + P2(a + 3 * f, 66 + 6 * (i % 2 == 0)) * [1.25, 1]; s.B(b, e, 3, 'gold', .8, v=.6, hi=4); s.D(e, 3, 'ember' if i % 2 == 0 else 'gold', .7, 1, 4)
    ring(80, 24, 18, 'gold', 0); ring(70, 26, -34, 'bron', 0)
    for i in range(3): p = O + [(i - 1) * 25, -58 - 6 * (i == 1) + 2 * sin(t + i)]; m = s.Q(p + [-9, 12], p + [9, 12], p + [9, -12], p + [-9, -12]); s.part(m, 'paper', .8 - (s.u - p[0]) * .02, 1, 4); s.flat(m & ((abs(s.u - p[0]) > 7) | (abs(s.v - p[1]) > 10)), 'gold', 2); s.T('+×÷'[i], p[0], p[1], 'gown' if i == 1 else 'ink', 1, 16)
    lid = 34 - (18 if hit else 0) + (6 if atk else 0); e = (abs(s.v - O[1]) < lid * (1 - ((s.u - O[0]) / 58) ** 2)) & (abs(s.u - O[0]) < 58); ed = (abs(s.v - O[1]) < (lid + 8) * (1 - ((s.u - O[0]) / 66) ** 2)) & (abs(s.u - O[0]) < 66); s.part(ed, 'gold', .56 + (s.v - O[1]) * .010 - (s.u - O[0]) * .003, 1, 4); s.flat(contour(e), 'gold', 0); s.shade(e, 'bone', .95 - abs(s.u - O[0]) * .008 - np.clip(s.v - O[1], 0, 99) * .012, 1, 4)
    for sg in (1, -1): [s.flat(s.L_([O + [sg * 54, 2 * k], O + [sg * 42, 5 * k], O + [sg * 34, 4 * k + 3]]) & e, 'pink', 1) for k in (-2, 0, 2)]
    c = O + [-9 - 8 * atk, -1]; d = np.hypot(s.u - c[0], s.v - c[1]); th = np.arctan2(s.v - c[1], s.u - c[0]); s.flat((d < 26) & e, 'bron', 0); s.shade((d < 24.5) & e, 'ember', .62 - d * .012 + (np.floor(th * 9) % 2) * .16 + (s.v - c[1]) * -.008, 0, 3); s.flat((abs(d - 17) < 1) & e, 'ember', 1); s.flat((d < 11) & e, 'dark', 0); s.shade((d < 8) & e, 'viol', .4 - d * .03, 0, 2); s.flat((np.hypot(s.u - c[0] + 9, s.v - c[1] - 9) < 5) & e, 'bone', 4); s.flat((np.hypot(s.u - c[0] - 8, s.v - c[1] + 9) < 2.4) & e, 'ember', 4)
    ring(80, 24, 18, 'gold', 1); ring(70, 26, -34, 'bron', 1)
    for i, (rx, ry, an, r) in enumerate(((80, 24, 18, 'ink'), (70, 26, -34, 'red'))): q = t + i * 2.4; a = np.radians(an); p = O + [rx * cos(q) * cos(a) - ry * sin(q) * sin(a), rx * cos(q) * sin(a) + ry * sin(q) * cos(a)]; s.D(p, 7, 'blue' if i == 0 else 'red', .6, 1, 4)
    return s.done()

def sovereign(t=0, hit=0, atk=0):
    """에라토스테네스의 군주. 등 뒤의 거대한 체에서 소수 구멍만 빛난다."""
    s = F(240, 206, 124); f = sin(t); O = np.array([-10 * atk + 6 * hit, 0]); c = O + [6, 122 + f]; R0 = 66
    d = np.hypot(s.u - c[0], s.v - c[1]); s.part(d < R0, 'gold', .5 - (s.u - c[0]) * .005 + (s.v - c[1]) * .006, 1, 4); s.flat((abs(d - R0 + 5) < 1), 'gold', 1); s.shade(d < R0 - 9, 'bron', .42 + (s.v - c[1]) * .003, 1, 3); s.flat(abs(d - R0 + 9) < 1, 'gold', 0); n = 1; pr = lambda n: n > 1 and all(n % q for q in range(2, int(n ** .5) + 1))
    for j in range(8):
        for i in range(8):
            p = c + [(i - 3.5) * 14.5, (3.5 - j) * 14.5]; n = j * 8 + i + 1
            if np.hypot(*(p - c)) > R0 - 15: continue
            on = pr(n); s.D(p, 5, 'ember' if on else 'dark', .72 if on else .3, 1, 4 if on else 1)
    for i in range(16): s.D(c + P2(i * 22.5 + np.degrees(t) / 16, R0 - 4), 2.4, 'gold', .8, 2, 5, False)
    m = s.Q(O + [-22, 112], O + [22, 112], O + [34, 70], O + [50, 16], O + [58 + 2 * f, 0], O + [-58 + 2 * f, 0], O + [-48, 18], O + [-32, 70]); u = (s.u - O[0]) / (24 + (112 - s.v) * .32); fo = abs(((u * 4 + .2 * sin(s.v * .05 + t)) % 1) - .5); s.part(m, 'viol', .40 - u * .18 + (fo - .25) * .7, 0, 3); s.flat(m & (s.v < 7), 'gold', 2); s.flat(m & (abs(s.v - 7) < 1), 'gold', 4)
    fr = s.Q(O + [-11, 108], O + [9, 108], O + [17, 7], O + [-19, 7]); s.part(fr, 'ink', .5 - (s.u - O[0]) * .015, 1, 3); [s.T(str(p), O[0] - 1, 88 - i * 17, 'gold', 4, 16) for i, p in enumerate((2, 3, 5, 7, 11))]; s.flat(fr & ~roll(fr, 0, 2) | fr & ~roll(fr, 0, -2), 'gold', 3)
    for sg in (1, -1):
        a = O + [sg * 26, 104]; w = O + [sg * 50 - (14 if atk and sg < 0 else 0), 66 + 3 * f * sg + (34 if atk and sg < 0 else 0)]; sl = s.Q(a + [-sg * 5, 10], a + [sg * 9, 7], w + [sg * 10, 6], w + [sg * 14, -20], w + [-sg * 6, -14], a + [-sg * 6, -16]); s.part(sl, 'viol', .60 - sg * .1 + (s.v - w[1]) * .004, 1, 4); s.flat(sl & (s.v < w[1] - 11), 'gold', 2); s.B(w + [0, -8], w + [-sg * 3 - 3, -16], 3.4, 'viol', v=.8, lo=2, hi=4); [s.B(w + [-4, -16], w + [-4, -16] + P2(-70 - i * 22, 9), 1.5, 'viol', 1, v=.9, lo=2, hi=4) for i in range(4)]
    co = s.Q(O + [-34, 100], O + [-20, 122], O + [-10, 108], O + [8, 108], O + [18, 122], O + [32, 100], O + [16, 94], O + [-1, 86], O + [-18, 94]); s.part(co, 'bone', .8 - (s.u - O[0]) * .012 - (abs((s.u + s.v) % 9 - 4) < 1) * .3, 1, 4)
    h = O + [-4, 126 + f * .6]; s.part(s.Q(h + [-20, 10], h + [18, 10], h + [16, -10], h + [4, -24], h + [-6, -28], h + [-17, -12]), 'viol', .74 - (s.u - h[0]) * .014, 1, 4); s.part(s.Q(h + [-17, -9], h + [15, -9], h + [8, -24], h + [-4, -44], h + [-13, -26]), 'bone', .86 - (abs((s.u - h[0] + (s.v - h[1]) * .1) % 5 - 2) < 1) * .3, 1, 4)
    s.part(s.Q(h + [-20, 7], h + [-2, 2], h + [18, 8], h + [18, 4], h + [-2, -3], h + [-20, 3]), 'viol', .3, 1, 2); slit(s, h + [0, 0], (-10, 7), hit, 'ember', 4); s.part(s.Q(h + [-5, 0], h + [1, 0], h + [-1, -9], h + [-9, -8]), 'viol', .85, 2, 4); s.flat(s.L_([h + [-10, -14], h + [4, -14]], 2), 'dark', 0); crown(s, h + [-1, 9], 20, 14)
    return s.done()

def pascal(t=0, hit=0, atk=0):
    """파스칼의 거신. 육각 돌이 삼각형으로 쌓인 몸, 각 돌에 이항계수."""
    s = F(256, 206, 132); f = sin(t); O = np.array([-9 * atk + 6 * hit, 0]); sp = 1 + .5 * f + 4 * hit
    def hexa(p, r0, r, v, hi=4, n=None, nr='bone'):
        o = s.q(*p); U, V = s.x - o[0], s.y - o[1]; q = np.max([U * cos(a) + V * sin(a) for a in np.arange(6) * pi / 3], 0); s.flat(q < r0 + 1, r, 0); m = q < r0; ang = np.arctan2(V, U); s.shade(m, r, v - (U * .5 + V * .85) / r0 * .22, 1, hi); inn = q < r0 - 4; s.shade(inn, r, v - .16 + (s.noise(7, 5, int(p[0] + p[1] * 3) % 97) - .5) * .3, 1, hi - 1); s.flat((abs(q - r0 + 4) < .5), r, 1)
        if n is not None: s.T(str(n), p[0], p[1], nr, 4 if nr == 'bone' else 5, line=(r, 0))
    def arm(sg, up):
        for i in range(4): k = i / 3; p = O + [sg * (46 + 40 * sin(k * 1.9)) - (30 * k if up else 0), 108 - 74 * k + up * k]; hexa(p, 11 + 4 * (i == 3), 'blue' if i < 3 else 'stone', .52 if sg > 0 else .66)
        [s.orb(p + [-10 + j * 7, -14], 4, 6, 'stone', .6, 1, 4) for j in range(4)]
    arm(1, 0); rows = [[1, 5, 10, 10, 5, 1], [1, 4, 6, 4, 1], [1, 3, 3, 1], [1, 2, 1], [1, 1]]
    for j, row in enumerate(rows):
        for i, n in enumerate(row): hexa(O + [(i - (len(row) - 1) / 2) * (24.5 + sp * .5), 13 + j * (22 + sp)], 12, 'blue' if (i + j) % 2 else 'stone', .60 - (i / len(row) - .4) * .22, n=n, nr='gold' if n > 1 else 'bone')
    h = O + [-2, 136 + sp * 4]; hexa(h, 25, 'stone', .64); s.part(s.Q(h + [-24, 9], h + [-2, 3], h + [22, 9], h + [22, 14], h + [-24, 14]), 'blue', .6, 1, 4); s.flat(s.Q(h + [-20, 6], h + [18, 6], h + [16, -4], h + [-18, -4]), 'dark', 0); slit(s, h + [0, 1], (-10, 8), hit, 'gold', 5); mo = s.Q(h + [-14, -9], h + [12, -9], h + [7, -17 - 3 * atk], h + [-9, -17 - 3 * atk]); s.flat(mo, 'dark', 0); [s.flat(s.Q(h + [-13 + i * 5, -9], h + [-9.4 + i * 5, -9], h + [-9.4 + i * 5, -12.6], h + [-13 + i * 5, -12.6]) & mo, 'bone', 4) for i in range(5)]
    for i, (x, y, r) in enumerate(((-17, 27, 8), (13, 27, 8), (-2, 37, 10))): hexa(h + [x, y + 1.5 * sin(t + i)], r, 'gold', .64, 4)
    arm(-1, 66 * atk); return s.done()

def axiom(t=0, hit=0, atk=0):
    """강철의 공리. 말없는 거대 갑옷. 탑 방패에 ∀, 어깨에 멘 큰 도끼."""
    s = F(280, 226, 150); f = sin(t); O = np.array([-10 * atk + 6 * hit, f * .8])
    for sg in (1, -1): x = O[0] + sg * 21; v = .46 if sg > 0 else .6; plate(s, [(x - 14, 32), (x + 13, 32), (x + 15, 58), (x - 16, 58)], 'steel', v); plate(s, [(x - 12, 12), (x + 11, 12), (x + 12, 34), (x - 13, 34)], 'steel', v); s.orb((x - 1, 35), 9, 7, 'viol', .6, 1, 4); plate(s, [(x - 23, 0), (x + 13, 0), (x + 12, 13), (x - 10, 15)], 'steel', v + .04)
    ha = O + [54 + 6 * atk, 76 + 40 * atk]; an = 66 + 44 * atk; d = P2(an, 1); n = np.array([-d[1], d[0]]); s.B(ha - d * 52, ha + d * 82, 3, 'leath', v=.6, hi=3); tp = ha + d * 66
    for sg in (1, -1): pts = [tp + n * sg * 4 + d * 14, tp + n * sg * 22 + d * 26, tp + n * sg * 36 + d * 14, tp + n * sg * 40, tp + n * sg * 36 - d * 14, tp + n * sg * 22 - d * 24, tp + n * sg * 4 - d * 12]; m = s.Q(*pts); q = (s.u - tp[0]) * n[0] * sg + (s.v - tp[1]) * n[1] * sg; s.part(m, 'steel', .36 + (q > 27) * .36 + (s.v - tp[1]) * .006, 1, 4); s.flat(m & (abs(q - 27) < .7), 'steel', 0); s.flat(m & (abs(q - 14) < 1.2), 'viol', 3)
    s.D(tp, 7, 'viol', .6, 1, 4); s.part(s.Q(tp + d * 14 - n * 5, tp + d * 32, tp + d * 14 + n * 5), 'steel', .7)
    s.B(O + [38, 116], O + [56, 92], 12, 'steel', 10, v=.45, hi=3); s.B(O + [56, 92], ha, 9, 'steel', 9, v=.45, hi=3); s.D(ha, 10, 'steel', .5, 1, 3)
    plate(s, [O + p for p in [(-26, 54), (26, 54), (42, 88), (44, 122), (24, 134), (-24, 134), (-44, 122), (-42, 88)]], 'steel', .60); [s.flat(s.L_([O + [-24 + i * 1.5, 64 + i * 8], O + [0, 58 + i * 8], O + [24 - i * 1.5, 64 + i * 8]]), 'steel', 0) for i in range(3)]; s.part(s.Q(O + [-28, 50], O + [28, 50], O + [24, 60], O + [-24, 60]), 'leath', .6, 1, 3)
    c = O + [0, 100]; s.D(c, 15, 'viol', .35, 0, 1); s.D(c, 11, 'viol', .8, 2, 5); s.flat(s.L_([O + [-30, 126], c + [-10, 8]], 2) | s.L_([O + [30, 126], c + [10, 8]], 2), 'gold', 3)
    for sg in (1, -1):
        for i, (w, y) in enumerate(((24, 0), (20, 8), (15, 15))): s.orb(O + [sg * (46 - i * 1), 118 + y], w, 14, 'steel', (.46 if sg > 0 else .62) + i * .05, 1, 4); 
        s.part(s.Q(O + [sg * 44 - 5, 142], O + [sg * 44 + 5, 142], O + [sg * 50, 164]), 'steel', .7)
    h = O + [-5, 150]; m = s.orb(h, 23, 27, 'steel', .62, 1, 4, 2.6); plate(s, [h + [-25, -4], h + [21, -4], h + [15, -27], h + [-4, -33], h + [-20, -25]], 'steel', .55); s.flat(s.Q(h + [-23, 6], h + [20, 6], h + [20, -3], h + [-23, -3]), 'dark', 0); slit(s, h + [0, 1], (-12, 8), hit, 'viol', 6, 4)
    s.part(s.Q(h + [-5, 30], h + [1, 30], h + [0, -24], h + [-5, -24]), 'gold', .62, 1, 4); [s.flat(s.L_([h + [x, -12], h + [x, -20]], 2), 'steel', 0) for x in (-16, -11, 6, 11)]
    m, k, sd = s.chain([h + [-2, 27], h + [6, 44], h + [28, 44 + 2 * f], h + [44, 26 + 4 * f]], [4, 8, 7, 2], 'viol', .6, 1, 4); s.shift(m & (np.floor(k * 14) % 2 == 0) & (sd > 0), -1)
    k = O + [-54 - 24 * atk, 58 + f + 10 * atk]; s.B(O + [-42, 114], O + [-52, 88], 11, 'steel', 9, v=.6, hi=4); sh = [k + p for p in [(-30, 46), (0, 54), (30, 46), (30, -18), (0, -56), (-30, -18)]]; m = plate(s, sh, 'steel', .55); s.part(s.Q(*[k + (np.array(p) * .82) for p in [(-30, 46), (0, 54), (30, 46), (30, -18), (0, -56), (-30, -18)]]), 'viol', .46 - (s.u - k[0]) * .008 + (s.v - k[1]) * .004, 0, 3); [s.flat(contour(q_) if 0 else q_, 'gold', 3) for q_ in (s.L_([k + [-15, 24], k + [0, -20], k + [15, 24]], 4), s.L_([k + [-10, 8], k + [10, 8]], 4))]; [s.D(k + p, 3, 'gold', .7) for p in ((-26, 42), (26, 42), (-26, -14), (26, -14), (0, -50), (0, 50))]
    return s.done()

def vector(t=0, hit=0, atk=0):
    """벡터 타이탄. 온몸의 장갑이 화살표 모양이고, 거대한 창 화살을 겨눈다."""
    s = F(270, 206, 140); f = sin(t); O = np.array([-12 * atk + 6 * hit, f])
    def arrow(c, ang, L, w, r, v=.62, hi=4, line=True):
        d = P2(ang, 1); n = np.array([-d[1], d[0]]); c = np.array(c, float); m = s.Q(c - d * L / 2 - n * w * .42, c + d * L * .12 - n * w * .42, c + d * L * .12 - n * w, c + d * L / 2, c + d * L * .12 + n * w, c + d * L * .12 + n * w * .42, c - d * L / 2 + n * w * .42, c - d * L * .36); s.part(m, r, v + ((s.u - c[0]) * n[0] + (s.v - c[1]) * n[1]) * .014 * np.sign(n[1] + .01), 1, hi); s.bevel(m, 1, -1); return m
    for i in range(5): p = O + [70 + 13 * sin(t * 1 + i * 1.3) , 36 + i * 27]; arrow(p, 180, 26 + (i % 2) * 8, 6, 'gold' if i % 2 else 'blue', .7)
    for sg in (1, -1): x = O[0] + sg * 21; v = .5 if sg > 0 else .64; arrow((x, 40), -90, 46, 16, 'blue', v); plate(s, [(x - 24, 0), (x + 13, 0), (x + 10, 15), (x - 6, 17)], 'ink', v, hi=4)
    def arm(sg, w): a = O + [sg * 42, 116]; e = (a + w) / 2 + [sg * 10, -8]; s.B(a, e, 9, 'ink', 8, v=.6, hi=4); s.B(e, w, 8, 'blue', 9, v=.5 if sg > 0 else .62, hi=4); s.orb(w, 11, 10, 'blue', .56, 1, 4); arrow(a + [sg * 6, 6], 90 - sg * 62, 48, 18, 'blue', .56 if sg > 0 else .72, 5)
    arm(1, O + [46, 78 + 8 * atk])
    plate(s, [O + p for p in [(-20, 52), (20, 52), (30, 84), (44, 116), (0, 134), (-44, 116), (-30, 84)]], 'ink', .62, hi=4); arrow(O + [0, 92], 90, 64, 25, 'blue', .66, 5); arrow(O + [0, 88], 90, 34, 11, 'gold', .7, 5); plate(s, [O + p for p in [(-22, 46), (22, 46), (18, 58), (-18, 58)]], 'gold', .55)
    h = O + [-5, 146]; plate(s, [h + p for p in [(-22, -8), (-24, 8), (-2, 32), (21, 8), (18, -8), (-3, -22)]], 'blue', .66, hi=5); plate(s, [h + p for p in [(-14, -10), (-3, -6), (10, -10), (-3, -21)]], 'ink', .6, hi=4); s.flat(s.Q(h + [-20, 7], h + [-3, 1], h + [16, 7], h + [14, -4], h + [-3, -7], h + [-18, -4]), 'dark', 0); slit(s, h, (-11, 6), hit, 'gold', 5); arrow(h + [-2, 38], 90, 30, 9, 'gold', .7, 5); [arrow(h + [sg * 24, 16], 90 - sg * 24, 30, 7, 'blue', .6) for sg in (1, -1)]
    c = O + [-34 - 26 * atk, 80 + 3 * f + 6 * atk]; an = 180 - 24 * (1 - atk); d = P2(an, 1); s.B(c - d * 66, c + d * 52, 3.4, 'gold', v=.62, hi=4); arrow(c + d * 60, an, 52, 17, 'steel', .66); arrow(c + d * 56, an, 26, 7, 'ember', .7, 4); [arrow(c - d * (56 + i * 9), an, 18, 8, 'blue', .66) for i in range(2)]
    arm(-1, c + d * 6); s.orb(c + [0, 0], 8, 9, 'blue', .7, 1, 4); return s.done()

def lich(t=0, hit=0, atk=0):
    """복리 리치 Ω. 원금이 불어나듯 두 배씩 쌓인 동전 기둥 사이에 떠 있는 해골 왕."""
    s = F(256, 210, 132); f = sin(t); O = np.array([-10 * atk + 6 * hit, 12 + 4 * f])
    for i, n in enumerate((1, 2, 4, 8)):                                           # 1, 2, 4, 8 로 불어나는 동전
        x = 58 + i * 15 if i < 4 else 0
        for j in range(n): s.orb((x, 4 + j * 5.4), 7.4, 3.4, 'gold', .62 + (j == n - 1) * .1, 1, 4 + (j == n - 1))
    st = O + [58 - 18 * atk, 70]; s.B(st + [4, -72], st + [-2, 84], 2.8, 'bron', v=.6, hi=4); c = st + [-3, 100]; [s.D(c, r, k, v, 0, h_) for r, k, v, h_ in ((21, 'red', .3, 1), (17, 'ember', .35, 1))]; s.flat(np.hypot(s.u - c[0], s.v - c[1]) < 13, 'dark', 0); a = np.degrees(np.arctan2(s.v - c[1], s.u - c[0])); q = np.hypot((s.u - c[0]) / 1, (s.v - c[1] - 1) / 1.05); om = ((abs(q - 8) < 1.9) & ~((a > -122) & (a < -58))) | s.L_([c + [-9, -8], c + [-4, -8]], 3) | s.L_([c + [4, -8], c + [9, -8]], 3); s.flat(om, 'ember', 4)
    hem = [(-46 + i * 9.2 + 3 * sin(t + i), (-10 if i % 2 else 8) + 3 * sin(t + i * 1.7)) for i in range(11)]
    m = s.Q(O + [-22, 118], O + [22, 118], O + [34, 76], O + [46, 26], *[O + p for p in hem[::-1]], O + [-42, 40], O + [-34, 78]); u = (s.u - O[0]) / 46; fo = abs((s.u - O[0] + 4 * sin(s.v * .07 + t)) % 17 - 8.5) - 4; s.part(m, 'red', .42 - u * .14 + fo * .06, 0, 2); lo = m & (s.v < O[1] + 18 + 8 * abs(((s.u - O[0]) / 11.) % 2 - 1)); s.shade(lo, 'dark', .5 + fo * .06, 0, 2)
    fr = s.Q(O + [-13, 112], O + [11, 112], O + [16, 14], O + [-1, 2], O + [-18, 14]); s.part(fr, 'dark', .6 - (s.u - O[0]) * .02, 1, 3); s.flat(fr & ~roll(fr, 0, 2) | fr & ~roll(fr, 0, -2), 'gold', 2); [s.B(O + [-1, 100 - i * 9], O + [-1 + sg * (13 - i), 97 - i * 9 - 2], 1.7, 'bone', 1.2, v=.65, hi=4) for i in range(4) for sg in (1, -1)]; s.B(O + [-1, 106], O + [-1, 66], 2, 'bone', v=.7, hi=4)
    for i, tx in enumerate(('2', '4', '8')): s.T(tx, O[0] - 1, O[1] + 54 - i * 16, 'ember', 3)
    def arm(sg, w): a = O + [sg * 28, 110]; sl = s.Q(a + [-sg * 8, 10], a + [sg * 9, 8], w + [sg * 6, 8], w + [sg * 10, -26], w + [-sg * 9, -14], a + [-sg * 6, -14]); s.part(sl, 'red', .55 - sg * .1 + (s.v - w[1]) * .006, 0, 2); s.flat(sl & ~roll(sl, -2, 0), 'gold', 2); s.B(w, w + [-5, -8], 3, 'bone', v=.7, hi=4); [s.B(w + [-5, -8], w + [-5, -8] + P2(-160 + i * 26 + 40 * atk * (sg < 0) * -1, 13), 1.8, 'bone', .9, v=.75, hi=4) for i in range(5)]
    arm(1, st + [-4, 8]); arm(-1, O + [-52 - 14 * atk, 78 + 34 * atk + 3 * f])
    for sg in (1, -1): s.part(s.Q(O + [sg * 12, 106], O + [sg * 48, 112], O + [sg * 54, 136], O + [sg * 38, 124], O + [sg * 30, 138], O + [sg * 22, 122]), 'bron', .55 - sg * .08, 1, 4); s.flat(s.L_([O + [sg * 14, 109], O + [sg * 46, 115]], 2), 'gold', 3)
    h = O + [-4, 138]; hd = s.orb(h + [1, 2], 29, 30, 'red', .5, 0, 2, 2.4); s.flat(s.ell(*s.q(*h), 23, 25), 'dark', 0); s.orb(h + [-1, 4], 20, 18, 'bone', .72, 1, 4, 2.3); s.part(s.Q(h + [-14, -8], h + [12, -8], h + [9, -21 - 5 * atk], h + [-10, -21 - 5 * atk]), 'bone', .62, 1, 4)
    for x in (-9, 7):
        e = s.ell(*s.q(*(h + [x, 3])), 6.4, 6.4); s.flat(e, 'dark', 0); p = h + [x - (1 if not hit else 0), 3]
        if hit: s.flat(s.L_([p + [-4, 0], p + [4, 0]], 2), 'ember', 2)
        else: s.D(p, 3.6, 'ember', .7, 1, 3, False); s.dotu([p, p + [-1, 1]], 'ember', 4)
    s.flat(s.Q(h + [-4, -4], h + [1, -4], h + [-1, 1]), 'dark', 0); s.flat(s.Q(h + [-12, -9], h + [10, -9], h + [8, -12 - 4 * atk], h + [-9, -12 - 4 * atk]), 'dark', 0); [s.flat(s.L_([h + [x, -9], h + [x, -17 - 4 * atk]]), 'bone', 1) for x in range(-10, 10, 4)]; crown(s, h + [-1, 17], 21, 17, gem='ember', n=5); return s.done()

def beast(t=0, hit=0, atk=0):
    """무한의 짐승. 두 꼬리가 ∞ 로 얽히고, 벌린 입이 몸보다 크다."""
    s = F(270, 210, 140); f = sin(t); O = np.array([-14 * atk + 7 * hit, f * 1.4])
    th = np.linspace(-.2, 2 * pi - .5, 34); c = O + [16, 112]; pts = [c + [98 * cos(q), 58 * sin(q) * cos(q) * 1.5 + 3 * sin(t + q)] for q in th]; m, k, sd = s.chain(pts, [13, 13, 12, 12, 11], 'rose', .5, 1, 3); s.shift(m & (np.floor(k * 46) % 2 == 0), -1); s.shade(m & (sd > .35), 'gold', .72 - (sd - .35) * .6, 1, 4)
    for sg in (1, -1): x = O[0] + sg * 38 + 14; hi = 3 if sg > 0 else 4; s.B([x, 52], [x + sg * 10, 26], 17, 'rose', 13, v=.5, hi=hi); s.B([x + sg * 10, 26], [x + sg * 6, 9], 12, 'rose', 11, v=.55, hi=hi); s.orb((x + sg * 6 - 6, 8), 20, 9.5, 'rose', .6, 1, hi); [s.part(s.Q((x + sg * 6 - 23 + i * 9, 8), (x + sg * 6 - 15 + i * 9, 8), (x + sg * 6 - 23 + i * 9, 0)), 'bone', .75, 1, 4) for i in range(4)]
    s.orb(O + [14, 66], 52, 46, 'rose', .50, 1, 4, 2.3); g = np.random.default_rng(4)
    for i in range(9): a = O + [14, 66] + P2(18 + i * 18, 46) * [1.1, 1]; d = P2(18 + i * 18, 1); n = np.array([-d[1], d[0]]); s.part(s.Q(a - n * 7, a + n * 7, a + d * (17 + 5 * (i % 2)) + [4, 0]), 'dark', .7, 1, 3)
    for pts in ([(34, 90), (42, 80), (38, 68), (48, 58)], [(28, 46), (38, 40), (36, 30)], [(50, 88), (56, 76)]): l = s.L_([O + p for p in pts], 3) & s.solid; s.flat(l, 'ember', 1); s.flat(s.L_([O + p for p in pts]), 'ember', 4)
    h = O + [-18, 88 + 2 * f]
    for sg in (1, -1): m, k, sd = s.chain([h + [sg * 28, 26], h + [sg * 54, 32], h + [sg * 66, 56], h + [sg * 46, 84]], [11, 11, 8, 1], 'bone', .62, 1, 4); s.shift(m & (np.floor(k * 16) % 2 == 0) & (k < .8), -1); s.part(s.Q(h + [sg * 34, 14], h + [sg * 62, 18 + 2 * f], h + [sg * 38, -4]), 'rose', .5, 1, 3)
    s.orb(h + [0, 6], 44, 38, 'rose', .62, 1, 4, 2.4); inf(s, h + [-2, 34], 11, 6, 'ember', 4, 3)
    s.part(s.Q(h + [-40, 24], h + [-4, 12], h + [38, 24], h + [38, 16], h + [-4, 3], h + [-40, 14]), 'rose', .4, 0, 2)
    for x, r in ((-22, 9), (17, 10)): s.eye(h + [x, 9], r, 6.6, 'ember', -2, .5 if x < 0 else -.5, hurt=hit and (1 if x < 0 else -1))
    s.part(s.Q(h + [-12, 4], h + [4, 4], h + [8, -6], h + [-16, -6]), 'rose', .75, 1, 4); [s.flat(s.ell(*s.q(*(h + [x, -3])), 2.4, 1.6), 'rose', 0) for x in (-9, 1)]
    op = 30 + 14 * atk + 6 * hit; mo = s.Q(h + [-38, -8], h + [34, -8], h + [30, -10 - op * .6], h + [14, -10 - op], h + [-20, -10 - op], h + [-34, -10 - op * .6]); s.part(mo | contour(contour(mo)), 'rose', .5, 1, 3); s.flat(contour(mo), 'rose', 0); s.flat(mo, 'red', 0); th_ = mo & s.ell(*s.q(*(h + [-3, -12 - op * .5])), 22, op * .42); s.shade(th_, 'ember', .5 - (s.v - h[1] + 12 + op * .5) * -.02, 0, 3); s.shade(mo & s.ell(*s.q(*(h + [-3, -10 - op])), 20, 9), 'pink', .5, 0, 1)
    for i in range(7): x = -36 + i * 10; s.part(s.Q(h + [x, -7], h + [x + 9, -7], h + [x + 4.5, -21 - 3 * (i in (0, 6))]), 'bone', .82 - (s.v - h[1] + 14) * -.02, 2, 4)
    for i in range(5): x = -23 + i * 8.6; s.part(s.Q(h + [x, -9 - op], h + [x + 8, -9 - op], h + [x + 4, -op + 4]), 'bone', .8, 2, 4)
    crown(s, h + [0, 42], 17, 12, gem='red', n=3); return s.done()
B = dict(modulo_sentinel=sentinel, euclid_warden=warden, laplace_avatar=laplace, sieve_sovereign=sovereign, pascal_colossus=pascal, iron_axiom=axiom, vector_titan=vector, omega_compound_lich=lich, infinity_beast=beast)
if __name__ == '__main__':
    fs = list(B.values()); view([[f(.8) for f in fs[:3]], [f(.8) for f in fs[3:6]], [f(.8) for f in fs[6:]]], '/tmp/claude-0/s/932324183274/scratchpad/px/z', scale=2); view([[g(0, 1) for g in fs[i:i + 3]] + [g(0, 0, 1) for g in fs[i:i + 3]] for i in (0, 3, 6)], '/tmp/claude-0/s/932324183274/scratchpad/px/z2', scale=1)
