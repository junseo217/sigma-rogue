"""대표 장면: 1층 아리스메틱 지하실의 전투. 학자의 식이 짝수 고블린을 맞히는 순간. python scene.py -> scene.png, scene_big.png
차례: 제 색(벽·주판·통로·바닥) -> 빛 지도 곱하기 -> 등불·빛줄기·바닥 비침 -> 인물 -> 타격 -> 앞 층 -> 보정 -> 화면 표시"""
from kit import *
import hero as HR, foes as FO
W, H = canvas(640, 360); Y, X = np.mgrid[0:H, 0:W].astype(float); FL = 178; GY = 246
VX, VY, AW, AH = 446, 136, 122, 112                                       # 통로: 소실점, 입구 반폭, 입구 높이
STONE = ['#2c2a40', '#4a4660', '#6c6880', '#928c9c', '#b8b0b4', '#dcd4cc']
WIN = (150, 58, 62, 50)                                                    # 채광창: 가운데 x, 아랫변 y, 반폭, 높이
def blocks(x, y, bw, bh, seed, jx=3.):
    """돌벽: 줄마다 어긋난 벽돌. 값 0..1 과 줄눈 마스크."""
    x, y = warp(x, y, 1.0, 14, seed); r = np.floor(y / bh); g = np.random.default_rng(seed); off = g.random(400) * bw; xx = x + off[(r.astype(int)) % 400]; q = np.floor(xx / bw); u, v = xx - q * bw, y - r * bh
    t = g.random(9973)[((q * 57 + r * 131).astype(int)) % 9973]; val = .46 + (t - .5) * .28 + (fbm(9, 7, seed + 3) - .5) * .5; j = (u < 1.1) | (v < 1.1); val = np.where((v < 2.4) & ~j, val + .16, val); val = np.where((v > bh - 1.2) & ~j, val - .14, val); return np.where(j, .04, val), j
def lunette(cx, yb, hw, ht): return (((X - cx) / hw) ** 2 + ((np.minimum(Y, yb) - yb) / ht) ** 2 < 1) & (Y <= yb)

def back(c, emi):
    v, j = blocks(X, Y, 30, 15, 11); c[:] = tones(v, STONE)
    # 큰 아치 벽감 (주판이 걸린 곳) - 한 겹 안쪽
    rx, ry = 122, 150; al = (((X - 150) / rx) ** 2.4 * (X > 150) + (abs(X - 150) / rx) ** 2.4 * (X <= 150) + (np.clip(150 - Y, 0, 999) / ry) ** 2.4); inn = al < 1; ring = (al >= 1) & (((abs(X - 150)) / (rx + 13)) ** 2.4 + (np.clip(150 - Y, 0, 999) / (ry + 12)) ** 2.4 < 1)
    v2, _ = blocks(X + 9, Y + 5, 24, 12, 17); c[inn] = (tones(v2 - .06, STONE) * .82)[inn]
    th = np.degrees(np.arctan2(150 - Y, X - 150)); seg_ = np.where(Y > 150, np.floor(Y / 15), np.floor(th / 7.5)); fr = np.where(Y > 150, (Y / 15) % 1, (th / 7.5) % 1); c[ring] = tones(.62 + (np.random.default_rng(3).random(300)[(seg_.astype(int)) % 300] - .5) * .25 + (fbm(6, 6, 9) - .5) * .4 - (fr < .1) * .5, STONE)[ring]
    sh = inn & ~((((X - 150 + 5)) / rx) ** 2 * 0 + (abs(X - 156) / rx) ** 2.4 + (np.clip(156 - Y, 0, 999) / ry) ** 2.4 < 1); c[sh] *= .55
    # 채광창
    cx, yb, hw, ht = WIN; fr_ = lunette(cx, yb + 5, hw + 7, ht + 7); c[fr_] = tones(.72 + (fbm(7, 5, 21) - .5) * .4 - (np.clip(Y - yb, 0, 9) * .04), STONE)[fr_]; m = lunette(cx, yb, hw, ht)
    sky = grad(np.hypot((X - 176) / 1.1, Y - 26) / 78 + (fbm(26, 9, 5) - .5) * .5, [(0, '#f4f6ff'), (.2, '#c0d4ff'), (.42, '#7f9ef0'), (.66, '#5468c8'), (.86, '#4a4aa0'), (1.1, '#5a3f90')]); c[m] = sky[m]; q = np.hypot(X - 176, Y - 26) < 11; c[q & m] = tones(.9 - (fbm(5, 4, 6)[q & m] - .3) * .3, ['#c8d8ff', '#e8f0ff', '#ffffff']); emi |= m
    bars = m & ((abs((X - cx + 200) % 21 - 10.5) < 1.1) | (abs(Y - 36) < 1.1) | (abs(np.hypot((X - cx) / hw, (Y - yb) / ht) - .52) < .022)); c[bars] = rgb('#1c1c38'); emi &= ~bars; e = roll(bars, 0, -1) & m & ~bars; c[e] = mix(c, rgb('#ffffff'), .4)[e]
