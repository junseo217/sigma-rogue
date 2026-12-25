"""작은 그림들: 카드 그림(52x32), 유물(30x30), 지도 칸(36x36), 글자 옆 아이콘(최대 11x11), 숫자, 화면 틀."""
from kit import *
import hud as U
from floors import SP
sin, cos, pi = np.sin, np.cos, np.pi
KEY = {'w': ('bone', 4), 'a': ('paper', 3), 'c': ('paper', 1), 'k': ('dark', 0), 'e': ('dark', 3), 'y': ('gold', 1), 'g': ('gold', 2), 'G': ('gold', 3), 'H': ('gold', 4), 'd': ('red', 1), 'r': ('red', 2), 'R': ('red', 3), 't': ('steel', 2), 's': ('steel', 3), 'S': ('steel', 4), 'n': ('blue', 1), 'b': ('blue', 2), 'B': ('blue', 4), 'u': ('verd', 1), 'v': ('verd', 2), 'V': ('grn', 3), 'q': ('viol', 1), 'p': ('viol', 2), 'P': ('viol', 4), 'm': ('leath', 1), 'l': ('leath', 3), 'o': ('ember', 1), 'O': ('ember', 2)}
ICON = dict(heart='.RR.rr.|RwRrrrd|RRrrrrd|Rrrrrrd|.rrrrd.|..rrd..|...d...', shield='SSSGsss|SSSGsst|GGGGGGg|SSSGstt|SSSGstt|.SSGst.|..SGt..|...G...', sword='......SS|.....SsS|....SsS.|G..SsS..|.GSsS...|..GS....|.lGG....|ll..G...', bolt='...HG|..HG.|.HGG.|HGGGG|..GG.|.GG..|Gg...',
    coin='..HHHH..|.HGGGGg.|HGGHHGGg|HGHGGgGg|HGHGGgGg|HGGggGGg|.GGGGGg.|..gggg..', skull='.wwwww.|wwwwwwa|wkkwkka|wkkwkka|wwwkwwa|.wwwaa.|.wkwka.|.wkwka.', crown='G..H..G|HG.H.GG|HGGHGGg|HGGRGGg|HGGGGGg|ggggggg', flame='...o...|..oo...|.ooO.o.|.oOOoo.|ooOHOoo|oOHwHOo|oOwwHOo|.oOwOo.|..ooo..', target='..RRRRR..|.R..R..R.|R.......R|R...R...R|RR.RRR.RR|R...R...R|R.......R|.R..R..R.|..RRRRR..', sparkle='...G...|...H...|..HwH..|GHwwwHG|..HwH..|...H...|...G...', question='.HHHH.|HG..GG|....GG|...GG.|..GG..|......|..GG..', bag='..lll..|..l.l..|.lllll.|lllHlll|llHHHlm|lllHllm|llHHHlm|.lllmm.', scales='....H....|HHHHHGGGG|.G..H..G.|.G..H..G.|G.G.H.G.G|GGG.H.GGG|....H....|..HHGGG..', square='BBBBBBB|Bbbbbbn|BbBBBbn|BbBbnbn|BbBnnbn|Bbbbbbn|nnnnnnn', spiral='HHHHHG.|H.....G|H.HHG.G|H.H.G.G|H.H...G|H..GGG.|.G.....',
    divide='...HG...|...GG...|........|HHHHGGGG|GGGGGGGG|........|...HG...|...GG...', keyboard='sssssssss|sSkSkSkSt|skSkSkSkt|sSkkkkkSt|ttttttttt', book='.aaa.aaa.|aaaaaaaaa|accaaacca|aaaaaaaaa|accaaacca|aaaaaaaaa|rrraaarrr|...rrr...', trophy='HHHHGGGGG|G.HHGGG.g|G.HHGGG.g|.GHHGGGg.|...HGg...|....G....|...HGg...|..HHGGg..', warning='....H....|...HHG...|...HkG...|..HHkGG..|..HHkGG..|.HHHGGGG.|.HHHkGGG.|HHHHGGGGG', x='R.....R|RR...RR|.RR.RR.|..RRR..|.RR.RR.|RR...RR|R.....R', check='.......V|......VV|V....VV.|VV..VV..|.VVVV...|..VV....', undo='..B.....|.BB.....|BBBBBB..|.BB...BB|..B....B|......BB|..BBBB..', sound='...S....|..SS..s.|SSSS.s.s|SSSS.s.s|SSSS.s.s|..SS..s.|...S....', mute='...S......|..SS.R..R.|SSSS..RR..|SSSS..RR..|SSSS.R..R.|..SS......|...S......', cards='..wwwww|.awwwww|aawwrww|aawrrrw|aawwrww|aawwwww|aaaaaa.|aaaaa..', info='..BBB..|.bbwbb.|bbbbbbb|bbwwbbb|bbbwbbb|bbbwbbn|.bwwwn.|..nnn..',
    lock='..sss..|.s...s.|.s...s.|HHHGGGG|HGGkGGg|HGGkGGg|HGGGGGg|ggggggg', scissors='S.....S|SS...ss|.SS.ss.|..Sss..|...S...|.RRSRR.|R.R.R.R|.RR.RR.', door='.lllll.|lllllll|llllllm|lllllHm|llllllm|llllllm|lllllmm', bow='lll....|S..l...|.S..l..|sssssSS|.S..l..|S..l...|lll....', dice='wwwwwww|wrwwwra|wwwwwwa|wwwrwwa|wwwwwwa|wrwwwra|aaaaaaa', quill='......ww|....wwwa|..wwwwa.|.wwwaa..|.wwaa...|.la.....|l.......', arrow='....H...|....HG..|HHHHHGG.|HHHHHGGG|GGGGGGG.|....GG..|....G...', eye='..wwwww..|.wwvvvww.|wwvvkvvww|wwvkkkvww|.wwvvvww.|..wwwww..', hourglass='HHHGGGG|.aaaaa.|.aOOOa.|..aOa..|...a...|..aOa..|.aOOOa.|HHHGGGG', horn='......HG|....HHGG|..HHHGGg|HHHHGGg.|.GGGgg..|...g....', rune='.ppppp.|pPPwPPq|pPwPwPq|pPwPwPq|pPPwPPq|pPwPwPq|.qqqqq.', infinity='.HH..GG.|H..HG..G|H..HG..G|.HH..GG.', party='R..G..B|.R.G.B.|..www..|GGwwwGG|..www..|.V.G.P.|V..G..P')
