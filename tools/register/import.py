"""Builds the register of Bulgarian coins from the text of the BNB catalogue ("Coins", part 1, 2022).

    python3 tools/register/import.py catalogue.txt

Writes src/data/register.js (language-neutral rows) and src/i18n/{bg,en}/register.js (titles, edge texts, names).
Every row is read twice, from the Bulgarian and the English half of the entry; the script stops when they disagree.
"""
import re, sys, json, pathlib
root = pathlib.Path(__file__).resolve().parents[2]
lines = [re.sub(r'\s+', ' ', l.strip()) for l in open(sys.argv[1], encoding='utf-8-sig')]
lines = [l for l in lines if l and l != '*****' and not re.fullmatch(r'\d{1,3}', l)]
STOP = re.compile(r'^(ЦАРСТВО|НАРОДНА$|Художественото оформление)')
entries, cur = [], None
for l in lines:
    if re.match(r'Емисия \d{4}', l): cur = [l]; entries.append(cur)
    elif STOP.match(l): cur = None
    elif cur is not None: cur.append(l)
BG = [('nom', 'Номинална стойност – '), ('metal', r'Метал(?:, проба)? – '), ('q', 'Качество – '), ('w', 'Тегло – '), ('d', 'Диаметър – '), ('edge', 'Гурт – '), ('n', 'Тираж – '), ('mint', r'Отсечена (?=във? )'), ('by', r'(?i:Художествен проект|Автор на художествения проект) – ')]
EN = [('nom', 'Nominal value – '), ('metal', 'Type of metal – '), ('q', 'Quality – '), ('w', 'Weight – '), ('d', 'Diameter – '), ('edge', 'Edge – '), ('n', 'Mintage – '), ('mint', 'Minted (?=in )'), ('by', 'Artistic design – ')]
def fields(ls, keys):
    o = {'title': ''}; k = 'title'
    for l in ls:
        for n, r in keys:
            m = re.match(r, l)
            if m: k = n; o[k] = l[m.end():]; break
        else: o[k] = (o[k] + ' ' + l).strip()
    return o
NOTE = {'(с дребен зрънчест кръг на лицето)': ('smallbeads', 'с дребен зрънчест кръг на лицето', 'small-beaded border on the obverse'), '(с едър зрънчест кръг на лицето)': ('largebeads', 'с едър зрънчест кръг на лицето', 'large-beaded border on the obverse'), '(с чертичка под годината на емисията)': ('dash', 'с чертичка под годината', 'with a thunderbolt mint mark')}
METAL = {'CuNi alloy': 'cuni', 'bronze alloy': 'bronze', 'CuSnZn alloy': 'cusnzn', 'Fe': 'fe', 'Fe, CuNi-plated': 'feni', 'Zn': 'zn', 'AlZnCu alloy': 'al', 'CuAl alloy': 'cual', 'Cu 900/1000': 'cu900'}
QUAL = {'proof': 'p', 'BU': 'b', 'BU/proof': 'bp', None: ''}
MINT = {'Sofia, Bulgaria': 'sofia', 'Kremnitz, Austria-Hungary': 'kremnica', 'Kremnica, Czechoslovakia': 'kremnica', 'Vienna, Austria-Hungary': 'vienna', 'Vienna, Austria': 'vienna', 'Brussels, Belgium': 'brussels', 'Berlin, Germany': 'berlin', 'St. Petersburg, Russia': 'petersburg', 'Leningrad, USSR': 'leningrad', 'Leningrad, USSR, and Sofia, Bulgaria': 'leningrad sofia', 'Vienna and Kremnitz, Austria-Hungary': 'vienna kremnica', 'Kremnitz and Vienna, Austria-Hungary': 'kremnica vienna', 'Birmingham, Great Britain': 'birmingham', 'Budapest, Hungary': 'budapest', 'Paris, France': 'paris', 'Poissy, France': 'poissy', 'Stuttgart, Germany': 'stuttgart', 'London, Great Britain, and Belgrade, Yugoslavia': 'london belgrade', 'Vienna, Austria and Birmingham, Great Britain/Poissy, France': 'vienna birmingham poissy'}
# Usual spelling of names that the catalogue transliterates, and slips of the pen
FIX_EN = [('Аnton Sharf', 'Anton Scharff'), ('Anton Sharf', 'Anton Scharff'), ('Rudolf Marshall', 'Rudolf Marschall'), ('Percival Metcalf', 'Percy Metcalfe'), ('Sђndor', 'Sándor'), ('Gy ürgy', 'György'), ('Gyürgy', 'György'), ('Grifon', 'Griffin'), ('Ochridski', 'Ohridski'), ('Spain, 1982 Footballers', 'Spain, 1982: Footballers'), ('Rebel Ye . and', 'Rebel Ye · and'), ('levs', 'leva'), ('EXPO’', 'EXPO ’')]
FIX_BG = [('Oсв', 'Осв'), ('Чапкъно', 'Чапкънов'), ('Чапкъновв', 'Чапкънов'), ('Гeорги', 'Георги'), ('Дьoрд', 'Дьорд'), ('‘', '’'), ('Бунт . бунт . на', 'Бунт · бунт · на')]
def fix(s, table):
    for a, b in table: s = s.replace(a, b)
    return s
