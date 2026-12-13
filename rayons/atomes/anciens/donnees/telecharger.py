#!/usr/bin/env python3
# SPDX-License-Identifier: LGPL-3.0-or-later
"""Télécharge les sources brutes du livre « Les matériaux des Anciens » (rayon Atomes).
usage : python3 telecharger.py [titre…]  → remplit brut/ (textes Wikipédia CC BY-SA avec numéro de révision)."""
import html, json, os, re, subprocess, sys, tempfile, time, urllib.parse, urllib.request

ICI = os.path.dirname(os.path.abspath(__file__))
BRUT = os.path.join(ICI, 'brut')
UA = {'User-Agent': 'Exploratheque-educatif/1.0 (static educational site)'}

PAGES = [
    ('en', 'Metals of antiquity'),       # les 7 métaux, natifs ou fondus au feu de bois
    ('en', 'Bronze'),                    # cuivre + étain
    ('en', 'Brass'),                     # cuivre + zinc (laiton)
    ('en', 'Steel'),                     # fer + un peu de carbone
    ('en', 'Smelting'),                  # le charbon de bois arrache l'oxygène
    ('en', 'Charcoal'),
    ('en', 'Sulfur'),
    ('en', 'Natron'),
    ('en', 'Alum'),
    ('fr', 'Alun'),
    ('en', 'Lime (material)'),
    ('en', 'Lime kiln'),
    ('en', 'Plaster'),
    ('en', 'Roman concrete'),
    ('en', 'Egyptian blue'),
    ('en', 'Ochre'),
    ('en', 'Pottery'),
    ('en', 'Classical element'),
    ('en', 'Democritus'),
    ('en', 'Alchemical symbol'),
    ('en', 'Traité élémentaire de chimie'),
    ('fr', 'Traité élémentaire de chimie'),
    ('en', 'Humphry Davy'),
    ('en', 'Voltaic pile'),
    ('en', 'Aluminium'),
    ('en', 'Washington Monument'),
    ('en', 'Hall–Héroult process'),
    ('en', 'Reactivity series'),
    ('en', 'Synthetic element'),
]

# Extraits de wikitexte (tableaux que le texte brut supprime) : (langue, titre, début, fin)
WIKITEXTE = [
    ('en', 'Reactivity series', '{|', '|}'),   # ordre des métaux et façon de les extraire
]

# Sources hors Wikipédia : (fichier, adresse, début du passage gardé, fin du passage gardé). On garde seulement l'article.
AUTRES = [
    ('cern-alice-plomb-or.txt', 'https://home.cern/news/news/physics/alice-detects-conversion-lead-gold-lhc',
     'ALICE detects the conversion of lead into gold at the LHC Near-miss', 'piece of jewellery.'),
    ('arxiv-2411.07058-alice.txt', 'https://arxiv.org/abs/2411.07058v2', 'Proton emission in ultraperipheral', 'Submission history'),
    ('arxiv-2507.13461-marathon.txt', 'https://arxiv.org/abs/2507.13461v3', 'Scalable Chrysopoeia via', 'Full-text links'),
    ('kitco-marathon-fusion.txt', 'https://www.kitco.com/news/article/2025-07-30/cracking-alchemists-code-fusion-energy-company-looks-turn-mercury-gold',
     'Cracking the alchemist', 'over the past 12 months.'),
]
# Lignes du PDF de la prépublication Marathon (pdftotext), autour de ces mots
PDF_MARATHON = ('https://arxiv.org/pdf/2507.13461v3', ['natural abundance of 198Hg', 'banana', '7–17 years', 'fusion power plant', 'future fusion devices'])

def get(url, essais=6):
    for k in range(essais):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40).read()
        except Exception:
            if k == essais - 1: raise
            time.sleep(5 + 10 * k)


def nomFichier(langue, titre):
    t = titre.lower()
    for a, b in ((' ', '-'), ('–', '-'), ('(', ''), (')', ''), ("'", ''), ('é', 'e'), ('è', 'e')): t = t.replace(a, b)
    return f'wikipedia-{langue}-{t}.txt'


