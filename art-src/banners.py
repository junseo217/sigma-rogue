"""상점·휴식·보상·사건·결말의 배너 480x140. floors 의 큰 판에 그리고 x 80..560, y 112..252 를 잘라 낸다. 발 줄은 y=246."""
from floors import *
import hud as U, items as I, hero as HR
def base(ramp, seed, wall=True, pat=None, v0=0.):
    own = np.zeros((H, W, 3)); own[:] = tones(blocks(X, Y, 34, 17, seed)[0] + v0, ramp); ground(own, ramp, pat=pat); global BASE; BASE = own.copy(); return own, NO.copy(), pat
def end(own, emi, ramp, stops, lamps, pat=None, seed=5, k=.7, tint='#4a3a90', post=None, floor=True, top=162):
    fm = NO if floor is False else (Y >= FL) if floor is True else floor
    fm = fm & ~(np.abs(own - BASE).sum(-1) > 1) if fm.any() else fm
    post0 = own.copy(); amb = grad((X - 80) / 480 + (fbm(120, 60, 71, 3) - .5) * .14, stops) * (.75 + .25 * smooth(90, 200, Y))[..., None]; c = own * amb / 255; c[emi] = own[emi]
    for x, y, r, col, a in lamps: lamp(c, own, x, y, r, col, a, .8, ~emi); halo(c, x, y, r * .6, col, a * .5)
    bank(c, fm, k, seed)
    if post: post(c, emi)
    return S.after(c, emi, np.ones((H, W)), seed, dust=160, tint=tint)[top:top + 140, 240:720]
def stamp(c, L, x, y=GY, ax=None, ay=None):
    q = Layer(W, H); q.over(L, int(x + OX - ax), int(y + OY - ay)); sh = SP(); m = np.hypot((X - x - 3) / 34, (Y - y) / 4.6) < 1; c[m] *= .5; c[q.a] = q.c[q.a]
def hero_at(x, f=0, y=GY): return lambda c, e: stamp(c, HR.idle()[f][0], x, y, HR.CX, HR.G)
def crate(s, x, y, w, h):
    m = s.rect(x, y - h, x + w, y); s.part(m, 'leath', .6 - (s.x - x) / w * .2 + (s.noise(14, 2, int(x) % 90) - .5) * .3, 1, 3); s.bevel(m, 1, -1); [s.flat(s.rect(x, y - h + k, x + w, y - h + k), 'leath', 0) for k in range(8, h, 8)]
