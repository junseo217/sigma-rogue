"""Turn existing art (painted, generated or photographed, that the user owns) into real pixel art at this game's pixel size."""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from .layer import Layer
from .light import make_palette, snap

def cutout(path, tol=40):
    """Picture with alpha. A plain opaque backdrop is removed by filling in from the corners. Art that glows into its backdrop: use lift() instead."""
    a = np.array(Image.open(path).convert('RGBA')).astype(float)
    if min(a[y, x, 3] for y in (3, -4) for x in (3, -4)) > 200:                 # the corners are filled in: there is a backdrop
        m = np.abs(a[..., :3] - a[3, 3, :3]).sum(2) < tol; k = Image.fromarray((m * 255).astype(np.uint8)).copy(); h, w = m.shape
        for p in ((0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)):
            if k.getpixel(p) == 255: ImageDraw.floodfill(k, p, 128)
        gone = Image.fromarray(((np.array(k) == 128) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(7)); a[..., 3] = np.where(np.array(gone) > 0, 0, a[..., 3])   # also shaves the pale fringe
    return a
def pixelize(a, height, colors=32, sharpen=.7, cover=.55, pal=None):
    """a: result of cutout(). Returns a Layer `height` pixels tall. Area average keeps shapes, sharpening keeps bricks and window bars,
    then a palette of its own. Never resize the result again: call this once per size you need."""
    ys, xs = np.where(a[..., 3] > 128); a = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; w = max(1, round(a.shape[1] * height / a.shape[0]))
    im = Image.fromarray(a.clip(0, 255).astype(np.uint8), 'RGBA'); box, lz = (np.array(im.resize((w, height), f)).astype(float) for f in (Image.BOX, Image.LANCZOS))
    al = np.clip(lz[..., 3], 0, 255); c = np.clip(lz[..., :3], 0, 255); solid = al > 100; g = np.exp(-np.arange(-3, 4) ** 2 / 2.9); g /= g.sum(); soft = lambda q: np.apply_along_axis(np.convolve, 0, np.apply_along_axis(np.convolve, 1, np.pad(q, 3), g, 'valid'), g, 'valid')
    k = np.maximum(soft(solid * 1.), .02); near = np.stack([soft(c[..., i] * solid) / k for i in range(3)], -1); c = np.clip(c + (c - near) * sharpen, 0, 255)      # blur only inside the object: no pale rim
    L = Layer(w, height); m = box[..., 3] > 255 * cover; q = snap(c, make_palette(c[m], colors) if pal is None else pal).astype(float); L.put(m, q); return L
def lift(path, height, floor=26):
    """For light on a dark backdrop (nebula, galaxy, comet): returns the glow itself, native size, to be added with a screen blend."""
    im = Image.open(path).convert('RGBA'); bg = Image.new('RGBA', im.size, (0, 0, 0, 255)); bg.alpha_composite(im); im = bg.convert('RGB'); w = round(im.width * height / im.height); c = np.array(im.resize((w, height), Image.LANCZOS)).astype(float)
    k = np.array(im.resize((w, height), Image.BOX))[2, 2].astype(float); c = np.clip(c - k - floor * .3, 0, 255); return np.clip(c * 255 / max(1, np.percentile(c.max(2), 99.8)), 0, 255)
