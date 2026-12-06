#!/usr/bin/env python3
"""Prepare the living-portrait pictures.

Put the generated pictures in assets/img/face/src/ named exactly as in the list
(rest.jpg, closed.png, half.png, right.png, ...; PNG, JPG or WebP), then run
from the site root:

    pip install pillow rembg onnxruntime
    python tools/faces.py

For each picture it:
  1. removes the background if the picture has none cut out already (rembg;
     the first run downloads its model, about 180 MB),
  2. places it in the 1024px square exactly as set in tools/face-frame.json,
     the same for every picture, and fades the neck out at the bottom,
  3. checks it lines up with rest,
then writes assets/img/face/<name>.webp and updates assets/img/face/faces.json
so face.js knows which pictures exist. The portrait switches on by itself as
soon as rest is listed.
"""
import hashlib, json, re, sys
from pathlib import Path
from PIL import Image, ImageChops

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'assets/img/face/src'
OUT = ROOT / 'assets/img/face'
SIZE = 1024
SMALL = 768  # phones: about a third of the graphics memory
FRAME = json.loads((ROOT / 'tools/face-frame.json').read_text())
EXTS = ('.png', '.jpg', '.jpeg', '.webp')
_session = None

TIERS = {
    '1 · alive (gaze, blinks)': ['rest', 'closed', 'half', 'right', 'ene', 'upright', 'nne', 'up', 'nnw', 'upleft', 'wnw',
                                 'left', 'wsw', 'downleft', 'ssw', 'down', 'sse', 'downright', 'ese'],
    '2 · reactions (hover, tap, pull)': ['shock', 'ouch', 'scared', 'scrunch', 'dizzy', 'deadpan', 'angry', 'cry', 'winkl', 'winkr',
                                         'cross', 'kiss', 'tongue', 'puff', 'laugh', 'grin', 'hearts', 'wind', 'sick'],
    '3 · idle acts': ['yawn1', 'yawn2', 'yawn', 'yawn4', 'whistle1', 'whistle2', 'sneeze1', 'sneeze2', 'gum1', 'gum2', 'gum3',
                      'gumpop', 'smug', 'shy', 'raised', 'fish', 'stars', 'snore', 'pink', 'blue', 'blonde'],
}
KNOWN = [n for names in TIERS.values() for n in names]
# these change the outline on purpose (hair, bubbles), so their alignment is judged on the face only
LOOSE = {'wind', 'pink', 'blue', 'blonde', 'gum3', 'gumpop', 'tongue', 'sick'}


def mask(img):
    return img.getchannel('A').point(lambda a: 255 if a > 127 else 0)


def centroid_and_area(m):
    w, h = m.size
    px = m.load()
    sx = sy = n = 0
    for y in range(0, h, 4):
        for x in range(0, w, 4):
            if px[x, y]:
                sx += x; sy += y; n += 1
    return (sx / n, sy / n, n) if n else (w / 2, h / 2, 0)


def iou(a, b):
    w, h = a.size
    pa, pb = a.load(), b.load()
    inter = union = 0
    for y in range(0, h, 4):
        for x in range(0, w, 4):
            ia, ib = pa[x, y] > 0, pb[x, y] > 0
            inter += ia and ib; union += ia or ib
    return inter / union if union else 1.0


