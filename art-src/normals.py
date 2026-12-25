"""일반 적 7종. 모두 draw(t, hit, atk) -> Layer. t: 숨쉬기 위상(0..2π), 왼쪽(주인공)을 본다."""
from kit import *
sin, cos, pi = np.sin, np.cos, np.pi
def P2(a, r): a = np.radians(a); return np.array([cos(a), sin(a)]) * r

def inf(s, c, a, b, r, lv, w=2):
    """무한 기호를 선으로 긋는다."""
    th = np.linspace(0, 2 * pi, 60); s.flat(s.L_([np.array(c) + [a * cos(q), b * 1.6 * sin(q) * cos(q) * 1.2] for q in th], w), r, lv)
def bat(t=0, hit=0, atk=0):
    """약수 박쥐. 날개가 뼈마디로 나뉘고, 발톱에 쪼개진 12 의 돌을 쥐었다."""
    s = F(204, 158); f = sin(t); by = 78 + 5 * sin(t + 2.2) - (14 if atk else 0) + (6 if hit else 0); bx = -14 if atk else 8 if hit else 0; O = np.array([bx, by]); up = 26 * f + (34 if atk else -20 if hit else 0)
    for sg in (1, -1):
        sh = O + [sg * 12, 8]; mir = lambda a, r: P2(a if sg > 0 else 180 - a, r); el = sh + mir(38 + up * .8, 34); w0 = el + mir(8 + up * .9, 26)
        tips = [el + mir(20 + up, 46), el + mir(-22 + up * .7, 48), el + mir(-56 + up * .5, 46), sh + mir(-60 + up * .3, 32)]
        pts = [sh, el, tips[0]]
        for a, b in zip(tips, tips[1:]): pts += [(a + b) / 2 * .72 + el * .28, b]
        m = s.Q(*pts, O + [sg * 8, -10]); d = np.hypot(s.u - el[0], s.v - el[1]); th = np.degrees(np.arctan2(s.v - el[1], (s.u - el[0]) * sg)); s.part(m, 'grn', .26 + (np.floor((th - up * .7 + 200) / 21) % 2) * .16 + d * .004, 1, 3)
        for p in tips[:3]: s.B(el, p, 1.6, 'grn', .7, v=.8, lo=2, hi=4)
        s.B(sh, el, 3.4, 'grn', 2.4, v=.7, lo=2, hi=4); s.B(el, el + mir(80 + up, 8), 1.5, 'bone', .5, v=.8, lo=2, hi=4)
    for sg in (-1, 1):                                                          # 발과 쪼개진 돌
        a = O + [sg * 6, -20]; s.B(a, a + [sg * 1, -9], 1.8, 'grn', 1.4, v=.5, hi=3); st = s.Q(a + [-6, -8], a + [6, -8], a + [7, -17], a + [1, -22], a + [-7, -18]); s.part(st, 'stone', .62 - (s.u - a[0]) * .03, 1, 4); s.T('3' if sg < 0 else '4', a[0], a[1] - 15, 'gold', 4, line=('stone', 0))
    m = s.orb(O, 19, 22, 'grn', .60, 1, 4, 2.2); fr = s.noise(3, 3, 5); s.shift(m & (fr > .66), 1); s.shift(m & (fr < .28), -1)
    for i in range(7): a = O + [-12 + i * 4, 10 - abs(i - 3) * 1.5]; s.part(s.Q(a + [-3, 0], a + [3, 0], a + [0, -7]), 'bone', .75, 2, 4, False)      # 가슴 털
    h = O + [-3, 17]
    for sg in (1, -1): s.part(s.Q(h + [sg * 4, 8], h + [sg * 16, 4], h + [sg * 19, 32 + 2 * f]), 'grn', .62, 1, 4); s.part(s.Q(h + [sg * 8, 10], h + [sg * 14, 8], h + [sg * 17, 25 + 2 * f]), 'pink', .3, 0, 2, False)
    s.orb(h, 18, 15, 'grn', .64, 1, 5, 2.3)
    for x, r in ((-9, 5), (5, 5.6)): s.eye(h + [x, 2], r, r, 'gold', -1.2, .5 if x < 0 else -.5, hurt=hit and (1 if x < 0 else -1))
    s.part(s.Q(h + [-6, -4], h + [0, -4], h + [-3, -8]), 'pink', .6, 1, 3); mo = s.Q(h + [-12, -8], h + [6, -8], h + [2, -14 - 5 * (atk or hit)], h + [-8, -14 - 5 * (atk or hit)]); s.flat(contour(mo), 'grn', 0); s.flat(mo, 'red', 0)
    for x in (-9, 1): s.flat(s.Q(h + [x - 1.6, -8], h + [x + 2, -8], h + [x, -14]), 'bone', 4)
    return s.done()