def abacus(c, emi):
    """간판 물건: 벽을 채운 거대 주판. 세워진 알이 소수 2 3 5 7 11 13 17 을 나타낸다."""
    s = P(W, H); x0, x1, y0, y1 = 44, 256, 66, 172; n = 9; dx = (x1 - x0 - 16) / n; bar = 96
    s.shade(s.rect(x0, y0, x1, y1), 'dark', .30 + (s.noise(30, 12, 4) - .5) * .4, 0, 2)
    digits = [2, 3, 5, 7, 1, 1, 1, 3, 7]
    for i in range(n):
        cx = x0 + 8 + dx * (i + .5); s.bar((cx, y0 + 5), (cx, y1 - 5), 1.1, 'steel', None, .55, 1, 3); d = digits[i]; five, one = d // 5, d % 5; ys = []
        ys += [(bar - 12 if five else y0 + 15, bool(five)), ] + [((bar + 10 + 10.4 * k) if k < one else (y1 - 12 - 10.4 * (3 - k)), k < one) for k in range(4)]
        for y, on in ys:
            m = (abs(s.x - cx) / 10.4 + (abs(s.y - y) / 5.6) ** 1.5 < 1); rr = 'gold' if on else 'verd'; s.part(m, rr, .60 - (s.y - y) * .075 - (s.x - cx) * .022 + (s.noise(4, 3, i) - .5) * .25, 1, 4 if on else 3); s.flat(m & (abs(s.y - y) < .6), rr, 1); s.dot([(round(cx) - 4, round(y) - 3), (round(cx) - 3, round(y) - 3)], rr, 5 if on else 4)
            if on: emi |= m
    for a in (s.rect(x0 - 5, y0 - 5, x1 + 5, y0 + 4), s.rect(x0 - 5, y1 - 5, x1 + 5, y1 + 5), s.rect(x0, bar - 3, x1, bar + 2), s.rect(x0 - 5, y0 - 5, x0 + 4, y1 + 5), s.rect(x1 - 4, y0 - 5, x1 + 5, y1 + 5)): s.part(a, 'bron', .52 + (s.noise(26, 3, 8) - .5) * .5, 1, 4); s.bevel(a, 1, -1)
    for a in (x0, x1):
        for b in (y0, y1): s.disc((a, b), 6.4, 'gold', .5, 1, 4); s.disc((a, b), 2.4, 'bron', .5, 0, 3)
    for i in range(n): cx = x0 + 8 + dx * (i + .5); s.dot([(round(cx), bar)], 'gold', 4)
    L = s.layer(); sh = roll(L.a, 5, 4) & ~L.a & (Y < FL); c[sh] *= .55; c[L.a] = L.c[L.a]; return L.a