def icon(name):
    rows = ICON[name].split('|'); w = max(map(len, rows)); s = P(w + 2, len(rows) + 2)
    for j, r in enumerate(rows):
        for i, q in enumerate(r):
            if q != '.': s.flat((s.x == i + 1) & (s.y == j + 1), *KEY[q])
    m = s.solid; s.flat(contour(m) & ~m, 'dark', 0); return s.layer()

class C(P):
    """가운데가 (0,0), 아래가 +y 인 작은 판."""
    def __init__(s, w, h, cx=None, cy=None): super().__init__(w, h); s.ox, s.oy = w // 2 if cx is None else cx, h // 2 if cy is None else cy; s.x, s.y = s.x - s.ox, s.y - s.oy
    def poly(s, p): return super().poly([(a + s.ox, b + s.oy) for a, b in p])
    def line(s, p, w=1): return super().line([(a + s.ox, b + s.oy) for a, b in p], w)
    def dot(s, p, r, lv): super().dot([(int(a + s.ox), int(b + s.oy)) for a, b in p], r, lv)
    def T(s, t, x, y, r, lv, size=16, line=None, bold=True): m = letters(t, size, bold, FONT); return s.text(t, x + s.ox + .5, y + s.oy - m.shape[0] / 2 + .5, r, lv, size, line, 'center', bold)
def inf(s, x, y, a=7, line='gown'):
    th = np.linspace(0, 2 * pi, 60); l = s.line([(x + a * cos(q), y + a * .95 * sin(q) * cos(q) * 1.3) for q in th], 2); s.flat(contour(l), line, 0); s.flat(l, 'bone', 4)
def plus(s, x, y, r='gold', k=4, minus=False):
    m = s.rect(x - k, y - 1, x + k, y + 1) | ((abs(s.x - x) <= 1) & (abs(s.y - y) <= k) & (not minus)); s.part(m, r, .8 - (s.y - y) * .06, 2, 4)
def lens(s, x, y, r=8, col='blue'):
    s.bar((x + r * .7, y + r * .7), (x + r * 1.7, y + r * 1.7), 2.2, 'leath', v=.65, hi=3); s.disc((x, y), r + 2, 'gold', .6, 1, 4); s.disc((x, y), r, col, .45, 1, 3); s.flat(abs(np.hypot(s.x - x, s.y - y) - r + 2.5) + 20 * ((s.x > x - 1) | (s.y > y - 1)) < 1, col, 5)
def flamep(s, x, y, k=1.):
    for r, c, lv in ((6, 'ember', 1), (4.4, 'ember', 2), (2.6, 'ember', 4)): V = (y - s.y) / (r * 2 * k); m = (V > -.4) & (V < 1) & (abs(s.x - x + V * V * 2) < r * k * np.where(V < .1, np.sqrt(np.clip(1 - ((V - .1) / .5) ** 2, 0, 1)), 1 - np.clip((V - .1) / .9, 0, 1) ** .8)); s.flat(m, c, lv)
def burst(s, x, y, r, sd=3, cols=(('ember', 0), ('ember', 1), ('ember', 3)), n=10):
    g = np.random.default_rng(sd); a0 = g.uniform(0, 1)
    for i, (c, lv) in enumerate(cols): q = r * (1 - i * .24); s.flat(s.poly([(x + cos(a0 + pi * k / n) * q * (g.uniform(.85, 1.2) if k % 2 == 0 else .55), y + sin(a0 + pi * k / n) * q * .86 * (1 if k % 2 == 0 else .55)) for k in range(2 * n)]), c, lv)
def arc_arrow(s, a0, a1, r, c, w=2.2, v=.65):
    th = (np.degrees(np.arctan2(s.y, s.x)) - a0) % 360; d = np.hypot(s.x, s.y); m = (abs(d - r) < w) & (th < a1 - a0); a = np.radians(a1); p = np.array([cos(a), sin(a)]) * r; t = np.array([-sin(a), cos(a)]); n = np.array([cos(a), sin(a)]); k = s.poly([p + t * 6, p + n * 5 - t, p - n * 5 - t]); s.part(m | k, c, v - s.y * .02, 1, 4)
def tome(s, x, y, w, h, r='red'):
    m = s.rect(x - w, y - h, x + w, y + h); s.part(m, r, .62 - (s.y - y) * .015 - (s.x - x) * .02, 1, 3); s.bevel(m, 1, -1); p = s.rect(x + w - 2, y - h + 2, x + w, y + h - 2); s.shade(p, 'paper', .7 - (s.y % 2) * .3, 1, 3); s.flat(s.rect(x - w + 3, y - h, x - w + 3, y + h), 'gold', 2)
def crack(s, pts, c='rose'): s.flat(contour(s.line(pts, 2)) & s.solid, 'dark', 0); s.flat(s.line(pts, 2), c, 2); s.flat(s.line(pts, 1), c, 4)
FAM = dict(guard=('steel', '#26406e', '#101a34'), arcane=('viol', '#4a2c86', '#190f38'), gold=('gold', '#7c4c1c', '#26121c'), attack=('red', '#8c2030', '#280a1c'), teal=('verd', '#1f6468', '#0c1f34'), curse=('rose', '#5c0c30', '#14061c'), ember=('ember', '#8c3010', '#28081c'), void=('stone', '#3a4468', '#0c0e20'), life=('grn', '#1c6448', '#0a1c28'), plain=('bron', '#3a3458', '#161428'))
def win(fam):
    s = C(52, 32); c = Layer(52, 32); _, a, b = FAM[fam]; d = np.hypot(s.x / 27, (s.y + 2) / 18); c.c[:] = mix(np.ones((32, 52, 3)) * rgb(a), np.ones((32, 52, 3)) * rgb(b), np.round(np.clip(d + (noise(5, 4, 3, 52, 32) - .5) * .25, 0, 1) * 5) / 5); c.a[:] = True; return s, c
