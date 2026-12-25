"""Letters as hard 1-bit pixels, so a picture made in Python shows the same HUD the engine will draw (g.text). Any language the installed fonts cover."""
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from .rig import contour
# the first ones carry real hand-made bitmaps for Hangul at 12 to 16px, which look far better than an outline font cut to pixels
FONTS = [('gulim.ttc', 2), ('NGULIM.TTF', 0), ('AppleSDGothicNeo.ttc', 0), ('malgun.ttf', 0), ('NotoSansCJK-Regular.ttc', 1), ('NanumGothic.ttf', 0), ('DejaVuSans.ttf', 0)]
def face(size=12, font=None):
    for f, i in ([(font, 0)] if font else FONTS):
        try: return ImageFont.truetype(f, size, index=i)
        except OSError: continue
    raise OSError(f'글꼴을 찾지 못했습니다: {font or [f for f, _ in FONTS]}. font= 에 글꼴 파일 경로를 주세요.')
def letters(s, size=12, bold=False, font=None):
    """Mask (h, w) of one line, cropped to the ink. Good sizes for Hangul: 12, 13, 15, 16. Below 11 Hangul breaks up. Big titles: draw at 12 or 16 and enlarge with np.kron(mask, np.ones((2, 2), bool)) only if the whole game uses that pixel size there, else redraw by hand."""
    f = face(size, font); w, h = int(f.getlength(s)) + 8, size * 2 + 4; im = Image.new('1', (w, h)); d = ImageDraw.Draw(im); d.fontmode = '1'; d.text((3, 3), s, font=f, fill=1); m = np.array(im)
    if bold: m[:, 1:] |= m[:, :-1].copy()
    ys, xs = np.where(m); return m[ys.min():ys.max() + 1, xs.min():xs.max() + 1] if len(ys) else m[:1, :1]
def write(L, s, x, y, color, size=12, line=None, align='left', bold=False, font=None):
    """Put one line on Layer L with its top left at (x, y). line: outline colour, needed wherever text sits on the picture instead of a panel. Returns the width."""
    m = letters(s, size, bold, font); h, w = m.shape; x = int(round(x - (w / 2 if align == 'center' else w if align == 'right' else 0))); y = int(round(y)); a = np.zeros((L.h, L.w), bool); ys, xs = np.where(m); k = (ys + y >= 0) & (ys + y < L.h) & (xs + x >= 0) & (xs + x < L.w); a[ys[k] + y, xs[k] + x] = True
    if line is not None: L.put(contour(a), line)
    L.put(a, color); return w