def shop():
    own, emi, _ = base(S.STONE, 21); s = SP(); g = np.random.default_rng(4)
    for x0, x1 in ((92, 226), (418, 552)):
        s.part(s.rect(x0, 90, x1, FL + 4), 'leath', .30, 0, 1)
        for y in (134, 158, FL + 3):
            s.part(s.rect(x0 - 2, y, x1 + 2, y + 3), 'leath', .7, 1, 3); x = x0 + 7
            while x < x1 - 8:
                k = g.integers(5); rr = ['blue', 'red', 'grn', 'viol', 'gold'][g.integers(5)]
                if k == 0: s.disc((x, y - 6), 5.4, rr, .6, 1, 4); s.part(s.rect(x - 1, y - 15, x + 1, y - 11), rr, .8, 1, 3); s.flat(s.rect(x - 2, y - 17, x + 2, y - 15), 'leath', 2)
                elif k == 1: [s.part(s.rect(x - 5 + i * 4, y - 14 + i % 2, x - 2 + i * 4, y - 1), ['red', 'verd', 'ink'][i], .6, 1, 3) for i in range(3)]
                elif k == 2: [s.disc((x - 4 + i * 4, y - 3 - (i == 1) * 4), 3, 'paper', .7, 1, 4) for i in range(3)]
                elif k == 3: m = s.poly([(x, y - 15), (x + 6, y - 8), (x, y - 1), (x - 6, y - 8)]); s.flat(contour(m), rr, 0); facets(s, m, rr, int(x), 5, 1., 1, R.n[rr] - 1, .1)
                else: s.part(s.rect(x - 5, y - 10, x + 5, y - 1), 'gold', .6 - (s.x - x) * .03, 1, 4); s.flat(s.rect(x - 5, y - 7, x + 5, y - 7), 'gold', 1)
                x += 15
    # 부엉이 상인
    m = s.orb_((322, 172), 30, 36, 'leath') if hasattr(s, 'orb_') else s.disc((322, 176), 30, 'leath', .58, 1, 3, ry=38); b = s.ell(322, 188, 18, 26); s.shade(b & m, 'paper', .75 - (abs((Y + 3 * np.sin(X * .8)) % 7 - 3) < 1) * .3, 1, 3)
    for sg in (-1, 1): s.part(s.poly([(322 + sg * 10, 146), (322 + sg * 30, 132), (322 + sg * 28, 156)]), 'leath', .6, 1, 3); s.disc((322 + sg * 12, 158), 11.5, 'paper', .8, 1, 4); s.disc((322 + sg * 12, 158), 7.6, 'gold', .8, 2, 4); s.disc((322 + sg * 11, 159), 3.8, 'dark', .1, 0, 0, False); s.dot([(322 + sg * 11 - 2, 157), (322 + sg * 11 - 1, 157)], 'bone', 4); s.flat(abs(np.hypot(X - 322 - sg * 12, Y - 158) - 11) < 1, 'gold', 3)
    s.part(s.poly([(318, 163), (326, 163), (322, 172)]), 'gold', .6, 1, 4); s.part(s.poly([(300, 144), (344, 144), (338, 120), (306, 120)]), 'verd', .5 - (X - 322) * .008, 1, 3); s.part(s.rect(292, 143, 352, 147), 'verd', .6, 1, 3); s.flat(s.rect(302, 136, 342, 140) & s.solid, 'gold', 3)
    # 계산대
    s.part(s.rect(232, 198, 412, 204), 'leath', .8, 1, 3); m = s.rect(238, 205, 406, 246); s.part(m, 'red', .55 + (abs((X - 238) % 24 - 12) < 6) * .16 - (Y - 205) * .008, 1, 3); s.flat(s.rect(238, 241, 406, 243), 'gold', 3); s.flat(s.rect(238, 208, 406, 208), 'gold', 2)
    for i, n in enumerate((3, 5, 2)): [s.disc((250 + i * 12, 196 - j * 3), 5, 'gold', .65, 1, 5, ry=2.4) for j in range(n)]
    U.sword(s, 386, 190, 1.3, -20); 
    for x in (246, 398): s.flat(s.rect(x, 90, x, 130), 'gold', 1); s.part(s.poly([(x - 6, 130), (x + 6, 130), (x + 8, 146), (x - 8, 146)]), 'gold', .6, 1, 4); f = s.rect(x - 4, 133, x + 4, 144); s.shade(f, 'ember', .9 - abs(X - x) * .05, 3, 4)
    a = put(own, s, 4); emi |= s.px >= 0; emi &= (s.px >= R.off['ember'] + 3) & (s.px < R.off['ember'] + 5)
    return end(own, emi, S.STONE, [(-.1, '#6c5cb0'), (.35, '#c08c80'), (.65, '#d09878'), (1.1, '#7058a8')], [(246, 140, 130, '#ffb860', .9), (398, 140, 130, '#ffb860', .9), (322, 190, 110, '#ffc880', .4)], post=lambda c, e: c.__setitem__(a & NO, 0), k=.4)
