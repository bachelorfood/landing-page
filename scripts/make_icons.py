"""Rasterise the Bachelor Food mark (same paths as src/components/BrandLogo.tsx) into every
icon the project ships: website/PWA icons, store listing icons, and the native Android and
iOS launcher icons and splash screens (when the android/ and ios/ projects exist).

usage (from the repo root, needs Pillow):  python scripts/make_icons.py public/assets/icons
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
BRAND_ORANGE = (0xF4, 0x60, 0x1A)
# Visual centre of the B in mark units, used to centre it inside non-tile icons.
LETTER_CENTRE = (49.85, 47.0)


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


def render(size, mode, frac=None):
    """mode: 'tile'       rounded white tile with orange border, transparent corners
             'fullbleed'  B on white, edge to edge (iOS, stores, maskable)
             'foreground' B only on transparent, inside Android's adaptive-icon safe zone
             'round'      B on a white circle (Android legacy round launcher)
    frac: size of the 100-unit mark relative to the icon, for non-tile modes.
    """
    S = 4  # supersample
    big = size * S
    if mode == 'tile':
        scale, ox, oy = big / 100, 0.0, 0.0
    else:
        frac = frac or {'fullbleed': 0.78, 'foreground': 0.56, 'round': 0.62}[mode]
        scale = big / 100 * frac
        ox = big / 2 - LETTER_CENTRE[0] * scale
        oy = big / 2 - LETTER_CENTRE[1] * scale
    tr = lambda pts: [(ox + x * scale, oy + y * scale) for x, y in pts]

    img = Image.new('RGBA', (big, big), WHITE if mode == 'fullbleed' else (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if mode == 'tile':
        u = big / 100
        d.rounded_rectangle([3 * u, 3 * u, 97 * u, 97 * u], radius=21 * u, fill=WHITE,
                            outline=BORDER, width=max(1, round(1.6 * u)))
    elif mode == 'round':
        d.ellipse([0, 0, big - 1, big - 1], fill=WHITE)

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
    d.rounded_rectangle([ox + x * scale, oy + y * scale, ox + (x + w) * scale, oy + (y + h) * scale],
                        radius=rx * scale, fill=WHITE)
    return img.resize((size, size), Image.LANCZOS)


def splash(w, h):
    """Brand-orange screen with the logo tile centred (matches the web splash in App.tsx)."""
    img = Image.new('RGB', (w, h), BRAND_ORANGE)
    s = round(min(w, h) * 0.32)
    tile = render(s, 'tile')
    img.paste(tile, ((w - s) // 2, (h - s) // 2), tile)
    return img


def save(img, path, opaque=False):
    path = Path(path)
    if opaque and img.mode == 'RGBA':
        bg = Image.new('RGB', img.size, (255, 255, 255))
        bg.paste(img, mask=img.split()[3])
        img = bg
    path.parent.mkdir(parents=True, exist_ok=True)
    img.save(path, optimize=True)
    print(path.as_posix(), img.size, img.mode)


# ── Website / PWA ──
save(render(32, 'tile'), OUT / 'favicon-32x32.png')
save(render(16, 'tile'), OUT / 'favicon-16x16.png')
render(256, 'tile').save(OUT / 'favicon.ico', sizes=[(16, 16), (32, 32), (48, 48), (64, 64)])
print((OUT / 'favicon.ico').as_posix(), 'multi-size')
save(render(192, 'tile'), OUT / 'icon-192.png')
save(render(512, 'tile'), OUT / 'icon-512.png')
save(render(512, 'fullbleed'), OUT / 'icon-maskable-512.png', opaque=True)
save(render(180, 'fullbleed'), OUT / 'apple-touch-icon.png', opaque=True)
# Store listings (no transparency allowed on the App Store)
save(render(512, 'fullbleed'), OUT / 'play-store-512.png', opaque=True)
save(render(1024, 'fullbleed'), OUT / 'app-store-1024.png', opaque=True)
# Brand logo for structured data / press
save(render(512, 'tile'), OUT / 'logo-512.png')

# ── Android (Capacitor project) ──
RES = Path('android/app/src/main/res')
if RES.exists():
    for dpi, launcher in {'mdpi': 48, 'hdpi': 72, 'xhdpi': 96, 'xxhdpi': 144, 'xxxhdpi': 192}.items():
        save(render(launcher, 'tile'), RES / f'mipmap-{dpi}/ic_launcher.png')
        save(render(launcher, 'round'), RES / f'mipmap-{dpi}/ic_launcher_round.png')
        # Adaptive icon foreground is 108dp: 2.25x the 48dp launcher size.
        save(render(round(launcher * 2.25), 'foreground'), RES / f'mipmap-{dpi}/ic_launcher_foreground.png')
    for folder, (w, h) in {
        'drawable': (480, 320),
        'drawable-land-mdpi': (480, 320), 'drawable-land-hdpi': (800, 480),
        'drawable-land-xhdpi': (1280, 720), 'drawable-land-xxhdpi': (1600, 960),
        'drawable-land-xxxhdpi': (1920, 1280),
        'drawable-port-mdpi': (320, 480), 'drawable-port-hdpi': (480, 800),
        'drawable-port-xhdpi': (720, 1280), 'drawable-port-xxhdpi': (960, 1600),
        'drawable-port-xxxhdpi': (1280, 1920),
    }.items():
        save(splash(w, h), RES / f'{folder}/splash.png')

# ── iOS (Capacitor project) ──
XC = Path('ios/App/App/Assets.xcassets')
if XC.exists():
    save(render(1024, 'fullbleed'), XC / 'AppIcon.appiconset/AppIcon-512@2x.png', opaque=True)
    big_splash = splash(2732, 2732)
    for name in ('splash-2732x2732.png', 'splash-2732x2732-1.png', 'splash-2732x2732-2.png'):
        save(big_splash, XC / f'Splash.imageset/{name}')