def passage(c, emi):
    """가마로 이어지는 깊은 통로. 화면 한 점마다 깊이를 구해 갈비 아치와 벽돌, 선반을 칠한다."""
    dx, dy = (X - VX) / AW, (Y - VY); top = (abs(dx) ** 2.6 + (np.clip(-dy, 0, 999) / AH) ** 2.6) ** (1 / 2.6); down = np.clip(dy, 0, 999) / (FL - VY); s_ = np.maximum(top, down); m = (s_ < 1) & (Y < FL + 1); z = 1 / np.maximum(s_, .06)
    outer = ((abs((X - VX) / (AW + 16)) ** 2.6 + (np.clip(VY - Y, 0, 999) / (AH + 15)) ** 2.6) < 1) & (Y < FL) & ~m
    ang = np.degrees(np.arctan2(-dy, dx * AW)); seg_ = np.where(Y > VY, np.floor(Y / 14) + 50, np.floor(ang / 9)); fr = np.where(Y > VY, (Y / 14) % 1, (ang / 9) % 1)
    c[outer] = tones(.66 + (np.random.default_rng(8).random(300)[seg_.astype(int) % 300] - .5) * .26 + (fbm(6, 6, 19) - .5) * .4 - (fr < .09) * .55, STONE)[outer]
    floor = m & (down >= top); wall = m & ~floor; f = (z * 1.55) % 1; k = np.floor(z * 1.55); per = np.where(dy > 0, dy / np.maximum(s_, .05) / 13 , ang / 11); pr = per % 1
    v = .42 + (np.random.default_rng(5).random(9973)[(k * 37 + np.floor(per) * 11).astype(int) % 9973] - .5) * .24 + (fbm(5, 5, 23) - .5) * .3; v = np.where(pr < .10, v - .28, v); rib = f < .30; v = np.where(rib, v + .24, v); v = np.where((f > .30) & (f < .42), v - .30, v); v = np.where(f < .05, .95, v)
    # 양옆 선반에 꽂힌 두루마리
    sh = wall & ~rib & (dy > -46 * s_) & (abs(dx) > .80 * s_) ; hh = (dy / np.maximum(s_, .05) + 60) / 15; vv = np.where(hh % 1 < .16, .75, .30 + .5 * (np.floor(f * 14 + np.floor(hh) * 3) % 2)); v = np.where(sh, vv, v)
    dep = np.clip((z - 1) / 5.2, 0, 1); col = tones(v, STONE); warmc = grad(np.clip(v, 0, 1), [(0, '#5a1f3a'), (.3, '#a83e3c'), (.55, '#e87a3e'), (.8, '#ffb85c'), (1, '#ffe6a0')]); c[wall] = mix(col, warmc, np.clip(dep * 1.5 + .22, 0, 1))[wall]
    lx = np.floor(((X - VX) / np.maximum(s_, .05)) / 22 + .5); g2 = ((X - VX) / np.maximum(s_, .05) / 22 + .5) % 1; fv = .55 + ((lx + k) % 2) * .16 - (g2 < .07) * .3 - (f < .07) * .3; fc = mix(tones(fv, STONE), grad(np.clip(fv, 0, 1), [(0, '#7a2c3c'), (.5, '#ee8a44'), (1, '#ffe09a')]), np.clip(dep * 1.7 + .30, 0, 1)); c[floor] = fc[floor]
    core = m & (s_ < .20); gl = grad(np.hypot(dx * AW, (Y - VY - 2) * 1.0) / 22, [(0, '#fffdf0'), (.35, '#fff0b4'), (.7, '#ffcc66'), (1, '#ff9a40')]); c[core] = gl[core]; emi |= core
    # 통로 끝 가마 앞에 매달린 추의 실루엣
    return m | outer
def piers(c):
    """앞으로 나온 기둥들. 가운데 기둥에는 분필 작도."""
    for x0, x1, sd in ((-8, 20, 31), (274, 312, 33), (586, 626, 35)):
        w = x1 - x0; u = (X - x0) / w; m = (u >= 0) & (u <= 1) & (Y < FL + 5); v, _ = blocks(X - x0, Y, w * 1.02, 19, sd); v = v + .20 - abs(u - .40) * .42; c[m] = tones(v, STONE)[m]
        for a, b, e in ((FL - 12, FL + 5, 6), (0, 15, 7), (15, 20, 4)):
            q = (X >= x0 - e) & (X <= x1 + e) & (Y >= a) & (Y < b); c[q] = tones(.78 - (Y - a) / (b - a) * .45 + (fbm(9, 4, sd) - .5) * .3 - abs((X - x0) / w - .4) * .2, STONE)[q]; l = q & (Y >= b - 1); c[l] = rgb(STONE[0])
        q = (X > x1) & (X < x1 + 12) & (Y < FL) & (Y > 20); c[q] = c[q] * (.55 + .45 * np.clip((X - x1) / 12, 0, 1))[q][:, None]
