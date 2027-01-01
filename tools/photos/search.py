"""Collects freely licensed photographs from Wikimedia Commons for the coins of the catalogue.

    python3 tools/photos/search.py work [coin-id ...]            the files of shortlist.json, chosen by their descriptions
    python3 tools/photos/search.py --search work [coin-id ...]   a new full-text search

Writes work/candidates.json, pictures and work/index.html for choosing by eye. Nothing is chosen automatically:
a file may show another type, a cast or a modern copy. An interrupted run continues where it stopped.
"""
import json, os, re, sys, html, time, pathlib, urllib.error, urllib.parse, urllib.request
FREE = re.compile(r'^(CC0|CC BY(-SA)? \d|Public domain|PDM|CC-BY)', re.I); UA = {'User-Agent': f"NumismaticQuest/1.2 (educational app; tools/photos{'; ' + os.environ['NQ_CONTACT'] if os.environ.get('NQ_CONTACT') else ''})"}  # Wikimedia asks for a contact: NQ_CONTACT=you@example.org
QUERIES = {
 'lydia-lion': ['Lydia electrum trite lion Alyattes', 'Lydian lion electrum coin'], 'aegina-tortoise': ['Aegina stater tortoise', 'Aegina stater turtle silver'], 'athens-owl': ['Athens tetradrachm owl Athena 5th century', 'Athens silver tetradrachm head of Athena owl München'],
 'corinth-pegasus': ['Corinth stater Pegasus Athena'], 'ephesus-bee': ['Ephesos tetradrachm bee stag'], 'alexander-herakles': ['Alexander the Great tetradrachm Amphipolis Herakles Zeus'], 'olbia-dolphin': ['Olbia dolphin coin'], 'aes-grave-janus': ['Aes grave as Janus prow'],
 'ides-of-march': ['EID MAR denarius Brutus'], 'caesar-comet': ['Augustus denarius comet Divus Iulius'], 'constantine-vota': ['Constantine I follis VOT XX Siscia', 'Constantine nummus VOT wreath'], 'arrowhead-money': ['arrowhead money Apollonia Histria bronze'], 'derrones-oxcart': ['Derrones dodecadrachm', 'Derrones ox cart coin'],
 'apollonia-anchor': ['Apollonia Pontika drachm anchor gorgoneion'], 'mesembria-helmet': ['Mesembria diobol helmet wheel', 'Mesembria coin META'], 'seuthes-rider': ['Seuthes III coin rider', 'Seuthes III bronze'], 'anastasius-follis': ['Anastasius I follis Constantinople M'], 'justinian-christ': ['Justinian II solidus Christ'],
 'anonymous-follis': ['anonymous follis class A2 Christ', 'Byzantine anonymous follis'], 'alexios-hyperpyron': ['Alexios I Komnenos hyperpyron'], 'asen-perpera': ['Ivan Asen II coin gold', 'Иван Асен II монета'], 'svetoslav-grosh': ['Theodore Svetoslav grosh coin', 'Теодор Светослав монета'], 'alexander-grosh': ['Ivan Alexander Michael Asen grosh coin', 'Иван Александър грош'],
 'charlemagne-denier': ['Charlemagne denier Melle', 'Charlemagne denarius monogram'], 'venice-grosso': ['Venice grosso Enrico Dandolo', 'Venetian grosso matapan'], 'gros-tournois': ['gros tournois Louis IX'], 'florence-florin': ['florin Florence 1252', 'Fiorino d oro Firenze'], 'venice-ducat': ['Giovanni Dandolo ducat', 'Venetian ducat gold'],
 'orhan-akce': ['Orhan akce coin', 'Orhan Gazi akçe'], 'mehmed-sultani': ['Mehmed II sultani gold coin'], 'mecidiye-kurus': ['20 kurus Abdulmejid 1255', 'Mecidiye 20 kuruş'], 'bg-10-stotinki-1881': ['10 stotinki 1881', '10 стотинки 1881'], 'bg-1-lev-1882': ['1 lev 1882 Bulgaria coin', '1 лев 1882'], 'bg-5-leva-1885': ['5 leva 1885', '5 лева 1885'],
 'bg-100-leva-1894': ['100 leva 1894 Ferdinand gold', '100 лева 1894'], 'kaiyuan-tongbao': ['Kaiyuan Tongbao Tang coin'], 'umayyad-dinar': ['Umayyad dinar Abd al-Malik 77', 'Umayyad gold dinar'], 'pillar-dollar': ['pillar dollar 8 reales 1732', 'Columnario 8 reales Mexico'], 'double-eagle-1933': ['1933 double eagle', 'Saint-Gaudens double eagle'],
}  # the modern 1 lev and euro keep their scheme: their designs may be protected
def get(url, tries=8):
    """One polite request. Commons limits the rate per address: on 429 or 503 wait at least as long as it asks, then try again."""
    for n in range(tries):
        try: return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=90).read()
        except urllib.error.HTTPError as e:
            if e.code not in (429, 503) or n == tries - 1: raise
            after = e.headers.get('Retry-After', ''); wait = max((int(after) if after.isdigit() else 0) + 2, min(60, 5 * 2 ** n)); print(f'  {e.code}, waiting {wait} s', flush=True); time.sleep(wait)
