"""식의 학자. 붉은 학사 가운, 사각모, 금테 안경, 제 키만 한 제도용 컴퍼스.
성격: 침착한 학자. 준비는 짧고 정확하게, 원을 그린 뒤 오래 멈춘다."""
from kit import *
FW, FH, CX, G = 168, 142, 66, 132                 # 프레임, 몸 중심, 발아래 첫 줄
HEAD = [
    '........kkkkkkkkk........',
    '......kkhhhhhhhhhkk......',
    '....kkhhHHHHHHhhhhhkk....',
    '...khhHHHWWWHHHHhhhhhk...',
    '..khhHHWWWWHHHHHHhhHhhk..',
    '..khHHHWWHHHHhHHHHhhHhk..',
    '.khhHHHHHHHhhHHHHhhHHhhk.',
    '.khhHHhHHHhkhHHHhkhHHhhk.',
    '.khhHhhHHhkshHHhksshHhkk.',
    'khhhHhhHhksshHhkssskhhk..',
    'khhhhhkhhkssskkssssskkk..',
    'khhhhkkhkgggggggsggggggo.',
    'khhhkdSkgwwsssggggwsssg..',
    '.khhkdSSgwseesgssgsees g.'.replace(' ', ''),
    '.khhkddSgsseesgssgseesg..',
    '.khhhkdSgsseesgssgseesgo.',
    '..khhhkSSgggggsssSggggs..',
    '..kkhhkSSsppsssssssppso..',
    '...khhkdSSsssssssssssso..',
    '....khkdSSssssmmmmsso....',
    '.....kk.ddSSsssssso......',
    '..........dddSSSo........']
KEY = dict(k=('hair', 0), h=('hair', 2), H=('hair', 3), W=('hair', 4), s=('skin', 3), S=('skin', 2), d=('skin', 1), o=('skin', 0), g=('gold', 2), w=('gold', 5), e=('ink', 0), m=('skin', 0), p=('skin', 2))
def compass(s, hinge, ang, op, n=62, hot=0.):
    """제도용 컴퍼스. hinge: 이음매 위치(화면), ang: 다리 방향(0 오른쪽, 90 아래), op: 벌어진 각."""
    tips = []
    for sg, r in ((-1, 'steel'), (1, 'gold')):
        a = ang + sg * op / 2; U, V = s.at(hinge, a); f = np.clip(U / n, 0, 1); w = 2.7 - 1.5 * f; m = (U > 0) & (U < n * .80) & (abs(V) < w); s.part(m, 'bron' if sg < 0 else 'gold', .66 - V / w * .22, 1, 5 if sg < 0 else 4)
        s.flat(m & (abs(U - n * .34) < 1), 'bron', 1); j = (abs(U - n * .52) < 3.4) & (abs(V) < 3.1); s.part(j, 'bron', .62 - V * .1, 1, 4)
        t = (U >= n * .78) & (U < n) & (abs(V) < 1.7 * (1 - (f - .78) / .24) + .35); s.part(t, r if sg < 0 else 'paper', .75 - V * .2, 2, 4)
        if hot: s.flat((U > n * .55) & (U < n * 1.02) & (abs(V) < .7), 'gold', 5)
        tips.append(world(hinge, a, n, 0))
    s.disc(hinge, 5.4, 'gold', .58, 1, 4); s.disc(hinge, 2.4, 'bron', .4, 0, 3)
    U, V = s.at(hinge, ang); m = (U > -13) & (U < -5) & (abs(V) < 1.7); s.part(m, 'gold', .6 - V * .15, 1, 4); s.disc(world(hinge, ang, -15, 0), 3, 'gold', .66, 1, 5)
    return tips
