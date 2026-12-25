"""Write everything a game needs: transparent PNG layers and sprite strips, one shared palette, and game.json."""
import os, re, json
import numpy as np
from PIL import Image
from .layer import Layer, size
from .light import make_palette, snap
from .paint import settle

def _layer(f):
    if isinstance(f, Layer): return f.layer() if hasattr(f, 'px') else f
    L = Layer(f.shape[1], f.shape[0]); L.c = np.asarray(f, float); L.a[:] = True; return L

class Bake:
    def __init__(s, title, fps=8): s.title, s.fps, s.L, s.S, s.extra = title, fps, [], {}, {}; s.w, s.h = size()
    def layer(s, name, frames, scroll=1., repeat=False, fps=None, y=0, front=False, set=None, dither=0.):
        """Background layer, back to front. set: name of the level it belongs to (None = every level). dither: about .012 for skies and glows, 0 for anything with crisp objects. scroll 0 = fixed to the screen, 1 = moves with the world. repeat: tiles sideways."""
        s.L.append(dict(name=name, frames=[_layer(f) for f in frames], scroll=scroll, repeat=repeat, fps=fps or s.fps, y=y, front=front, set=set, dither=dither)); return s
    def sprite(s, name, frames, anchor=None):
        """frames: Layer/Spr, or (Layer, milliseconds) pairs. anchor: the pixel that stands on the ground (default bottom centre)."""
        fr = [f if isinstance(f, tuple) else (f, 120) for f in (frames if isinstance(frames, list) else [frames])]; fr = [(_layer(f), t) for f, t in fr]; w, h = fr[0][0].w, fr[0][0].h; assert all((f.w, f.h) == (w, h) for f, _ in fr), name + ': every frame must share one size'
        s.S[name] = dict(frames=fr, anchor=list(anchor or (w // 2, h))); return s
    def meta(s, **k): s.extra.update(k); return s
    def save(s, out, colors=64, reserve=(), reserve_max=24, palette=None):
        """reserve: sprite names (prefix match) whose own colours are kept exactly; usually the hero.
        palette: a hand-made list of '#rrggbb'. Used as it is, in this order: nothing is merged, and every pixel goes to its nearest entry."""
        os.makedirs(out, exist_ok=True); px, own = [], []
        for l in s.L: px += [f.c[f.a] for f in l['frames'][:2]]
        for k, v in s.S.items():
            p = np.vstack([f.c[f.a] for f, _ in v['frames']]); u, n = np.unique(p.round(), axis=0, return_counts=True); px.append(np.repeat(u, np.minimum(n, 400), 0))
            if any(k.startswith(r) for r in reserve): own.append((u, n))
        keep = None
        if own:
            a = np.vstack([u for u, _ in own]); n = np.concatenate([n for _, n in own]); u, i = np.unique(a, axis=0, return_inverse=True); keep = u[np.argsort(-np.bincount(i.ravel(), n))][:min(reserve_max, colors // 2)]
        pal = make_palette(np.vstack(px), colors, keep) if palette is None else np.array([[int(h[i:i + 2], 16) for i in (1, 3, 5)] for h in palette], float); hx = ['#%02x%02x%02x' % tuple(int(v) for v in c) for c in pal]; safe = lambda k: re.sub(r'[^\w-]', '_', k); J = dict(title=s.title, w=s.w, h=s.h, palette=hx, layers=[], sprites={}, **s.extra)
        def write(f, path, dither=0.): a = np.zeros((f.h, f.w, 4), np.uint8); a[..., :3] = settle(f.c, pal, dither) if dither else snap(f.c, pal); a[..., 3] = f.a * 255; a[~f.a] = 0; Image.fromarray(a).save(path, optimize=True)
        for i, l in enumerate(s.L):
            fs = []
            for j, f in enumerate(l['frames']): fs.append(f'layer{i:02d}_{safe(l["name"])}_{j}.png'); write(f, os.path.join(out, fs[-1]), l['dither'])
            J['layers'].append(dict(name=l['name'], files=fs, w=l['frames'][0].w, h=l['frames'][0].h, scroll=l['scroll'], repeat=l['repeat'], fps=l['fps'], y=l['y'], front=l['front'], set=l['set']))
        for k, v in s.S.items():
            fr = v['frames']; w, h = fr[0][0].w, fr[0][0].h; st = Layer(w * len(fr), h); [st.over(f, i * w, 0) for i, (f, _) in enumerate(fr)]; fn = f'sprite_{safe(k)}.png'; write(st, os.path.join(out, fn)); J['sprites'][k] = dict(file=fn, w=w, h=h, ms=[t for _, t in fr], anchor=v['anchor'])
        json.dump(J, open(os.path.join(out, 'game.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1); return dict(colors=len(pal), layers=len(s.L), sprites=len(s.S))

def tiles16(draw):
    """Joined tiles. draw(up, right, down, left) -> Layer/Spr; each flag says whether the neighbour on that side is the same tile. Bake the result as one sprite and set auto: true in the map legend."""
    return [draw(bool(m & 1), bool(m & 2), bool(m & 4), bool(m & 8)) for m in range(16)]

def sheet(rows, path, bg, scale=3, gap=2):
    """Contact sheet for looking at objects or animation frames side by side. rows: lists of Layer/Spr or (Layer, ms)."""
    rows = [[_layer(f[0] if isinstance(f, tuple) else f) for f in r] for r in rows]; w = max(sum(f.w + gap for f in r) for r in rows) + gap; h = sum(max(f.h for f in r) + gap for r in rows) + gap; s = Layer(w, h); s.put(s.x >= 0, np.asarray(bg, float)); y = gap
    for r in rows:
        x = gap; b = max(f.h for f in r)
        for f in r: s.over(f, x, y + b - f.h); x += f.w + gap
        y += b + gap
    os.makedirs(os.path.dirname(path) or '.', exist_ok=True); im = s.rgba().convert('RGB'); im.resize((w * scale, h * scale), 0).save(path); return s