def orbit(s, r, lv): d = np.hypot(s.x, s.y / .62); s.flat((abs(d - 22) < .7), r, lv)
def beads(s, n):
    s.flat(s.rect(-23, -1, 23, 0), 'steel', 2)
    if n == 0: [U.bead(s, i * 9, 0, 'gold', False, 5, 7) for i in (-1, 0, 1)]; return
    rows = [n] if n <= 5 else [n - n // 2, n // 2]
    if len(rows) == 2: s.px[:] = -1
    for j, k in enumerate(rows):
        y = 0 if len(rows) == 1 else (-7 if j == 0 else 7); s.flat(s.rect(-23, y - 1, 23, y), 'steel', 2); w = min(11, 46 / k); [U.bead(s, (i - (k - 1) / 2) * w, y, 'gold', True, w * .5, 10 if len(rows) == 1 else 5.6) for i in range(k)]
def _shield(s, x=0, y=0, k=1.4, **q): U.shield(s, x, y, k, **q)
def a_add_guard(s): _shield(s, 0, 0, 1.45); plus(s, 16, -6)
def a_even_guard(s): _shield(s, -10, 0, 1.25); _shield(s, 10, 0, 1.25, r='blue')
def a_watch_add(s): _shield(s, 0, 0, 1.6, r='blue', r2='blue'); m = (abs(s.y + 1) < 5 * (1 - (s.x / 10) ** 2)); s.part(m, 'bone', .9, 3, 4); s.disc((0, -1), 3.4, 'gold', .5, 1, 4); s.flat(s.ell(0, -1, 1.2, 2.2), 'dark', 0); plus(s, 18, -7, k=3)
def a_add_attack(s): U.sword(s, -1, 2, 1.45); plus(s, 16, -7)
def a_guard_link(s): _shield(s, -9, 0, 1.25); U.sword(s, 9, 3, 1.15); s.flat(s.poly([(-1, -11), (7, -11), (7, -14), (12, -9), (7, -5), (7, -8), (-1, -8)]), 'gold', 4)
def a_prime_draw(s): U.eye(s, 0, 2)
def a_small_draw(s):
    for sg in (-1, 1): m = s.poly([(0, -3), (sg * 8, -7), (sg * 19, -4), (sg * 19, 9), (sg * 8, 6), (0, 10)]); s.part(m, 'paper', .8 - abs(s.x) * .02, 1, 4); [s.flat(s.line([(sg * 5, y - 1), (sg * 15, y)]), 'paper', 1) for y in (0, 3)]
    s.part(s.rect(-1, -4, 1, 11), 'red', .6, 1, 2); s.T('1', -10, -9, 'gold', 4, line=('dark', 0)); s.T('2', 0, -10, 'gold', 4, line=('dark', 0)); s.T('3', 10, -9, 'gold', 4, line=('dark', 0))
def a_repeat_draw(s): arc_arrow(s, 10, 140, 10, 'viol'); arc_arrow(s, 190, 320, 10, 'pink')
def a_sub_charge(s):
    m = s.rect(-9, -10, 9, 12); s.part(m, 'verd', .35, 1, 2); [s.shade(s.rect(-7, y, 7, y + 3), 'grn' if i < 3 else 'dark', .8 - s.x * .02, 1, 4) for i, y in enumerate((8, 3, -2, -7))]; s.part(s.rect(-4, -13, 4, -11), 'gold', .7, 1, 4); s.flat(m & ~s.rect(-8, -9, 8, 11), 'verd', 3); plus(s, 17, -6, k=4, minus=True); s.T('×', -17, -4, 'verd', 4)
def a_add_discount(s): s.disc((-5, 0), 11, 'gold', .6, 1, 5); s.disc((-5, 0), 8, 'gold', .45, 1, 3); s.T('×', -5, 0, 'gold', 5, line=('gold', 0)); s.part(s.poly([(11, -9), (17, -9), (17, 2), (21, 2), (14, 10), (7, 2), (11, 2)]), 'grn', .7 - s.y * .02, 1, 4)
def a_inverse_draw(s):
    s.disc((-11, 0), 7.5, 'gold', .6, 1, 4); s.disc((-11, 0), 3.6, 'dark', .3, 0, 1); s.bar((-4, 0), (18, 0), 1.8, 'gold', v=.65, hi=4)
    for x in (10, 16): s.part(s.rect(x - 1, 1, x + 1, 7), 'gold', .55, 1, 4); s.flat(s.rect(x - 1, -7, x + 1, -2), 'viol', 3)
    s.T('÷', 3, -9, 'viol', 4)
def a_unit_breath(s): s.part(s.poly([(-8, 12), (8, 12), (6, 7), (-6, 7)]), 'bron', .6, 1, 4); flamep(s, 0, 4, 1.15); s.T('1', 0, 3, 'bone', 4, line=('gown', 0)); [s.dot([(a, b)], 'ember', 3) for a, b in ((-14, -6), (13, -9), (-17, 5), (16, 3))]
def a_insight_draw(s): lens(s, -3, -2, 9); plus(s, -3, -2, 'bone', 4, minus=True)
def a_modest_draw(s):
    for x, a, n in ((-12, -16, '2'), (12, 16, '5'), (0, 0, '3')): u, v = s.at((x, 1), a); m = (abs(u) < 7) & (abs(v) < 10); s.part(m, 'paper', .85 - v * .02, 1, 4); s.flat(m & (abs(u) < 5) & (abs(v) < 8) & ((abs(u) > 4) | (abs(v) > 7)), 'viol', 2); s.T(n, x, 1, 'viol', 0)
def a_balance_breath(s):
    s.part(s.rect(-1, -10, 1, 10), 'gold', .6, 1, 4); s.part(s.rect(-7, 10, 7, 12), 'gold', .6, 1, 4); s.part(s.rect(-17, -9, 17, -7), 'gold', .7, 1, 4); s.disc((0, -11), 2.6, 'red', .6)
    for sg in (-1, 1): s.flat(s.line([(sg * 15, -6), (sg * 15 - 6, 2)]) | s.line([(sg * 15, -6), (sg * 15 + 6, 2)]), 'gold', 2); s.part((np.hypot(s.x - sg * 15, s.y - 2) < 8) & (s.y >= 2), 'gold', .6, 1, 4); U.bead(s, sg * 15, -1, 'red' if sg < 0 else 'blue', True, 5, 4)
def a_quotient_breath(s): flamep(s, -14, 6, 1.); flamep(s, 14, 6, 1.); [s.part(s.rect(-5, y, 5, y + 2), 'gold', .8, 2, 4) for y in (-3, 3)]
def a_square_insight(s):
    for i in range(3):
        for j in range(3): x, y = -20 + i * 10, -13 + j * 9; m = s.rect(x, y, x + 8, y + 7); on = i + j; s.part(m, 'viol' if (i + j) % 2 else 'gold', .8 - on * .10, 1, 4); s.bevel(m, 1, -1)
    s.T('n', 15, 2, 'bone', 4, line=('viol', 0)); s.T('2', 22, -6, 'gold', 4, 12, line=('viol', 0))
def _aoe(sym):
    def f(s):
        for a in range(0, 360, 45): c_, d_ = cos(np.radians(a)), sin(np.radians(a)); s.flat(s.line([(c_ * 12, d_ * 8), (c_ * 23, d_ * 14)], 2), 'ember', 2); s.flat(s.poly([(c_ * 25, d_ * 15.5), (c_ * 19 - d_ * 3, d_ * 12 + c_ * 3), (c_ * 19 + d_ * 3, d_ * 12 - c_ * 3)]), 'ember', 3)
        burst(s, 0, 0, 14, 5); inf(s, 0, 0) if sym == '∞' else s.T(sym, 0, 0, 'bone', 4, line=('gown', 0))
    return f
def a_curse_sealed(s):
    tome(s, 0, 0, 12, 12, 'viol'); s.T('xⁿ', 1, -6, 'gold', 4)
    for p, q in (((-20, -12), (20, 12)), ((-20, 12), (20, -12))):
        for i in range(9): c_ = np.array(p) * (1 - i / 8) + np.array(q) * i / 8; s.disc(c_, 2.6 if i % 2 else 2, 'steel', .6, 1, 3)
    s.part(s.rect(-6, -2, 6, 8), 'gold', .6 - s.y * .02, 1, 4); s.part((abs(np.hypot(s.x, s.y + 3) - 4.4) < 1.2) & (s.y < -2), 'steel', .6, 1, 4); s.flat(s.rect(-1, 1, 0, 5), 'dark', 0)
def a_curse_guard(s): a_even_guard(s); crack(s, [(-14, -12), (-8, -4), (-13, 2), (-7, 12)]); crack(s, [(14, -10), (8, -3), (13, 3), (9, 11)]); s.T('×', 0, -9, 'rose', 4, line=('rose', 0))
def a_curse_aoe(s): burst(s, 0, 0, 17, 7, (('rose', 0), ('rose', 1), ('rose', 2))); inf(s, 0, 0, 7, 'rose'); crack(s, [(-20, -10), (-9, -3), (-14, 3), (-4, 12)]); crack(s, [(18, -12), (10, -4), (15, 4), (8, 13)])
def a_curse(s): U.sword(s, 0, 2, 1.3); crack(s, [(-12, -8), (-2, -3), (-6, 3), (8, 10)]); s.T('×', 16, -5, 'rose', 4, line=('rose', 0))
def a_noise(s):
    g = np.random.default_rng(5)
    for i in range(40): x, y = g.integers(-24, 22), g.integers(-14, 14); w = g.integers(1, 6); s.flat(s.rect(x, y, x + w, y + g.integers(0, 2)), ['rose', 'blue', 'bone'][i % 3], int(g.integers(1, 3)))
    m = s.rect(-10, -3, -3, 0); s.flat(contour(contour(m)), 'rose', 0); s.flat(m, 'rose', 4); s.text('3', 5 + s.ox, s.oy - 15, 'rose', 4, 32, ('rose', 0), 'center', True); s.shift((s.y == -4) | (s.y == 5), -2); s.px[s.oy + 3] = roll_(s.px[s.oy + 3], 3); s.px[s.oy - 6] = roll_(s.px[s.oy - 6], -4)
def roll_(a, k): return np.roll(a, k)
def a_zero(s): s.disc((0, 0), 13, 'stone', .6, 1, 5); s.disc((2, 1), 10, 'dark', .15, 0, 0); s.flat((abs(np.hypot(s.x, s.y) - 13.6) < .7) & (s.x + s.y < -4), 'bone', 4); [s.dot([(a, b)], 'bone', 4) for a, b in ((-20, -8), (19, -10), (21, 6), (-18, 9))]
def a_flex(s): [s.part(s.poly([(sg * 23, 0), (sg * 14, -8), (sg * 14, -3), (sg * 8, -3), (sg * 8, 3), (sg * 14, 3), (sg * 14, 8)]), 'grn', .7 - s.y * .02, 1, 4) for sg in (-1, 1)]; U.bead(s, 0, 0, 'gold', True, 7, 11); s.T('±', 0, -10, 'bone', 4) if 0 else None
CARD = dict(add_guard=('guard', a_add_guard), even_guard=('guard', a_even_guard), watch_add=('guard', a_watch_add), add_attack=('attack', a_add_attack), guard_link=('attack', a_guard_link), prime_draw=('arcane', a_prime_draw), small_draw=('arcane', a_small_draw), repeat_draw=('arcane', a_repeat_draw), inverse_draw=('arcane', a_inverse_draw), insight_draw=('arcane', a_insight_draw), modest_draw=('arcane', a_modest_draw), square_insight=('arcane', a_square_insight), sub_charge=('teal', a_sub_charge), add_discount=('teal', a_add_discount), unit_breath=('gold', a_unit_breath), balance_breath=('gold', a_balance_breath), quotient_breath=('gold', a_quotient_breath), aoe_add=('ember', _aoe('+')), aoe_even=('ember', _aoe('2')), aoe_diverse=('ember', _aoe('±')), aoe_always=('ember', _aoe('∞')), curse_sealed_power=('curse', a_curse_sealed), curse_even_guard=('curse', a_curse_guard), curse_aoe=('curse', a_curse_aoe), curse=('curse', a_curse), curse_noise=('curse', a_noise), zero=('void', a_zero), flex=('life', a_flex), **{f'n{i}': ('plain', lambda s, i=i: beads(s, i)) for i in range(11)})
def cardart(k): fam, f = CARD[k]; s, c = win(fam); f(s); L = s.layer(); q = roll(L.a, 2, 1) & ~L.a; c.c[q] *= .55; c.c[L.a] = L.c[L.a]; return c

# ---- 유물 ----
def r_sub_abacus(s):
    m = s.rect(-9, -8, 9, 8); s.part(m, 'leath', .7, 1, 3); s.flat(s.rect(-7, -6, 7, 6), 'dark', 0); [s.flat(s.rect(-7, y, 7, y), 'steel', 2) for y in (-4, 0, 4)]; [U.bead(s, x, y, 'blue', True, 2.6, 2.4) for x, y in ((-4, -4), (-4, 0), (4, 0), (0, 4), (5, 4), (1, -4))]; plus(s, 8, -8, 'gold', 3, minus=True)
def r_addition_lens(s): lens(s, -3, -3, 6); plus(s, -3, -3, 'bone', 3)
def r_inverse_key(s): s.disc((-5, -5), 5, 'gold', .6, 1, 4); s.disc((-5, -5), 2.2, 'dark', .3, 0, 0); s.bar((-1, -1), (9, 9), 1.5, 'gold', v=.65, hi=4); s.bar((5, 5), (8, 2), 1.3, 'gold', v=.65, hi=4); s.bar((8, 8), (11, 5), 1.3, 'gold', v=.65, hi=4)
def r_patience_hourglass(s): m = s.poly([(-6, -8), (6, -8), (1, 0), (6, 8), (-6, 8), (-1, 0)]); s.part(m, 'blue', .5, 2, 4); s.flat(m & (((s.y < -1) & (s.y > -5)) | (s.y > 4)), 'ember', 3); [s.part(s.rect(-8, y - 1, 8, y + 1), 'gold', .7, 1, 4) for y in (-9, 9)]
def r_prime_oracle(s): tome(s, 0, 0, 8, 9, 'viol'); m = abs(s.y) < 4 * (1 - (s.x / 7) ** 2); s.part(m & (abs(s.x) < 7), 'bone', .9, 3, 4); s.disc((0, 0), 2.4, 'ember', .5, 1, 3)
def r_additive_shield(s): _shield(s, 0, 0, 1.15, r='grn', r2='grn'); plus(s, 0, -1, 'bone', 4)
def r_fibonacci_scroll(s):
    m = s.rect(-6, -8, 6, 8); s.part(m, 'paper', .85, 1, 4); [s.part(s.rect(-9, y - 2, 9, y + 1), 'paper', .7 - (s.y - y) * .1, 1, 4) for y in (-8, 9)]; th = np.linspace(0, 9, 80); s.flat(s.line([(cos(a) * 6 * np.exp(-.24 * a) + 1, sin(a) * 6 * np.exp(-.24 * a)) for a in th], 1), 'gown', 1)
def r_square_charm(s): u, v = s.at((0, 1), 45); m = (abs(u) < 7) & (abs(v) < 7); s.part(m, 'blue', .6 - s.y * .03, 1, 4); s.bevel(m, 1, -1); s.T('n²', 1, 1, 'bone', 4, 16); s.part(abs(np.hypot(s.x, s.y + 11) - 2) < 1, 'gold', .7, 1, 4)
def r_prime_blade(s): U.sword(s, 0, 0, 1.15); s.disc((-3, 3), 2.2, 'red', .7, 1, 3)
def r_divisor_chain(s):
    for i, (x, y) in enumerate(((-7, -7), (-2, -2), (3, 3), (8, 8))): u, v = s.at((x, y), 45); s.part((abs(np.hypot(u / 1.5, v) - 2.8) < 1.1), 'steel' if i % 2 else 'gold', .65 - s.y * .02, 1, 4)
def r_zero_stone(s): s.disc((0, 0), 10, 'stone', .6, 1, 5, ry=9); s.part(s.ell(0, 0, 4.4, 6), 'dark', .3, 0, 0); s.flat(s.ell(-1, -1, 1.6, 3), 'viol', 2)
def r_even_buckle(s): m = s.rect(-9, -7, 9, 7); s.part(m, 'gold', .65 - s.y * .03, 1, 4); s.flat(s.rect(-6, -4, 6, 4), 'leath', 1); s.T('2', 0, 0, 'gold', 5); s.part(s.rect(6, -1, 11, 1), 'steel', .7, 1, 4)
def r_abacus_core(s):
    m = s.rect(-10, -8, 10, 9); s.part(m, 'gold', .65 - s.y * .02, 1, 4); s.flat(s.rect(-7, -5, 7, 6), 'dark', 0); [s.flat(s.rect(x, -5, x, 6), 'steel', 2) for x in (-5, 0, 5)]; [U.bead(s, x, y, 'red', True, 2.4, 2) for x, y in ((-5, -3), (-5, 1), (0, 1), (0, 5), (5, -3), (5, 5))]; s.flat(s.rect(-7, -1, 7, -1), 'gold', 2)
def r_eratosthenes_sieve(s):
    s.disc((0, 0), 10.5, 'gold', .55, 1, 4); s.disc((0, 0), 8, 'bron', .4, 1, 2)
    for x, y, on in ((-4, -4, 1), (0, -4, 1), (4, -4, 0), (-4, 0, 1), (0, 0, 0), (4, 0, 1), (-4, 4, 0), (0, 4, 1), (4, 4, 0)): s.flat(s.rect(x - 1, y - 1, x + 1, y + 1) & ((abs(s.x - x) < 1) | (abs(s.y - y) < 1)), 'ember' if on else 'dark', 3 if on else 0)
def r_pythagoras_tablet(s): m = s.poly([(-9, 10), (-9, -6), (-5, -10), (5, -10), (9, -6), (9, 10)]); s.part(m, 'clay', .62 - s.y * .02 - s.x * .015, 1, 4); s.flat(s.poly([(-5, 6), (5, 6), (5, -5)]), 'blue', 3); s.flat(contour(s.poly([(-5, 6), (5, 6), (5, -5)])), 'clay', 0)
def r_euler_identity(s): s.disc((0, 0), 10, 'viol', .5, 1, 3); s.T('e', -4, 1, 'gold', 4); s.T('π', 3, -3, 'bone', 4, 12); [s.disc((cos(a) * 10, sin(a) * 10), 2, 'gold', .7) for a in np.arange(5) * 1.2566]
def r_gauss_sequence(s): [s.part(s.rect(-10 + i * 5, 8 - i * 4 - 4, -7 + i * 5, 9), ('blue', 'grn', 'gold', 'red')[i], .75 - (s.y + 4) * .02, 1, 4) for i in range(4)]; s.flat(s.line([(-9, 1), (8, -10)], 1), 'bone', 4)
def r_golden_compass(s): [s.bar((0, -8), (x, 9), 1.8, 'gold', .8, v=.62, hi=4) for x in (-7, 7)]; s.disc((0, -8), 3.4, 'gold', .6, 1, 5); s.flat((abs(np.hypot(s.x, s.y + 8) - 13) < .8) & (s.y > 1) & (abs(s.x) < 7), 'red', 2)
def r_fermat_margin(s): m = s.rect(-7, -9, 8, 9); s.part(m, 'paper', .85 - s.x * .02, 1, 4); [s.flat(s.rect(-4, y, 5 - (y % 4), y), 'paper', 1) for y in (-6, -3, 0)]; s.bar((-2, 7), (10, -8), 1.6, 'bone', 2.6, v=.75, hi=4); s.dot([(-3, 8), (-4, 8)], 'ink', 0)
def r_pascal_prism(s): m = s.poly([(0, -10), (11, 8), (-11, 8)]); s.part(m, 'blue', .55 - s.x * .03, 1, 4); s.bevel(m, 1, -1); [s.disc(p, 2.2, 'gold', .8, 2, 5) for p in ((0, -3), (-3.5, 3), (3.5, 3))]; [s.flat(s.line([(7, 2 + i), (13, i * 3)], 1), c, 3) for i, c in enumerate(('red', 'gold', 'grn'))]
def r_qed_seal(s): [s.part(s.poly([(x, 3), (x + 6, 3), (x + 5, 13), (x + 3, 10), (x, 13)]), 'red', .5, 1, 2) for x in (-8, 2)]; m = np.hypot(s.x, s.y + 2) < 9 + .8 * cos(np.arctan2(s.y + 2, s.x) * 12); s.part(m, 'red', .6 - s.y * .03, 1, 3); s.flat(s.rect(-4, -6, 4, 2), 'gold', 4); s.flat(s.rect(-2, -4, 2, 0), 'red', 1)
def r_modulo_clock(s): s.disc((0, 0), 10.5, 'gold', .6, 1, 4); s.disc((0, 0), 8, 'bone', .9, 3, 4); [s.dot([(round(cos(a) * 6), round(sin(a) * 6))], 'ink', 0) for a in np.arange(5) * 1.2566 - 1.57]; s.flat(s.line([(0, 0), (0, -5)]) | s.line([(0, 0), (4, 2)]), 'gown', 1)
RELIC = {k[2:]: v for k, v in list(globals().items()) if k.startswith('r_')}
HUE = dict(prime_oracle='#3a2466', prime_blade='#4c1830', additive_shield='#184a40', zero_stone='#30304c', qed_seal='#4a3418', euler_identity='#182c5c')
def relic(k):
    s = C(30, 30); d = np.hypot(s.x, s.y); s.part(d < 14, 'bron', .60 - (s.x + s.y * 1.4) * .016, 1, 5); s.flat(d < 12, 'bron', 0); s.shade(d < 11.4, 'ink', .52 - (s.x + s.y) * .02, 0, 2); [s.dot([(round(cos(a) * 13), round(sin(a) * 13))], 'gold', 4) for a in np.arange(4) * pi / 2 + pi / 4]; c = s.layer(); o = C(30, 30); RELIC[k](o); L = o.layer(); q = roll(L.a, 1, 1) & ~L.a & (d < 11.4); c.c[q] *= .5; c.c[L.a] = L.c[L.a]; c.a |= L.a; return c

# ---- 지도 칸 ----
def node(k):
    s = C(40, 40); d = np.hypot(s.x, s.y); r = dict(combat='steel', elite='red', boss='gold', shop='gold', rest='ember', event='viol')[k]; R0 = 19 if k == 'boss' else 17; th = np.arctan2(s.y, s.x); R1 = R0 + (1.6 * (cos(th * 12) > .3) if k == 'boss' else 0)
    s.part(d < R1, 'bron', .62 - (s.x + s.y * 1.4) * .014, 1, 5); s.flat(d < R0 - 3, r, 0); s.shade(d < R0 - 4, dict(combat='ink', elite='gown', boss='gown', shop='leath', rest='ink', event='viol')[k], .45 - (s.x + s.y) * .016, 0, 2)
    if k == 'combat': U.sword(s, 0, 0, 1.1, -45); U.sword(s, 0, 0, 1.1, -135)
    elif k in ('elite', 'boss'):
        y = 2; [s.chain_(sg) if 0 else s.part(s.poly([(sg * 6, -3 + y), (sg * 12, -6 + y), (sg * 13, -13 + y), (sg * 9, -8 + y), (sg * 4, -7 + y)]), 'bone', .6, 1, 3) for sg in (-1, 1)] if k == 'elite' else None; s.disc((0, -1 + y), 8, 'bone', .8, 1, 4, ry=7.4); s.part(s.rect(-4, 5 + y, 4, 9 + y), 'bone', .7, 1, 4)
        for x in (-3, 3): s.flat(s.ell(x, y, 2.2, 2.6), 'dark', 0); s.dot([(x, y)], 'ember' if k == 'boss' else 'red', 3)
        s.flat(s.poly([(-1, 3 + y), (1, 3 + y), (0, 1 + y)]), 'dark', 0); [s.flat(s.rect(x, 6 + y, x, 9 + y), 'bone', 1) for x in (-2, 0, 2)]
        if k == 'boss': m = s.poly([(-8, -6), (-9, -14), (-4, -10), (0, -16), (4, -10), (9, -14), (8, -6)]); s.part(m, 'gold', .7 - s.x * .02, 1, 5); s.disc((0, -9), 1.8, 'red', .7)
    elif k == 'shop': m = (np.hypot(s.x, (s.y - 3) * 1.1) < 8.6); s.part(m, 'leath', .66 - s.x * .03, 1, 3); s.part(s.poly([(-4, -5), (4, -5), (7, -11), (0, -9), (-7, -11)]), 'leath', .7, 1, 3); s.part(s.rect(-5, -6, 5, -4), 'gold', .7, 1, 4); s.disc((0, 3), 4.4, 'gold', .65, 1, 5); s.flat(s.rect(0, 1, 0, 5), 'gold', 1)
    elif k == 'rest': [s.bar(a, b, 2, 'leath', v=.6, hi=3) for a, b in (((-8, 9), (8, 5)), ((8, 9), (-8, 5)))]; flamep(s, 0, 3, 1.05)
    else: g = letters('?', 32, True, FONT); s.T('?', 0, 0, 'gold', 4, 32, line=('viol', 0))
    return s.layer()

# ---- 숫자: 카드 값, 결과, 피해 ----
SM = U.SM
def digits(size, r, line, pad=2):
    """0-9, -, + 를 같은 폭의 칸에 담은 띠."""
    gl = [letters(t, size, True, SM) for t in '0123456789']; h = max(g.shape[0] for g in gl); w = max(g.shape[1] for g in gl); W_, H_ = w + pad * 2, h + pad * 2 + (1 if line else 0); s = P(W_ * 13, H_)
    for i in range(13):
        a = np.zeros((H_, W_ * 13), bool); x0 = i * W_
        if i < 10: g = gl[i]; x = x0 + (W_ - g.shape[1]) // 2; a[pad:pad + g.shape[0], x:x + g.shape[1]] = g
        else:
            y, k, t = pad + h // 2, max(3, w // 2 - 1), max(0, size // 16); cx = x0 + W_ // 2
            if i in (10, 11): a |= s.rect(cx - k, y - t, cx + k, y + t)
            if i == 11: a |= s.rect(cx - t, y - k, cx + t, y + k)
            if i == 12: U_, V_ = s.x - cx, s.y - y; a |= ((abs(U_ - V_) <= t + .5) | (abs(U_ + V_) <= t + .5)) & (abs(U_) <= k)
        if line: o = contour(a); o |= roll(o, 1, 0); s.flat(o & ~a, *line)
        if r in ('ink', 'gown'): s.flat(a, r, 0 if r == 'ink' else 1)
        else: s.shade(a, r, np.clip(.99 - (s.y - pad) / h * .5, 0, .99), min(2, R.n[r] - 3), R.n[r] - 1 if R.n[r] < 7 else 5); s.flat(a & ~roll(a, 1, 0), r, R.n[r] - 1)
    return s.layer(), W_, H_

def tight(s):
    """빈 가장자리를 잘라 낸 그림."""
    L = s.layer(); ys, xs = np.where(L.a); o = Layer(int(xs.max() - xs.min() + 1), int(ys.max() - ys.min() + 1)); o.c = L.c[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; o.a = L.a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; return o
def glyph(t, r='gold', size=20, line=None):
    """연산자 글자."""
    m = letters(t, size, True, SM); h, w = m.shape; s = P(w + 4, h + 4); a = np.zeros((s.h, s.w), bool); a[2:2 + h, 2:2 + w] = m
    if line: o = contour(a); s.flat((o | roll(o, 1, 0)) & ~a, *line)
    n = R.n[r] - 1; s.shade(a, r, np.clip(.98 - (s.y - 2) / h * .5, 0, .99), n - 3, n); s.flat(a & ~roll(a, 1, 0), r, n); return tight(s)
def logo(t, size=58, deep=5):
    """제목. 금박 글자에 자두색 두께를 아래로 준다."""
    m = letters(t, size, True, SM); h, w = m.shape; p = 5; s = P(w + p * 2, h + p * 2 + deep); a = np.zeros((s.h, s.w), bool); a[p:p + h, p:p + w] = m; body = a.copy()
    for i in range(1, deep + 1): body |= roll(a, i, 0)
    o = contour(contour(body)) | contour(body); s.flat(o, 'ink', 0); s.flat(body & ~a, 'gown', 1); s.flat(body & ~a & roll(a, 1, 0), 'gown', 0); v = (s.y - p) / h; s.shade(a, 'gold', np.clip(.95 - abs(v - .42) * .9 + (v < .42) * .12 + (s.noise(14, 5, 4) - .5) * .12, 0, .99), 1, R.n['gold'] - 1)
    e = a & ~roll(a, 1, 0); s.flat(e, 'gold', R.n['gold'] - 1); s.flat(a & ~roll(a, -1, 0), 'gold', 1); return tight(s)
def door(i, state):
    """문 64x88. state: 0 닫힘, 1 염소, 2 보물."""
    s = P(64, 88); x, a = 31.5, 31; X_, Y_ = s.x, s.y; r = ('red', 'verd', 'blue')[i]; m = (abs(X_ - x) < 25) & (Y_ < 86) & ((Y_ > a) | (np.hypot(X_ - x, Y_ - a) < 25)); f = (abs(X_ - x) < 31) & (Y_ < 88) & ((Y_ > a) | (np.hypot(X_ - x, Y_ - a) < 31)); s.part(f, 'stone', .62 - (X_ - x) * .006 + (np.floor((Y_ + abs(X_ - x)) / 9) % 2) * .10, 1, 4)
    if state == 0:
        s.part(m, r, .55 - (X_ - x) * .006 + (np.floor((X_ - x + 60) / 8) % 2) * .10, 1, 3); [s.part(s.rect(x - 25, y, x + 25, y + 3) & m, 'gold', .6 - (X_ - x) * .006, 1, 4) for y in (36, 74)]; s.disc((x + 18, 60), 3, 'gold', .7, 1, 5); s.disc((x, 54), 11, 'gold', .5, 1, 4); s.disc((x, 54), 8.6, 'dark', .4, 0, 1); s.text(str(i + 1), x + .5, 46, 'gold', 4, 16, align='center', bold=True); return s.layer()
    d = np.hypot(X_ - x, (Y_ - 52) * .8); s.shade(m, 'dark' if state == 1 else 'gold', np.clip((.55 if state == 1 else 1.05) - d / 60 + (s.noise(8, 8, 3) - .5) * .2, 0, .99), 0, 2 if state == 1 else R.n['gold'] - 1); l = m & (X_ < x - 18); s.part(l, r, .5, 1, 3)
    if state == 1:
        [s.bar((x + k, 48), (x + k * 2.2, 36), 3, 'clay', .8, v=.6, hi=4) for k in (-5, 5)]; s.part(s.poly([(x - 24, 50), (x - 9, 48), (x - 9, 56)]) | s.poly([(x + 24, 50), (x + 9, 48), (x + 9, 56)]), 'bone', .5, 1, 3); s.disc((x, 72), 17, 'bone', .62, 1, 3, ry=15); s.part(s.poly([(x - 10, 46), (x + 10, 46), (x + 7, 68), (x, 72), (x - 7, 68)]), 'bone', .85, 1, 4); s.flat(s.rect(x - 6, 53, x - 4, 55) | s.rect(x + 4, 53, x + 6, 55), 'dark', 0); s.part(s.ell(x, 67, 5, 3.4), 'rose', .7, 1, 3); s.part(s.poly([(x - 3, 71), (x + 3, 71), (x, 80)]), 'bone', .7, 1, 3)
    else:
        o = relic('golden_compass'); s.part(s.poly([(x - 14, 72), (x + 14, 72), (x + 18, 86), (x - 18, 86)]), 'stone', .8, 1, 4); L = s.layer(); q = L.a; yy, xx = np.where(o.a); L.c[yy + 40, xx + 17] = o.c[yy, xx]; L.a[yy + 40, xx + 17] = True; return L
    return s.layer()
def extra():
    from hud import bead
    d = {}
    for k, r, on in (('b-hp', 'red', 1), ('b-ap', 'gold', 1), ('b-sh', 'steel', 1), ('b-off', 'dark', 0)): s = P(14, 12); bead(s, 6.5, 5.5, r, bool(on), 6.4, 5.6); d[k] = tight(s)
    for k, r in (('disc-red', 'red'), ('disc-blue', 'ink')): s = P(28, 28); s.disc((13.5, 13.5), 12.5, 'bron', .6, 1, 4); s.disc((13.5, 13.5), 10.5, r, .42, 0, 2 if r == 'red' else 3); d[k] = tight(s)
    for k, t in {'add': '+', 'sub': '-', 'mul': '×', 'div': '÷', 'mod': 'mod', 'pow': '^', 'sqrt': '√', 'fac': '!', 'lp': '(', 'rp': ')'}.items(): d['o-' + k] = glyph(t, 'steel' if k in ('lp', 'rp') else 'gold', 15 if k == 'mod' else 20)
    for i in range(3): d.update({f'd-{i}-{st}': door(i, st) for st in range(3)})
    q = shadow(); m_ = Layer(64, 11); yy, xx = np.mgrid[0:11, 0:64]; dd = np.hypot((xx - 31.5) / 31.5, (yy - 5) / 5.4); m_.a = (dd < .72) | ((dd < 1) & ((xx + yy) % 2 == 0)); m_.c[:] = rgb('#120e24'); d['shadow-s'] = m_
    d['o-eq'] = glyph('=', 'steel'); d['o-q'] = glyph('?', 'steel'); d['o-slash'] = glyph('/', 'steel'); d['o-bad'] = glyph('×', 'red'); return d

# ---- 틀(9조각) ----
def frame9(kind):
    """24x24. 가장자리 8칸을 늘리지 않고 이어 붙인다."""
    n = 24; s = P(n, n); e = np.minimum(np.minimum(s.x, n - 1 - s.x), np.minimum(s.y, n - 1 - s.y)); corner = (np.minimum(s.x, n - 1 - s.x) + np.minimum(s.y, n - 1 - s.y)) < 1; up = (s.y < n / 2) & (s.y <= np.minimum(s.x, n - 1 - s.x)) | (s.x < n / 2) & (s.x <= np.minimum(s.y, n - 1 - s.y))
    b, inner, lv, stud = dict(panel=('bron', 'dark', 1, 1), slate=('bron', 'dark', 0, 1), plate=('bron', 'dark', 0, 0), target=('gold', 'dark', 0, 0), op=('bron', 'ink', 1, 0), opon=('gold', 'ink', 2, 0), gold=('gold', 'gold', 3, 0), blue=('ink', 'ink', 3, 0), red=('red', 'red', 2, 0), steel=('steel', 'steel', 2, 0), green=('grn', 'grn', 2, 0), dim=('dark', 'dark', 2, 0), chip=('dark', 'dark', 1, 0), paper=('bron', 'paper', 3, 0))[kind]
    s.flat(np.ones((n, n), bool), b, 0); btn = kind in ('gold', 'blue', 'red', 'steel', 'green', 'dim')
    if btn:
        t = min(R.n[b] - 1, lv + 1); s.flat((e >= 1), b, lv); s.flat((e == 1) & up, b, t); s.flat((e == 1) & ~up, b, max(1, lv - 1)); s.flat((e == 2), b, max(0, lv - 2)); s.flat((e >= 3) & (s.y >= 11), b, max(1, lv - 1)); s.flat((e == 3) & (s.y == 3), b, t)
    elif kind == 'chip': s.flat(e >= 1, 'dark', 1); s.flat((e == 0), 'dark', 3)
    else: s.flat(e == 1, b, 3); s.flat((e == 1) & up, b, 4); s.flat((e == 2), b, 2); s.flat(e == 3, b, 0); s.flat(e >= 4, inner, lv)
    if stud: [s.flat((s.x >= a) & (s.x < a + 2) & (s.y >= c) & (s.y < c + 2), 'gold', 4) for a in (1, n - 3) for c in (1, n - 3)]
    s.px[corner] = -1; return s.layer()
def card9(fam):
    """카드 테두리 24x24: 가족 색 테, 양피지 속."""
    n = 24; s = P(n, n); r = FAM[fam][0]; e = np.minimum(np.minimum(s.x, n - 1 - s.x), np.minimum(s.y, n - 1 - s.y)); up = (s.y < n / 2) & (s.y <= np.minimum(s.x, n - 1 - s.x)) | (s.x < n / 2) & (s.x <= np.minimum(s.y, n - 1 - s.y)); hi = 2 if r in ('red', 'ember', 'rose', 'viol', 'grn') else 3
    s.flat(np.ones((n, n), bool), r, 0); s.flat(e == 1, r, hi); s.flat((e == 1) & up, r, hi + 1); s.flat(e == 2, r, hi - 1); s.flat(e >= 3, 'paper' if fam != 'curse' else 'viol', 3 if fam != 'curse' else 0); s.flat((e == 3) & (s.y == 3), 'paper' if fam != 'curse' else 'viol', 4 if fam != 'curse' else 1); s.px[(np.minimum(s.x, n - 1 - s.x) + np.minimum(s.y, n - 1 - s.y)) < 2] = -1; return s.layer()
def reticle():
    s = C(96, 20); d = np.hypot(s.x / 46, s.y / 8.4); th = np.degrees(np.arctan2(s.y / 8.4, s.x / 46)) % 90; m = (abs(d - .93) < .05) & (th > 18) & (th < 72); s.flat(contour(m), 'gown', 0); s.flat(m, 'gold', 3); [s.part(s.poly([(sg * 47, 0), (sg * 38, -4), (sg * 38, 4)]), 'red', .7, 1, 3) for sg in (-1, 1)]; return s.layer()
def shadow():
    s = C(120, 18); d = np.hypot(s.x / 59, s.y / 8.6); c = s.layer(); m = (d < .72) | ((d < 1) & ((s.x + s.y) % 2 == 0)); c.a = m; c.c[:] = rgb('#120e24'); return c
if __name__ == '__main__':
    Z = '/tmp/claude-0/s/932324183274/scratchpad/px/z'
    view([[cardart(k) for k in list(CARD)[i:i + 10]] for i in range(0, len(CARD), 10)] + [[relic(k) for k in list(RELIC)[:11]], [relic(k) for k in list(RELIC)[11:]], [node(k) for k in ('combat', 'elite', 'event', 'shop', 'rest', 'boss')], [icon(k) for k in list(ICON)[:20]], [icon(k) for k in list(ICON)[20:]], [frame9(k) for k in ('panel', 'slate', 'plate', 'target', 'op', 'opon', 'gold', 'blue', 'red', 'steel', 'green', 'dim', 'chip', 'paper')], [card9(k) for k in FAM], [digits(22, 'ink', None)[0]], [digits(20, 'gold', ('gold', 0))[0]], [digits(34, 'gold', ('gown', 0))[0]], [reticle(), shadow()]], Z, scale=3)