def imp(t=0, hit=0, atk=0):
    """노이즈 임프. 몸 가장자리가 네모난 잡음으로 부서지고, 손에 -3 카드를 들었다."""
    s = F(168, 150); hop = 5 + 4 * sin(t); O = np.array([0 + (-14 if atk else 7 if hit else 0), 28 + hop]); f = sin(t + 1)
    tl = [O + [8, 6], O + [30, 2], O + [44, 16 + 3 * f], O + [36, 32], O + [48, 44 + 4 * f]]; s.chain(tl, [4, 3.4, 2.8, 2.2, 1.8], 'rose', .5, 1, 3); e = tl[-1]; s.part(s.Q(e + [-7, 0], e + [8, -2], e + [4, 13]), 'rose', .66, 1, 4)
    for sg, x in ((1, 7), (-1, -8)): s.B(O + [x, 2], O + [x + sg * 5, -12], 5, 'rose', 3.4, v=.5, hi=4 if sg < 0 else 3); s.B(O + [x + sg * 5, -12], O + [x + sg * 2, -24], 3.2, 'rose', 2.6, v=.55, hi=4 if sg < 0 else 3); s.orb(O + [x + sg * 2 - 3, -26], 7, 3.6, 'rose', .6, 1, 4)
    def arm(a, b, c, hi): s.B(a, b, 4, 'rose', 3.4, v=.55, hi=hi); s.B(b, c, 3.4, 'rose', 3, v=.6, hi=hi); s.D(c, 4.6, 'rose', .62, 1, hi)
    arm(O + [12, 20], O + [26, 14 + f], O + [30, 28 + 2 * f], 3)
    s.orb(O + [0, 12], 16, 18, 'rose', .56, 1, 4, 2.3); s.orb(O + [-4, 9], 10, 12, 'rose', .80, 2, 5, line=False)
    for i in range(3): s.flat(s.L_([O + [-10, 4 + i * 5], O + [2, 4 + i * 5]]), 'rose', 3)
    h = O + [-3, 42]
    for sg in (1, -1): s.chain([h + [sg * 12, 12], h + [sg * 24, 20], h + [sg * 28, 34], h + [sg * 18, 42]], [5, 4.4, 3, .8], 'gold' if 0 else 'bone', .62, 1, 4); s.part(s.Q(h + [sg * 18, 4], h + [sg * 36, 10 + f], h + [sg * 20, -6]), 'rose', .55, 1, 4)
    s.orb(h, 23, 20, 'rose', .62, 1, 4, 2.3)
    for x, r in ((-11, 6.6), (6, 7.6)): s.eye(h + [x, 2], r, r + .6, 'gold', -1.6, .45 if x < 0 else -.45, hurt=hit and (1 if x < 0 else -1))
    mo = s.Q(h + [-17, -6], h + [12, -6], h + [7, -14 - 3 * atk], h + [-4, -17 - 3 * atk], h + [-13, -13]); s.flat(contour(mo), 'rose', 0); s.flat(mo, 'rose', 0)
    for i in range(6): x = -14 + i * 4.4; s.flat(s.Q(h + [x, -6.5], h + [x + 3.6, -6.5], h + [x + 1.8, -11]) & mo, 'bone', 4)
    c = O + [-34 - 8 * atk, 26 + 2 * f + 8 * atk]; arm(O + [-13, 20], O + [-26, 12], c + [6, -10], 4); an = -12 + 4 * f; U, V = s.at(s.q(*(c + [-1, 4])), an); m = (abs(U) < 11) & (abs(V) < 15); s.part(m, 'dark', .5, 1, 2); s.flat(m & ((abs(U) > 9) | (abs(V) > 13)), 'rose', 3); s.T('-3', c[0] - 1, c[1] + 4, 'rose', 5, line=('rose', 0))
    g = np.random.default_rng(int(t * 3) + 3); a = s.solid.copy(); cand = np.argwhere(contour(a) & ~a)                                    # 잡음 조각
    for y, x in cand[g.integers(0, len(cand), 26)]:
        dx = g.integers(-7, 8); w_, h_ = g.integers(1, 5), g.integers(1, 3); m = s.rect(x + dx, y, x + dx + w_, y + h_ - 1)
        if g.random() < .25: s.px[m] = -1
        else: s.flat(m, ['rose', 'blue', 'bone'][g.integers(3)], 3)
    return s.done()