def rest():
    own = grad((Y - 60) / 130 + (fbm(60, 14, 3) - .5) * .2, [(0, '#10143c'), (.5, '#28306c'), (1, '#5c4c90')]); emi = NO.copy(); stars(own, .010, 4, [rgb('#ffffff'), rgb('#b8ccff')], m=Y < 150); m = np.hypot(X - 470, Y - 134) < 13; own[m] = tones(.95 - (fbm(4, 4, 3)[m] - .4) * .5, ['#a8b8e8', '#e0e8ff', '#ffffff']); emi |= m
    for k, (yb, col) in enumerate(((160, '#3c3c78'), (172, '#2a2c60'))): t = yb - fbm(50 - k * 18, 400, 3 + k, 3) * 26; m = Y > t; own[m] = rgb(col); 
    s = SP()                                                                     # 무너진 벽과 기둥, 천막
    for x, h in ((96, 60), (532, 74)): m = (abs(X - x) < 15) & (Y > FL + 6 - h + 5 * np.sin(X * .7)) & (Y < FL + 8); own[m] = tones(.6 - (X - x) * .02 + (fbm(5, 20, 4) - .5) * .4, S.STONE)[m]
    m = s.poly([(398, 236), (456, 152), (516, 236)]); s.part(m, 'verd', .55 - (X - 456) * .008 + (abs((X + Y * .3) % 22 - 11) < 5) * .12, 1, 3); s.flat(s.poly([(440, 236), (456, 172), (474, 236)]), 'dark', 0); s.part(s.poly([(456, 160), (440, 236), (428, 236)]), 'verd', .8, 1, 4); s.bar((456, 146), (456, 156), 1.6, 'leath', v=.7, hi=3)
    s.part(s.rect(142, 238, 214, 246), 'red', .6 + (abs((X - 142) % 14 - 7) < 3) * .2, 1, 3); s.disc((146, 238), 8, 'paper', .7, 1, 4, ry=6)
    for a, b in (((296, 248), (346, 240)), ((344, 248), (294, 240)), ((302, 250), (340, 250))): s.bar(a, b, 4, 'leath', v=.6, hi=3); s.disc(a, 4, 'paper', .5, 1, 2)
    for i in range(9): a = np.pi * i / 8; s.disc((320 - 38 * np.cos(a), 250 + 5 * np.sin(a)), 5.5, 'stone', .55, 1, 4, ry=4)
    s.bar((286, 246), (318, 186), 1.6, 'leath', v=.7, hi=3); s.bar((354, 246), (322, 186), 1.6, 'leath', v=.7, hi=3); s.flat(s.rect(320, 188, 320, 200), 'steel', 2); s.disc((320, 208), 10, 'ink', .6, 1, 4, ry=8); s.part(s.rect(310, 200, 330, 202), 'ink', .8, 1, 4)
    def ph(c, e):
        for r, col in ((15, '#e0481c'), (11, '#ff8c2c'), (7, '#ffcc58'), (3.6, '#fff6c8')): V = (244 - Y) / (r * 1.9); w = np.where(V < .15, np.sqrt(np.clip(1 - ((V - .15) / .5) ** 2, 0, 1)), 1 - np.clip((V - .15) / .85, 0, 1) ** .75) * (1 + .22 * np.sin(X * .9 + V * 5)); m = (V > -.2) & (V < 1.1) & (abs(X - 320 + 3 * V * np.sin(V * 5)) < r * w); c[m] = rgb(col); e |= m
        hero_at(238)(c, e)
    fmask = Y >= FL; own[fmask] = tones(.45 + (fbm(26, 5, 8) - .5) * .7, ['#241c34', '#3c3050', '#5c4c68', '#80708a'])[fmask]; dabs_ = (fbm(4, 7, 11) > .66) & fmask; own[dabs_] = tones(.6 + (fbm(9, 3, 2) - .5), ['#1c4040', '#2e6450', '#58906c'])[dabs_]; global BASE; BASE = own.copy(); put(own, s, 3)
    return end(own, emi, S.STONE, [(-.1, '#5a62b4'), (.3, '#8070a8'), (.5, '#c89080'), (.75, '#7868a8'), (1.1, '#525aac')], [(320, 226, 190, '#ff9a48', 1.1)], post=ph, floor=fmask, k=.15)