def tiles(c):
    """바닥: 에라토스테네스의 체. 칸마다 수가 새겨져 있고 소수 칸만 금으로 메워졌다."""
    m = Y >= FL; hz = 104.; k = 1 / np.maximum(Y - hz, 1); z = 74 * k; px = (X - 330) * z / 47. + .5; py = -np.log(1) + (1 / (Y - hz + 1e-6)) * 74 * 6.4; i, j = np.floor(px), np.floor(py); u, w = px - i, py - j
    r = np.random.default_rng(12).random(9973)[(i * 71 + j * 337 + 5000).astype(int) % 9973]; v = .47 + (r - .5) * .22 + ((i + j) % 2 - .5) * .10 + (fbm(22, 5, 41) - .5) * .5; eu, ew = .030 * 1, .05
    v = np.where((w > 1 - ew * 1.4), v + .20, v); v = np.where(u < eu * 1.3, v + .10, v); jn = (u > 1 - eu) | (w < ew); v = np.where(jn, .05, v); c[m] = tones(v, STONE)[m]
    prime = lambda n: n > 1 and all(n % q for q in range(2, int(n ** .5) + 1)); gold = np.zeros((H, W), bool); eng = gold.copy()
    base = int(j[m].min()); 
    for jj in range(base, base + 7):
        for ii in range(-8, 9):
            n = (jj - base) * 17 + ii + 9; t = m & (i == ii) & (j == jj)
            continue
            g = letters(str(n), 60, True, '/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc'); gh, gw = g.shape; a = ((u - .5) * 170 + gw / 2).astype(int); b = ((.5 - w) * 96 + gh / 2).astype(int); ok = t & (a >= 0) & (a < gw) & (b >= 0) & (b < gh); hit = np.zeros((H, W), bool); hit[ok] = g[b[ok], a[ok]]
            if prime(n): gold |= hit
            else: eng |= hit
    c[eng] = c[eng] * .66; e = roll(eng, 1, 0) & ~eng & m; c[e] = mix(c, rgb(STONE[4]), .4)[e]; c[gold] = rgb('#f0b448'); e = gold & ~roll(gold, 1, 0); c[e] = rgb('#ffe49a'); return m, gold
def books(s, x, y, spec):
    """쌓인 책. spec: (폭, 두께, 색, 밀림)"""
    for w, h, r, o in spec:
        a = s.rect(x + o, y - h, x + o + w, y - 1); s.part(a, r, .66 - (s.y - y + h) / h * .3, 1, 3); s.bevel(a, 1, -1); p = s.rect(x + o + w - 5, y - h + 2, x + o + w, y - 3); s.shade(p, 'paper', .7 - (s.y % 2) * .25, 1, 3); s.flat(s.rect(x + o + 5, y - h, x + o + 6, y - 1), 'gold', 2); s.flat(s.rect(x + o + 11, y - h, x + o + 11, y - 1), 'gold', 2); y -= h + 1
    return y
def candle(s, x, y, h, flames):
    a = s.rect(x - 3, y - h, x + 3, y); s.part(a, 'paper', .8 - (s.x - x) * .07, 1, 4); s.flat(s.rect(x - 2, y - h, x - 2, y - h + 5), 'paper', 4); s.flat(s.rect(x + 2, y - h, x + 2, y - h + 8), 'paper', 3); s.flat(s.rect(x, y - h - 2, x, y - h), 'dark', 0); flames.append((x, y - h - 2))
def flame(c, emi, x, y, k=1.):
    for r, col in ((4.2, '#ff8a34'), (3.0, '#ffc65a'), (1.7, '#fffbe0')): U, V = (X - x) / r, (y - Y) / (r * 2.6 * k); m = (V > -.35) & (V < 1) & (abs(U) < np.where(V < .2, np.sqrt(np.clip(1 - ((V - .2) / .55) ** 2, 0, 1)), 1 - ((V - .2) / .8) ** .8 * (V > .2))); c[m] = rgb(col); emi |= m
