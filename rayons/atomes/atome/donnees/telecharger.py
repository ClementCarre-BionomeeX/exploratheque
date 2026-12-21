#!/usr/bin/env python3
# SPDX-License-Identifier: LGPL-3.0-or-later
"""Télécharge les sources brutes du livre « C'est quoi, un atome ? » (rayon Atomes).
usage : python3 telecharger.py [titre…]  → remplit brut/ (textes Wikipédia CC BY-SA avec numéro de révision)."""
import json, os, sys, time, urllib.parse, urllib.request

ICI = os.path.dirname(os.path.abspath(__file__))
BRUT = os.path.join(ICI, 'brut')
UA = {'User-Agent': 'Exploratheque-educatif/1.0 (static educational site)'}

# (langue, titre de page) : texte brut complet
PAGES = [
    ('en', 'Atom'),               # tout est fait d'atomes, taille ~100 pm, cheveu = un million d'atomes de carbone, noyau, électrons
    ('en', 'Atomic nucleus'),     # taille du noyau, protons et neutrons
    ('en', 'Proton'),             # charge +, masse ≈ 1836 électrons, Rutherford
    ('en', 'Neutron'),            # pas de charge, Chadwick 1932
    ('en', 'Electron'),           # charge −, Thomson 1897
    ('en', 'Atomic number'),      # nombre de protons = élément
    ('en', 'Electron shell'),     # couches : 2, 8, 18…
    ('en', 'Valence electron'),   # les électrons du dehors
    ('en', 'Octet rule'),         # huit dehors, comme un gaz noble
    ('en', 'Covalent bond'),      # partager des paires d'électrons
    ('en', 'Ion'),                # atome qui a gagné ou perdu des électrons
    ('en', 'Sand'),               # taille d'un grain de sable
    ('en', 'Hair'),               # épaisseur d'un cheveu
    ('en', 'Bacteria'),           # taille d'une bactérie
    ('en', 'DNA'),                # largeur de l'ADN
    ('en', 'Isotope'),            # même élément, neutrons différents
    ('en', 'Methane'),            # jeu des mains : CH4, gaz naturel
    ('en', 'Carbon dioxide'),     # jeu des mains : CO2, boissons gazeuses
    ('en', 'Ammonia'),            # jeu des mains : NH3
    ('en', 'Atmosphere of Earth'),  # jeu des mains : N2 et O2 dans l'air
    ('en', 'Atomic theory'),      # frise : le tube vidé d'air de Thomson, sa boule avec des grains
    ('en', 'Rutherford scattering experiments'),  # frise : la feuille d'or, les rebonds
    ('en', 'James Chadwick'),     # frise : le neutron, prix Nobel 1935
    ('en', 'Valley of stability'),  # combien de neutrons : la vallée de stabilité
    ('en', 'Neutron–proton ratio'),  # combien de neutrons : N/Z ≈ 1 pour les petits, plus pour les gros
    ('en', 'Nuclear force'),      # la « colle » du noyau
    ('en', 'Alkali metal'),       # « un seul électron dehors » : il part très facilement, réaction très forte
    ('en', 'Alkaline earth metal'),  # deux électrons dehors : réagissent, moins fort
    ('en', 'Ionization energy'),  # l'énergie qu'il faut pour arracher un électron
    ('en', 'Shielding effect'),   # défi de l'eau : les couches pleines font écran au noyau
    ('en', 'Effective nuclear charge'),  # défi de l'eau : la charge qui reste « visible » (+1, +2, +3)
    ('en', 'Alkalide'),           # « Et si… ? » : un sodium à 12 électrons (Na⁻, le sodide) existe, et donne ses électrons très facilement
    ('en', 'Carbon'),             # au milieu : le carbone partage, chaînes et squelettes (caténation)
    ('en', 'Silicon'),            # au milieu : cristal où chaque atome a 4 voisins
    ('en', 'Diamond'),            # carbone : chaque atome lié à 4 voisins
    ('en', 'Graphite'),           # carbone en feuillets
    ('en', 'Doping (semiconductor)'),  # un atome à 3 ou 5 électrons dehors : un trou ou un électron en plus
    ('en', 'Nitrogen'),           # N₂ : triple liaison
    ('en', 'Boron trifluoride'),  # BF₃ : le bore reste « affamé »
    ('en', 'Boron'),              # le bore partage (pas un métal)
    ('en', 'Boron nitride'),      # bore + azote : feuillets (graphite blanc) et forme diamant
    ('en', 'Gallium arsenide'),   # semi-conducteur III-V : LED, lasers
    ('en', 'Aluminium phosphide'),  # semi-conducteur III-V
    ('en', 'III-V compound semiconductor'),  # (redirige vers « List of semiconductor materials ») colonnes 13 et 15
    ('en', 'Halogen'),            # chlore, fluor : il leur manque un électron
    ('en', 'Magnesium'),          # défi de l'eau : très lent dans l'eau froide
    ('en', 'Aluminium'),          # défi de l'eau : protégé par sa couche d'oxyde
    ('en', 'Sodium'),             # défi de l'eau : réagit vivement
    ('en', 'Electron configuration'),  # Et après ? les étagères s, p, d, f, 2n², la règle de Madelung, les exceptions
    ('en', 'Aufbau principle'),   # Et après ? l'ordre de remplissage (n + l), 4s avant 3d
    ('fr', 'Règle de Klechkowski'),  # Et après ? la règle en français, le dessin en diagonales
]