def chest(s, x, y, w=46, open_=True):
    s.part(s.rect(x - w, y - 32, x + w, y), 'leath', .6 - (X - x) * .004 + (s.noise(18, 2, 5) - .5) * .3, 1, 3); [s.flat(s.rect(x - w, y - 32 + k, x + w, y - 32 + k), 'leath', 0) for k in (10, 20)]; [s.part(s.rect(a - 4, y - 32, a + 4, y), 'gold', .62 - (Y - y + 32) * .012, 1, 4) for a in (x - w + 4, x - 18, x + 18, x + w - 4)]; s.part(s.rect(x - 8, y - 34, x + 8, y - 18), 'gold', .6, 1, 5); s.flat(s.ell(x, y - 27, 2.4, 2.6) | s.rect(x - 1, y - 27, x + 1, y - 21), 'dark', 0)
    m = s.poly([(x - w, y - 36), (x + w, y - 36), (x + w - 5, y - 72), (x + w - 14, y - 80), (x - w + 14, y - 80), (x - w + 5, y - 72)]); s.part(m, 'leath', .35, 0, 2); s.flat(s.poly([(x - w + 7, y - 37), (x + w - 7, y - 37), (x + w - 12, y - 70), (x - w + 12, y - 70)]), 'red', 0); [s.part(s.poly([(a - 4, y - 36), (a + 4, y - 36), (a * .94 + x * .06 + 4, y - 80), (a * .94 + x * .06 - 4, y - 80)]), 'gold', .5, 1, 3) for a in (x - w + 4, x + w - 4)]
def reward():
    own, emi, _ = base(S.STONE, 13, v0=-.05); s = SP(); chest(s, 320, 244); g = np.random.default_rng(3)
    for i in range(60): x = 320 + g.normal(0, 22); 280 < x < 360 and s.disc((x, 212 - g.uniform(0, 9) * (1 - abs(x - 320) / 44)), 4, 'gold', g.uniform(.5, .9), 1, 5, ry=2.6)
    for i in range(34): sg = 1 if i % 2 else -1; s.disc((320 + sg * g.uniform(52, 120), 247 + g.uniform(-5, 4)), 4.4, 'gold', g.uniform(.4, .8), 1, 5, ry=2.4)
    for x, r in ((200, 'verd'), (442, 'bron')): s.disc((x, 226), 17, r, .55, 1, 3, ry=20); s.part(s.rect(x - 9, 200, x + 9, 206), r, .7, 1, 3); [s.disc((x - 6 + i * 6, 199 - (i == 1) * 3), 4, 'gold', .7, 1, 5) for i in range(3)]
    put(own, s, 4)
    def ph(c, e):
        for a in range(-60, 61, 15): t = np.radians(a); d = (X - 320) * np.cos(t) + (Y - 204) * np.sin(t); u = (X - 320) * np.sin(t) - (Y - 204) * np.cos(t); k = np.clip(1 - abs(d) / np.maximum(3 + u * .10, .5), 0, 1) * (u > 0) * np.clip(1 - u / 130, 0, 1); c[:] = 255 - (255 - c) * (1 - k[..., None] * rgb('#ffdc88') / 255 * .5)
        L = I.relic('golden_compass'); q = Layer(W, H); q.over(L, 320 + OX - 15, 148 + OY - 15); halo(c, 320, 148, 42, '#fff0b0', .8); c[q.a] = q.c[q.a]
    return end(own, emi, S.STONE, [(-.1, '#4c58a8'), (.35, '#90709c'), (.5, '#d8a070'), (.7, '#8c6c9c'), (1.1, '#484ea0')], [(320, 204, 180, '#ffc860', 1.1)], post=ph, k=.7)