def props(c, emi):
    s = P(W, H); fl = []
    y = books(s, 22, FL + 16, [(34, 7, 'red', 0), (30, 6, 'verd', 3), (32, 6, 'ink', -1)]); candle(s, 40, y, 11, fl)
    y = books(s, 562, FL + 14, [(38, 7, 'ink', 0), (34, 7, 'red', 4), (28, 5, 'leath', 2)]); candle(s, 574, y, 13, fl); candle(s, 586, y, 7, fl)
    # 두루마리 항아리
    for cx, w, h, r in ((262, 13, 25, 'verd'), (606, 13, 30, 'bron')):
        by = FL + 17
        for i, (a, l) in enumerate(((-6, 22), (5, 26), (0, 32), (8, 17))): p, q = (cx + a * .6, by - h + 4), (cx + a * 1.5, by - h - l * .62); s.bar(p, q, 3, 'paper', 3, .62, 1, 4); s.disc(q, 3, 'paper', .5, 1, 3, ry=2); s.flat(s.ell(q[0], q[1], 1.2, .9), 'paper', 0)
        V = (s.y - (by - h)) / h; m = (V >= 0) & (V <= 1) & (abs(s.x - cx) < w * (.72 + .42 * np.sin(np.clip(V, 0, 1) * 2.6))); s.part(m, r, .66 - (s.x - cx) / w * .32 - V * .12, 1, 4); s.flat(m & (abs(V - .32) < .035), 'gold', 3); s.flat(m & (abs(V - .62) < .035), 'gold', 2); s.part(s.rect(cx - w * .8, by - h - 2, cx + w * .8, by - h + 1), r, .8 - (s.x - cx) / w * .3, 1, 4)
    L = s.layer(); q = roll(L.a, 1, 5) & ~L.a & (Y > FL); c[q] *= .5; c[L.a] = L.c[L.a]; [flame(c, emi, a, b) for a, b in fl]; return fl, L.a
def plumb(c, x, y, k=1.):
    """천장에서 내려온 다림추 등불."""
    s = P(W, H); s.flat(s.rect(x, 0, x, y - 14), 'gold', 1); s.disc((x, y - 13), 4, 'gold', .6, 1, 4); m = (abs(s.x - x) < np.interp(s.y, [y - 10, y - 6, y + 4, y + 20], [5, 9, 8, 0])) & (s.y > y - 10); s.part(m, 'bron', .66 - (s.x - x) * .05, 1, 5); gl = m & (s.y > y - 4) & (s.y < y + 6) & (abs(s.x - x) < 6.4) & (abs((s.x - x) % 4 - 2) > .4); L = s.layer(); c[L.a] = L.c[L.a]; c[gl] = tones(1 - abs(X - x) / 8, ['#ff9a40', '#ffd070', '#fff6cc'])[gl]; return gl

def star(L, x, y, rad, n, seed, inner=.42, sq=.92):
    g = np.random.default_rng(seed); pts = []
    for i in range(n * 2): a = np.pi * i / n + .13; q = rad * (g.uniform(.72, 1.28) if i % 2 == 0 else inner); pts.append((x + np.cos(a) * q, y + np.sin(a) * q * sq))
    return L.poly(pts)