def thumb(info, width):
    """A picture no wider than the standard Commons step (330, 500, 960, 1280, 1920). Originals are not for scripts: the server refuses them in bulk."""
    if info['width'] <= width: return info['url'].split('?')[0]
    head, name = info['url'].split('?')[0].split('/commons/', 1)[0], info['url'].split('?')[0].split('/commons/', 1)[1]; file = name.rsplit('/', 1)[1]
    return f'{head}/commons/thumb/{name}/{width}px-{file}' + ('.jpg' if file.lower().endswith(('.tif', '.tiff')) else '')
def api(tries=6, **p):
    """Commons reports a busy search inside a normal 200 reply. It must never pass for "nothing found"."""
    for n in range(tries):
        j = json.loads(get('https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode({'action': 'query', 'format': 'json', **p})))
        if 'error' not in j: return j
        if 'busy' not in j['error']['code'] and j['error']['code'] not in ('maxlag', 'ratelimited'): break
        time.sleep(5 * 2 ** n)
    raise RuntimeError(f"Commons: {j['error']['code']}: {j['error']['info']}")
plain = lambda s: re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', s or ''))).strip()
def row(page):
    i = page['imageinfo'][0]; m = i.get('extmetadata', {}); g = lambda k, n: plain(m.get(k, {}).get('value'))[:n]
    return {'title': page['title'], 'width': i['width'], 'height': i['height'], 'url': i['url'].split('?')[0], 'page': i['descriptionurl'], 'by': g('Artist', 140), 'lic': g('LicenseShortName', 60), 'licUrl': m.get('LicenseUrl', {}).get('value', ''), 'credit': g('Credit', 160), 'desc': g('ImageDescription', 600)}
INFO = {'prop': 'imageinfo', 'iiprop': 'url|size|extmetadata'}
def listed(names):
    """The files of tools/photos/shortlist.json: fifty per request, no search."""
    titles = list(dict.fromkeys(t for v in names.values() for t in v)); rows = {}
    for n in range(0, len(titles), 50):
        for p in api(titles='|'.join(titles[n:n + 50]), **INFO)['query']['pages'].values():
            if 'imageinfo' in p: rows[p['title']] = row(p)
            else: print('  missing on Commons:', p['title'])
        time.sleep(5)
    return {c: [rows[t] for t in v if t in rows] for c, v in names.items()}
def searched(cid):
    found = {}
    for q in QUERIES[cid]:
        for p in sorted(api(generator='search', gsrnamespace=6, gsrlimit=15, gsrsearch=q + ' filetype:bitmap', **INFO).get('query', {}).get('pages', {}).values(), key=lambda x: x['index']): found.setdefault(p['title'], row(p))
        time.sleep(5)
    return list(found.values())[:18]
def main():
    args = [a for a in sys.argv[1:] if a != '--search']; work = pathlib.Path(args[0]); (work / 'thumbs').mkdir(parents=True, exist_ok=True); path = work / 'candidates.json'; out = json.loads(path.read_text()) if path.exists() else {}
    save = lambda: path.write_text(json.dumps(out, ensure_ascii=False, indent=1))
    if '--search' in sys.argv:
        for cid in args[1:] or QUERIES: out[cid] = searched(cid); save(); print(cid, len(out[cid]), flush=True)
    else:
        short = json.loads(pathlib.Path(__file__).with_name('shortlist.json').read_text()); short = {c: v for c, v in short.items() if not args[1:] or c in args[1:]}
        if any([x['title'] for x in out.get(c, [])] != v for c, v in short.items()): out.update(listed(short)); save()
    jobs = [c for v in out.values() for c in v if FREE.match(c['lic']) and min(c['width'], c['height']) >= 240]; jobs.sort(key=lambda c: c['width'] <= 500)  # originals last: they are limited harder
    for c in jobs:
        step = next((s for s in (1280, 960, 500) if c['width'] > s), 500); name = re.sub(r'\W+', '_', c['title'][5:])[:90]; f = work / 'thumbs' / (name + '.img'); c['local'] = f'thumbs/{f.name}'
        if f.exists(): continue
        save()
        try: f.write_bytes(get(thumb(c, step)))
        except urllib.error.HTTPError as e: save(); raise SystemExit(f'{e.code} {e.reason}\nStopped at {c["title"]}. Everything so far is kept: run the same command later. Wikimedia asks scripts for a contact, set NQ_CONTACT.')
        print('ok', c['title'], flush=True); time.sleep(4)
    save(); e = html.escape; (work / 'index.html').write_text('<meta charset=utf-8><style>body{font:14px sans-serif}div{display:inline-block;width:330px;vertical-align:top;margin:8px}img{width:320px}</style>' + ''.join(f'<h2>{k}</h2>' + ''.join(f'<div><img src="{c.get("local", "")}"><br><a href="{e(c["page"])}">{e(c["title"])}</a><br>{e(c["by"])} · {e(c["lic"])}<br>{e(c["desc"])}</div>' for c in v) for k, v in out.items())); print('done', len(jobs))
if __name__ == '__main__': main()