def monty():
    own, emi, _ = base(T4, 8, pat=lambda i, j, u, w: [((i + j) % 2 == 0, ['#3a2a40', '#64485a', '#8c6a6c', '#b89880'])]); s = SP()
    for i, x in enumerate((196, 320, 444)):
        r = ('red', 'verd', 'blue')[i]; m = (abs(X - x) < 34) & (Y < FL + 34) & ((Y > 132) | (np.hypot(X - x, Y - 132) < 34)); f = (abs(X - x) < 42) & (Y < FL + 36) & ((Y > 132) | (np.hypot(X - x, Y - 132) < 42)); s.part(f, 'stone', .62 - (X - x) * .006 + (np.floor((Y + abs(X - x)) / 11) % 2) * .10, 1, 4); s.part(m, r, .55 - (X - x) * .006 + (np.floor((X - x + 60) / 9) % 2) * .10, 1, 3); [s.part(s.rect(x - 34, y, x + 34, y + 4) & m, 'gold', .6 - (X - x) * .006, 1, 4) for y in (140, 192)]; s.disc((x + 24, 172), 4, 'gold', .7, 1, 5); s.disc((x, 160), 14, 'gold', .5, 1, 4); s.disc((x, 160), 11, 'dark', .4, 0, 1); s.text(str(i + 1), x + .5, 152, 'gold', 4, 16, align='center', bold=True)
        if i == 2: q = s.rect(x - 34, 100, x - 14, FL + 33) & m; s.flat(q, 'ember', 4)
    # 문틈으로 고개를 내민 염소
    g = SP(); g.orb = None; g.disc((418, 196), 12, 'bone', .75, 1, 4, ry=10); g.part(g.poly([(412, 190), (398, 198), (398, 206), (414, 206)]), 'bone', .8, 1, 4); [g.bar((420 + k, 188), (430 + k * 1.5, 174), 2.4, 'clay', .8, v=.6, hi=4) for k in (0, 7)]; g.flat(g.ell(412, 195, 1.6, 2), 'dark', 0); g.part(g.poly([(426, 192), (438, 196), (426, 200)]), 'bone', .55, 1, 3); g.part(g.poly([(400, 206), (407, 206), (402, 214)]), 'bone', .6, 1, 3)
    put(own, s, 0); put(own, g, 0); emi |= (s.px == R.off['ember'] + 4) & (g.px < 0)
    return end(own, emi, T4, [(-.1, '#7058b0'), (.3, '#b088a0'), (.7, '#c89890'), (1.1, '#7c60b0')], [(418, 190, 110, '#ffc060', .9), (258, 120, 120, '#ffb870', .6), (382, 110, 90, '#ffb870', .4), (140, 150, 90, '#90a0ff', .5)], post=hero_at(120))
def zeno():
    own = grad((Y - 60) / 150 + (fbm(90, 16, 3) - .5) * .25, [(0, '#182054'), (.45, '#48408c'), (.75, '#b86890'), (1, '#ffb080')]); emi = NO.copy(); stars(own, .006, 9, [rgb('#ffffff')], m=Y < 150); s = SP(); x, w, y = 150., 132., 232
    for k in range(7):                                                            # 절반씩 줄어드는 계단
        m = s.rect(x, y, x + w, 300); s.part(m, 'stone', .60 - (Y - y) * .012 + (s.noise(12, 6, k) - .5) * .3, 1, 4); s.part(s.rect(x, y - 1, x + w, y + 3), 'stone', .85, 2, 5); x += w; w /= 2; y -= 11 if k else 16
        if k < 4: s.text(['1/2', '1/4', '1/8', '1/16'][k], x - w * 1.0, y + 22 if k == 0 else y + 17, 'gold', 3, 16 if k < 2 else 12, align='center')if k < 2 else None
    m = s.rect(404, y - 6, 560, 300); s.part(m, 'stone', .5 + (s.noise(14, 8, 9) - .5) * .4, 1, 3); s.part(s.rect(402, y - 9, 562, y - 4), 'stone', .85, 2, 5); a = y - 9
    # 제단과 멈춘 화살
    s.part(s.rect(452, a - 24, 508, a), 'stone', .6, 1, 4); s.part(s.rect(446, a - 28, 514, a - 23), 'stone', .85, 1, 5); s.bar((300, 134), (384, 134), 1.7, 'leath', v=.75, hi=3); s.part(s.poly([(380, 128), (398, 134), (380, 140)]), 'steel', .7, 1, 4); [s.part(s.poly([(296 + i * 6, 134), (290 + i * 6, 128), (298 + i * 6, 128), (304 + i * 6, 134), (298 + i * 6, 140), (290 + i * 6, 140)]), 'red', .6, 1, 3) for i in range(3)]
    # 거북
    tx, ty = 214, 231; s.disc((tx, ty - 10), 20, 'grn', .55, 1, 4, ry=14); [s.flat(contour(s.poly([(tx + d + 6 * np.cos(q), ty - 12 + 5 * np.sin(q)) for q in np.arange(6) * np.pi / 3])) & (np.hypot((X - tx) / 20, (Y - ty + 10) / 14) < 1), 'grn', 1) for d in (-11, 0, 11)]; s.px[(Y > ty - 4) & (Y < 246) & (abs(X - tx) < 22) & (s.px >= R.off['grn']) & (s.px < R.off['grn'] + 6)] = -1; s.part(s.rect(tx - 19, ty - 5, tx + 19, ty - 2), 'clay', .7, 1, 4); [s.disc((tx + d, ty - 1), 4, 'clay', .55, 1, 4, ry=3) for d in (-12, 12)]; s.disc((tx + 26, ty - 11), 6, 'clay', .65, 1, 4, ry=5); s.dot([(tx + 28, ty - 13)], 'dark', 0)
    put(own, s, 0)
    def ph(c, e):
        halo(c, 480, a - 46, 70, '#fff0b0', .9); [I.flamep for _ in ()]; q = np.hypot(X - 480, Y - a + 46); d = q < 12; c[d] = tones(1 - q / 14, ['#ffb050', '#ffe890', '#ffffff'])[d]; e |= d; halo(c, 346, 134, 60, '#a8c8ff', .4)
    return end(own, emi | NO, S.STONE, [(-.1, '#8080d0'), (.5, '#d0a0b0'), (1.1, '#ffd0a0')], [(480, a - 46, 170, '#ffd880', .9)], floor=False, post=ph)