def scholar(feet=((-7, 0, 0), (7, 0, 0)), drop=0., lean=0., near=(19, 44), far=(-4, 36), comp=None, wave=0., blow=0., head=(0, 0), blink=False, hurt=False, breath=0, glow=0., comp_front=True, trail=None, sigil=0.):
    """좌표는 발바닥 가운데가 (0,0), 앞이 +x, 위가 +y. feet: (먼 발, 가까운 발). comp: (이음매 x, y, 각, 벌림). blow: 옷자락이 뒤로 날리는 정도."""
    s = P(FW, FH); q = lambda x, y: np.array([CX + x, G - 1 - y], float); H = 31 - drop; t = np.tan(np.radians(lean)); S = H + 23 + breath; mid = lambda y: (y - H) * t; W = np.sin(wave); W2 = np.sin(wave - 1.1)
    Q = lambda *p: s.poly([q(*a) for a in p])
    hem = 11 - drop * .35
    if trail:                                                                 # 컴퍼스가 그은 호
        o = q(near[0] - 8, near[1] - 2); U, V = s.x - o[0], s.y - o[1]; d = np.hypot(U, V); a = np.degrees(np.arctan2(V, U)); f = (a - trail[0]) / (trail[1] - trail[0]); k = (f > 0) & (f < 1)
        for w0, lv in ((17, 2), (11, 3), (5, 4), (2, 5)): s.flat(k & (d < 66) & (d > 66 - w0 * np.clip(f, 0, 1) ** .7), 'gold', lv)
    # 가운 뒷자락(안감이 보인다)
    m = Q((mid(S) - 8, S), (mid(S) + 7, S), (13 + blow * .2, hem + 3), (-15 - blow - 2 * W, hem - 1 + blow * .45), (-19 - blow * 1.3 - 2.4 * W, hem + 5 + blow * .7)); s.part(m, 'gown', .22 + (s.x - CX) * .004, 1, 2)
    def leg(i):
        x, l, p = feet[i]; h = q(-2.6 if i == 0 else 2.6, H + 1); an = q(x, 6 + l); k, e = ik(h, an, 14, 13.5, -1); r = 'ink'; hi = 2 if i == 0 else 3
        s.bar(h, k, 4.8, r, 4.1, .5, 1, hi); s.bar(k, e, 4.0, r, 3.2, .5, 1, hi); b = np.array(k) * .35 + np.array(e) * .65; s.bar(b, e, 4.2, 'leath', 3.7, .5, 1, 2 if i == 0 else 3)
        U, V = s.at(e, p); sh = (U > -4.6) & (U < 9.4) & (V > -2) & (V < 5.6) & ~((U > 3) & (V < -2 + (U - 3) * .8)); s.part(sh, 'leath', .74 - V * .1, 1, 2 if i == 0 else 3); s.flat(sh & (V > 4.3), 'leath', 0)
        c = s.at(b, p); u, v = c; s.part((abs(u) < 5) & (abs(v) < 1.3), 'gold', .5 - u * .05, 1, 3 if i else 2)
    # 먼 팔
    def arm(sh, hand, front):
        a, b = q(*sh), q(*hand); k, e = ik(a, b, 12, 12.5, -1 if front else 1); d = (e - k) / (np.hypot(*(e - k)) + 1e-6); w = k + d * 8.5; hi = 5 if front else 2
        s.bar(k, e, 2.7, 'ink', 2.4, .55, 1, 3); n = np.array([-d[1], d[0]]); n = n if n[1] > 0 else -n
        # 넓은 소매: 팔꿈치에서 손목으로 갈수록 처진다
        dr = np.array([-blow * .35 - 1.4 * W2, 9 + 1.2 * W2 - abs(d[1]) * 3]); u_ = (k - a) / (np.hypot(*(k - a)) + 1e-6); nu = np.array([-u_[1], u_[0]]); nu = nu if (nu @ [-.6, .8]) > 0 else -nu; sl = s.poly([a - nu * 5, k - nu * 4.4, w - n * 4.4, w + n * 4 + dr * .55, w - d * 5 + dr * 1.05, k + dr * .6 - d * 2, a + nu * 5.2]) | s.ell(a[0], a[1], 5.4, 5.4)
        v = .60 - ((s.y - a[1]) * .024) + (s.x - k[0]) * -.006; s.part(sl, 'gown', v, 1, 4 if front else 2)
        cu = s.line([w - n * 4, w + n * 4 + dr * .55, w - d * 4 + dr], 2) & sl; s.flat(cu, 'gold', 3 if front else 1)
        if front:
            for f in (.35, .7): s.flat(s.line([a * (1 - f) + k * f + [0, 2], k * .3 + (w - d * 4 + dr) * .7 + [-4 + f * 5, -2]], 1) & sl, 'gown', 1)
        s.disc(e, 3.1, 'skin', .66 if front else .4, 1, 4 if front else 2); return e
    if not comp_front and comp: s.tips = compass(s, q(comp[0], comp[1]), comp[2], comp[3], hot=glow)
    arm((mid(S) + 4, S - 4), far, False); leg(0); leg(1)
    # 안쪽 조끼
    m = Q((mid(S) - 5, S), (mid(S) + 7, S - 1), (mid(H + 8) + 8, H + 8), (7.5, H - 5), (-6, H - 5)); s.part(m, 'ink', .62 - (s.x - CX) * .012 - (s.y - (G - S)) * .008, 1, 4)
    be = m & (abs(s.y - (G - 1 - H - 3)) < 1.6); s.shade(be, 'gold', .7 - (s.x - CX) * .03, 1, 4)
    for i in range(3): p = q(mid(H + 8 + i * 4.6) + 4.6, H + 8 + i * 4.6); s.dot([(round(p[0]), round(p[1]))], 'gold', 4)
    # 가운 앞판: 어깨에 매달려 무릎까지
    yy = np.clip((s.y - (G - 1 - S)) / (S - hem), 0, 1)
    bk = Q((mid(S) - 2, S + 1), (mid(S) - 9.5, S - 2), (mid(H + 8) - 9.5, H + 9), (-12 - blow * .5 - W, H - 6), (-17 - blow * 1.1 - 2.2 * W, hem + blow * .55), (-11 - blow * .8 - 1.8 * W, hem - 2 + blow * .4), (-6 - blow * .5 - 1.2 * W, hem + blow * .2), (-1 - blow * .25 - W, hem - 1.5 + blow * .1), (.5, H - 2), (mid(H + 9) + 1, H + 10))
    lo = CX + mid(S) * (1 - yy) - 9.5 - yy * (8 + blow * 1.1 + 2.2 * W); u = (s.x - lo) / (10 + yy * 8 + yy * blow * .8); s.part(bk, 'gown', .74 - .40 * np.clip(u, 0, 1.3) - .16 * yy, 1, 5)
    for f, g_, tn in ((.30, .34, 1), (.55, .58, 1), (.44, .48, 4), (.80, .80, 1)):
        k = bk & (yy > .28 + f * .1) & (abs(u - f - (g_ - f + .05 * W2) * yy) < .045 * (.5 + yy)); s.flat(k, 'gown', tn if tn < 4 or True else 4)
    he = bk & ~roll(bk, -2, 0) & (yy > .7); s.flat(he, 'gold', 3); s.flat(he & (u > .55), 'gold', 2)
    fr = Q((mid(S) + 3, S + 1), (mid(S) + 9, S - 2), (mid(H + 8) + 10, H + 8), (11, H - 4), (14 + blow * .15 + W, hem + 4), (9 + W, hem + 1), (7, H - 4), (mid(H + 9) + 6, H + 10)); s.part(fr, 'gown', .50 - (s.x - CX - 6) * .02 - yy * .1, 1, 4); s.flat(fr & ~roll(fr, -2, 0) & (yy > .7), 'gold', 2)
    # 어깨 덮개: 크림색 학위 후드
    hd = Q((mid(S) - 10, S - 4), (mid(S) - 6, S + 3), (mid(S) + 6, S + 3), (mid(S) + 9.5, S - 3), (mid(S) + 5, S - 9), (mid(S) + 1, S - 5), (mid(S) - 6, S - 10)); s.part(hd, 'paper', .92 - (s.y - (G - 1 - S - 3)) * .035 - (s.x - CX) * .015, 1, 4); e_ = hd & ~roll(hd, -2, 0); s.flat(e_, 'gold', 2)
    s.cast(hd, 2, 0, -1)
    # 머리
    hx, hy = CX + mid(S) + 1.5 + head[0], G - 1 - S - 3 - head[1]; X0, Y0 = int(round(hx)) - 12, int(round(hy)) - 20
    # 뒤로 날리는 뒷머리
    for i, (dx, dy, r) in enumerate(((-9, -5, 5), (-12 - blow * .2, -1 + W * .6, 3.6), (-14 - blow * .45, 1.5 + W2 * 1.2 - blow * .1, 2.2))): s.disc((hx + dx, hy + dy), r, 'hair', .52, 1, 3)
    rows = list(HEAD)
    if blink or hurt:
        for j in (13, 14, 15): rows[j] = rows[j].replace('ee', 'ss')
        rows[14 if not hurt else 14] = '.khhkddSgseeeegssgeeeeg..'[:25]
    if hurt: rows[19] = '....khkdSSsssmmmmmso....'; rows[18] = '...khhkdSSssssmmmmssso..'
    s.rows(X0, Y0, rows, KEY)
    # 사각모: 앞에서 본 마름모 판 + 띠 + 술
    cx, cy = X0 + 12, Y0 + 1; tl = lean * .010; r_ = lambda a, b: (cx + a - b * tl, cy + b + a * (tl + .06))
    band = s.poly([r_(-9, 0), r_(-9.5, 5), r_(-3, 7), r_(6, 7), r_(11, 4), r_(10, 0)]); s.part(band, 'ink', .52 - (s.x - cx) * .03, 1, 3); s.flat(band & ~roll(band, -2, 0), 'gold', 2)
    top = s.poly([r_(-17, -2), r_(1, -8.5), r_(18, -3), r_(1, 4)]); ed = roll(top, 2, 0) | roll(top, 1, 0); s.part(ed, 'ink', .1, 1, 1); s.part(top, 'ink', .70 - (s.x - cx) * .016 - (s.y - cy) * .03 + (s.noise(9, 3, 4) - .5) * .25, 1, 3); e1 = top & (~roll(top, -1, 0)); s.flat(e1, 'gold', 3); s.flat(top & ~roll(top, 1, 0) & (s.x < cx + 4), 'ink', 4)
    p0 = np.array(r_(1, -2.5)); s.disc(p0, 1.5, 'gold', .7, 2, 4, False); p1 = np.array(r_(-13, 0)); s.flat(s.line([p0, p1], 1), 'gold', 3); p2 = p1 + [-1 - blow * .35 - W, 8 - blow * .12]; s.flat(s.line([p1, p2], 1), 'gold', 3); s.bar(p2, p2 + [-.6 - blow * .3 - W2, 5.5 - blow * .15], 1.6, 'gold', 2.2, .7, 2, 4)
    if comp_front and comp: s.tips = compass(s, q(comp[0], comp[1]), comp[2], comp[3], hot=glow)
    arm((mid(S) - 4, S - 4), near, True)
    if sigil:                                                                 # 두 끝이 그린 원: 옆에서 본 식의 고리
        a, b = s.tips; c = (a + b) / 2 + [1, 0]; ry = abs(b[1] - a[1]) / 2 + 2; rx = ry * .34; e = np.hypot((s.x - c[0]) / rx, (s.y - c[1]) / ry); th = np.arctan2((s.y - c[1]) / ry, (s.x - c[0]) / rx)
        s.flat((abs(e - 1) < .13) & (th > -np.pi + 6.4 * (1 - sigil)), 'gold', 4); s.flat((abs(e - 1) < .06), 'gold', 5); s.flat((abs(e - .66) < .07) & (np.floor(th * 5) % 2 == 0), 'gold', 3)
        for i in range(12): p = c + np.array([np.cos(i * np.pi / 6) * rx, np.sin(i * np.pi / 6) * ry]) * 1.16; s.dot([(round(p[0]), round(p[1]))], 'gold', 4)
    s.px[G:] = -1; L = lit(s.layer()); L.tips = getattr(s, 'tips', None); return L