def gargoyle(t=0, hit=0, atk=0):
    """제곱수 가고일. 온몸이 정육면체 돌덩이, 가슴에 빛나는 n²."""
    s = F(206, 164); f = sin(t); O = np.array([-10 if atk else 7 if hit else 0, f * 1.2]); flap = 5 * f + (16 if atk else -10 if hit else 0)
    def block(c, w, h, v=.6, r='stone', hi=4, d=5):
        """앞면·윗면·옆면이 보이는 돌덩이."""
        c = np.array(c, float); x0, x1, y0, y1 = c[0] - w / 2, c[0] + w / 2, c[1] - h / 2, c[1] + h / 2; al = s.Q((x0, y0), (x1, y0), (x1 + d, y0 + d), (x1 + d, y1 + d), (x0 + d, y1 + d), (x0, y1)); s.flat(contour(al), r, 0)
        n = s.noise(6, 5, int(c[0] * 3 + c[1] * 7) % 997) - .5; s.shade(s.Q((x1, y0), (x1 + d, y0 + d), (x1 + d, y1 + d), (x1, y1)), r, v - .34 + n * .15, 0, hi); s.shade(s.Q((x0, y1), (x1, y1), (x1 + d, y1 + d), (x0 + d, y1 + d)), r, v + .26 + n * .15, 1, hi + (hi < 5)); m = s.Q((x0, y0), (x1, y0), (x1, y1), (x0, y1)); s.shade(m, r, v + n * .5 - (s.v < y0 + 3) * .15, 1, hi); s.bevel(m, 1, -1); return m
    for sg in (1, -1):                                                          # 각진 날개
        r0 = O + [sg * 18, 74]; e = r0 + [sg * 34, 38 + flap]; pts = [r0, e, e + [sg * 32, -10 + flap], e + [sg * 24, -30], e + [sg * 14, -26], e + [sg * 10, -48], e + [-sg * 2, -42], e + [-sg * 8, -62]]; m = s.Q(*pts); s.part(m, 'blue', .30 + (np.floor((s.u * sg + s.v * .3) / 11) % 2) * .16, 1, 3); s.bevel(m, 1, -1); s.B(r0, e, 4, 'stone', 3, v=.6, hi=4); s.B(e, e + [sg * 30, -9 + flap], 2.6, 'stone', 1.4, v=.6, hi=4); block(e, 8, 8, .7, d=2)
    for sg in (1, -1): block(O * [1, 0] + [sg * 20, 24], 22, 24, .50 if sg > 0 else .6); block(O * [1, 0] + [sg * 21 - 5, 6], 30, 11, .5 if sg > 0 else .62)
    b = block(O + [0, 58], 48, 44, .58)
    R_ = [(-9, 9), (9, 9), (9, -9), (-9, -9)]; sq = s.Q(*[O + [a - 2, 58 + c] for a, c in [(-14, 14), (14, 14), (14, -14), (-14, -14)]]); s.flat(sq, 'stone', 0); s.flat(s.Q(*[O + [a - 2, 58 + c] for a, c in [(-12, 12), (12, 12), (12, -12), (-12, -12)]]), 'blue', 1); s.T('n', O[0] - 6, 54, 'blue', 5); s.T('2', O[0] + 4, 62, 'blue', 5, 11)
    for sg, up in ((1, 0), (-1, 10 * atk)): block(O + [sg * 38, 60 + up], 17, 22, .52 if sg > 0 else .64); block(O + [sg * 40 - 4 - 10 * (atk and sg < 0), 36 + up * 2.6], 21, 22, .5 if sg > 0 else .62); [block(O + [sg * 40 - 10 + i * 6 - 10 * (atk and sg < 0), 21 + up * 2.6], 5, 8, .66, 'bone', d=1) for i in range(3)]
    h = O + [-5, 97 + f * .8]
    for sg in (1, -1): block(h + [sg * 16, 20], 9, 12, .7, d=3); block(h + [sg * 19, 31], 6, 9, .8, d=2)
    m = block(h, 40, 32, .64); s.flat(s.Q(h + [-20, 8], h + [20, 8], h + [20, 4], h + [2, 1], h + [-6, 1], h + [-20, 4]), 'stone', 1)
    for x in (-11, 8): a = h + [x, 1]; mm = s.Q(a + [-5, 3], a + [5, 3], a + [5, -4], a + [-5, -4]); s.flat(contour(mm), 'stone', 0); s.flat(mm, 'blue' if not hit else 'bone', 4); s.flat(s.Q(a + [-3, 1], a + [1, 1], a + [1, -3], a + [-3, -3]), 'blue' if not hit else 'dark', 5 if not hit else 0)
    mo = s.Q(h + [-17, -6], h + [15, -6], h + [15, -14], h + [-17, -14]); s.flat(mo, 'stone', 0)
    for i in range(6): s.flat(s.Q(h + [-15 + i * 5, -6.5], h + [-11.6 + i * 5, -6.5], h + [-11.6 + i * 5, -10], h + [-15 + i * 5, -10]), 'bone', 4)
    for x in (-15, 11): s.part(s.Q(h + [x, -14], h + [x + 5, -14], h + [x + 5, -5], h + [x, -5]), 'bone', .9, 2, 4)
    for p, q_ in (((-22, 72), (-14, 64)), ((14, 46), (22, 40))): s.flat(s.L_([O + p, O + [(p[0] + q_[0]) / 2 + 2, (p[1] + q_[1]) / 2], O + q_]), 'stone', 0)
    return s.done()