def goldbach():
    own, emi, _ = base(T5, 6, v0=-.12); s = SP()
    for x, t, r in ((180, '7', 'rose'), (460, '3', 'blue')):
        m = s.poly([(x - 26, 246), (x + 26, 246), (x + 20, 130), (x, 112), (x - 20, 130)]); s.flat(contour(m), r, 0); facets(s, m, r, 5 + int(x) % 7, 12, 1., 1, 4, -.05); s.bevel(m, 1, -1); s.disc((x, 178), 20, 'dark', .4, 0, 1); s.text(t, x + .5, 162, 'gold', 4, 32, align='center', bold=True)
    s.part(s.poly([(280, 246), (360, 246), (346, 214), (294, 214)]), 'gold', .5 - (X - 320) * .006, 1, 4); s.part(s.rect(284, 208, 356, 214), 'gold', .7, 1, 5); [s.bar((320 + sg * 26, 208), (320 + sg * 16, 192), 3, 'gold', 2, v=.6, hi=4) for sg in (-1, 1)]
    put(own, s, 4)
    def ph(c, e):
        halo(c, 320, 166, 100, '#b088ff', .7); d = np.hypot(X - 320, Y - 166); m = d < 32; sw = fbm(14, 9, 5) + .25 * np.sin(np.arctan2(Y - 166, X - 320) * 3 + d * .2); c[m] = tones(np.clip(.95 - d / 60 + (sw - .5) * .8, 0, 1), ['#30186c', '#5c38b8', '#a070f0', '#e0b8ff', '#ffffff'])[m]; r = (abs(d - 32) < 1); c[r] = rgb('#1c1040'); q = np.hypot(X - 308, Y - 152) < 5; c[q] = rgb('#ffffff'); L = SP(); L.text('10', 320.5, 150, 'bone', 4, 32, line=('viol', 0), align='center', bold=True); k = L.layer(); c[k.a] = k.c[k.a]; e |= m
        for x0, col in ((206, '#ff9ab0'), (434, '#90d0ff')): u = np.clip((X - x0) / (320 - x0), 0, 1); y_ = 176 - 26 * np.sin(u * np.pi) + 3 * np.sin(u * 20); l = (abs(Y - y_) < 1.6) & (u > 0) & (u < .86); c[l] = rgb(col); e |= l
        hero_at(112)(c, e)
    return end(own, emi, T5, [(-.1, '#6060c0'), (.5, '#c8a0e8'), (1.1, '#6464c8')], [(320, 166, 170, '#b890ff', .8), (180, 180, 80, '#ff90a8', .6), (460, 180, 80, '#80c0ff', .6)], post=ph)