def idle():
    o = []
    for i in range(6):
        w = 2 * np.pi * i / 6; b = [0, 0, .7, 1, 1, .5][i]; o.append((scholar(near=(20, 39 + b * .6), far=(4, 34), comp=(21, 63, 90, 9), wave=w, breath=b, blink=i == 4, head=(0, 0)), [240, 240, 240, 260, 90, 260][i]))
    return o
def cast():
    K = [dict(drop=2, lean=-4, feet=((-9, 0, 0), (6, 0, 0)), near=(6, 64), far=(12, 42), comp=(5, 70, -78, 8), blow=0),
         dict(drop=5, lean=-10, feet=((-12, 0, 0), (7, 0, 0)), near=(-15, 63), far=(19, 47), comp=(-17, 66, -128, 12), blow=-2),
         dict(drop=6, lean=13, feet=((-19, 0, 24), (18, 3, -10)), near=(21, 56), far=(-6, 36), comp=(23, 58, -24, 30), blow=12, trail=(-122, -30)),
         dict(drop=8, lean=16, feet=((-22, 0, 26), (21, 0, 0)), near=(27, 45), far=(-13, 40), comp=(28, 45, 0, 52), blow=16, glow=1, sigil=.6),
         dict(drop=9, lean=16, feet=((-22, 0, 28), (21, 0, 0)), near=(27, 44), far=(-14, 41), comp=(28, 44, 0, 54), blow=13, glow=1, sigil=1),
         dict(drop=8, lean=13, feet=((-22, 0, 26), (21, 0, 0)), near=(26, 43), far=(-12, 38), comp=(27, 44, 6, 40), blow=7),
         dict(drop=4, lean=4, feet=((-13, 0, 8), (13, 0, 0)), near=(23, 40), far=(-2, 34), comp=(24, 56, 64, 20), blow=2),
         dict(drop=1, lean=1, feet=((-8, 0, 0), (8, 0, 0)), near=(20, 39), far=(3, 34), comp=(22, 62, 87, 11), blow=-1)]
    T = [100, 150, 45, 60, 170, 110, 110, 110]; return [(scholar(wave=i * .8, **k), t) for i, (k, t) in enumerate(zip(K, T))]
