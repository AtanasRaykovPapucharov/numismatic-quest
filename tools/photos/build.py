"""Turns chosen photographs into the app's pictures and writes src/data/photos.js.

    python3 tools/photos/build.py work

work/picks.json: { "athens-owl": { "obv": { "title": "File:….jpg", "part": "left", "cc": "Museum" }, "rev": { … "part": "right" } } }
part: left | right | top | bottom | whole. When the coin lies on cloth or in a showcase: "ellipse": [cx, cy, rx, ry], a loose frame
around it in fractions of the width; the edge is then found by GrabCut (needs opencv-python-headless).
"core": the part of that frame which is coin for certain, .8 by default; raise it when shadows or highlights are lost.
"hole": corners of a hole in the coin, or "light". "split": x cuts between two coins that touch each other. Pictures already collected by search.py are reused, so nothing is downloaded twice.
A batch adds to the earlier ones; the picks used so far are kept in tools/photos/picks.json.
Changes made to a photograph: cropping, removing the background and scaling. No retouching.
"""
import json, re, sys, pathlib
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
from search import FREE
root = pathlib.Path(__file__).resolve().parents[2]
def framed(im, frame, core):
    import cv2
    cx, cy, rx, ry = frame; a = np.asarray(im.convert('RGB'))[:, :, ::-1].copy(); h, w = a.shape[:2]; y, x = np.mgrid[:h, :w]; d = np.hypot((x - cx) / rx, (y - cy) / ry)
    m = np.full((h, w), cv2.GC_BGD, 'uint8'); m[d <= 1] = cv2.GC_PR_FGD; m[d <= core] = cv2.GC_FGD; cv2.setRNGSeed(1); cv2.grabCut(a, m, None, np.zeros((1, 65)), np.zeros((1, 65)), 8, cv2.GC_INIT_WITH_MASK)
    m = (m == cv2.GC_FGD) | (m == cv2.GC_PR_FGD); k = max(1, w // 250); m = nd.binary_fill_holes(nd.binary_opening(nd.binary_closing(m, iterations=2 * k), iterations=3 * k)); lab, n = nd.label(m); m = lab == 1 + np.argmax(nd.sum(m, lab, range(1, n + 1)))
    return nd.gaussian_filter(m.astype(float), 1.5 * k) > .5
def pierce(im, m, hole):
    """Holes that belong to the coin: a list of corners in fractions of the width, or "light" for a bright background."""
    h, w = m.shape
    if hole == 'light': return m & ~nd.binary_dilation(nd.binary_opening(nd.binary_erosion(m, iterations=w // 120) & (np.asarray(im.convert('L')) > 190), iterations=2), iterations=7)
    d = Image.new('L', (w, h)); ImageDraw.Draw(d).polygon([(x * w, y * w) for x, y in hole], fill=255); return m & (np.asarray(d) == 0)
def outline(im, pick):
    """Alpha mask of one coin: everything that differs from the colour of the border, largest piece, holes filled."""
    a = np.asarray(im.convert('RGB')).astype(float); h, w = a.shape[:2]
    if 'ellipse' in pick: return framed(im, [v * w for v in pick['ellipse']], pick.get('core', .8))
    edge = np.concatenate([a[:4].reshape(-1, 3), a[-4:].reshape(-1, 3), a[:, :4].reshape(-1, 3), a[:, -4:].reshape(-1, 3)]); bg = np.median(edge, 0); spread = np.percentile(np.abs(edge - bg).max(1), 90)
    m = np.abs(a - bg).max(2) > max(16, spread * 1.6); k = max(1, w // 250)
    if 'split' in pick: x = int(pick['split'] * w); m[:, slice(x, None) if pick['part'] == 'left' else slice(0, x)] = False  # two coins that touch
    m = nd.binary_fill_holes(nd.binary_closing(np.pad(m, 4 * k), iterations=2 * k))[4 * k:-4 * k, 4 * k:-4 * k]; m = nd.binary_opening(m, iterations=2 * k)
    lab, n = nd.label(m)
    if not n: raise SystemExit(f'no outline: {pick}')
    size = nd.sum(m, lab, range(1, n + 1)); big = [i + 1 for i in np.argsort(size)[::-1] if size[i] > size.max() * .45]; c = nd.center_of_mass(m, lab, big); axis = {'left': (1, 1), 'right': (1, -1), 'top': (0, 1), 'bottom': (0, -1)}.get(pick.get('part', 'whole'))
    i = 0 if axis is None else min(range(len(big)), key=lambda n: axis[1] * c[n][axis[0]]); return nd.binary_fill_holes(lab == big[i])
def cut(im, pick):
    m = outline(im, pick); m = pierce(im, m, pick['hole']) if 'hole' in pick else m; ys, xs = np.where(m); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    al = Image.fromarray((nd.binary_erosion(m, iterations=1) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(1)); rgb = im.convert('RGB'); rgb.putalpha(al); s = int(max(x1 - x0, y1 - y0) * 1.03); o = Image.new('RGBA', (s, s)); o.paste(rgb.crop((x0, y0, x1, y1)), ((s - x1 + x0) // 2, (s - y1 + y0) // 2)); return o
def fetch(title, work):
    for c in (c for v in json.loads((work / 'candidates.json').read_text()).values() for c in v):
        if c['title'] == title and c.get('local') and (work / c['local']).exists(): return Image.open(work / c['local']), {'by': c['by'], 'lic': c['lic'], 'licUrl': c['licUrl'], 'src': c['page']}
    raise SystemExit(f'not collected: {title}')
def main():
    work = pathlib.Path(sys.argv[1]); picks = json.loads((work / 'picks.json').read_text()); out = root / 'public/photos'; out.mkdir(parents=True, exist_ok=True); js = root / 'src/data/photos.js'
    rows = {k: json.loads(v) for k, v in re.findall(r'^  "([\w-]+)": (\{.*\}),?$', js.read_text(), re.M)}  # earlier batches stay
    for cid, sides in picks.items():
        for side, pick in sides.items():
            im, meta = fetch(pick['title'], work)
            if pick.get('by'): meta['by'] = pick['by']  # when Commons says "unknown" and names the photographer in the description
            if not FREE.match(meta['lic']) or not meta['by']: raise SystemExit(f'{cid}: licence "{meta["lic"]}", author "{meta["by"]}"')
            o = cut(im.convert('RGBA'), pick)
            if o.width < 220: print('small', cid, side, o.width)
            px = min(600, o.width); o.resize((px, px), Image.LANCZOS).save(out / f'{cid}-{side}.webp', quality=86, method=6)
            rows.setdefault(cid, {})[side] = {**meta, **({'holder': pick['cc']} if pick.get('cc') else {})}
    head = js.read_text().split('export const')[0]; js.write_text(head + 'export const PHOTOS = {\n' + ',\n'.join(f'  {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k, v in rows.items()) + '\n}\n')
    print(sum(map(len, rows.values())), 'photographs of', len(rows), 'coins')
if __name__ == '__main__': main()