def kelly():
    own, emi, _ = base(['#2c1424', '#54203a', '#8c3448', '#c05858', '#e89070'], 17, v0=-.1); s = SP()
    for i in range(5): x = 120 + i * 100; m = s.poly([(x - 50, 90), (x + 50, 90), (x + 44, 128 + 8 * np.sin(i)), (x, 144), (x - 44, 128)]); s.part(m, 'gown', .38 + np.sin((X - x) * .35) * .2, 0, 2); s.flat(contour(m) & (Y > 100), 'gold', 3)
    # 돌림판
    wx, wy = 196, 180; d = np.hypot(X - wx, Y - wy); a = np.degrees(np.arctan2(Y - wy, X - wx)); s.disc((wx, wy), 52, 'gold', .55, 1, 4); m = d < 46; k = np.floor((a + 180) / 22.5).astype(int) % 2; s.shade(m & (k == 0), 'red', .6 - (Y - wy) * .005, 1, 2); s.shade(m & (k == 1), 'dark', .7, 1, 3); s.flat(m & ((a + 360) % 22.5 < 1.6), 'gold', 3); s.disc((wx, wy), 15, 'gold', .6, 1, 5); s.T = None; s.text('p', wx + .5, wy - 9, 'leath', 0, 16, align='center', bold=True); [s.disc((wx + 49 * np.cos(q), wy + 49 * np.sin(q)), 2.2, 'bone', .9, 3, 4) for q in np.arange(16) * np.pi / 8]; s.part(s.poly([(wx - 7, 122), (wx + 7, 122), (wx, 138)]), 'steel', .7, 1, 4)
    # 도박대, 주사위, 칩
    s.part(s.rect(276, 206, 548, 212), 'leath', .8, 1, 3); s.part(s.rect(280, 200, 544, 207), 'grn', .5, 1, 2); s.part(s.rect(290, 213, 534, 250), 'leath', .5 + (s.noise(20, 3, 3) - .5) * .3, 1, 3)
    for x, y, w, nn in ((330, 200, 34, ((-9, -9), (0, 0), (9, 9))), (376, 200, 26, ((-6, -6), (6, -6), (-6, 6), (6, 6)))): t = w * .32; al = s.poly([(x - w / 2, y), (x + w / 2, y), (x + w / 2 + t, y - t), (x + w / 2 + t, y - w - t), (x - w / 2 + t, y - w - t), (x - w / 2, y - w)]); s.flat(contour(al), 'bone', 0); s.flat(al, 'bone', 2); s.flat(s.poly([(x - w / 2, y - w), (x + w / 2, y - w), (x + w / 2 + t, y - w - t), (x - w / 2 + t, y - w - t)]), 'bone', 4); f = s.rect(x - w / 2, y - w, x + w / 2 - 1, y - 1); s.flat(f, 'bone', 3); s.bevel(f, 1, 0); [s.disc((x + p, y - w / 2 + q), w * .09, 'red', .5, 1, 2, False) for p, q in nn]
    for i, (n, r) in enumerate(((7, 'red'), (4, 'blue'), (10, 'gold'), (6, 'verd'))): [s.disc((424 + i * 21, 199 - j * 4), 9, r, .62 + (j % 2) * .12, 1, 4, ry=3.4) for j in range(n)]
    for i, (an, t) in enumerate(((-18, 'K'), (8, 'A'))): u, v = s.at((520 + i * 12, 184), an); m = (abs(u) < 9) & (abs(v) < 13); s.part(m, 'paper', .9 - v * .01, 2, 4); s.text(t, 520 + i * 12, 176, 'gown', 2, 16, align='center', bold=True)
    put(own, s, 4); return end(own, emi, ['#2c1424', '#54203a', '#8c3448', '#c05858', '#e89070'], [(-.1, '#7058b0'), (.4, '#d0989c'), (.7, '#e0b080'), (1.1, '#8058a0')], [(420, 120, 200, '#ffc060', .9), (196, 150, 120, '#ffb060', .6)])
