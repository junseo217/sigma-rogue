"""Automatic checks. They find mechanical faults only; whether it looks good still needs your eyes on the picture.

python -m pixelkit check out/        check a baked game folder
"""
import os, sys, json
import numpy as np
from PIL import Image
from .layer import roll

def check_image(im, big=None, scale=1, hero=None, limit=64):
    """im: native picture. big: its enlargement. hero: boolean mask of the player. Returns a dict with 'ok'."""
    a = np.array(im.convert('RGB') if isinstance(im, Image.Image) else im)[..., :3]; r = dict(size=(a.shape[1], a.shape[0]), colors=len(np.unique(a.reshape(-1, 3), axis=0))); r['palette'] = r['colors'] <= limit
    if big is not None: b = np.array(big.convert('RGB')); e = np.repeat(np.repeat(a, scale, 0), scale, 1); r['grid'] = b.shape == e.shape and bool((b == e).all())
    if hero is not None:
        o = hero.copy()
        for _ in range(6): o |= roll(o, 1, 0) | roll(o, -1, 0) | roll(o, 0, 1) | roll(o, 0, -1)
        g = o & ~hero; f = a.astype(float); r['hero_distance'] = round(float(np.linalg.norm(f[hero].mean(0) - f[g].mean(0)))); r['hero_px'] = int(np.ptp(np.where(hero)[0]) + 1); r['hero'] = r['hero_distance'] >= 40
    r['ok'] = all(v for k, v in r.items() if isinstance(v, bool)); return r

def rich(im):
    """Flatness of a finished SCREEN: share of the picture covered by its one commonest colour, and by the three commonest. Screens the user called ugly had .40 to .45
    in one colour; good ones stay near .25 or lower. A smoke alarm, not a measure of beauty. Styles with 16 colours or fewer are left alone."""
    a = np.array(im.convert('RGB') if isinstance(im, Image.Image) else im)[..., :3].astype(int) @ [65536, 256, 1]; n = np.sort(np.unique(a, return_counts=True)[1])[::-1] / a.size
    return dict(top_colour=round(float(n[0]), 2), top_three=round(float(n[:3].sum()), 2), rich=bool(len(n) <= 16 or (n[0] < .32 and n[:3].sum() < .56)))
def finish(c, path, hero=None, scale=4, n=64, dither=.0, reserve=None):
    """Lock colours, write path.png and path_big.png, then report the checks. dither: .012 for painted screens, 0 for objects (a field works too).
    reserve: colours kept exactly, usually the hero's and the HUD's: np.vstack([hero.c[hero.a], hud.c[hud.a]])."""
    from .light import save, make_palette
    from .paint import settle
    if np.any(dither): c = settle(c, make_palette(c, n, reserve), dither)
    save(c, path, n, scale, reserve); r = check_image(Image.open(path + '.png'), Image.open(path + '_big.png'), scale, hero, n)
    if min(r['size']) >= 90: r.update(rich(Image.open(path + '.png'))); r['ok'] = r['ok'] and r['rich']
    print(os.path.basename(path), r); return r

def _a(f): f = f[0] if isinstance(f, tuple) else f; return f.solid if hasattr(f, 'px') else f.a
def check_anim(frames, ground, air=False, ignore=(), spread=1.35):
    """ground: first row below the ground line, or None when there is none to stand on (in water, hovering, sitting on a ledge). Raise spread for wings and capes that open and close. air: True for jump/fall/flying, or the indices of the airborne frames of a run, so feet need not touch and flames or cloth may hang below them. ignore: frames with smear effects."""
    fr = [f[0] if isinstance(f, tuple) else f for f in frames]; m = [_a(f) for f in frames]; low = [int(np.where(q.any(1))[0].max()) for q in m]; ar = [int(q.sum()) for i, q in enumerate(m) if i not in ignore]
    r = dict(frames=len(m), lowest=low, spread=round(max(ar) / min(ar), 2), buried_ok=air is True or ground is None or max(low) < ground, touches=air is True or ground is None or all(ground - 2 <= v for i, v in enumerate(low) if not (air and i in air)), volume=max(ar) / min(ar) <= spread)
    img = [(f.layer() if hasattr(f, 'px') else f) for f in fr]; r['moves'] = len(m) == 1 or all((m[i] != m[i - 1]).any() or (img[i].c != img[i - 1].c).any() for i in range(len(m))); r['ok'] = all(v for v in r.values() if isinstance(v, bool)); return r
def foot_slip(ms, speed, foot_x):
    """How far a planted foot drifts on screen. ms: durations of the planted frames, speed: px/s of the body, foot_x: foot position relative to the body. Keep it under 1."""
    t = np.r_[0, np.cumsum(ms)][:len(foot_x)] / 1000; w = t * speed + np.array(foot_x, float); return float(w.max() - w.min())
def detail(f):
    """Share of neighbouring pixels that change colour. Objects in one game should sit near each other (about 0.5x to 2x the median)."""
    f = f.layer() if hasattr(f, 'px') else f; a = f.a; d = (f.c[:, 1:] != f.c[:, :-1]).any(2) & a[:, 1:] & a[:, :-1]; return round(float(d.sum() / max(1, a.sum())), 3)

def check_folder(d):
    J = json.load(open(os.path.join(d, 'game.json'), encoding='utf8')); pal = np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in J['palette']]); key = set((pal @ [65536, 256, 1]).tolist()); bad = []
    for f in [q for l in J['layers'] for q in l['files']] + [s['file'] for s in J['sprites'].values()]:
        a = np.array(Image.open(os.path.join(d, f)).convert('RGBA')).astype(int)
        if not set(np.unique(a[..., 3])) <= {0, 255}: bad.append(f + ': half-transparent pixels')
        if not set((a[a[..., 3] > 0][:, :3] @ [65536, 256, 1]).tolist()) <= key: bad.append(f + ': colour outside the palette')
    for l in J['layers']:
        if not l['repeat'] and l['scroll'] and J.get('world') and l['w'] < J['w'] + (J['world'] - J['w']) * l['scroll']: bad.append(f"{l['name']}: {l['w']}px wide, needs {int(J['w'] + (J['world'] - J['w']) * l['scroll'] + .999)} for this world, or repeat=True")
    if len(pal) > 128: bad.append(f'{len(pal)} colours')
    return bad