def hurt():
    K = [dict(drop=3, lean=-15, feet=((-10, 0, 0), (9, 3, -16)), near=(13, 43), far=(12, 46), comp=(17, 67, 78, 12), blow=-7, hurt=True, head=(-2, 0)),
         dict(drop=6, lean=-18, feet=((-14, 0, 0), (8, 0, -10)), near=(12, 39), far=(12, 42), comp=(16, 63, 74, 14), blow=-9, hurt=True, head=(-2, -1)),
         dict(drop=9, lean=10, feet=((-13, 0, 14), (9, 0, 0)), near=(21, 32), far=(4, 28), comp=(23, 57, 90, 10), blow=2, hurt=True, head=(1, -2)),
         dict(drop=3, lean=3, feet=((-8, 0, 0), (8, 0, 0)), near=(20, 38), far=(4, 33), comp=(22, 62, 90, 9), blow=0)]
    return [(scholar(wave=i, **k), t) for i, (k, t) in enumerate(zip(K, (60, 130, 170, 130)))]
if __name__ == '__main__':
    A = [idle(), cast(), hurt()]; view(A, HERE + '/hero', scale=3)
    for n, r, a in zip(('idle', 'cast', 'hurt'), A, (False, (2,), ())): print(n, check_anim(r, G, air=a, spread=1.7))
    view([[A[0][0][0], A[1][1][0]], [A[1][4][0], A[1][2][0]]], '/tmp/claude-0/s/932324183274/scratchpad/px/z', scale=5)