def title_bg(s):
    s = re.sub(r'^(„|,,)', '', fix(s, FIX_BG)); s = re.sub(r'[”“"]$', '', s.strip()).replace('”', '“')
    return s + '“' if s.count('„') > s.count('“') else s
title_en = lambda s: fix(s, FIX_EN).strip().strip('“”„')
def number(s): return float(re.match(r'[\d.]+', s.replace(',', '.'))[0])
def edge(b, e):
    if e.startswith('serrated'): return 'r', None
    if e.startswith('flat'): return 'pr' if '*' in e else 'p', None
    if 'stars' in e: return 's', None
    return 't', (title_bg(re.sub('^вдлъбнат текст ', '', b).replace('“Citius', '„Citius')), re.sub('^embossed text ', '', e).strip('“”„'))
titles, edges, people, rows, ids = [], [], [], [], set()
def index(pool, pair):
    if pair not in pool: pool.append(pair)
    return pool.index(pair)
for e in entries:
    cut = next(i for i, l in enumerate(e) if l.startswith('Year of issue')); b, g = fields(e[1:cut], BG), fields(e[cut + 1:], EN); y = int(re.search(r'\d{4}', e[0])[0])
    if 'mint' not in b: b['edge'] = b['edge'].split(' Отсечена')[0]
    digits = lambda s: re.sub(r'\D', '', s or '')
    assert y == int(re.search(r'\d{4}', e[cut])[0]) and digits(b.get('n')) == digits(g.get('n')), e
    w, d = number(b['w']), number(b['d']); assert (w, d) == (number(g['w']), number(g['d'])), e
    m = re.match(r'(2 1/2|\d+) (стотинк[аи]|лева?)', b['nom']); v = 2.5 if '/' in m[1] else int(m[1]); u = 's' if m[2].startswith('ст') else 'l'
    note = NOTE[b['nom'][m.end():].strip()][0] if b['nom'][m.end():].strip() else ''
    metal = re.sub('А', 'A', g['metal']); fine = re.match(r'(Ag|Au) (\d+)/1000', metal); metal = (fine[1] + fine[2]).lower() if fine else METAL[metal]
    kind, text = edge(b['edge'], g['edge']); by = re.split(r' \* ', b['by'])[0], re.split(r' \* ', g['by'])[0]
    t = index(titles, (title_bg(b['title']), title_en(g['title']))) if b['title'] else -1
    p = -1 if by[1] == 'unknown' else index(people, (fix(by[0], FIX_BG), fix(by[1], FIX_EN)))
    base = f"{y}-{str(v).replace('.', '_')}{u}"; i = base; k = 98
    while i in ids: i = f'{base}-{chr(k)}'; k += 1
    ids.add(i)
    rows.append([i, metal, w, d, kind if text is None else 't%d' % index(edges, text), int(digits(b.get('n')) or 0), MINT[re.sub('^in ', '', g['mint'])], p, QUAL[g.get('q')], t, note, 'piefort' if 'Piefort' in g['w'] else ''])
js = lambda x: json.dumps(x, ensure_ascii=False, separators=(',', ':')).replace("'", '’')
head = '// Generated by tools/register/import.py from the BNB catalogue "Coins", part 1 (2022). Do not edit by hand.\n'
(root / 'src/data/register.js').write_text(head + "// id, metal, weight g, diameter mm, edge (r reeded, p plain, s stars, tN text), mintage (0 = not given), mints, designer, quality, title, variant, piefort\nexport const ROWS = [\n" + ',\n'.join('  ' + js(r) for r in rows) + '\n]\n')
for n, l in enumerate(('bg', 'en')):
    (root / f'src/i18n/{l}/register.js').write_text(head + 'export default {\n' + ',\n'.join(f"  {k}: " + js([x[n] for x in pool]) for k, pool in (('titles', titles), ('edges', edges), ('people', people))) + ',\n  notes: ' + js({v[0]: v[1 + n] for v in NOTE.values()}) + '\n}\n')
print(len(rows), 'coins,', len(titles), 'themes,', len(edges), 'edge texts,', len(people), 'designers')