def hydra(t=0, hit=0, atk=0):
    """피보나치 히드라. 꼬리가 황금 나선으로 말리고, 세 머리 이마에 3·5·8."""
    s = F(208, 170); f = sin(t); dx = -8 * atk + 6 * hit
    th = np.linspace(-.15, 2.55 * pi, 26); c = np.array([44, 34]); pts = [(c[0] + 34 * np.exp(-.165 * a) * cos(a - 1.75), c[1] + 34 * np.exp(-.165 * a) * sin(a - 1.75)) for a in th]                                         # 말린 꼬리
    m, k, sd = s.chain([(-6, 14), (18, 8)] + pts, [15, 13, 11, 9, 7, 5, 3.4], 'grn', .52, 1, 4); s.shift(m & (np.floor(k * 34) % 2 == 0), -1); s.shade(m & (sd > .35), 'gold', .7 - (sd - .35) * .5, 1, 4)
    s.orb((-10, 26), 36, 27, 'grn', .56, 1, 4, 2.3); bl = s.ell(*s.q(-18, 20), 22, 20) & s.solid; s.shade(bl, 'gold', .75 - (s.u + 18) * .012 - (np.floor(s.v / 6) % 2) * .18, 2, 4)
    for x in (-34, 8): s.orb((x, 5), 14, 6.5, 'grn', .6, 1, 4); [s.part(s.ell(*s.q(x - 11 + i * 5, 3), 2.4, 3), 'bone', .8, 2, 4) for i in range(3)]
    heads = [((14, 40), (38, 74), (30, 108), '8', 1.6, .86), ((-26, 40), (-56, 58), (-58, 92), '3', .8, .9), ((-6, 46), (-2, 88), (-16, 128), '5', 0, 1.)]
    for r0, m1, hd, n, ph, k in heads:
        sw = 4 * sin(t + ph * 1.7); hd = np.array(hd, float) + [sw + dx * 2.2, 2 * cos(t + ph)]; hd += [-16, -14] if (atk and n == '5') else [0, 0]; m1 = np.array(m1, float) + [sw * .5 + dx, 0]
        m, u, sd = s.chain([r0, m1, hd + [8, -6]], [12 * k, 9 * k, 7.6 * k], 'grn', .52, 1, 4); s.shade(m & (sd > .30), 'gold', .72 - (sd - .3) * .5 - (np.floor(u * 15) % 2) * .16, 1, 4); s.shift(m & (sd < -.2) & (np.floor(u * 15) % 2 == 0), -1)
        for i in range(4): a = hd + [12, 6 - i * 7]; s.part(s.Q(a + [0, 4], a + [9, 6], a + [1, -4]), 'gold', .6, 1, 4)
        op = 5 if (atk or n == '5') else 2; s.part(s.Q(hd + [4, -5], hd + [-18, -9 - op], hd + [-20, -5 - op], hd + [2, 1]), 'grn', .42, 1, 3); s.flat(s.Q(hd + [2, -3], hd + [-17, -5 - op * .8], hd + [-20, 0], hd + [0, 2]), 'red', 0); s.flat(s.L_([hd + [-6, -4], hd + [-22, -6 - op * .5], hd + [-26, -4 - op * .5]], 2), 'pink', 1)
        s.orb(hd + [0, 5], 14 * k + 1, 11 * k, 'grn', .62, 1, 5); s.part(s.Q(hd + [-4, 12], hd + [-23, 5], hd + [-24, 0], hd + [-18, -2], hd + [0, -1]), 'grn', .66 + (s.v - hd[1]) * .02, 1, 5); s.dotu([hd + [-21, 4]], 'grn', 0)
        for x in (-20, -14, -8): s.flat(s.Q(hd + [x, -1], hd + [x + 3.4, -1], hd + [x + 1.6, -6]), 'bone', 4)
        s.eye(hd + [-5, 7], 4.4, 4, 'ember', -1, .5, hurt=1 if hit else False); s.T(n, hd[0] + 6, hd[1] + 7, 'gold', 5, line=('grn', 0))
        for sg in (0, 1): s.part(s.Q(hd + [4 + sg * 7, 13], hd + [9 + sg * 7, 11], hd + [14 + sg * 8, 23 - sg * 3]), 'bone', .7, 1, 4)
    return s.done()

