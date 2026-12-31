"""Finds freely licensed photographs on Wikimedia Commons for every coin of the catalogue.

    python3 tools/photos/search.py work [coin-id ...]

Writes work/candidates.json, thumbnails and work/index.html for choosing by eye. Nothing is chosen automatically:
a search hit may show another type, a cast or a modern copy.
"""
import json, re, sys, html, time, pathlib, urllib.parse, urllib.request
FREE = re.compile(r'^(CC0|CC BY(-SA)? \d|Public domain|PDM|CC-BY)', re.I); UA = {'User-Agent': 'NumismaticQuest/1.2 (educational app; tools/photos)'}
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
def api(**p):
    u = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode({'action': 'query', 'format': 'json', **p}); return json.load(urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=40))
plain = lambda s: re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', s or ''))).strip()
def main():
    work = pathlib.Path(sys.argv[1]); (work / 'thumbs').mkdir(parents=True, exist_ok=True); path = work / 'candidates.json'; out = json.loads(path.read_text()) if path.exists() else {}
    for cid in sys.argv[2:] or QUERIES:
        found = {}
        for q in QUERIES[cid]:
            j = api(generator='search', gsrnamespace=6, gsrlimit=15, gsrsearch=q + ' filetype:bitmap', prop='imageinfo', iiprop='url|size|extmetadata', iiurlwidth=360)
            for p in sorted(j.get('query', {}).get('pages', {}).values(), key=lambda x: x['index']):
                i = p['imageinfo'][0]; m = i['extmetadata']; lic = plain(m.get('LicenseShortName', {}).get('value'))
                if FREE.match(lic) and min(i['width'], i['height']) >= 350: found.setdefault(p['title'], {'title': p['title'], 'thumb': i['thumburl'], 'page': i['descriptionurl'], 'size': [i['width'], i['height']], 'by': plain(m.get('Artist', {}).get('value'))[:140], 'lic': lic, 'licUrl': m.get('LicenseUrl', {}).get('value', ''), 'credit': plain(m.get('Credit', {}).get('value'))[:160], 'desc': plain(m.get('ImageDescription', {}).get('value'))[:300]})
            time.sleep(.3)
        out[cid] = list(found.values())[:18]
        for n, c in enumerate(out[cid]):
            c['local'] = f'thumbs/{cid}-{n}.jpg'; (work / c['local']).write_bytes(urllib.request.urlopen(urllib.request.Request(c['thumb'], headers=UA), timeout=40).read()); time.sleep(.15)
        path.write_text(json.dumps(out, ensure_ascii=False, indent=1)); print(cid, len(out[cid]))
    e = html.escape; (work / 'index.html').write_text('<meta charset=utf-8><style>body{font:14px sans-serif}div{display:inline-block;width:230px;vertical-align:top;margin:8px}img{width:220px}</style>' + ''.join(f'<h2>{k}</h2>' + ''.join(f'<div><img src="{c["local"]}"><b>{n}</b> <a href="{e(c["page"])}">{e(c["title"])}</a><br>{e(c["by"])} · {e(c["lic"])}<br>{e(c["desc"])}</div>' for n, c in enumerate(v)) for k, v in out.items()))
if __name__ == '__main__': main()
