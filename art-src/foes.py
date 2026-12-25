"""1층의 적 둘. 소수 슬라임(몸속에 소수 돌이 떠 있다), 짝수 고블린(뿔·송곳니·망치까지 모두 짝). 왼쪽을 본다."""
from kit import *
SW, SH, SX, SG = 168, 132, 84, 122
def slime(sq=0., t=0., hit=0, look=(-1, 0), mouth=1.):
    """sq: 납작해지는 정도(부피 유지), t: 출렁임의 위상."""
    s = P(SW, SH); w, h = 57 * (1 + sq * .10), 88 * (1 - sq * .12); cy = SG
    U = (s.x - SX) / w; V = (cy - s.y) / h; wob = .030 * np.sin(V * 5.2 - t) ; U = U + wob
    # 아래가 퍼진 종 모양 + 꼭대기의 말린 물방울
    prof = np.sqrt(np.clip(1 - np.clip(V, 0, 1) ** 2.3, 0, 1)) * (1 - .10 * np.exp(-((V - .30) / .22) ** 2)) + .13 * np.exp(-(V / .10) ** 2)
    body = (V >= 0) & (V <= 1) & (abs(U) <= prof)
    V0 = V
    lx = SX + 6 + 3 * np.sin(t); tip = [(SX - 13, cy - h + 7), (SX - 3, cy - h - 6), (lx + 6, cy - h - 15), (lx + 17, cy - h - 15 + 2 * np.sin(t - 1))]
    from pixelkit.figure import curve_pts
    cp = curve_pts(tip, 40)
    for i, p in enumerate(cp): body |= np.hypot(s.x - p[0], s.y - p[1]) < 10 * (1 - i / 40) ** .8 + 2.2
    drop = s.disc((lx + 22, cy - h - 9 + 2 * np.sin(t - 1)), 2.6, 'viol', .7, 2, 5)
    # 바닥에 흘러 퍼진 자락
    for a, r in ((-60, 9), (-46, 6), (50, 8), (64, 6), (30, 5), (-26, 5)): body |= ((s.x - SX - a * (1 + sq * .1)) / (r * 1.7)) ** 2 + ((s.y - cy + 2) / (r * .62)) ** 2 < 1
    body &= s.y < SG
    s.flat(contour(body), 'viol', 0)
    r = np.clip(abs(U) / np.maximum(prof, .05), 0, 1); top = np.clip(V, 0, 1)
    # 젤: 가운데가 어둡고, 빛이 지나가 모이는 오른쪽 아래가 밝다
    v = .30 + .26 * r ** 3 + .30 * np.exp(-(((U - .48) / .42) ** 2 + ((V - .20) / .26) ** 2)) + .22 * np.exp(-(((U + .42) / .34) ** 2 + ((V - .74) / .22) ** 2)) - .12 * np.exp(-((U / .5) ** 2 + ((V - .5) / .3) ** 2)) + (s.noise(26, 14, 5) - .5) * .16
    soft = body.copy(); s.shade(body, 'viol', v, 1, 4); base = np.where(body, v, 0)
    bub = [(.30, .52, 3), (.36, .60, 1.6), (.80, .16, 2.4), (-.46, .12, 2.2), (.22, .74, 2), (-.30, .74, 1.5), (.42, .22, 1.5)]
    for a, b, rr in bub: c = (SX + a * w, cy - b * h + 1.5 * np.sin(t + a * 9)); m = np.hypot(s.x - c[0], s.y - c[1]); s.flat(body & (abs(m - rr) < .6), 'viol', 4); s.dot([(round(c[0] - rr * .4), round(c[1] - rr * .4))], 'viol', 5)
    # 몸속의 소수 돌
    for n, a, b, rr in (('2', .50, .66, 9), ('7', .40, .37, 8.5), ('5', .84, .30, 9.5), ('3', .04, .84, 8.5), ('11', .14, .08, 9.5)):
        c = (SX + a * w * .86 + 1.5 * np.sin(t + a * 5), cy - b * h - 3 + 1.5 * np.cos(t + b * 9)); m = np.max([(s.x - c[0]) * np.cos(q) + (s.y - c[1]) * np.sin(q) for q in np.arange(6) * np.pi / 3 + .3], 0) < rr * .9
        s.flat(contour(m) & body, 'viol', 0); s.shade(m & body, 'verd', .62 - (s.y - c[1]) * .035 - (s.x - c[0]) * .025, 1, 3); s.bevel(m & body, 1, -1)
        g = letters(n, 16, False, FONT); s.text(n, c[0] + .5, c[1] - g.shape[0] / 2 + .5, 'bone', 4, line=('verd', 0), align='center')
    # 껍질: 두께가 있는 밝은 테와 윤기
    inner = body & roll(body, 3, 0) & roll(body, 0, 3) & roll(body, -2, 0) & roll(body, 0, -3); s.shift(body & ~inner, 1)
    ar = body & (abs(np.hypot((U + .02) / .86, (V - .10) / .80) - 1) < .04) & (U < -.34) & (V > .50); s.flat(ar, 'viol', 5); s.flat(body & (((U + .62) / .05) ** 2 + ((V - .36) / .06) ** 2 < 1), 'viol', 5)
    # 얼굴
    fx, fy = SX - 17, cy - h * .53
    for dx, rx in ((-17, 8.4), (13, 10.4)):
        m = s.ell(fx + dx, fy, rx, 11.5); s.flat(contour(m), 'viol', 0); s.flat(m, 'bone', 4); s.flat(m & (s.y > fy + 5), 'bone', 3)
        ex, ey = fx + dx + look[0] * 2.6, fy + 1 + look[1] * 2; q = m & s.ell(ex, ey, rx * .55, 7.4); s.flat(q, 'viol', 0); s.flat(q & (s.y > ey + 2.4), 'pink', 0); s.flat(s.ell(ex - 1.6, ey - 3, 1.8, 2.2), 'bone', 4)
        sg = 1 if dx < 0 else -1; k = s.poly([(fx + dx - rx - 3, fy - 12 - 2 * sg), (fx + dx + rx + 3, fy - 12 + 2 * sg), (fx + dx + rx + 3, fy - 6 + 4 * sg), (fx + dx - rx - 3, fy - 6 - 4 * sg)]); s.flat(k & contour(m), 'viol', 1); s.flat(s.line([(fx + dx - rx - 2, fy - 6 - 4 * sg), (fx + dx + rx + 2, fy - 6 + 4 * sg)], 2), 'viol', 0)
    mx, my = fx - 3, fy + 19; m = (abs((s.x - mx) / 22) ** 2 + ((s.y - my + 3) / (4 + 10 * mouth)) ** 2 < 1) & (s.y > my - 3 - ((s.x - mx) / 22) ** 2 * 5); s.flat(contour(m), 'viol', 0); s.flat(m, 'viol', 0); s.shade(m & s.ell(mx + 3, my + 7 * mouth + 3, 12, 5), 'pink', .5 - (s.y - my - 6) * .06, 0, 2)
    for a in (-14, -5, 5, 14): k = s.poly([(mx + a - 3, my - 5), (mx + a + 3, my - 5), (mx + a, my + 3.5)]) & m; s.flat(k, 'bone', 4)
    L = s.layer(); vi = L.a & (s.px >= R.off['viol'] + 1) & (s.px <= R.off['viol'] + 4)
    gr = grad(np.clip(v + (s.noise(18, 9, 31) - .5) * .10, 0, 1), [(0, '#3a1c86'), (.25, '#5c30b4'), (.45, '#7c46d0'), (.65, '#9c62e4'), (.85, '#c890f8'), (1, '#ecc8ff')]); q = vi & (s.px == R.off['viol'] + np.clip(1 + np.floor(np.clip(v, 0, .999) * 4), 1, 4)); L.c[q] = gr[q]
    k = np.clip(1.15 - np.hypot((U - .55) / .62, (V - .10) / .42), 0, 1) ** 1.1 * .80; L.c[vi] = mix(L.c, rgb('#ff7ab0'), k)[vi]; k = np.clip(1 - np.hypot((U - .74) / .34, (V - .06) / .20), 0, 1) * .8; L.c[vi] = mix(L.c, rgb('#ffd0a0'), k)[vi]
    L = lit(L, kw=.5, kc=.25)
    if hit: m = L.a; L.c[m] = mix(L.c, rgb('#fff4e0'), .6)[m]
    return L

