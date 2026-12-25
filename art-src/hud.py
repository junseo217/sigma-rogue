"""전투 화면 표시. 재료는 배경의 주판과 같은 청동 틀, 석판, 양피지. 체력과 AP 는 주판알로 센다."""
from kit import *
SM = '/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc'
def big(s, t, x, y, size, r, lv, line, bold=True, align='center'):
    m = letters(t, size, bold, SM); h, w = m.shape; x = int(x - (w / 2 if align == 'center' else 0)); a = np.zeros((s.h, s.w), bool); a[y:y + h, x:x + w] = m
    o = contour(contour(a)); s.flat(o | roll(o, 1, 0), *line); s.shade(a, r, np.clip(.98 - (s.y - y) / h * .55, 0, .99), lv - 2, lv); s.flat(a & ~roll(a, 1, 0), r, 5); return a
def bead(s, x, y, r, on, rx=6.4, ry=4.6):
    m = abs(s.x - x) / rx + (abs(s.y - y) / ry) ** 1.6 < 1; s.part(m, r if on else 'dark', .62 - (s.y - y) * .10 - (s.x - x) * .03, 1, None if on else 2)
    if on: s.flat(m & (abs(s.y - y) < .6), r, 1); s.dot([(round(x) - 2, round(y) - 2)], r, 9)
def frame(s, x0, y0, x1, y1, inner='dark', v=.35, stud=True):
    m = s.rect(x0, y0, x1, y1) & ~(((s.x == x0) | (s.x == x1)) & ((s.y == y0) | (s.y == y1))); s.part(m, 'bron', .62 - (s.y - y0) / (y1 - y0) * .25 + (s.noise(18, 3, 5) - .5) * .3, 1, 4); s.bevel(m, 1, -1)
    q = s.rect(x0 + 3, y0 + 3, x1 - 3, y1 - 3); s.flat(q, 'bron', 0); q = s.rect(x0 + 4, y0 + 4, x1 - 4, y1 - 4); s.shade(q, inner, v - (s.y - y0) / (y1 - y0) * .1 + (s.noise(20, 7, 6) - .5) * .25, 0, 2)
    if stud: s.dot([(a, b) for a in (x0 + 1, x1 - 2) for b in (y0 + 1, y1 - 2)], 'gold', 4)
def shield(s, x, y, k=1., r='steel', r2='gold'):
    V = (s.y - y) / (9 * k); w = np.where(V < 0, 7.5, 7.5 * np.sqrt(np.clip(1 - V ** 1.9, 0, 1))) * k; m = (V > -.85) & (V < 1) & (abs(s.x - x) <= w); s.part(m, r, .66 - (s.x - x) / k * .045 - V * .15, 1, 4); s.flat(m & (abs(s.x - x) < .6 + (k > 1.2)) , r2, 3); s.flat(m & (abs(s.y - y + 1) < .6 + (k > 1.2)), r2, 3)
def sword(s, x, y, k=1., ang=-45):
    U, V = s.at((x, y), ang); L = 11 * k; m = (U > -L * .35) & (U < L) & (abs(V) < np.minimum(1.9 * k, (L - U) * .8)); s.part(m, 'steel', .62 - V * .3, 1, 4); s.flat(m & (abs(V) < .5), 'steel', 4)
    g = (abs(U + L * .42) < 1.2) & (abs(V) < 5 * k); s.part(g, 'gold', .6, 1, 4); h = (U > -L) & (U < -L * .5) & (abs(V) < 1.1 * k); s.part(h, 'leath', .7, 1, 3); s.disc(world((x, y), ang, -L, 0), 1.6 * k, 'gold', .6, 1, 4)
def eye(s, x, y):
    for a in range(-60, 61, 30): p = world((x, y), a - 90, 10, 0); q = world((x, y), a - 90, 13.5, 0); s.flat(s.line([p, q], 1), 'gold', 3)
    m = (abs(s.y - y) < 7 * (1 - ((s.x - x) / 13) ** 2)) & (abs(s.x - x) < 13); s.part(m, 'bone', .9, 2, 4); s.disc((x, y), 4.6, 'verd', .55, 1, 4); s.disc((x, y), 1.9, 'dark', .2, 0, 0, False); s.dot([(x - 2, y - 2), (x - 1, y - 2)], 'bone', 4)