def victory():
    c = f5()
    for a in range(0, 360, 20): t = np.radians(a); d = (X - 320) * np.cos(t) + (Y - 168) * np.sin(t); u = -(X - 320) * np.sin(t) + (Y - 168) * np.cos(t); k = np.clip(1 - abs(d) / np.maximum(4 + u * .11, .5), 0, 1) * (u > 0) * np.clip(1 - u / 230, 0, 1); c = 255 - (255 - c) * (1 - k[..., None] * rgb('#ffe090') / 255 * .5)
    halo(c, 320, 190, 90, '#fff4c0', .7); c = np.clip(c, 0, 255); h = HR.cast(); stamp(c, h[2][0], 316, GY, HR.CX, HR.G); s = SP(); g = np.random.default_rng(2)
    for i in range(90): x, y = g.uniform(80, 560), g.uniform(112, 246); s.dot([(int(x), int(y)), (int(x) + 1, int(y))], ['gold', 'red', 'blue', 'grn', 'pink'][i % 5], 3)
    put(c, s, 0); return c[162:302, 240:720]
def gameover():
    own, emi, _ = base(S.STONE, 27, v0=-.08); s = SP(); m = (abs(X - 402) < 26) & (Y < 150); own[m] = grad((Y - 90) / 70, [(0, '#c8d8ff'), (1, '#6478c8')])[m]; b = m & ((abs((X - 402) % 13 - 6) < 1) | (abs(Y - 126) < 1)); own[b] = rgb('#181830'); emi |= m & ~b
    m = s.poly([(268, 240), (310, 226), (352, 236), (312, 250)]); s.part(m, 'ink', .7 - (Y - 238) * .03, 1, 4); s.part(s.poly([(284, 243), (312, 251), (338, 241), (336, 246), (312, 256), (288, 249)]), 'ink', .4, 0, 2); s.flat(s.line([(310, 238), (352, 240), (360, 250)]), 'gold', 3); s.disc((361, 252), 3, 'gold', .6, 1, 4)     # 떨어진 학사모
    s.bar((210, 238), (262, 250), 2.4, 'bron', 1.2, v=.65, hi=4); s.bar((206, 252), (240, 236), 2.4, 'bron', 1.2, v=.55, hi=4); s.disc((208, 239), 4.6, 'gold', .6, 1, 4)                # 부러진 컴퍼스
    g = np.random.default_rng(6)
    for i in range(22): U.bead(s, g.uniform(380, 540), g.uniform(228, 250), 'red' if i % 4 else 'gold', True, 5, 3.6)
    s.flat(s.line([(372, 246), (430, 222), (520, 214)]), 'steel', 2); S.candle(s, 180, 244, 7, []); put(own, s, 3)
    def ph(c, e):
        L = Layer(W, H); sh = shafts(L, (402, 100), [(98, 9), (112, 9)], 4, 3, (30, 240)); c[:] = 255 - (255 - c) * (1 - sh[..., None] * rgb('#a8c0ff') / 255 * .5)
        for i in range(5): m = np.hypot((X - 181 - 5 * np.sin(i * 1.3)) / (2 + i), Y - 226 + i * 11) < 1.6; c[m] = mix(c, rgb('#8088b0'), .5)[m]
    return end(own, emi, S.STONE, [(-.1, '#3c4488'), (.5, '#6870b8'), (1.1, '#404890')], [(402, 124, 170, '#90a8ff', .7), (310, 240, 120, '#90a8ff', .5)], post=ph, tint='#20285c', top=184)
BAN = dict(shop=shop, rest=rest, reward=reward, monty_hall=monty, zeno_paradox=zeno, goldbach_oracle=goldbach, kelly_gamble=kelly, victory=victory, gameover=gameover)
if __name__ == '__main__':
    import sys, traceback
    from PIL import Image
    o = Image.new('RGB', (960 * 2, 280 * 5))
    for i, (k, f) in enumerate(BAN.items()):
        if len(sys.argv) > 1 and k not in sys.argv[1:]: continue
        try: c = f(); c = settle(c, make_palette(c.reshape(-1, 3), 96), .01); o.paste(Image.fromarray(np.clip(c, 0, 255).astype(np.uint8)).resize((960, 280), 0), (i % 2 * 960, i // 2 * 280))
        except Exception: print(k); traceback.print_exc(limit=-2)
    o.save('/tmp/claude-0/s/932324183274/scratchpad/px/ban_' + (sys.argv[1] if len(sys.argv) > 1 else 'all') + '.png')