def entete(langue, page, rev):
    return (f"Source : Wikipédia ({langue}), « {page['title']} », révision {rev['revid']} du {rev['timestamp']}\n"
            f"https://{langue}.wikipedia.org/w/index.php?oldid={rev['revid']}\n"
            f"Licence : CC BY-SA 4.0 — texte téléchargé le {time.strftime('%Y-%m-%d')}\n\n")


def wikipedia(langue, titre):
    q = urllib.parse.urlencode({'action': 'query', 'format': 'json', 'prop': 'extracts|revisions', 'explaintext': 1,
                                'redirects': 1, 'titles': titre, 'rvprop': 'ids|timestamp'})
    d = json.loads(get(f'https://{langue}.wikipedia.org/w/api.php?{q}'))
    page = next(iter(d['query']['pages'].values()))
    if 'missing' in page: print('   ABSENTE :', titre); return
    rev = page['revisions'][0]
    with open(os.path.join(BRUT, nomFichier(langue, titre)), 'w') as f: f.write(entete(langue, page, rev) + page['extract'])


def wikitexte(langue, titre, debut, fin):
    q = urllib.parse.urlencode({'action': 'query', 'format': 'json', 'prop': 'revisions', 'rvprop': 'content|ids|timestamp',
                                'rvslots': 'main', 'redirects': 1, 'titles': titre})
    d = json.loads(get(f'https://{langue}.wikipedia.org/w/api.php?{q}'))
    page = next(iter(d['query']['pages'].values())); rev = page['revisions'][0]
    t = rev['slots']['main']['*']; i = t.index(debut); j = t.index(fin, i) + len(fin)
    with open(os.path.join(BRUT, nomFichier(langue, titre).replace('.txt', '-tableau.txt')), 'w') as f:
        f.write(entete(langue, page, rev).replace('texte téléchargé', 'extrait du wikitexte téléchargé') + t[i:j])


def texteHTML(h):
    h = re.sub(r'(?s)<script.*?</script>|<style.*?</style>', '', h)
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', h))).strip()


def autre(fichier, url, debut, fin):
    t = texteHTML(get(url).decode('utf8'))
    i = t.rindex(debut) if 'kitco' in url else t.index(debut); j = t.index(fin, i) + len(fin)
    with open(os.path.join(BRUT, fichier), 'w') as f:
        f.write(f"Source : {url}\n{url}\nLicence : courte citation (droits de l'éditeur) — passage de l'article téléchargé le {time.strftime('%Y-%m-%d')}\n\n" + t[i:j])


def pdfMarathon(url, mots):
    with tempfile.TemporaryDirectory() as d:
        open(os.path.join(d, 'a.pdf'), 'wb').write(get(url))
        subprocess.run(['pdftotext', os.path.join(d, 'a.pdf'), os.path.join(d, 'a.txt')], check=True)
        t = re.sub(r'\s+', ' ', open(os.path.join(d, 'a.txt')).read())
    morceaux = []
    for m in mots:
        for x in re.finditer(re.escape(m), t): morceaux.append('… ' + t[max(0, x.start() - 400):x.end() + 400] + ' …')
    with open(os.path.join(BRUT, 'arxiv-2507.13461-marathon-extraits-pdf.txt'), 'w') as f:
        f.write(f"Source : Rutkowski, Harter, Parisi, « Scalable Chrysopoeia via (n, 2n) Reactions Driven by Deuterium-Tritium Fusion Neutrons », arXiv:2507.13461v3 (prépublication)\n{url}\n"
                f"Licence : courts extraits cités — texte du PDF (pdftotext) téléchargé le {time.strftime('%Y-%m-%d')}\n\n" + '\n\n'.join(morceaux))


if __name__ == '__main__':
    os.makedirs(BRUT, exist_ok=True)
    seules = sys.argv[1:]
    for langue, titre in PAGES:
        if seules and titre not in seules: continue
        print(titre); wikipedia(langue, titre); time.sleep(1)
    for w in WIKITEXTE:
        if seules and w[1] not in seules: continue
        print(w[1], '(wikitexte)'); wikitexte(*w)
    if not seules:
        for a in AUTRES: print(a[0]); autre(*a); time.sleep(1)
        print('PDF Marathon'); pdfMarathon(*PDF_MARATHON)