def cutout(img):
    """Remove the background (the image tools rarely give a transparent one)."""
    global _session
    try:
        from rembg import remove, new_session
    except ImportError:
        sys.exit('This picture has a background. Install the cut-out tool first: pip install rembg onnxruntime')
    if _session is None:
        _session = new_session('u2net_human_seg')
    rgb = img.convert('RGB')
    out = remove(rgb, session=_session).convert('RGBA')
    # On a black background, a half-transparent edge pixel is the hair's colour mixed with black,
    # which shows as a dark fringe on the light theme. Undo the mix: true colour = seen colour / alpha.
    corners = [rgb.getpixel(p) for p in [(2, 2), (rgb.width - 3, 2), (2, rgb.height // 2), (rgb.width - 3, rgb.height // 2)]]
    if all(max(c) < 16 for c in corners):
        import numpy as np
        from PIL import ImageFilter
        a = np.asarray(out, dtype=np.float32)
        # Black background caught between the outer curls: in a thin band along the outline, pure black
        # (darker than any hair) becomes see-through. The hair itself, further in, is never touched.
        m = out.getchannel('A').point(lambda v: 255 if v > 8 else 0)
        band = np.asarray(m, dtype=np.float32) - np.asarray(m.filter(ImageFilter.MinFilter(25)), dtype=np.float32)
        lum = a[..., :3].max(axis=2)
        keep = np.clip((lum - 7) / 16, 0, 1)
        a[..., 3] = np.where(band > 0, a[..., 3] * keep, a[..., 3])
        alpha = a[..., 3:4] / 255
        edge = (alpha > 0) & (alpha < 1)
        a[..., :3] = np.where(edge, np.clip(a[..., :3] / np.maximum(alpha, 1 / 255), 0, 255), a[..., :3])
        out = Image.fromarray(a.astype(np.uint8), 'RGBA')
    return out


def place(img):
    """Put a cut-out source picture in the square exactly as face-frame.json says, and fade the neck out."""
    side = round(SIZE * FRAME['scale'])
    out = Image.new('RGBA', (SIZE, SIZE), (0, 0, 0, 0))
    out.paste(img.resize((side, side), Image.LANCZOS), (round(SIZE * FRAME['x']), round(SIZE * FRAME['y'])))
    a, b = FRAME['fade']
    ramp = Image.new('L', (1, SIZE))
    for y in range(SIZE):
        t = min(1, max(0, (y / SIZE - a) / (b - a)))
        ramp.putpixel((0, y), round(255 * (1 - t * t * (3 - 2 * t))))
    out.putalpha(ImageChops.multiply(out.getchannel('A'), ramp.resize((SIZE, SIZE))))
    return out


def main():
    files = {}
    for p in sorted(SRC.iterdir()):
        if p.suffix.lower() in EXTS:
            files.setdefault(p.stem, p)
    if 'rest' not in files:
        sys.exit(f'No rest picture in {SRC.relative_to(ROOT)}: that one comes first, the others are aligned to it.')
    problems = 0
    for name in files:
        if name not in KNOWN:
            print(f'  ? {files[name].name} is not a known picture name and will be ignored')

    rest_size = Image.open(files['rest']).size
    if rest_size[0] != rest_size[1]:
        sys.exit(f'The rest picture is {rest_size[0]}x{rest_size[1]}; the pictures must be square.')

    def prepare(name):
        img = Image.open(files[name])
        if img.size != rest_size:
            return None
        if img.mode != 'RGBA' or img.getchannel('A').getextrema()[0] == 255:
            print(f'  · {name}: removing the background')
            img = cutout(img)
        return place(img)

    rest = prepare('rest')
    rm = mask(rest)
    rcx, rcy, _ = centroid_and_area(rm)

    done = []
    for name in KNOWN:
        if name not in files:
            continue
        img = rest if name == 'rest' else prepare(name)
        if img is None:
            size = Image.open(files[name]).size
            print(f'  ✗ {name}: {size[0]}x{size[1]}, but the rest picture is {rest_size[0]}x{rest_size[1]}. Skipped.')
            problems += 1
            continue
        if name != 'rest':
            m = mask(img)
            cx, cy, area = centroid_and_area(m)
            if area == 0:
                print(f'  ✗ {name}: fully transparent. Skipped.')
                problems += 1
                continue
            shift = ((cx - rcx) ** 2 + (cy - rcy) ** 2) ** .5
            overlap = iou(m, rm)
            lim_shift, lim_iou = (14, .85) if name in LOOSE else (6, .93)
            if shift > lim_shift or overlap < lim_iou:
                print(f'  ! {name}: off by {shift:.0f}px, outline overlap {overlap:.0%} '
                      f'(want ≤{lim_shift}px and ≥{lim_iou:.0%}). The face will jump when it switches; regenerate or align it.')
                problems += 1
        img.save(OUT / f'{name}.webp', 'WEBP', quality=90, method=6)
        img.resize((SMALL, SMALL), Image.LANCZOS).save(OUT / f'{name}.m.webp', 'WEBP', quality=90, method=6)  # for phones
        done.append(name)

    digest = hashlib.sha1(b''.join((OUT / f'{n}.webp').read_bytes() for n in done)).hexdigest()[:10]
    # the hero shows rest.webp as its still picture: point index.html at the current version of it
    rest_v = hashlib.sha1((OUT / 'rest.webp').read_bytes()).hexdigest()[:10]
    page = ROOT / 'index.html'
    html = page.read_text(encoding='utf-8')
    html2 = re.sub(r'assets/img/face/rest\.webp(\?v=[0-9a-f]*)?', f'assets/img/face/rest.webp?v={rest_v}', html)
    if html2 != html:
        page.write_text(html2, encoding='utf-8')
        print('  index.html now shows the new rest picture')
    (OUT / 'faces.json').write_text(json.dumps({'pictures': done, 'ext': 'webp', 'small': True, 'v': digest}, indent=2) + '\n')

    print(f'\n{len(done)} of {len(KNOWN)} pictures ready, faces.json updated.')
    for tier, names in TIERS.items():
        missing = [n for n in names if n not in done]
        print(f'  tier {tier}: ' + ('complete' if not missing else 'missing ' + ', '.join(missing)))
    if problems:
        print(f'\n{problems} picture(s) need attention (see above).')


if __name__ == '__main__':
    main()
