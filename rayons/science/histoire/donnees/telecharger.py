#!/usr/bin/env python3
"""Télécharge les sources brutes de la planche Histoire (rayon « Faire de la science ») : textes Wikipédia complets
avec leur numéro de révision exact (CC BY-SA 4.0).
usage : python3 telecharger.py [titre…]   → remplit brut/ (une page déjà là n'est pas retéléchargée, sauf si on la nomme)."""
import json, os, sys, time, urllib.parse, urllib.request

ICI = os.path.dirname(os.path.abspath(__file__))
BRUT = os.path.join(ICI, 'brut')
UA = {'User-Agent': 'Exploratheque-educatif/1.0 (static educational site)'}

PAGES = [
    # Les pierres tombées du ciel (météorites, L'Aigle 1803)
    ('en', "L'Aigle (meteorite)"), ('fr', "Météorite de L'Aigle"), ('en', 'Jean-Baptiste Biot'), ('en', 'Ernst Chladni'), ('en', 'Meteorite'),
    # Wegener et la dérive des continents
    ('en', 'Alfred Wegener'), ('en', 'Continental drift'), ('en', 'Plate tectonics'), ('fr', 'Dérive des continents'),
    # Pluton
    ('en', 'Pluto'), ('en', 'IAU definition of planet'), ('fr', 'Pluton (planète naine)'), ('en', 'Eris (dwarf planet)'),
    # Phlogistique, éther, âge de la Terre
    ('en', 'Phlogiston theory'), ('en', 'Antoine Lavoisier'), ('en', 'Luminiferous aether'), ('en', 'Michelson–Morley experiment'),
    ('en', 'Age of Earth'),
    # Pasteur et la génération spontanée
    ('en', 'Spontaneous generation'), ('en', 'Louis Pasteur'), ('fr', 'Génération spontanée'), ('en', 'Francesco Redi'),
    # Neptune
    ('en', 'Discovery of Neptune'), ('en', 'Urbain Le Verrier'), ('en', 'Johann Gottfried Galle'), ('fr', 'Découverte de Neptune'),
    # Ulcères et Helicobacter pylori
    ('en', 'Barry Marshall'), ('en', 'Robin Warren'), ('en', 'Helicobacter pylori'), ('en', 'Peptic ulcer disease'),
    # Comment être sûr ?
    ('en', 'Reproducibility'), ('en', 'Replication crisis'), ('en', 'Scholarly peer review'), ('en', 'Falsifiability'),
    ('en', 'Eddington experiment'), ('en', 'Spherical Earth'), ('en', 'Eratosthenes'), ('en', 'Argument from authority'),
    ('en', 'Appeal to nature'), ('en', 'Anecdotal evidence'), ('en', 'Scientific method'), ('fr', 'Évaluation par les pairs'),
    ('en', 'Weather forecasting'), ('en', 'Cold fusion'),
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
    for a, b in ((' ', '-'), ('–', '-'), ('(', ''), (')', ''), ("'", ''), ('é', 'e'), ('è', 'e'), ('É', 'e')): t = t.replace(a, b)
    return f'wikipedia-{langue}-{t}.txt'

def wikipedia(langue, titre):
    q = urllib.parse.urlencode({'action': 'query', 'format': 'json', 'prop': 'extracts|revisions', 'explaintext': 1,
                                'redirects': 1, 'titles': titre, 'rvprop': 'ids|timestamp'})
    d = json.loads(get(f'https://{langue}.wikipedia.org/w/api.php?{q}'))
    page = next(iter(d['query']['pages'].values()))
    if 'missing' in page: print('   ABSENTE :', titre); return
    rev = page['revisions'][0]
    entete = (f"Source : Wikipédia ({langue}), « {page['title']} », révision {rev['revid']} du {rev['timestamp']}\n"
              f"https://{langue}.wikipedia.org/w/index.php?oldid={rev['revid']}\n"
              f"Licence : CC BY-SA 4.0 — texte téléchargé le {time.strftime('%Y-%m-%d')}\n\n")
    with open(os.path.join(BRUT, nomFichier(langue, titre)), 'w') as f: f.write(entete + page['extract'])

# Extraits de wikitexte (tableaux absents du texte brut) : (langue, titre, début, longueur)
WIKITEXTE = []

def wikitexte(langue, titre, debut, longueur):
    q = urllib.parse.urlencode({'action': 'query', 'format': 'json', 'prop': 'revisions', 'rvprop': 'content|ids|timestamp',
                                'rvslots': 'main', 'titles': titre})
    d = json.loads(get(f'https://{langue}.wikipedia.org/w/api.php?{q}'))
    page = next(iter(d['query']['pages'].values())); rev = page['revisions'][0]
    t = rev['slots']['main']['*']; i = t.index(debut)
    with open(os.path.join(BRUT, nomFichier(langue, titre).replace('.txt', '-wikitexte.txt')), 'w') as f:
        f.write(f"Source : Wikipédia ({langue}), « {page['title']} », révision {rev['revid']} du {rev['timestamp']}\n"
                f"https://{langue}.wikipedia.org/w/index.php?oldid={rev['revid']}\n"
                f"Licence : CC BY-SA 4.0 — extrait du wikitexte téléchargé le {time.strftime('%Y-%m-%d')}\n\n" + t[i:i + longueur])

if __name__ == '__main__':
    os.makedirs(BRUT, exist_ok=True)
    seules = sys.argv[1:]
    for langue, titre in PAGES:
        if seules and titre not in seules: continue
        if not seules and os.path.exists(os.path.join(BRUT, nomFichier(langue, titre))): continue
        print(titre); wikipedia(langue, titre); time.sleep(1)
    for w in WIKITEXTE:
        if seules and w[1] not in seules: continue
        print(w[1], '(wikitexte)'); wikitexte(*w)
