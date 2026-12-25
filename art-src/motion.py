"""움직임 확인: 대기 -> 연성(공격) -> 대기 -> 피격을 실제 속도로 이어 motion.gif 로 낸다."""
from kit import *
import hero as HR, foes as FO
from scene import star
from PIL import Image
canvas(400, 170); seq = HR.idle() + HR.cast() + HR.idle() + HR.hurt(); w, h = 400, 170; y, x = np.mgrid[0:h, 0:w]
bg = grad(x / w + (fbm(80, 40, 3, 3, w, h) - .5) * .3, [(0, '#1e2250'), (.5, '#4a2a58'), (1.1, '#a0583c')]); bg[150:] *= .6; fr, T = [], []
for i, (f, t) in enumerate(seq):
    L = Layer(w, h); hit = 9 <= i <= 12; g = FO.goblin(**FO.GOB_HIT) if hit else FO.goblin(**{**FO.GOB_IDLE, 'drop': [0, .5, 1, 1, .5, 0][i % 6], 'ear': [0, 0, 1, 1, 0, 0][i % 6]})
    L.over(g, 165 + (6 if hit else 0), 150 - FO.GG); L.over(f, 10, 150 - HR.G); c = bg.copy(); c[L.a] = L.c[L.a]
    if i in (9, 10):
        c[L.poly([(160, 102), (243, 98), (243, 111), (160, 110)])] = rgb('#ffd860'); c[L.poly([(160, 104), (245, 102), (245, 107), (160, 108)])] = rgb('#fffbe0')
        for q, k in ((30, '#ff9434'), (20, '#ffd860'), (9, '#ffffff')): c[star(L, 245, 105, q, 11, q)] = rgb(k)
    fr.append(c); T.append(t)
pal = make_palette(np.vstack([c[::3, ::3].reshape(-1, 3) for c in fr]), 96); im = [Image.fromarray(snap(c, pal)).resize((w * 3, h * 3), 0).quantize(128) for c in fr]
im[0].save(HERE + '/motion.gif', save_all=True, append_images=im[1:], duration=T, loop=0)
