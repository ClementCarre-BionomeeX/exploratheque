#!/usr/bin/env python3
# SPDX-License-Identifier: LGPL-3.0-or-later
"""Télécharge les sources brutes du livre « La forme des dés » (rayon Probabilités).
usage : python3 telecharger.py [titre…]  → remplit brut/ (textes Wikipédia CC BY-SA avec numéro de révision)."""
import json, os, sys, time, unicodedata, urllib.parse, urllib.request

ICI = os.path.dirname(os.path.abspath(__file__))
BRUT = os.path.join(ICI, 'brut')
UA = {'User-Agent': 'Exploratheque-educatif/1.0 (static educational site)'}

PAGES = [
    ('fr', 'Solide de Platon'),          # les 5 solides, angles autour d'un sommet, Euclide
    ('en', 'Platonic solid'),            # idem, « exactly five », preuve par les angles
    ('fr', 'Dé'),                        # les dés courants
    ('en', 'Dice'),                      # dés à faces identiques, D10, D30, dés longs
    ('fr', 'Trapézoèdre'),
    ('en', 'Trapezohedron'),             # le D10 = trapézoèdre pentagonal
    ('fr', 'Bipyramide'),
    ('en', 'Bipyramid'),                 # 2n faces triangulaires, isoèdre
    ('fr', 'Triacontaèdre rhombique'),
    ('en', 'Rhombic triacontahedron'),   # 30 losanges, D30
    ('en', 'Isohedral figure'),          # faces toutes pareilles : dés honnêtes
    ('en', 'Euler characteristic'),      # V − E + F = 2
    ('en', 'Prism (geometry)'),          # prismes (dés longs)
]

def get(url, essais=6):
    for k in range(essais):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40).read()
        except Exception:
            if k == essais - 1: raise
            time.sleep(5 + 10 * k)

def nomFichier(langue, titre):
    t = unicodedata.normalize('NFKD', titre.lower()).encode('ascii', 'ignore').decode()
    t = ''.join(c if c.isalnum() else '-' for c in t).strip('-')
    while '--' in t: t = t.replace('--', '-')
    return f"wikipedia-{langue}-{t}.txt"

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

if __name__ == '__main__':
    os.makedirs(BRUT, exist_ok=True)
    seules = sys.argv[1:]
    for langue, titre in PAGES:
        if seules and titre not in seules: continue
        print(titre); wikipedia(langue, titre); time.sleep(1)