# (langue, titre, début, longueur) : un extrait du wikitexte (les tableaux, que le texte brut perd)
WIKITEXTE = [
    # les noyaux stables (Z, N) puis les radioactifs très lents (> 10^8 ans) : le graphique « Combien de neutrons ? »
    ('en', 'List of nuclides', '===Theoretically stable nuclides===', 66990),
    # la configuration de chacun des 118 éléments : la référence du test (tests/atomes-atome-check.mjs)
    # l'énergie pour arracher les électrons un par un (kJ/mol) : le graphique du défi de l'eau (Na, Mg, Al)
    ('en', 'Molar ionization energies of the elements', '{|', 12000),
    # l'énergie pour arracher l'électron en trop d'un sodium à 12 électrons (affinité électronique, kJ/mol) : « Et si… ? »
    ('en', 'Electron affinity (data page)', '|11||Na||[[Sodium]]', 700),
    ('en', 'Electron configurations of the elements (data page)', 'This page shows', 200000),
]

def get(url, essais=6):
    for k in range(essais):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40).read()
        except Exception:
            if k == essais - 1: raise
            time.sleep(5 + 10 * k)

def nomFichier(langue, titre):
    return f"wikipedia-{langue}-{titre.lower().replace(' ', '-').replace('–', '-').replace('(', '').replace(')', '').replace(chr(39), '').replace('é', 'e').replace('è', 'e')}.txt"

def entete(langue, page, rev, quoi='texte'):
    return (f"Source : Wikipédia ({langue}), « {page['title']} », révision {rev['revid']} du {rev['timestamp']}\n"
            f"https://{langue}.wikipedia.org/w/index.php?oldid={rev['revid']}\n"
            f"Licence : CC BY-SA 4.0 — {quoi} téléchargé le {time.strftime('%Y-%m-%d')}\n\n")

def wikipedia(langue, titre):
    q = urllib.parse.urlencode({'action': 'query', 'format': 'json', 'prop': 'extracts|revisions', 'explaintext': 1,
                                'redirects': 1, 'titles': titre, 'rvprop': 'ids|timestamp'})
    d = json.loads(get(f'https://{langue}.wikipedia.org/w/api.php?{q}'))
    page = next(iter(d['query']['pages'].values()))
    if 'missing' in page: print('   ABSENTE :', titre); return
    rev = page['revisions'][0]
    with open(os.path.join(BRUT, nomFichier(langue, titre)), 'w') as f: f.write(entete(langue, page, rev) + page['extract'])

def wikitexte(langue, titre, debut, longueur):
    q = urllib.parse.urlencode({'action': 'query', 'format': 'json', 'prop': 'revisions', 'rvprop': 'content|ids|timestamp',
                                'rvslots': 'main', 'redirects': 1, 'titles': titre})
    d = json.loads(get(f'https://{langue}.wikipedia.org/w/api.php?{q}'))
    page = next(iter(d['query']['pages'].values())); rev = page['revisions'][0]
    t = rev['slots']['main']['*']; i = t.index(debut)
    with open(os.path.join(BRUT, nomFichier(langue, titre).replace('.txt', '-extrait.txt')), 'w') as f:
        f.write(entete(langue, page, rev, 'extrait du wikitexte') + t[i:i + longueur])

# l'article où le sodide a été obtenu en cristal (1974) : métadonnées Crossref (CC0), écrites à la main dans
# brut/crossref-10.1021-ja00809a060.txt depuis https://api.crossref.org/works/10.1021/ja00809a060

if __name__ == '__main__':
    os.makedirs(BRUT, exist_ok=True)
    seules = sys.argv[1:]
    for langue, titre in PAGES:
        if seules and titre not in seules: continue
        print(titre); wikipedia(langue, titre); time.sleep(1)
    for w in WIKITEXTE:
        if seules and w[1] not in seules: continue
        print(w[1], '(wikitexte)')
        try: wikitexte(*w)
        except ValueError: print('   début introuvable :', w[2])
