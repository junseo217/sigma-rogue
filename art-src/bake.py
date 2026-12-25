"""모든 그림을 게임이 읽는 PNG 와 src/pixelData.js 로 굽는다. python3 bake.py [enemies hero ui bg ban title]  (빈칸이면 전부)"""
import json, os, sys
from concurrent.futures import ProcessPoolExecutor
from kit import *
from PIL import Image
OUT = os.path.join(HERE, '..', 'assets', 'pixel'); sin, cos, pi = np.sin, np.cos, np.pi
def write_png(c, a, path, n=255):
    """팔레트 PNG. 투명은 한 색으로만."""
    px = np.clip(c[a], 0, 255).round().astype(np.uint8); u, inv = np.unique(px, axis=0, return_inverse=True)
    if len(u) > n: pal = make_palette(px[::max(1, len(px) // 60000)].astype(float), n); q = np.clip(snap(px[None].astype(float), pal)[0], 0, 255).round().astype(np.uint8); u, inv = np.unique(q, axis=0, return_inverse=True)
    im = np.zeros(a.shape, np.uint8); im[a] = inv.ravel() + 1; o = Image.fromarray(im, 'P'); o.putpalette([255, 0, 255] + u.ravel().tolist()); os.makedirs(os.path.dirname(path), exist_ok=True); o.save(path, transparency=0, optimize=True) if (~a).any() else o.save(path, optimize=True); return len(u)
def strip(frames, ax, ay, path):
    """같은 크기의 장면들을 겹쳐 맞는 가장 작은 칸으로 잘라 가로로 잇는다."""
    al = np.any([f.a for f in frames], 0); ys, xs = np.where(al); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; c = np.hstack([f.c[y0:y1, x0:x1] for f in frames]); a = np.hstack([f.a[y0:y1, x0:x1] for f in frames]); n = write_png(c, a, path); f = frames[0]; ys, xs = np.where(f.a)
    return dict(w=int(x1 - x0), h=int(y1 - y0), n=len(frames), ax=int(ax - x0), ay=int(ay - y0), l=int(ax - xs.min()), r=int(xs.max() - ax), t=int(ay - ys.min())), n
def flash(L): o = Layer(L.w, L.h); o.a = L.a.copy(); o.c = mix(L.c, rgb('#fff6e0'), .72); return o
def one_enemy(k):
    import normals, bosses, foes as FO
    T = [i * pi / 3 for i in range(6)]
    if k == 'prime_slime': fr = [FO.slime(sq=.35 * sin(t), t=t) for t in T]; hit = FO.slime(sq=1.7, t=2, look=(.6, -.6), mouth=.3); atk = FO.slime(sq=-1.3, t=1, mouth=1.7); ax, ay = FO.SX, FO.SG
    elif k == 'parity_goblin':
        fr = [FO.goblin(**{**FO.GOB_IDLE, 'drop': 1.2 * (1 - cos(t)) / 2 * 1.6, 'ear': 2 * sin(t), 'cloth_': 1.5 * sin(t + 1), 'hands': ((-37, 30 - 1.5 * sin(t)), (38, 30 - 1.5 * sin(t + .6)))}) for t in T]; hit = FO.goblin(**FO.GOB_HIT); atk = FO.goblin(drop=5, lean=-17, feet=((-30, 0, 0), (22, 3, -14)), hands=((-52, 40), (-18, 62)), hang=(158, -150), head=(-3, -2, -2), ear=-3, cloth_=5); ax, ay = FO.GX, FO.GG
    else: f = {**normals.N, **bosses.B}[k]; fr = [f(t) for t in T]; hit, atk = f(.5, 1, 0), f(.5, 0, 1); s = F(8, 8); ax, ay = ANCH[k]
    m, n = strip(fr + [hit, atk, flash(hit)], ax, ay, f'{OUT}/enemy/{k}.png'); return k, m, n
ANCH = {}
def anchors():
    """각 캐릭터 판의 발 가운데 자리를 F 를 엿보아 적는다."""
    import normals, bosses, kit
    for k, f in {**normals.N, **bosses.B}.items():
        g = f.__globals__; old = g['F']; seen = []
        class G(old):
            def __init__(s, *a): super().__init__(*a); seen.append((s.cx, s.g)); raise StopIteration
        g['F'] = G
        try: f()
        except StopIteration: pass
        g['F'] = old; ANCH[k] = seen[0]
GOWN = dict(arithmage=None, prime_seeker=['#0c2c34', '#125048', '#1c8460', '#48b878', '#94e09c', '#dcf8c8'], geo_architect=['#1c1450', '#2c2c94', '#3c5cd8', '#5c98f8', '#a4d0ff', '#e4f4ff'])
def one_hero(k):
    import hero as HR
    if GOWN[k]: o = R.off['gown']; keep = R.pal[o:o + 6].copy(); R.pal[o:o + 6] = [rgb(q) for q in GOWN[k]]
    I_, C_, H_ = HR.idle(), HR.cast(), HR.hurt(); fr = [f for f, _ in I_ + C_ + H_]; m, n = strip(fr, HR.CX, HR.G, f'{OUT}/hero/{k}.png'); m.update(idle=[0, len(I_)], cast=[len(I_), len(C_)], hurt=[len(I_) + len(C_), len(H_)], ms=[t for _, t in I_ + C_ + H_])
    if GOWN[k]: R.pal[o:o + 6] = keep
    return k, m, n
def bg(n):
    import floors; c = floors.FLOORS[n - 1](); c = settle(c, make_palette(c[::2, ::2].reshape(-1, 3), 144), .010); write_png(c, np.ones(c.shape[:2], bool), f'{OUT}/bg/floor{n}.png'); return n
def ban(k):
    import banners; c = banners.BAN[k](); c = settle(c, make_palette(c.reshape(-1, 3), 112), .010); write_png(c, np.ones(c.shape[:2], bool), f'{OUT}/banner/{k}.png'); return k
def atlas(items, path, width=512):
    """크기가 다른 그림을 줄 맞춰 한 장에 담는다."""
    x = y = rh = 0; pos = {}
    for k, L in sorted(items.items(), key=lambda q: (-q[1].h, q[0])):
        if x + L.w > width: x, y, rh = 0, y + rh, 0
        pos[k] = [x, y, L.w, L.h]; x += L.w; rh = max(rh, L.h)
    c = np.zeros((y + rh, width, 3)); a = np.zeros((y + rh, width), bool)
    for k, L in items.items(): X_, Y_, w, h = pos[k]; c[Y_:Y_ + h, X_:X_ + w] = L.c; a[Y_:Y_ + h, X_:X_ + w] = L.a
    write_png(c, a, path); return dict(w=width, h=int(y + rh), at=pos)
def ui():
    import items as I
    d = {}; d['icons'] = atlas({**{f'i-{k}': I.icon(k) for k in I.ICON}, **{f'r-{k}': I.relic(k) for k in I.RELIC}, **{f'n-{k}': I.node(k) for k in ('combat', 'elite', 'event', 'shop', 'rest', 'boss')}, 'reticle': I.reticle(), 'shadow': I.shadow(), **I.extra()}, f'{OUT}/ui/icons.png', 480); d['cards'] = atlas({k: I.cardart(k) for k in I.CARD}, f'{OUT}/ui/cards.png', 520)
    d['nums'] = {}
    for k, (sz, r, ln) in dict(mini=(16, 'bone', ('red', 0)), ink=(22, 'ink', None), bone=(22, 'bone', None), gold=(20, 'gold', ('gold', 0)), dmg=(34, 'gold', ('gown', 0)), hurt=(34, 'rose', ('rose', 0)), heal=(24, 'grn', ('grn', 0)), guard=(24, 'steel', ('ink', 0))).items(): L, w, h = I.digits(sz, r, ln); write_png(L.c, L.a, f'{OUT}/ui/num-{k}.png'); d['nums'][k] = [w, h]
    for k in ('panel', 'slate', 'plate', 'target', 'op', 'opon', 'gold', 'blue', 'red', 'steel', 'green', 'dim', 'chip', 'paper'): L = I.frame9(k); write_png(L.c, L.a, f'{OUT}/ui/f-{k}.png')
    L = I.logo('Σ-ROGUE'); write_png(L.c, L.a, f'{OUT}/ui/logo.png'); d['logo'] = [L.w, L.h]
    for k in I.FAM: L = I.card9(k); write_png(L.c, L.a, f'{OUT}/ui/c-{k}.png')
    s = P(32, 8); s.shade(np.ones((8, 32), bool), 'bron', .66 - (s.y - 4) * .09 + (s.noise(9, 3, 9) - .5) * .3, 1, 4); s.flat(s.y == 0, 'bron', 5); s.flat(s.y == 7, 'bron', 0); s.disc((16, 4), 3.2, 'gold', .6, 1, 4); s.flat(s.ell(16, 4, 1, 1), 'bron', 0); L = s.layer(); write_png(L.c, L.a, f'{OUT}/ui/rail.png')
    # 벽: 어두운 벽돌 네 줄. 모서리만 한 단계 밝고 한 장씩 조금씩 다르다
    s = P(64, 64); row = np.floor(s.y / 16).astype(int); bx = (s.x + (row % 2) * 16) % 64; col = np.floor(bx / 32).astype(int); fx, fy = bx % 32, s.y % 16; tone_ = np.array([[0, 1], [1, 0], [0, 0], [1, 1]])[row % 4, col % 2]; c = np.zeros((64, 64, 3)); c[:] = rgb('#110f21'); c[tone_ == 1] = rgb('#141226'); c[(fy < 1) | (fx < 1)] = rgb('#0b0917'); c[(fy == 1) & (fx > 1) & (fx < 30)] = rgb('#1b1931'); c[(fx == 1) & (fy > 1) & (fy < 14)] = rgb('#181630'); rg = np.random.default_rng(3)
    for _ in range(14): x0, y0 = rg.integers(3, 60, 2); c[y0, x0:x0 + 2] = rgb('#0b0917')
    write_png(c, np.ones((64, 64), bool), f'{OUT}/ui/wall.png')
    # 지도 종이: 이어 붙여도 티가 안 나는 얼룩과 섬유, 그리고 잉크로 그린 나침반
    s = P(96, 96); rg = np.random.default_rng(4); v = sum(np.exp(-(((s.x - x0 + 48) % 96 - 48) ** 2 / rx ** 2 + ((s.y - y0 + 48) % 96 - 48) ** 2 / ry ** 2)) * k for x0, y0, rx, ry, k in zip(rg.uniform(0, 96, 26), rg.uniform(0, 96, 26), rg.uniform(7, 20, 26), rg.uniform(4, 9, 26), rg.uniform(-1, 1, 26))); f = np.random.default_rng(6).random((32, 24)).repeat(3, 0).repeat(4, 1); q = .5 - (v - v.mean()) / v.std() * .11; c = np.zeros((96, 96, 3)); c[:] = rgb('#f6e6c0'); c[q < .43] = rgb('#f0dcb0'); c[q < .33] = rgb('#e8d0a0'); c[(f > .93) & (s.y % 3 == 0)] = rgb('#ecd8ac'); write_png(c, np.ones((96, 96), bool), f'{OUT}/ui/paper.png')
    s = P(72, 72); x, y = s.x - 35.5, s.y - 35.5; r = np.hypot(x, y); a = np.arctan2(y, x); m = (abs(r - 33) < .7) | (abs(r - 30) < .5) & (np.floor(a * 24 / np.pi) % 2 == 0) | (abs(r - 14) < .5)
    for k, L_ in enumerate((29, 18) * 4): t = k * np.pi / 4; u, w = x * np.cos(t) + y * np.sin(t), -x * np.sin(t) + y * np.cos(t); b = (u > 0) & (abs(w) < np.minimum(u * .5, (L_ - u) * .26)); m |= b & ((w > 0) | (abs(abs(w) - np.minimum(u * .5, (L_ - u) * .26)) < 1))
    c = np.zeros((72, 72, 3)); c[:] = rgb('#d8bc8c'); write_png(c, m, f'{OUT}/ui/compass.png'); return d
if __name__ == '__main__':
    J = os.path.join(HERE, 'baked.json'); D = json.load(open(J)) if os.path.exists(J) else {}; want = sys.argv[1:] or ['enemies', 'hero', 'ui', 'bg', 'ban']; anchors(); import warnings; warnings.filterwarnings('ignore')
    with ProcessPoolExecutor(4) as ex:
        jobs = {}
        if 'enemies' in want: jobs['enemy'] = [ex.submit(one_enemy, k) for k in ['prime_slime', 'parity_goblin', *ANCH]]
        if 'hero' in want: jobs['hero'] = [ex.submit(one_hero, k) for k in GOWN]
        if 'bg' in want: [ex.submit(bg, n) for n in range(1, 6)]
        if 'ban' in want: [ex.submit(ban, k) for k in ('shop', 'rest', 'reward', 'monty_hall', 'zeno_paradox', 'goldbach_oracle', 'kelly_gamble', 'victory', 'gameover')]
        for g, js in jobs.items(): D[g] = {}; [D[g].__setitem__(k, m) or print(k, m, n) for k, m, n in (j.result() for j in js)]
        if 'ui' in want: D.update(ui())
    T_ = json.dumps(D); open(J, 'w').write(T_); open(os.path.join(HERE, '..', 'src', 'pixelData.js'), 'w').write('// art-src/bake.py 가 만든 파일. 직접 고치지 않는다.\nexport const PIX = ' + json.dumps(D, separators=(',', ':')) + ';\n')