def wraith(t=0, hit=0, atk=0):
    """모듈로 망령. 두건 속 빈 얼굴, 네 개의 구슬이 돌고 셋째 것만 불탄다."""
    s = F(184, 166); f = sin(t); O = np.array([-12 * atk + 7 * hit, 16 + 4 * f]); g = np.random.default_rng(5)
    def orbs(front):
        for i in range(4):
            a = t * .25 + i * pi / 2 + .5; p = O + [56 * cos(a), 58 + 15 * sin(a)]
            if (sin(a) < 0) == front:
                r = 'ember' if i == 3 else 'viol'; s.D(p, 7.4, r, .6, 1, 4 if r == 'ember' else 5); s.T(str(i), p[0], p[1], 'bone', 4, line=(r, 0))
    orbs(False)
    hem = [(-34 + i * 7.6 + 3 * sin(t + i), (-2 if i % 2 else 13) + 3 * sin(t + i * 1.7)) for i in range(11)]
    m = s.Q(O + [-20, 92], O + [20, 92], O + [30, 60], O + [38, 26], *[O + [x + (s_ := 0), y] for x, y in hem[::-1]], O + [-32, 40], O + [-28, 66]); nx = (s.u - O[0]) / 38; s.part(m, 'viol', .42 - nx * .16 - (s.v < O[1] + 24) * .10 + (abs((s.u - O[0] + 3 * sin(s.v * .1 + t)) % 15 - 7) - 3.5) * .055, 0, 3)
    lo = m & (s.v < O[1] + 26 + 9 * abs(((s.u - O[0]) / 9.) % 2 - 1) + 3 * sin(s.u * .3)); s.shade(lo, 'blue', .36 - (O[1] + 34 - s.v) * .008 + (abs((s.u - O[0] + 3 * sin(s.v * .1 + t)) % 15 - 7) - 3.5) * .05, 0, 2)
    for sg in (1, -1):
        a = O + [sg * 24, 78]; c = O + [sg * 44 - (22 if atk and sg < 0 else 0), 58 + 3 * sin(t + sg) + (18 if atk and sg < 0 else 0)]; sl = s.Q(a + [0, 8], c + [sg * 6, 8], c + [sg * 9, -13], c + [sg * 1, -20], c + [-sg * 6, -6], a + [-sg * 4, -14]); s.part(sl, 'viol', .52 - sg * .1, 1, 3); s.flat(s.Q(c + [sg * 5, 5], c + [sg * 7, -11], c + [sg * 1, -13]), 'viol', 0)
        for i in range(4): d = P2(-100 + sg * (22 + i * 20) if sg > 0 else -80 - 22 - i * 20, 14); s.B(c + [sg * 4, -4], c + [sg * 4, -4] + d, 1.7, 'bone', .8, v=.7, hi=4)
    h = O + [-3, 100]; hd = s.Q(h + [-24, -14], h + [-27, 6], h + [-16, 24], h + [2, 34], h + [16, 25], h + [26, 4], h + [23, -16], h + [0, -22]); s.part(hd, 'viol', .64 - (s.u - h[0]) * .011 + (s.v - h[1]) * .008, 1, 4); s.bevel(hd, 1, -1); fc = s.Q(h + [-19, -10], h + [-21, 5], h + [-12, 17], h + [-1, 21], h + [10, 15], h + [16, 3], h + [13, -11], h + [-3, -16]); s.flat(contour(fc), 'viol', 1); s.flat(fc, 'dark', 0)
    for x in (-11, 5):
        a = h + [x, 3]
        if hit: s.flat(s.L_([a + [-4, 3], a + [4, -3]], 2) | s.L_([a + [-4, -3], a + [4, 3]], 2), 'pink', 3)
        else: s.flat(s.Q(a + [-6, 4 if x < 0 else 0], a + [6, 0 if x < 0 else 4], a + [3, -4], a + [-3, -4]), 'pink', 2); s.flat(s.Q(a + [-3, 1], a + [3, 1], a + [1, -3], a + [-1, -3]), 'pink', 3)
    s.flat(s.L_([h + [-10, -7], h + [-6, -10], h + [-3, -7], h + [1, -10], h + [5, -7]]), 'pink', 2)
    s.flat(s.L_([O + [-16, 78], O + [-2, 62], O + [14, 78]], 2), 'gold', 2); s.D(O + [-2, 54], 11, 'gold', .6, 1, 4); s.D(O + [-2, 54], 8, 'bone', .9, 3, 4, False); [s.dotu([O + [-2, 54] + P2(a, 6.4)], 'dark', 0) for a in (0, 90, 180, 270)]; s.flat(s.L_([O + [-2, 54], O + [-2, 54] + P2(90 - np.degrees(t), 6)]) | s.L_([O + [-2, 54], O + [2, 54]]), 'gown', 1)
    orbs(True); return s.done()

