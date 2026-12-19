#!/usr/bin/env python3
# SPDX-License-Identifier: LGPL-3.0-or-later
"""Télécharge les sources brutes du livre « La lumière et les couleurs » (rayon Atomes).
usage : python3 telecharger.py [titre…]  → remplit brut/ (textes Wikipédia CC BY-SA avec numéro de révision)."""
import json, os, sys, time, urllib.parse, urllib.request

ICI = os.path.dirname(os.path.abspath(__file__))
BRUT = os.path.join(ICI, 'brut')
UA = {'User-Agent': 'Exploratheque-educatif/1.0 (static educational site)'}

PAGES = [
    ('en', 'Visible spectrum'),          # 380-750 nm, les bandes de couleurs, Newton et ses 7 couleurs
    ('en', 'Dispersion (optics)'),       # le prisme sépare les couleurs
    ('en', 'Opticks'),                   # Newton, le prisme, la lumière blanche = toutes les couleurs
    ('en', 'Rainbow'),                   # gouttes, rouge dehors, violet dedans
    ('en', 'Rayleigh scattering'),       # pourquoi le ciel est bleu
    ('en', 'Diffuse sky radiation'),     # ciel bleu, couchers de soleil
    ('en', 'Color'),                     # les objets absorbent et renvoient
    ('en', 'Additive color'),            # rouge + vert + bleu = blanc
    ('en', 'Subtractive color'),         # peintures et encres
    ('en', 'RGB color model'),           # écrans
    ('en', 'Photon'),                    # énergie et couleur
    ('en', 'Electromagnetic spectrum'),  # ultraviolet, infrarouge
    ('en', 'Light-emitting diode'),      # couleur = matériau (bande interdite)
    ('en', 'Photodiode'),
    ('en', 'Photoresistor'),
    ('en', 'Flame test'),                # chaque atome sa couleur
    ('en', 'Bioluminescence'),
    ('en', 'Structural coloration'),
    ('en', 'Morpho (genus)'),
    ('en', 'Chlorophyll'),               # la feuille garde le rouge et le bleu, renvoie le vert
]

# Extraits de wikitexte (tableaux que le texte brut supprime) : (langue, titre, début, fin)
WIKITEXTE = [
    ('en', 'Template:Spectral colors simple table', '{|', '\n|}'),           # bandes de couleurs, nm, énergie (eV)
    ('en', 'Light-emitting diode', '{| class="wikitable" border="1"', '|}'),  # couleur, nm, tension, matériau
    ('en', 'Flame test', '{| class="wikitable"', '|}'),                       # couleur de flamme de chaque élément
]


def get(url, essais=6):
    for k in range(essais):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40).read()
        except Exception:
            if k == essais - 1: raise
            time.sleep(5 + 10 * k)


def nomFichier(langue, titre):
    t = titre.lower()
    for a, b in (('template:', 'modele-'), (' ', '-'), ('–', '-'), ('(', ''), (')', ''), ("'", ''), ('é', 'e'), ('è', 'e')): t = t.replace(a, b)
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


if __name__ == '__main__':
    os.makedirs(BRUT, exist_ok=True)
    seules = sys.argv[1:]
    for langue, titre in PAGES:
        if seules and titre not in seules: continue
        print(titre); wikipedia(langue, titre); time.sleep(1)
    for w in WIKITEXTE:
        if seules and w[1] not in seules: continue
        print(w[1], '(wikitexte)'); wikitexte(*w); time.sleep(1)
