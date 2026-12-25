"""pixelkit: tools for drawing game-ready pixel art in code.

No colours and no subjects live here on purpose. Every game brings its own palette, shapes and light,
so two briefs never come out looking like the same game.
"""
from .layer import canvas, size, Layer, rgb, ramp, mix, smooth, roll, step
from .brush import noise, jag, toothed, clump, limb, dither
from .sprite import Ramps, Spr, facets, plank
from .rig import seg, ik, contour, cloth, gait, foot, arm
from .text import letters, write
from .light import screen, air, rim, pool, shafts, bloom, vignette, curve, outline, make_palette, snap, lock, save
from .paint import grad, fbm, warp, puffs, tones, dabs, cobbles, LEAF, NEEDLE, BLADE, stars, halo, lamp, beam, mirror, night, glare, grade, settle, to_lab, from_lab
from .fromart import cutout, pixelize, lift
from .bake import Bake, sheet, tiles16
from .check import check_image, finish, rich, check_anim, foot_slip, detail
