"""Rasterise the Bachelor Food mark (same paths as src/components/BrandLogo.tsx) into an icon set.

usage: python scripts/make_icons.py public/assets/icons   (needs Pillow)
"""
import re
import sys
from pathlib import Path
from PIL import Image, ImageDraw

OUT = Path(sys.argv[1])
OUT.mkdir(parents=True, exist_ok=True)

LETTER = 'M32.6 11H57C72 11 81.5 17.6 81.5 28.4C81.5 34.9 79 39.4 74.5 43L75.6 50.5C80.4 53.4 82.2 58.3 82.2 63.6C82.2 76.1 72.2 83 58 83H17.5Z'
DOME = 'M30.5 50.5C30.5 39.4 40.8 30.3 53.5 30.3C66.2 30.3 76.5 39.4 76.5 50.5Z'
KNOB = 'M50.1 28.6V27.3C50.1 25.6 51.3 24.3 52.8 24.3C54.3 24.3 55.5 25.6 55.5 27.3V28.6Z'
SHINE = 'M48.2 34.1C42.4 36.4 39.5 42.2 39.6 50.5H43.2C43.3 43.8 45 38.4 48.2 34.1Z'
PLATE = (28.4, 51.4, 46.8, 4.6, 2.3)  # x, y, w, h, rx

ORANGE_STOPS = [(0.0, (0xFF, 0x7A, 0x1F)), (0.55, (0xF4, 0x60, 0x1A)), (1.0, (0xD9, 0x48, 0x0B))]
WHITE = (255, 255, 255, 255)
BORDER = (0xF4, 0x60, 0x1A, 255)


def parse(d):
    """Flatten an absolute M/L/H/V/C/Z path into a polygon (list of points)."""
    toks = re.findall(r'[MLHVCZ]|-?\d*\.?\d+', d)
    pts, i, cmd, cur = [], 0, None, (0.0, 0.0)
    while i < len(toks):
        if re.match(r'[MLHVCZ]', toks[i]):
            cmd = toks[i]; i += 1
            if cmd == 'Z':
                continue
        n = lambda k: float(toks[i + k])
        if cmd in 'ML':
            cur = (n(0), n(1)); pts.append(cur); i += 2
        elif cmd == 'H':
            cur = (n(0), cur[1]); pts.append(cur); i += 1
        elif cmd == 'V':
            cur = (cur[0], n(0)); pts.append(cur); i += 1
        elif cmd == 'C':
            p0, p1, p2, p3 = cur, (n(0), n(1)), (n(2), n(3)), (n(4), n(5))
            for s in range(1, 41):
                t = s / 40
                mt = 1 - t
                pts.append((
                    mt**3 * p0[0] + 3 * mt * mt * t * p1[0] + 3 * mt * t * t * p2[0] + t**3 * p3[0],
                    mt**3 * p0[1] + 3 * mt * mt * t * p1[1] + 3 * mt * t * t * p2[1] + t**3 * p3[1],
                ))
            cur = p3; i += 6
    return pts


def gradient(size):
    """Linear gradient along (20,10)->(80,86) in mark units, like the SVG."""
    g = Image.new('RGBA', (size, size))
    px = g.load()
    ax, ay, bx, by = 20, 10, 80, 86
    dx, dy = bx - ax, by - ay
    ll = dx * dx + dy * dy
    for y in range(size):
        for x in range(size):
            u, v = x / size * 100, y / size * 100
            t = max(0.0, min(1.0, ((u - ax) * dx + (v - ay) * dy) / ll))
            for (o0, c0), (o1, c1) in zip(ORANGE_STOPS, ORANGE_STOPS[1:]):
                if t <= o1:
                    k = (t - o0) / (o1 - o0) if o1 > o0 else 0
                    px[x, y] = tuple(round(c0[j] + (c1[j] - c0[j]) * k) for j in range(3)) + (255,)
                    break
    return g


def render(size, mode):
    """mode: 'tile'      rounded white tile with orange border, transparent corners
             'fullbleed' white square edge to edge (iOS / Play / App Store / maskable)
    """
    S = 4  # supersample
    big = size * S
    # In full-bleed icons the B is scaled down to sit inside the platform safe zone.
    scale, off = (big / 100, 0.0) if mode == 'tile' else (big / 100 * 0.78, big * 0.11)
    tr = lambda pts: [(off + x * scale, off + y * scale) for x, y in pts]

    img = Image.new('RGBA', (big, big), (0, 0, 0, 0) if mode == 'tile' else WHITE)
    d = ImageDraw.Draw(img)
    if mode == 'tile':
        u = big / 100
        d.rounded_rectangle([3 * u, 3 * u, 97 * u, 97 * u], radius=21 * u, fill=WHITE,
                            outline=BORDER, width=max(1, round(1.6 * u)))

    orange = gradient(big) if size <= 256 else gradient(256).resize((big, big), Image.BILINEAR)

    def fill_orange(poly):
        m = Image.new('L', (big, big), 0)
        ImageDraw.Draw(m).polygon(tr(poly), fill=255)
        img.paste(orange, (0, 0), m)

    fill_orange(parse(LETTER))
    d.polygon(tr(parse(DOME)), fill=WHITE)
    d.polygon(tr(parse(KNOB)), fill=WHITE)
    fill_orange(parse(SHINE))
    x, y, w, h, rx = PLATE
    d.rounded_rectangle([off + x * scale, off + y * scale, off + (x + w) * scale, off + (y + h) * scale],
                        radius=rx * scale, fill=WHITE)
    return img.resize((size, size), Image.LANCZOS)


def save(img, name, opaque=False):
    if opaque:
        bg = Image.new('RGB', img.size, (255, 255, 255))
        bg.paste(img, mask=img.split()[3])
        img = bg
    img.save(OUT / name, optimize=True)
    print(name, img.size, img.mode)


# Browser / PWA
save(render(32, 'tile'), 'favicon-32x32.png')
save(render(16, 'tile'), 'favicon-16x16.png')
render(256, 'tile').save(OUT / 'favicon.ico', sizes=[(16, 16), (32, 32), (48, 48), (64, 64)])
print('favicon.ico multi-size')
save(render(192, 'tile'), 'icon-192.png')
save(render(512, 'tile'), 'icon-512.png')
save(render(512, 'fullbleed'), 'icon-maskable-512.png', opaque=True)
# iOS home screen
save(render(180, 'fullbleed'), 'apple-touch-icon.png', opaque=True)
# Store listings (no transparency allowed on App Store)
save(render(512, 'fullbleed'), 'play-store-512.png', opaque=True)
save(render(1024, 'fullbleed'), 'app-store-1024.png', opaque=True)
# Brand logo for structured data / press
save(render(512, 'tile'), 'logo-512.png')