def room():
    c = np.zeros((H, W, 3)); emi = np.zeros((H, W), bool); back(c, emi); ab = abacus(c, emi); ps = passage(c, emi); piers(c); fm, gold = tiles(c); fl, pr = props(c, emi); pb = plumb(c, 293, 62); emi |= pb
    own = c.copy(); keep = emi.copy()
    # 빛 지도: 왼쪽 남보라 -> 가운데 자두 -> 오른쪽 호박. 위는 어둡다
    t = X / W + (fbm(150, 80, 71, 3) - .5) * .16; amb = grad(t, [(0, '#5a68c0'), (.22, '#6470cc'), (.42, '#6a4e9c'), (.56, '#9a4e7c'), (.72, '#d07a60'), (.88, '#a8586c'), (1, '#6c4080')]) * (.62 + .38 * smooth(-30, 150, Y))[..., None] * 1.02
    pas = np.clip(1.2 - np.hypot((X - VX) / 150, (Y - VY) / 110), 0, 1)[..., None]; amb = np.clip(amb + pas * rgb('#8a5030') * 1.0, 0, 255); c = own * amb / 255; c[keep] = own[keep]
    on = keep & ab; c[on] = (own * rgb('#ffe8c0') / 255)[on]
    # 달빛: 창에서 나와 주판과 바닥으로
    L = Layer(W, H); sh = shafts(L, (118, -70), [(58, 3.6), (68, 4.4), (79, 5), (90, 3.6)], 4, 6, (90, 330)) * (Y < 262); nrm = (~keep)
    lamp(c, own, 150, 40, 150, '#8ea8ff', .62, 1.0, nrm); halo(c, 160, 36, 120, '#7f9cff', .40); c = 255 - (255 - c) * (1 - sh[..., None] * rgb('#8fb0ff') / 255 * .34); c = np.clip(c + own * (sh * nrm)[..., None] * rgb('#8fa8ff') / 255 * .30, 0, 255)
    # 바닥에 떨어진 창살 무늬
    q = (Y - 214) / 26; p = (X - 176 - (Y - 214) * .55) / 74; pat = fm & (p ** 2 + q ** 2 < 1) & (abs((p * 3.4 + 20) % 1 - .5) < .42) & (abs((q * 1.6 + 20.3) % 1 - .5) < .42); f = pat * (.85 - .3 * np.hypot(p, q)); c = np.clip(c + own * f[..., None] * rgb('#a8bcff') / 255 * .62, 0, 255)
    # 가마 통로의 더운 빛
    lamp(c, own, VX, 140, 210, '#ff9a48', .62, .9, nrm); halo(c, VX, VY + 2, 130, '#ff9040', .55); halo(c, VX, VY + 4, 56, '#ffd890', .60); lamp(c, own, VX, FL + 10, 230, '#ffa050', 1.0, .42, nrm & fm)
    for x, y in fl: lamp(c, own, x, y, 74, '#ffb060', .80, .9, nrm); halo(c, x, y - 4, 44, '#ffa850', .50)
    lamp(c, own, 293, 64, 90, '#ffb868', .75, 1., nrm); halo(c, 293, 64, 54, '#ffb050', .50)
    for i in np.argwhere(on)[::97]: halo(c, X[i[0], i[1]], Y[i[0], i[1]], 15, '#ffc060', .10)
    k = np.clip(fbm(60, 7, 91) * .9, .12, .7) * smooth(FL, FL + 14, Y) * (.75 - .35 * smooth(230, 300, Y)); mirror(c, FL + 4, fm & ~pr, k * .62, 2.2, 1.0, 7)
    c[gold] = np.clip(own * amb / 255 * 1.35 + rgb('#50300c'), 0, 255)[gold]; e = gold & ~roll(gold, 1, 0); c[e] = mix(c, rgb('#ffe8a0'), .5)[e]
    # 천장 쪽을 눌러 쉬는 곳으로
    c *= (1 - .42 * smooth(60, 0, Y) * (1 - np.clip(1.2 - np.hypot((X - 160) / 120, (Y - 20) / 70), 0, 1)))[..., None]
    return c, own, keep, fm, sh
def after(c, em2, sh, seed=9, skip=None, dust=110, sh_=None, tint='#5a4a90'):
    """먼지와 불티, 번짐, 가장자리, 보정."""
    g = np.random.default_rng(seed); h, w = c.shape[:2]
    for i in range(dust):
        a, b = int(g.uniform(0, w)), int(g.uniform(20, h - 60)); warm = a > w * .47; q = g.uniform(.25, .8) * (1 if warm else .8 * (sh[b, a] > 0) + .15)
        if skip is None or not skip[b, a]: c[b, a] = mix(c[b, a], rgb('#ffc870' if warm else '#d8e4ff'), q)
    c = bloom(c, np.where(em2[..., None], c, 0), ((2, .14), (7, .13), (22, .12)), 40); c = vignette(c, rgb(tint), .5, (.52, .52), .70, 1.25, 40)
    return grade(glare(c, 205, ((2, .18), (9, .18), (26, .16))), '#3a3a9c', '#ffc080', .030, .28, 1.12, 12, 252)