def cycle(s, x, y):
    U, V = s.x - x, s.y - y; d = np.hypot(U, V); th = np.degrees(np.arctan2(V, U))
    for o, r in ((0, 'viol'), (180, 'pink')): t = (th - o) % 360; m = (abs(d - 8.4) < 2.1) & (t < 130); s.part(m, r, .7 - V * .03, 1, 3); p = world((x, y), o + 138, 8.4, 0); a = np.radians(o + 138 + 90); n = np.array([np.cos(a), np.sin(a)]); e = np.array([-n[1], n[0]]); k = s.poly([p + n * 5, p + e * 5 - n * 1, p - e * 5 - n * 1]); s.part(k, r, .8, 2, 3)
def card(s, x, y, n, fam, up=False, used=False):
    """양피지 숫자 카드 48x60. 가족마다 테두리 색과 그림이 다르다."""
    w, h = 48, 62; rr = dict(guard='steel', attack='red', sight='verd', flow='viol', plain='bron')[fam]; m = s.rect(x, y, x + w - 1, y + h - 1) & ~(((s.x < x + 2) | (s.x > x + w - 3)) & ((s.y < y + 2) | (s.y > y + h - 3)) & (np.minimum(s.x - x, x + w - 1 - s.x) + np.minimum(s.y - y, y + h - 1 - s.y) < 2))
    s.part(m, rr, .66 - (s.y - y) / h * .3, 1, 3); s.bevel(m, 1, -1); p = s.rect(x + 3, y + 3, x + w - 4, y + h - 4); s.shade(p, 'paper', .88 - (s.y - y) / h * .25 - abs(s.x - x - w / 2) / w * .2 + (s.noise(9, 6, n * 7 + x) - .5) * .25, 1, 4)
    a = s.rect(x + 6, y + 23, x + w - 7, y + h - 7); s.flat(contour(a), rr, 1); s.shade(a, 'dark', .5 - (s.y - y - 23) / 40 + (s.noise(9, 6, x) - .5) * .4, 0, 2); cx, cy = x + w // 2, y + 39
    if fam == 'guard': shield(s, cx, cy - 1, 1.55); s.text('+', cx + 13, cy - 13, 'gold', 4, 16, line=('dark', 0), align='center')
    elif fam == 'attack': sword(s, cx - 2, cy + 2, 1.35)
    elif fam == 'sight': eye(s, cx, cy + 3)
    elif fam == 'flow': cycle(s, cx, cy)
    else:
        s.flat(s.rect(x + 9, cy, x + w - 10, cy), 'steel', 2)
        for i in range(n): bead(s, cx + (i - (n - 1) / 2) * (10 if n < 4 else 7), cy, 'gold', True, 5.4 if n < 4 else 4, 8)
    m = letters(str(n), 22, True, SM); hh, ww = m.shape; q = np.zeros((s.h, s.w), bool); q[y + 5:y + 5 + hh, x + 8:x + 8 + ww] = m; s.flat(q, 'gown' if fam == 'attack' else 'ink', 1 if fam == 'attack' else 0)
    for i in range(n): s.disc((x + w - 9 - (i % 3) * 5, y + 9 + (i // 3) * 5), 1.6, rr, .6, 1, 3, False)
    if used: k = s.rect(x, y, x + w - 1, y + h - 1); s.shift(k, -1); s.shift(k & s.rect(x + 6, y + 23, x + w - 7, y + h - 7), -1)
def plate(s, cx, y, name, hp, mx, atk, w=130, dmg=0, target=False):
    """적 이름표: 석판 위 이름, 체력 막대, 다음 공격."""
    x0 = cx - w // 2; frame(s, x0, y, x0 + w, y + 21, stud=False)
    if target: s.flat(s.rect(x0, y, x0 + w, y) | s.rect(x0, y + 21, x0 + w, y + 21), 'gold', 4)
    m = letters(name, 12, False, SM); a = np.zeros((s.h, s.w), bool); a[y + 4:y + 4 + m.shape[0], x0 + 7:x0 + 7 + m.shape[1]] = m; s.flat(a, 'bone', 4)
    b0, b1 = x0 + 6, x0 + w - 28; s.flat(s.rect(b0, y + 16, b1, y + 18), 'red', 0); f = b0 + (b1 - b0) * hp / mx; g = b0 + (b1 - b0) * (hp + dmg) / mx; s.flat(s.rect(b0, y + 16, g, y + 18), 'gold', 5); s.flat(s.rect(b0, y + 16, f, y + 18), 'red', 2); s.flat(s.rect(b0, y + 16, f, y + 16), 'red', 3)
    n = letters(str(hp), 12, False, SM); a = np.zeros((s.h, s.w), bool); xx = b1 - n.shape[1]; a[y + 4:y + 4 + n.shape[0], xx:xx + n.shape[1]] = n; s.flat(a, 'gold', 4)
    q = s.disc((x0 + w - 12, y + 10), 11, 'red', .52, 1, 2); s.flat(s.disc((x0 + w - 12, y + 10), 9, 'red', .3, 0, 1, False) & False, 'red', 0); s.text(str(atk), x0 + w - 11, y + 4, 'bone', 4, 16, line=('red', 0), align='center', bold=True)
def small(s, t, x, y, r, lv, line=None, align='left'):
    m = letters(t, 12, False, SM); x = int(x - (m.shape[1] / 2 if align == 'center' else m.shape[1] if align == 'right' else 0)); a = np.zeros((s.h, s.w), bool); a[y:y + m.shape[0], x:x + m.shape[1]] = m
    if line: s.flat(contour(a) | roll(contour(a), 1, 0), *line)
    s.flat(a, r, lv)
def button(s, x0, y0, x1, y1, t, r, tr, lv):
    m = s.rect(x0, y0, x1, y1) & ~(((s.x == x0) | (s.x == x1)) & ((s.y == y0) | (s.y == y1))); s.part(m, r, .78 - (s.y - y0) / (y1 - y0) * .5, 1, 4); s.bevel(m, 1, -1); q = s.rect(x0 + 2, y0 + 2, x1 - 2, y1 - 2); s.flat(q & ~s.rect(x0 + 3, y0 + 3, x1 - 3, y1 - 3), r, 1); g = letters(t, 16, True, FONT); yy = y0 + (y1 - y0 - g.shape[0]) / 2 + 1; s.text(t, (x0 + x1) / 2 + 1, yy + 1, r, 5 if r == 'gold' else 0, 16, align='center', bold=True); s.text(t, (x0 + x1) / 2 + 1, yy, tr, lv, 16, align='center', bold=True)
def hud(c):
    H, W = c.shape[:2]; s = P(W, H); Y0 = 281
    # 아래 판
    m = s.rect(0, Y0, W, H); s.part(m, 'dark', .50 - (s.y - Y0) / 90 + (s.noise(40, 12, 3) - .5) * .5, 0, 2); r_ = s.rect(0, Y0 - 3, W, Y0 + 3); s.part(r_, 'bron', .66 - (s.y - Y0) * .07 + (s.noise(30, 3, 9) - .5) * .35, 1, 4); s.flat(s.rect(0, Y0 - 3, W, Y0 - 3), 'bron', 5)
    for x in (4, 150, 433, 526, 634): s.disc((x, Y0), 5, 'gold', .56, 1, 4); s.disc((x, Y0), 1.8, 'bron', .4, 0, 2, False)
    # 왼쪽: 체력·AP·방어
    frame(s, 6, 290, 144, 356); small(s, '체력', 14, 297, 'bone', 3); s.text('62/62', 137, 296, 'bone', 4, 16, align='right'); s.flat(s.rect(12, 319, 138, 319), 'steel', 2)
    for i in range(10): bead(s, 19 + i * 12.4, 319, 'red', True, 6.4, 6)
    small(s, 'AP', 14, 335, 'bone', 3); s.flat(s.rect(32, 341, 92, 341), 'steel', 2)
    for i in range(4): bead(s, 41 + i * 14, 341, 'gold', i < 2, 7, 6.4)
    shield(s, 110, 341, 1.05); s.text('9', 125, 334, 'steel', 4, 16)
    # 식 석판: 판 위로 걸쳐 있다
    fx0, fx1 = 172, 412; 
    # 카드 다섯 장
    for i, (n, f, u) in enumerate(((2, 'guard', 1), (2, 'plain', 1), (3, 'attack', 1), (3, 'sight', 0), (5, 'plain', 0))): card(s, 162 + i * 53, 289 if u else 295, n, f, used=False)
    # 연산자
    for i, (t, k) in enumerate((('+', '∞'), ('-', '∞'), ('(', ''), ('×', '1'), ('÷', '1'), (')', ''))):
        x, y = 436 + (i % 3) * 29, 292 + (i // 3) * 33; frame(s, x, y, x + 26, y + 29, 'ink', .6, False); s.text(t, x + 13.5, y + 15 - letters(t, 16, True, FONT).shape[0] / 2, 'gold', 4, 16, align='center', bold=True)
        if k == '1': s.disc((x + 24, y + 3), 4.6, 'red', .6, 1, 2); s.dot([(x + 24, y + a) for a in (1, 2, 3, 4, 5)] + [(x + 23, y + 2)], 'bone', 4)
    button(s, 531, 291, 633, 325, '공격 연성', 'gold', 'leath', 0); button(s, 531, 331, 633, 356, '턴 종료', 'ink', 'bone', 4)
    # 위: 식 석판(가운데), 층 이름, 유물
    frame(s, 214, 6, 426, 32, 'dark', .5); x = 226
    for t, r, lv in (('(', 'steel', 3), ('2', 'bone', 4), ('+', 'gold', 4), ('2', 'bone', 4), (')', 'steel', 3), ('×', 'gold', 4), ('3', 'bone', 4), ('=', 'steel', 3)):
        s.text(t, x + 8, 13 if t not in '+×=' else 15, r, lv, 16, align='center', bold=t.isdigit()); x += 19
    big(s, '12', x + 17, 10, 20, 'gold', 4, ('gold', 0))
    s.text('1층', 10, 9, 'gold', 4, 16, line=('dark', 0)); small(s, '아리스메틱 지하실', 42, 12, 'bone', 4, ('dark', 0))
    for i, k in enumerate(('abacus', 'shield', 'die', '')):
        x, y = 536 + i * 28, 18; s.disc((x, y), 12, 'bron' if k else 'dark', .55, 1, 4 if k else 2); s.disc((x, y), 9.6, 'ink', .35, 0, 2)
        if k == 'abacus': [s.flat(s.rect(x - 7, y + a, x + 7, y + a), 'steel', 2) for a in (-4, 0, 4)]; [bead(s, x + a, y + b, 'gold', True, 2.6, 2.6) for a, b in ((-4, -4), (3, -4), (-1, 0), (4, 0), (-4, 4), (0, 4))]
        elif k == 'shield': shield(s, x, y, .85, 'red')
        elif k == 'die': s.part(s.rect(x - 5, y - 5, x + 5, y + 5), 'bone', .9 - (s.y - y) * .04, 2, 4); [s.flat(s.rect(x + a, y + b, x + a + 1, y + b + 1), 'gown', 1) for a, b in ((-4, -4), (2, -4), (-1, -1), (-4, 2), (2, 2))]
    # 적 이름표와 피해 숫자
    plate(s, 344, 256, '짝수 고블린', 12, 24, 8, dmg=12, target=True); plate(s, 526, 256, '소수 슬라임', 20, 20, 7); shield(s, 452, 266, 1.1); s.text('8', 452, 260, 'bone', 4, 16, line=('dark', 0), align='center')
    big(s, '12', 350, 74, 38, 'gold', 4, ('gown', 0)); k = s.rect(312, 88, 323, 92); o = contour(contour(k)); s.flat(o | roll(o, 1, 0), 'gown', 0); s.flat(k, 'gold', 4); s.flat(k & (s.y == 88), 'gold', 5)
    L = s.layer(); q = roll(L.a, 2, 1) & ~L.a; c[q] = c[q] * .5; c[L.a] = L.c[L.a]; return c, L.a