def demon(t=0, hit=0, atk=0):
    """지수 악마. 어깨와 뿔이 위로 갈수록 두 배씩 커진다. 갈라진 살갗에서 용암빛이 샌다."""
    s = F(240, 172, 128); f = sin(t); O = np.array([-10 * atk + 7 * hit, f]); 
    for sg in (1, -1): s.B(O * [1, 0] + [sg * 12, 38], [O[0] + sg * 20, 22], 9.5, 'rose', 7, v=.46, hi=3); s.B([O[0] + sg * 20, 22], [O[0] + sg * 17, 8], 6.4, 'rose', 5, v=.5, hi=3); s.part(s.Q((O[0] + sg * 17 - 13, 0), (O[0] + sg * 17 + 9, 0), (O[0] + sg * 17 + 7, 10), (O[0] + sg * 17 - 5, 11)), 'dark', .7, 1, 3)
    s.chain([O + [10, 40], O + [44, 26], O + [66, 44 + 4 * f], O + [58, 66]], [7, 5, 3.4, 2], 'rose', .45, 1, 3); s.part(s.Q(O + [50, 64], O + [68, 64], O + [60, 82]), 'ember', .5, 0, 3)
    def arm(sg, up):
        a = O + [sg * 40, 88]; e = O + [sg * 58, 62 + up * .6]; w = O + [sg * 52 - 6 - (24 if up else 0), 38 + up * 1.5]; hi = 3 if sg > 0 else 4; s.B(a, e, 12, 'rose', 9, v=.5, hi=hi); s.B(e, w, 9, 'rose', 11, v=.55, hi=hi); s.orb(w, 14, 13, 'rose', .56, 1, hi, 2.5)
        for i in range(4): s.orb(w + [-9 + i * 5.6, -9], 3.8, 5, 'rose', .7, 1, hi); s.flat(s.Q(w + [-11 + i * 5.6, -11], w + [-7 + i * 5.6, -11], w + [-9.4 + i * 5.6, -18]), 'dark', 1)
        s.flat(s.L_([e + [-5, 4], e + [0, 0], e + [-2, -6], e + [3, -10]], 2) & s.solid, 'ember', 2); s.orb(a + [0, 5], 16, 13, 'rose', .62, 1, hi); [s.part(s.Q(a + [x - 4, 12], a + [x + 4, 12], a + [x + sg * 3, 12 + z]), 'bone', .7, 1, 4) for x, z in ((-sg * 8, 7), (0, 11), (sg * 9, 16))]
    arm(1, 0)
    m = s.Q(O + [-18, 34], O + [18, 34], O + [27, 58], O + [40, 86], O + [30, 100], O + [-30, 100], O + [-40, 86], O + [-27, 58]); nx = (s.u - O[0]) / 38; s.part(m, 'rose', .56 - nx * .18 + (s.v - O[1] - 66) * .006, 1, 4)
    for sg in (1, -1): p = s.ell(*s.q(*(O + [sg * 14 - 2, 82])), 15, 10); s.shade(p, 'rose', .66 - (s.u - O[0] - sg * 14) * .012 + (s.v - O[1] - 82) * .03, 1, 4); s.flat(p & ~roll(p, -1, 0), 'rose', 0)
    for y in (48, 56, 64): s.flat(s.L_([O + [-10, y], O + [8, y]]), 'rose', 0)
    s.flat(s.L_([O + [-2, 72], O + [-2, 44]]), 'rose', 0)
    for pts in ([(-28, 92), (-20, 84), (-24, 76), (-14, 70)], [(26, 90), (18, 80), (22, 70)], [(-14, 52), (-8, 46), (-12, 40)]): l = s.L_([O + p for p in pts], 2) & m; s.flat(l, 'ember', 1); s.flat(s.L_([O + p for p in pts]) & m, 'ember', 3)
    s.T('x', O[0] - 5, O[1] + 62, 'ember', 4, line=('rose', 0)); s.T('n', O[0] + 5, O[1] + 69, 'ember', 4, 12, line=('rose', 0))
    be = s.Q(O + [-20, 30], O + [20, 30], O + [18, 40], O + [-18, 40]); s.part(be, 'dark', .8, 1, 3); s.part(s.Q(O + [-16, 32], O + [14, 32], O + [6, 8 + 2 * f], O + [-2, 14], O + [-9, 6 + 2 * f]), 'dark', .6, 1, 3); s.D(O + [-1, 35], 5, 'gold', .6, 1, 4)
    h = O + [-6, 108 - 4 * hit]
    for sg in (1, -1): m, k, sd = s.chain([h + [sg * 11, 12], h + [sg * 26, 16], h + [sg * 38, 30], h + [sg * 34, 52]], [6.4, 6, 4.4, .8], 'dark', .75, 1, 3); s.shade(m & (k > .62), 'ember', (k - .62) * 2.4, 0, 3); s.part(s.Q(h + [sg * 15, 4], h + [sg * 31, 10], h + [sg * 17, -5]), 'rose', .5, 1, 3)
    s.orb(h, 19, 19, 'rose', .62, 1, 4, 2.4); s.part(s.Q(h + [-20, 8], h + [-3, 2], h + [17, 9], h + [18, 4], h + [-3, -3], h + [-20, 3]), 'rose', .42, 0, 2)
    for x in (-10, 6): s.eye(h + [x, 0], 5, 4, 'ember', 0, .5 if x < 0 else -.5, pupil=False, hurt=hit and (1 if x < 0 else -1))
    mo = s.Q(h + [-15, -6], h + [11, -6], h + [9, -13 - 5 * atk], h + [-3, -17 - 5 * atk], h + [-12, -13 - 5 * atk]); s.flat(contour(mo), 'rose', 0); s.shade(mo, 'ember', .5 - (s.v - h[1] + 6) * -.05, 0, 3); [s.flat(s.Q(h + [x, -5], h + [x + 4, -5], h + [x + 2, -10]), 'bone', 4) for x in (-14, -8, -2, 4)]; [s.part(s.Q(h + [x - 2, -14], h + [x + 3, -14], h + [x, -5]), 'bone', .9, 2, 4) for x in (-12, 8)]
    arm(-1, 34 * atk); return s.done()