def scene():
    c, own, keep, fm, sh = room()
    # ---- 인물 ----
    heroX, gobX, slX = 150, 344, 520; em2 = np.zeros((H, W), bool)
    kk = np.clip(1.2 - np.hypot((X - heroX - 4) / 74, (Y - 200) / 62), 0, 1)[..., None] * .50; c = c * (1 - kk * np.array([.62, .55, .34]))               # 주인공 뒤를 차고 어둡게
    kk = np.clip(1.15 - np.hypot((X - gobX) / 84, (Y - 190) / 70), 0, 1)[..., None] * .34; c = c * (1 - kk * np.array([.40, .62, .55]))
    def shadow(x, y, rx, ry=5, k=.62): d = np.hypot((X - x) / rx, (Y - y) / ry); f = np.clip(1.25 - d, 0, 1)[..., None]; f = np.where(f > .25, 1, f * 3); c[:] = c * (1 - f * k * np.array([.95, .98, .72]))
    shadow(heroX + 2, GY, 38, 5); shadow(gobX + 10, GY + 2, 40, 6); shadow(slX + 8, GY + 6, 76, 8)
    sl = FO.slime(t=.6); g_ = dict(FO.GOB_HIT); go = FO.goblin(**g_, flash=(FO.GX - 30, FO.GG - 40, 21)); he = HR.scholar(wave=3.2, drop=9, lean=16, feet=((-22, 0, 28), (21, 0, 0)), near=(27, 44), far=(-14, 41), comp=(28, 44, 0, 54), blow=13, glow=1, sigil=1)
    def stamp(o, dx, dy): L = Layer(W, H); L.over(o, dx, dy); c[L.a] = L.c[L.a]; return L.a
    # 슬라임이 바닥에 내는 보랏빛
    halo(c, slX, GY + 2, 90, '#b060ff', .30, squash=.22); stamp(sl, slX - FO.SX, GY + 5 - FO.SG)
    tip = np.mean(he.tips, 0) + [heroX - HR.CX + 2, GY - HR.G]; hit = np.array([gobX - 34., GY + 2 - 42])
    halo(c, *hit, 96, '#ffa840', .50); halo(c, *tip, 60, '#ffc860', .42); lamp(c, own, hit[0], GY, 110, '#ffc060', .9, .3, fm)
    LB = Layer(W, H)
    for r, col, sd in ((44, '#e0502c', 1), (34, '#ff9434', 2), (24, '#ffd860', 3)): m = star(LB, *hit, r, 13, sd + 60); c[m] = rgb(col); em2 |= m
    stamp(go, gobX - FO.GX, GY + 2 - FO.GG)
    hero = stamp(he, heroX - HR.CX, GY - HR.G)
    # 식의 빛줄기: 원에서 나와 고블린에게. 숫자가 실려 간다
    d = hit - tip; n = np.hypot(*d); U = ((X - tip[0]) * d[0] + (Y - tip[1]) * d[1]) / n; V = (-(X - tip[0]) * d[1] + (Y - tip[1]) * d[0]) / n; wv = np.sin(U * .22) * 1.4
    for w, col in ((8.5, '#f08a2c'), (6, '#ffc64a'), (3.2, '#fff4c0')): m = (U > 0) & (U < n + 2) & (abs(V + wv * (w > 4)) < w * (1 - .30 * np.clip(U / n, 0, 1)) * (.35 + .65 * smooth(0, 10, U))); c[m] = rgb(col); em2 |= m
    s = P(W, H)
    for r, col, sd in ((13, '#ffe890', 4), (9, '#ffffff', 5)): m = star(LB, *hit, r, 9, sd + 20); c[m] = rgb(col); em2 |= m
    g = np.random.default_rng(9)
    for i in range(34):
        a = g.uniform(np.pi * .60, np.pi * 1.36); r0 = g.uniform(40, 62); ln = g.uniform(4, 16); m = LB.line([(hit[0] + np.cos(a) * r0, hit[1] + np.sin(a) * r0 * .9), (hit[0] + np.cos(a) * (r0 + ln), hit[1] + np.sin(a) * (r0 + ln) * .9 + 2)], 1); c[m] = rgb(['#ffd860', '#fff4c0', '#ff9434'][i % 3]); em2 |= m
    for i, (a, b, r) in enumerate(((-30, -74, 4), (22, -98, 3.4), (-44, 30, 3), (-62, 12, 3))): s.part((abs(s.x - hit[0] - a) / (r + 2) + abs(s.y - hit[1] - b) / r) < 1, 'gold', .7 - (s.y - hit[1] - b) * .06, 1, 5)      # 깨져 나온 주판알
    L = s.layer(); c[L.a] = L.c[L.a]
    # ---- 앞 층 ----
    c = after(c, em2, sh, skip=hero)
    return c, hero
if __name__ == '__main__':
    c, hero = scene(); L = None
    try: from hud import hud; c, ui = hud(c)
    except ImportError: ui = np.zeros((H, W), bool)
    finish(c, HERE + '/scene', hero=hero, scale=3, n=128, dither=np.where(hero | ui, 0, .010), reserve=np.unique(np.vstack([c[ui]]), axis=0) if ui.any() and len(np.unique(c[ui], axis=0)) < 50 else None)