GW, GH, GX, GG = 224, 164, 108, 154
def hammer(s, h, ang, n=36, v=.6):
    """주판알 두 개를 꿴 망치."""
    a = world(h, ang, -9, 0); b = world(h, ang, n, 0); s.bar(a, b, 2.2, 'leath', 2.2, .6, 1, 3)
    for i, u in enumerate((n - 8, n + 5)):
        U, V = s.at(world(h, ang, u, 0), ang); m = abs(U) / 7.4 + abs(V) / 34 < 1; m &= abs(V) < 13; s.part(m, 'bron', v + .20 - (U + 7) * .055 - V * .010, 1, 5); s.flat(m & (abs(U) < .6), 'bron', 1); s.shift(m & (abs(U + 1.2) < .7), 1)
        s.shade(m & (abs(V) > 10), 'gold', .74 - (U + 3) * .06, 1, 4)
    s.disc(world(h, ang, n + 14, 0), 2.6, 'gold', .6, 1, 4)
def goblin(drop=0., lean=0., feet=((-17, 0, 0), (17, 0, 0)), hands=((-40, 40), (36, 38)), hang=(-120, -60), head=(0, 0, 0), hurt=False, ear=0., cloth_=0., flash=None):
    """앞이 -x. feet·hands: (앞쪽 = 화면 왼쪽, 뒤쪽). hang: 두 망치 각도(화면). head: x, y, 기울기."""
    s = P(GW, GH); q = lambda x, y: np.array([GX + x, GG - 1 - y], float); H = 34 - drop; tl = np.tan(np.radians(lean)); mid = lambda y: (y - H) * tl; S = H + 32
    def leg(i):
        x, l, p = feet[i]; h = q(-9 if i == 0 else 9, H); an = q(x, 8 + l); k, e = ik(h, an, 16, 15, 1 if i == 0 else -1); hi = 4 if i == 0 else 3
        s.bar(h, k, 8, 'blue', 6.4, .5, 1, hi); s.bar(k, e, 6, 'blue', 4.8, .5, 1, hi)
        for u in (.35, .6, .85): a = k * (1 - u) + e * u; s.bar(a - [5, -.6], a + [5, .6], 1.5, 'bone', None, .55, 1, 3)
        U, V = s.at(e, p); f = (((U + 6) / 13) ** 2 + ((V - 3) / 6.4) ** 2 < 1) & (V < 7.4); s.part(f, 'blue', .66 - V * .05 + U * .008, 1, hi)
        for a in (-17, -12, -7): g = ((U - a) / 2.6) ** 2 + ((V - 4.6) / 3) ** 2 < 1; s.part(g & (V < 7.4), 'bone', .75 - (V - 4) * .1, 1, 4)
    def arm(i):
        sh = q(mid(S - 8) + (-23 if i == 0 else 22), S - 11); hd = q(*hands[i]); k, e = ik(sh, hd, 20, 20, -1 if i == 0 else 1); hi = 4 if i == 0 else 3
        s.bar(sh, k, 7.4, 'blue', 6, .54, 1, hi); hammer(s, hd, hang[i], v=.60 if i == 0 else .48); s.bar(k, e, 6.4, 'blue', 7.6, .54, 1, hi)
        w = k * .32 + e * .68; d = (e - k) / (np.hypot(*(e - k)) + 1e-6); n = np.array([-d[1], d[0]]); s.part(s.poly([w - n * 8 - d * 4, w + n * 8 - d * 4, w + n * 8.6 + d * 3, w - n * 8.6 + d * 3]), 'leath', .6 - (s.y - w[1]) * .035, 1, 3)
        for u in (-4.5, 0, 4.5): p = w + n * u; s.dot([(round(p[0]), round(p[1]))], 'gold', 4)
        s.disc(e, 8, 'blue', .56, 1, hi)
        for j in range(4): a = np.radians(hang[i]) ; o = e + np.array([np.cos(a), np.sin(a)]) * (j * 3.9 - 6) + np.array([-np.sin(a), np.cos(a)]) * (3.4 if i == 0 else -3.4); s.disc(o, 2.7, 'blue', .72, 1, hi)
        s.disc(sh, 9.4, 'leath', .62, 1, 3); s.disc(sh + [-1, -1], 5, 'bron', .62, 1, 4); s.dot([(round(sh[0] - 2), round(sh[1] - 2))], 'bron', 5)
    arm(1); leg(1); leg(0)
    # 몸통: 배가 나온 자루옷. 왼쪽 반은 흰색, 오른쪽 반은 먹색
    c = q(mid(H + 15), H + 15); U, V = s.at(c, lean); m = (abs(U / (22 + np.clip(V, -20, 20) * .12)) ** 2.5 + abs(V / 21) ** 2.5) < 1; nx, ny = U / 22, V / 21
    s.part(m, 'bone', .80 - ny * .26 - nx * .30 - (abs(nx) ** 4) * .2, 1, 4); hf = m & (U > 1 + 3 * np.sin(V * .24)); s.shade(hf, 'dark', .85 - ny * .3 - (nx - .3) * .5, 1, 3); s.flat(m & (abs(U - 1 - 3 * np.sin(V * .24)) < .8), 'bone', 0)
    for a, b, kr, ex in ((-9, -6, 'dark', 1), (11, 2, 'bone', 3)): p = world(c, lean, a, b); s.flat(np.hypot(s.x - p[0], s.y - p[1]) < 4, kr, ex)
    for a, b in ((-15, -12), (-17, 8), (16, -10)): p = world(c, lean, a, b); s.flat(s.line([p, p + [2 if a < 0 else -2, 6]], 1) & m, 'bone' if a < 0 else 'dark', 1 if a < 0 else 0)
    be = m & (V > 9) & (V < 15); s.shade(be, 'leath', .72 - (V - 9) * .06 - nx * .2, 1, 3); s.flat(m & (abs(V - 15) < .6), 'leath', 0)
    for a in (-6, 6): s.disc(world(c, lean, a - 2, 12), 4.2, 'gold', .6, 1, 5); s.disc(world(c, lean, a - 2, 12), 1.5, 'bron', .3, 0, 1, False)
    W = cloth_; sk = s.poly([world(c, lean, -20, 15), world(c, lean, 20, 15), q(17 + W, H - 14), q(11 + W, H - 9), q(5 + W * 1.2, H - 17), q(-1 + W, H - 10), q(-8 + W * 1.2, H - 18), q(-13 + W, H - 9), q(-18 + W, H - 13)]); s.part(sk, 'leath', .62 - (s.x - c[0]) * .012 - (s.y - q(0, H)[1]) * .02 + (np.floor((s.x - W) / 5) % 2) * .12, 1, 3)
    arm(0)
    # 머리
    o = q(mid(S + 10) - 7 + head[0], S + 11 + head[1]); hl = lean * .5 + head[2]; w = lambda a, b: world(o, hl, a, b); po = lambda *p: s.poly([w(*a) for a in p])
    for sg in (1, -1):                                                         # 귀: 먼 쪽부터
        e0 = [(sg * 18, -8), (sg * 34, -17 + ear), (sg * 56, -13 + ear * 2.2), (sg * 40, -1 + ear), (sg * 18, 7)]; e_ = po(*e0); U, V = s.at(o, hl); s.part(e_, 'blue', .62 - (V + 8) * .02 - sg * .06, 1, 4)
        i_ = po(*[(sg * 21, -4), (sg * 35, -12 + ear), (sg * 49, -11 + ear * 2), (sg * 37, -3 + ear), (sg * 21, 3)]); s.shade(i_, 'pink', .30 - V * .02, 0, 1); s.flat(po((sg * 27, -4.6), (sg * 40, -9 + ear * 1.5), (sg * 40, -8 + ear * 1.5)), 'blue', 1)
        for a in (31, 37): r_ = np.hypot(s.x - w(sg * a, 1 + ear)[0], s.y - w(sg * a, 1 + ear)[1]); s.flat((abs(r_ - 3) < .8), 'gold', 3)
    U, V = s.at(o, hl); m = (abs(U / (24 - np.clip(V, 0, 30) * .16)) ** 2.4 + abs((V + 1) / 20.5) ** 2.4) < 1; nx, ny = U / 24, V / 20
    s.part(m, 'blue', .60 - ny * .24 - nx * .24 - abs(nx) ** 4 * .16 + (s.noise(9, 6, 3) - .5) * .10, 1, 5)
    for sg in (1, -1):                                                         # 짝을 이룬 뿔
        b = (sg * 13 - 1, -17); a_ = [w(b[0] - 6, b[1] + 3), w(b[0] + 6, b[1] + 3), w(b[0] + sg * 7 + 4, b[1] - 10), w(b[0] + sg * 12, b[1] - 24), w(b[0] + sg * 5 - 3, b[1] - 12)]; hn = s.poly(a_); s.part(hn, 'bone', .78 + (V + 28) * -.018 - (U - b[0]) * .03, 1, 4); s.flat(hn & (np.floor((V + 60) / 4) % 2 == 0) & ((U - b[0]) * 1 > 1), 'bone', 1)
    br = po((-23, -9), (-3, -3), (19, -10), (20, -5), (-2, 3), (-23, -4))
    # 눈
    for a, rx in ((-13, 6.2), (8, 7.6)):
        c0 = w(a, 0); m1 = s.ell(c0[0], c0[1], rx, 6.4); s.flat(contour(m1), 'blue', 0)
        if hurt: s.flat(m1, 'bone', 4); [s.flat(s.line([c0 + [-4, sy * 3.4], c0 + [3, 0]], 2), 'blue', 0) for sy in (-1, 1)] if a < 0 else [s.flat(s.line([c0 + [4, sy * 3.4], c0 + [-3, 0]], 2), 'blue', 0) for sy in (-1, 1)]
        else: s.flat(m1, 'gold', 4); s.flat(m1 & (s.y > c0[1] + 2), 'gold', 3); s.flat(s.ell(c0[0] - 1.6, c0[1] + 1, 2.1, 3.4), 'blue', 0); s.dot([(round(c0[0] - 3), round(c0[1] - 2))], 'gold', 5)
    if hurt: br = po((-22, -13), (-3, -8), (18, -15), (19, -11), (-2, -3.5), (-22, -9))
    s.part(br & m, 'blue', .5 - (V + 6) * .05, 1, 3)
    # 입: 짝수 개의 이빨
    if hurt: mo = po((-20, 9), (12, 8), (9, 17), (-4, 20), (-16, 17))
    else: mo = po((-20, 8), (16, 6), (12, 13), (-2, 16), (-16, 14))
    s.flat(contour(mo), 'blue', 0); s.flat(mo, 'red', 0); s.shade(mo & (V > 13.5), 'pink', .5, 0, 1)
    for i in range(6): x = -16 + i * 5.2; k = po((x, 7.6), (x + 4.4, 7.4), (x + 3.4, 11.4), (x + 1, 11.4)) & mo; s.flat(k, 'bone', 4 if i % 2 == 0 else 3)
    for x in (-13, 7): k = po((x - 2.6, 16.5), (x + 2.8, 16.5), (x, 7)); s.part(k, 'bone', .86, 2, 4)
    no = po((-8, -2), (-2, -2), (0, 5), (-5, 9.5), (-17, 10), (-19, 6)); s.part(no, 'blue', .66 - (V - 2) * .045 - (U + 9) * .028, 1, 4); s.flat(po((-16, 9), (-12, 9), (-13, 11)) & no, 'blue', 0)
    for a, b in ((17, 4), (19, 7), (15, 8)): p = w(a, b); s.dot([(round(p[0]), round(p[1]))], 'blue', 1)
    s.px[GG:] = -1; L = lit(s.layer(), kw=.5, kc=.25)
    if flash is not None:
        x, y, r = flash; d = np.hypot(L.x - x, L.y - y); m = L.a & (d < r); l = (L.c @ [.299, .587, .114]) / 255; L.c[m] = tones(l * 1.2 + .45 * (1 - d / r) + .1, ['#a03c50', '#e86a40', '#ffb648', '#ffe690', '#fffbe6'])[m]
    return L
GOB_IDLE = dict(hands=((-37, 30), (38, 30)), hang=(-112, -58))
GOB_HIT = dict(drop=1, lean=15, feet=((-20, 10, 14), (17, 0, 0)), hands=((-46, 72), (56, 58)), hang=(-140, -24), head=(4, 1, 1), hurt=True, ear=7, cloth_=-6)
if __name__ == '__main__': view([[slime(), goblin(**GOB_IDLE), goblin(**GOB_HIT)]], '/tmp/claude-0/s/932324183274/scratchpad/px/z', scale=3)