def golem(t=0, hit=0, atk=0):
    """무한 소수 골렘. 자수정 덩이가 서로 떠서 붙어 있고, 심장에 ∞."""
    s = F(196, 170); f = sin(t); O = np.array([-9 * atk + 7 * hit, 0]); gap = 1.5 * f + (6 if hit else 0)
    def gem(pts, seed, bias=.02, r='viol', hi=4, n=9): m = s.Q(*pts); s.flat(contour(m), r, 0); facets(s, m, r, seed, n, 1., 1, hi, bias); s.bevel(m, 1, -1); return m
    c = O + [0, 74 + f]; s.flat(s.ell(*s.q(*(c + [0, 0])), 26, 34), 'pink', 0); s.flat(s.ell(*s.q(*c), 21, 28), 'pink', 1)
    for sg in (1, -1): b = -.10 if sg > 0 else .04; x = O[0] + sg * 19; gem([(x - 11, 24), (x + 9, 26), (x + 12, 40), (x + 2, 46), (x - 10, 42)], 11 + sg, b); gem([(x - 19, 0), (x + 13, 0), (x + 12, 14), (x + 4, 22), (x - 10, 20), (x - 19, 9)], 15 + sg, b)
    def arm(sg, up):
        b = -.10 if sg > 0 else .06; a = O + [sg * (45 + gap), 88 + f + up * .4]; gem([a + [-sg * 15, 6], a + [-sg * 6, 20], a + [sg * 10, 16], a + [sg * 15, 0], a + [sg * 2, -14], a + [-sg * 12, -10]], 21 + sg, b); w = O + [sg * (52 + gap) - (26 if up else 0), 48 + up * 1.4 + 2 * sin(t + 1)]; gem([w + [-15, 10], w + [-6, 20], w + [9, 19], w + [16, 4], w + [12, -14], w + [-4, -20], w + [-17, -8]], 25 + sg, b, n=11)
        for i in range(2): p = (a + w) / 2 + [sg * (i * 8 - 3), 6 - i * 9]; gem([p + [-4, 0], p + [0, 5], p + [4, 0], p + [0, -5]], 30 + i, .1, n=3)
    arm(1, 0)
    gem([c + [-30, -6 - gap], c + [-22, -26 - gap], c + [0, -32 - gap], c + [22, -26 - gap], c + [30, -6 - gap], c + [12, 0 - gap], c + [-12, 0 - gap]], 41, -.02, n=12); gem([c + [-38, 6 + gap], c + [-32, 26 + gap], c + [-12, 34 + gap], c + [-3, 12 + gap], c + [-10, 3 + gap]], 43, .10); gem([c + [36, 6 + gap], c + [31, 26 + gap], c + [12, 34 + gap], c + [3, 12 + gap], c + [10, 3 + gap]], 44, -.08)
    s.D(c + [0, 3], 14, 'pink', .55, 0, 2); inf(s, c + [0, 3], 9, 5, 'bone', 4)
    h = c + [-5, 47 + gap + f]; gem([h + [-19, -8], h + [-21, 6], h + [-10, 18], h + [2, 28], h + [12, 17], h + [20, 4], h + [16, -10], h + [-2, -15]], 51, .12, n=10); [gem([h + [sg * 12, 14], h + [sg * 22, 30], h + [sg * 19, 10]], 60 + sg, .2, n=3) for sg in (1, -1)]
    fc = s.Q(h + [-17, 5], h + [-2, 1], h + [14, 6], h + [12, -3], h + [-2, -6], h + [-16, -2]); s.flat(fc, 'viol', 0)
    for x in (-10, 5):
        a = h + [x, 0]
        if hit: s.flat(s.L_([a + [-4, 2], a + [4, 2]], 2), 'pink', 3)
        else: s.flat(s.Q(a + [-5, 3 if x < 0 else 0], a + [5, 0 if x < 0 else 3], a + [3, -4], a + [-4, -4]), 'pink', 3); s.dotu([a + [-1, -1], a + [0, -1]], 'bone', 4)
    for i, (x, y) in enumerate(((-66, 118), (64, 124), (74, 84), (-76, 74))): p = O + [x, y + 4 * sin(t + i * 1.6)]; gem([p + [-5, 0], p + [0, 8], p + [5, 0], p + [0, -8]], 70 + i, .15, n=3)
    arm(-1, 30 * atk); return s.done()
N = dict(divisor_bat=bat, null_imp=imp, square_gargoyle=gargoyle, fibonacci_hydra=hydra, modulo_wraith=wraith, exponent_demon=demon, prime_sentinel_3=golem)
if __name__ == '__main__':
    fs = list(N.values()); view([[f(.8) for f in fs[:4]], [f(.8) for f in fs[4:]]], '/tmp/claude-0/s/932324183274/scratchpad/px/z', scale=2); view([[f(0, 1) for f in fs[:4]], [f(0, 0, 1) for f in fs[:4]], [f(0, 1) for f in fs[4:]], [f(0, 0, 1) for f in fs[4:]]], '/tmp/claude-0/s/932324183274/scratchpad/px/z2', scale=2)
