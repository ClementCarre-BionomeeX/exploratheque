#!/usr/bin/env python3
# SPDX-License-Identifier: LGPL-3.0-or-later
"""Télécharge les sources brutes du livre « Vrai ou utile ? » (rayon Faire de la science, planche « Mesurer et modéliser »).
usage : python3 telecharger.py [titre…]  → remplit brut/ (textes Wikipédia CC BY-SA avec numéro de révision).
Le livre réutilise aussi les sources de ../../modeles/donnees/brut (citation de George Box, modèles de l'atome, règle de Naismith)."""
import json, os, sys, time, urllib.parse, urllib.request

ICI = os.path.dirname(os.path.abspath(__file__))
BRUT = os.path.join(ICI, 'brut')
UA = {'User-Agent': 'Exploratheque-educatif/1.0 (static educational site)'}

PAGES = [
    ('en', 'Figure of the Earth'),                              # Terre plate pour les petites surfaces, rayons, 21 km, poire 45 m
    ('en', 'Horizon'),                                          # distance de l'horizon, le bateau à demi caché
    ('en', 'World Geodetic System'),                            # WGS 84 : la Terre aplatie du GPS, GM
    ('en', 'Classical mechanics'),                              # Newton suffit loin de la vitesse de la lumière
    ('fr', 'Mécanique newtonienne'),                            # « tout en étant plus simple, … très voisins »
    ('en', 'Time dilation'),                                    # une horloge qui file prend du retard
    ('en', 'Error analysis for the Global Positioning System'), # −7,2 / +45,8 / 38,6 µs par jour, 11,4 km par jour
    ('en', 'Global Positioning System'),                        # 38 µs, orbite de 26 600 km
    ('en', 'Speed of light'),                                   # c = 299 792 458 m/s
    ('en', 'Cruise (aeronautics)'),                             # avion de ligne 830-900 km/h
    ('en', 'International Space Station'),                      # 28 200 km/h
    ('en', 'Escape velocity'),                                  # 40 270 km/h
    ('en', 'Parker Solar Probe'),                               # 690 000 km/h
    ('en', 'Large Hadron Collider'),                            # facteur de Lorentz 6 930
    ('fr', 'Test de flamme'),                                   # couleur des flammes = « sauts » d'électrons
    ('en', 'Flame test'),
]

def get(url, essais=8):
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

def wikipedia(langue, titre):
    q = urllib.parse.urlencode({'action': 'query', 'format': 'json', 'prop': 'extracts|revisions', 'explaintext': 1,
                                'redirects': 1, 'titles': titre, 'rvprop': 'ids|timestamp'})
    d = json.loads(get(f'https://{langue}.wikipedia.org/w/api.php?{q}'))
    page = next(iter(d['query']['pages'].values()))
    if 'missing' in page: print('   ABSENTE :', titre); return
    rev = page['revisions'][0]
    with open(os.path.join(BRUT, nomFichier(langue, titre)), 'w') as f:
        f.write(f"Source : Wikipédia ({langue}), « {page['title']} », révision {rev['revid']} du {rev['timestamp']}\n"
                f"https://{langue}.wikipedia.org/w/index.php?oldid={rev['revid']}\n"
                f"Licence : CC BY-SA 4.0 — texte téléchargé le {time.strftime('%Y-%m-%d')}\n\n" + page['extract'])

if __name__ == '__main__':
    os.makedirs(BRUT, exist_ok=True)
    seules = sys.argv[1:]
    for langue, titre in PAGES:
        if seules and titre not in seules: continue
        print(titre); wikipedia(langue, titre); time.sleep(1)
