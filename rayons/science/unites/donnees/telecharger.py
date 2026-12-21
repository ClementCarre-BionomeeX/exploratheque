#!/usr/bin/env python3
# SPDX-License-Identifier: LGPL-3.0-or-later
"""Télécharge les sources brutes du livre « Le Système international : les unités du monde » (rayon Faire de la science).
usage : python3 telecharger.py [titre…]  → remplit brut/ :
  - textes Wikipédia (CC BY-SA 4.0) avec numéro de révision ;
  - la Brochure du SI du BIPM (9e édition, CC BY 4.0), en anglais, convertie en texte par pdftotext."""
import json, os, subprocess, sys, tempfile, time, urllib.parse, urllib.request

ICI = os.path.dirname(os.path.abspath(__file__))
BRUT = os.path.join(ICI, 'brut')
UA = {'User-Agent': 'Exploratheque-educatif/1.0 (static educational site)'}

PAGES = [
    ('en', 'International System of Units'),   # l'histoire, les 7 unités de base, les unités dérivées
    ('en', '2019 revision of the SI'),          # la redéfinition de 2019, le Grand K à la retraite
    ('en', 'Metric prefix'),                    # les préfixes, ronna et quetta (2022)
    ('en', 'History of the metre'),             # Delambre et Méchain, le quart de méridien
    ('en', 'Metre Convention'),                 # 1875
    ('en', 'International Prototype of the Kilogram'),  # le Grand K
    ('en', 'Units of measurement in France before the French Revolution'),  # pied du roi, livre, aune
    ('en', 'Mars Climate Orbiter'),             # livres-force et newtons
    ('en', 'Second'), ('en', 'Ampere'), ('en', 'Kelvin'), ('en', 'Mole (unit)'), ('en', 'Candela'),
    ('en', 'Newton (unit)'), ('en', 'Joule'), ('en', 'Watt'), ('en', 'Volt'), ('en', 'Ohm'), ('en', 'Hertz'),
    ('en', 'Pascal (unit)'), ('en', 'Celsius'),
    ('en', 'Inch'), ('en', 'Mile'), ('en', 'Horsepower'), ('en', 'Calorie'), ('en', 'Knot (unit)'),
    ('en', 'Light-year'), ('en', 'Pound (mass)'), ('en', 'Kilowatt-hour'), ('en', 'Display size'),
    ('fr', 'Système international d\'unités'),
    ('fr', 'Unités de mesure de l\'Ancien Régime'),
    ('fr', 'Mètre'),
    # tailles pour l'échelle des préfixes
    ('en', 'Atom'), ('en', 'Hair'), ('en', 'Sand'), ('en', 'Red blood cell'), ('en', 'Eiffel Tower'),
    ('en', 'Mount Everest'), ('en', 'Earth'), ('en', 'Speed of light'), ('en', 'LED circuit'),
]

BIPM = [  # (fichier, adresse, langue)
    ('bipm-brochure-si-9-en.txt', 'https://www.bipm.org/documents/20126/41483022/SI-Brochure-9-EN.pdf', 'anglais'),
]

def get(url, essais=6):
    for k in range(essais):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read()
        except Exception:
            if k == essais - 1: raise
            time.sleep(5 + 10 * k)

def nomFichier(langue, titre):
    t = titre.lower()
    for a, b in ((' ', '-'), ('–', '-'), ('(', ''), (')', ''), ("'", '-'), ('é', 'e'), ('è', 'e'), ('ê', 'e')): t = t.replace(a, b)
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

def bipm(fichier, url, langue):
    with tempfile.TemporaryDirectory() as t:
        pdf = os.path.join(t, 'b.pdf')
        open(pdf, 'wb').write(get(url))
        texte = subprocess.run(['pdftotext', '-enc', 'UTF-8', pdf, '-'], capture_output=True, text=True, check=True).stdout
        info = subprocess.run(['pdfinfo', pdf], capture_output=True, text=True).stdout
    titre = next((l.split(':', 1)[1].strip() for l in info.splitlines() if l.startswith('Title:')), 'SI Brochure')
    with open(os.path.join(BRUT, fichier), 'w') as f:
        f.write(f"Source : BIPM, « Le Système international d'unités (SI) », Brochure du SI, 9e édition ({titre}), en {langue}\n{url}\n"
                f"Licence : CC BY 4.0 (Bureau international des poids et mesures) — PDF converti en texte par pdftotext le {time.strftime('%Y-%m-%d')}\n\n" + texte)

if __name__ == '__main__':
    os.makedirs(BRUT, exist_ok=True)
    seules = sys.argv[1:]
    for langue, titre in PAGES:
        if seules and titre not in seules: continue
        print(langue, titre); wikipedia(langue, titre); time.sleep(1)
    for fichier, url, langue in BIPM:
        if seules and fichier not in seules: continue
        print(fichier); bipm(fichier, url, langue)
