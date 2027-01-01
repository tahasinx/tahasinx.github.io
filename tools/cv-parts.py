"""The man on the About page who holds out his CV.

python tools/cv-parts.py sticker.png assets/img/about

Cuts the sticker into parts and draws what it hides. Writes cv.webp, the finished
picture, and cv-parts.webp, a strip of 480px cells for cv.js:
0 desk, chair and body  1 head without its features  2 the features  3 fist  4 the CV  5 sparkle
"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

N, K = 480, 4  # a cell; new lines are drawn K times larger
SKIN, BLUE, INK, GLASS = (255, 204, 110), (61, 91, 156), (0, 0, 0), (198, 205, 222)


def clean(path):
    """Without the white glow round it, twice the size."""
    im = Image.open(path).convert("RGBA")
    im = im.crop(im.getchannel("A").getbbox())
    p = np.asarray(im).astype(float)
    rgb, a = p[..., :3], p[..., 3] / 255
    out = a < .9
    lum = rgb.mean(2)
    near = np.asarray(Image.fromarray((out * 255).astype("uint8")).filter(ImageFilter.MaxFilter(5))) > 0
    rim = near & ~out & (lum < 215) & (np.ptp(rgb, axis=2) < 40)
    a = np.where(rim, np.clip((255 - lum) / 200, 0, 1), np.where(out, 0, a))
    rgb = np.where((rim | out)[..., None], 0, rgb)
    return resize(Image.fromarray(np.dstack([rgb, a * 255]).astype("uint8"), "RGBA"), N)


def resize(im, n):
    p = np.asarray(im).astype(float)
    p[..., :3] *= p[..., 3:] / 255
    p = np.dstack([np.asarray(Image.fromarray(p[..., i].astype("uint8")).resize((n, n), Image.LANCZOS)) for i in range(4)]).astype(float)
    p[..., :3] = (p[..., :3] * 255 / np.maximum(p[..., 3:], 1)).clip(0, 255)
    return Image.fromarray(p.astype("uint8"), "RGBA")


def smooth(pts, closed=True):
    """A curve through the points (Catmull-Rom)."""
    n, o = len(pts), []
    at = (lambda i: pts[i % n]) if closed else (lambda i: pts[max(0, min(n - 1, i))])
    for i in range(n if closed else n - 1):
        a, b, c, d = (np.array(at(i + j), float) for j in (-1, 0, 1, 2))
        for t in np.linspace(0, 1, 12, endpoint=False):
            o.append(tuple(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)))
    return o if closed else o + [tuple(pts[-1])]


class Pen:
    def __init__(self):
        self.im = Image.new("RGBA", (N * K, N * K))
        self.d = ImageDraw.Draw(self.im)

    def fill(self, pts, c):
        self.d.polygon([(x * K, y * K) for x, y in pts], fill=c)

    def line(self, pts, w=7, c=INK):
        q = [(x * K, y * K) for x, y in pts]
        self.d.line(q, fill=c, width=int(w * K), joint="curve")
        for x, y in (q[0], q[-1]):
            r = w * K / 2
            self.d.ellipse((x - r, y - r, x + r, y + r), fill=c)

    def shape(self, pts, c, w=7):
        self.fill(pts, c)
        self.line(list(pts) + [pts[0], pts[1]], w)

    def done(self):
        return resize(self.im, N)


def mask(*polys):
    m = Image.new("L", (N * K, N * K))
    for p in polys:
        ImageDraw.Draw(m).polygon([(x * K, y * K) for x, y in p], fill=255)
    return m.resize((N, N), Image.LANCZOS)


def keep(im, m):
    o = im.copy()
    o.putalpha(Image.fromarray((np.asarray(im.getchannel("A")).astype(float) * np.asarray(m) / 255).astype("uint8")))
    return o


def drop(im, m):
    return keep(im, Image.eval(m, lambda v: 255 - v))


def over(*ims):
    o = Image.new("RGBA", (N, N))
    for i in ims:
        o.alpha_composite(i)
    return o


src = clean(sys.argv[1])

HEAD = [(183, 0), (480, 0), (480, 198), (433, 198), (431, 232), (404, 234), (396, 248), (384, 261), (370, 271), (362, 279), (342, 281), (327, 291), (274, 291), (258, 284), (243, 272), (228, 259), (216, 246), (206, 231), (199, 212), (196, 190), (196, 141), (183, 126)]
FIST = [(164, 252), (190, 253), (197, 261), (212, 267), (215, 261), (219, 249), (230, 240), (244, 240), (254, 256), (247, 267), (241, 271), (240, 290), (241, 311), (232, 341), (215, 341), (185, 335), (165, 323), (157, 312), (156, 301), (151, 296), (156, 286), (157, 275), (161, 269), (159, 262)]
STAR = [(85, 95), (162, 95), (162, 176), (85, 176)]
FACE = [(209, 140), (226, 125), (240, 112), (305, 112), (306, 84), (330, 80), (350, 92), (361, 112), (378, 130), (393, 165), (398, 183), (396, 215), (385, 240), (366, 259), (335, 274), (290, 276), (264, 268), (250, 258), (233, 240), (215, 222), (208, 190)]
JAW = smooth([(204, 214), (210, 232), (220, 247), (233, 260), (247, 271), (262, 280)], False)

# 0  What is behind his head and hand, then the sticker without them
p = Pen()
p.fill([(336, 290), (340, 255), (360, 255), (364, 286)], SKIN)
p.fill([(12, 205), (254, 205), (287, 336), (42, 336)], (255, 255, 255))
p.line([(190, 204), (246, 204), (254, 209), (287, 334)])
p.fill([(24, 216), (239, 216), (268, 321), (53, 321)], GLASS)
p.line([(190, 216), (239, 216), (268, 320), (150, 321)])
p.line([(232, 219), (166, 281)], 5)
p.line([(150, 336), (290, 336)])
p.fill([(150, 340), (274, 340), (296, 361), (150, 361)], (16, 16, 16))
for x in range(172, 262, 18):
    p.fill([(x, 345), (x + 11, 345), (x + 15, 349), (x + 4, 349)], (102, 102, 102))
    p.fill([(x + 5, 353), (x + 16, 353), (x + 20, 357), (x + 9, 357)], (102, 102, 102))
q = Pen()
q.line([(241, 311), (231, 340)])
q.line([(192, 257), (124, 319)], 5)
wide = np.asarray(mask(HEAD, FIST).filter(ImageFilter.MaxFilter(11))).copy()  # no trace of the cut...
wide[262:, 262:] = 0  # ...but his hood and sleeve stay whole
wide[300:, 230:] = 0
gone = Image.fromarray(np.maximum(wide, np.asarray(mask(HEAD, FIST, STAR))))
desk = over(p.done(), drop(src, gone), q.done())

# 1, 2  The head, whole where the thumb was, and its features on their own
head = drop(keep(src, mask(HEAD)), mask(FIST))
p = Pen()
p.fill(JAW + [(268, 262), (262, 236), (214, 226)], SKIN)
p.line(JAW)
head = over(head, keep(p.done(), mask(HEAD)))
m = np.asarray(mask(FACE)).astype(float) / 255
px = np.asarray(head).astype(float)
far = np.abs(px[..., :3] - SKIN).max(2)
what = np.clip((far - 14) / 50, 0, 1) * m
rgb = np.where(what[..., None] > 0, SKIN + (px[..., :3] - SKIN) / np.maximum(what, .02)[..., None], 0).clip(0, 255)
traits = Image.fromarray(np.dstack([rgb, what * 255]).astype("uint8"), "RGBA")
blank = px.copy()
blank[..., :3] = px[..., :3] * (1 - m[..., None]) + np.array(SKIN) * m[..., None]
blank = Image.fromarray(blank.astype("uint8"), "RGBA")

# 4  The CV, upright; its lower right corner, which he holds, is at (208, 288)
p = Pen()
p.shape([(88, 130), (182, 130), (208, 156), (208, 288), (88, 288)], (255, 255, 255))
p.shape([(182, 130), (182, 156), (208, 156)], (214, 220, 234), 5)
for y, w in ((222, 88), (238, 88), (254, 60)):
    p.line([(104, y), (104 + w, y)], 6, (160, 170, 192))
f = ImageFont.truetype("arialbd.ttf", 62 * K)
p.d.text((102 * K, 198 * K), "CV", font=f, fill=(0, 92, 163), anchor="ls")
paper = p.done()

fist, star = keep(src, mask(FIST)), keep(src, mask(STAR))

strip = Image.new("RGBA", (N * 6, N))
for i, c in enumerate((desk, blank, traits, fist, paper, star)):
    strip.paste(c, (i * N, 0))
strip.save(sys.argv[2] + "/cv-parts.webp", quality=88, method=6)
held = paper.rotate(8, Image.BICUBIC, center=(208, 288))
over(desk, head, held, fist).save(sys.argv[2] + "/cv.webp", quality=88, method=6)
