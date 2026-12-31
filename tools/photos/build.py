"""Turns chosen photographs into the app's pictures and writes src/data/photos.js.

    python3 tools/photos/build.py work

work/picks.json: { "athens-owl": { "obv": { "title": "File:….jpg", "part": "left", "cc": "Museum" }, "rev": { … "part": "right" } } }
part: left | right | top | bottom | whole. Optional: "circle": [cx, cy, r] in fractions of width, when the outline is not found.
Changes made to a photograph: cropping, removing the background and scaling. No retouching.
"""
import json, re, sys, pathlib, time, urllib.parse, urllib.request
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
from search import api, plain, FREE, UA
root = pathlib.Path(__file__).resolve().parents[2]
def outline(im, pick):
    """Alpha mask of one coin: everything that differs from the colour of the border, largest piece, holes filled."""
    a = np.asarray(im.convert('RGB')).astype(float); h, w = a.shape[:2]
    if 'circle' in pick: cx, cy, r = [v * w for v in pick['circle']]; y, x = np.mgrid[:h, :w]; return np.hypot(x - cx, y - cy) <= r
    edge = np.concatenate([a[:4].reshape(-1, 3), a[-4:].reshape(-1, 3), a[:, :4].reshape(-1, 3), a[:, -4:].reshape(-1, 3)]); bg = np.median(edge, 0); spread = np.percentile(np.abs(edge - bg).max(1), 90)
    m = np.abs(a - bg).max(2) > max(16, spread * 1.6); k = max(1, w // 250); m = nd.binary_fill_holes(nd.binary_closing(np.pad(m, 4 * k), iterations=2 * k))[4 * k:-4 * k, 4 * k:-4 * k]; m = nd.binary_opening(m, iterations=2 * k); lab, n = nd.label(m)
    if not n: raise SystemExit(f'no outline: {pick}')
    size = nd.sum(m, lab, range(1, n + 1)); big = [i + 1 for i in np.argsort(size)[::-1] if size[i] > size.max() * .45]; c = nd.center_of_mass(m, lab, big); axis = {'left': (1, 1), 'right': (1, -1), 'top': (0, 1), 'bottom': (0, -1)}.get(pick.get('part', 'whole'))
    i = 0 if axis is None else min(range(len(big)), key=lambda n: axis[1] * c[n][axis[0]]); return nd.binary_fill_holes(lab == big[i])
def cut(im, pick):
    m = outline(im, pick); ys, xs = np.where(m); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    al = Image.fromarray((nd.binary_erosion(m, iterations=1) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(1)); rgb = im.convert('RGB'); rgb.putalpha(al); s = int(max(x1 - x0, y1 - y0) * 1.03); o = Image.new('RGBA', (s, s)); o.paste(rgb.crop((x0, y0, x1, y1)), ((s - x1 + x0) // 2, (s - y1 + y0) // 2)); return o
def fetch(title, work):
    f = work / 'full' / re.sub(r'[^\w.-]', '_', title); f.parent.mkdir(exist_ok=True); meta = f.with_suffix('.json')
    if not (f.exists() and meta.exists()):
        i = next(iter(api(titles=title, prop='imageinfo', iiprop='url|extmetadata', iiurlwidth=1600)['query']['pages'].values()))['imageinfo'][0]; f.write_bytes(urllib.request.urlopen(urllib.request.Request(i.get('thumburl') or i['url'], headers=UA), timeout=90).read()); x = i['extmetadata']; g = lambda k: plain(x.get(k, {}).get('value')); meta.write_text(json.dumps({'by': g('Artist')[:140], 'lic': g('LicenseShortName'), 'licUrl': x.get('LicenseUrl', {}).get('value', ''), 'src': i['descriptionurl']}, ensure_ascii=False)); time.sleep(.4)
    return Image.open(f), json.loads(meta.read_text())
def main():
    work = pathlib.Path(sys.argv[1]); picks = json.loads((work / 'picks.json').read_text()); out = root / 'public/photos'; out.mkdir(parents=True, exist_ok=True); rows = {}
    for f in out.glob('*.webp'): f.unlink()
    for cid, sides in picks.items():
        for side, pick in sides.items():
            im, meta = fetch(pick['title'], work)
            if not FREE.match(meta['lic']) or not meta['by']: raise SystemExit(f'{cid}: licence "{meta["lic"]}", author "{meta["by"]}"')
            o = cut(im, pick)
            if o.width < 300: print('small', cid, side, o.width)
            for px, end in ((600, ''), (200, '-s')): o.resize((px, px), Image.LANCZOS).save(out / f'{cid}-{side}{end}.webp', quality=86, method=6)
            rows.setdefault(cid, {})[side] = {**meta, **({'holder': pick['cc']} if pick.get('cc') else {})}
    head = (root / 'src/data/photos.js').read_text().split('export const')[0]; (root / 'src/data/photos.js').write_text(head + 'export const PHOTOS = {\n' + ',\n'.join(f'  {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k, v in rows.items()) + '\n}\n'); print(sum(map(len, rows.values())), 'photographs of', len(rows), 'coins')
if __name__ == '__main__': main()
