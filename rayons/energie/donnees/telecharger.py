#!/usr/bin/env python3
# SPDX-License-Identifier: LGPL-3.0-or-later
"""Télécharge les sources brutes du rayon ⚡ L'énergie.
usage : python3 telecharger.py [titre…]  → remplit brut/ (textes Wikipédia CC BY-SA avec numéro de révision).
Copié de rayons/robots/cerveau/donnees/telecharger.py (appels espacés, nouvel essai après « too many requests »).
Un fichier déjà présent n'est pas retéléchargé (sauf si on donne son titre)."""
import json, os, sys, time, urllib.error, urllib.parse, urllib.request

ICI = os.path.dirname(os.path.abspath(__file__))
BRUT = os.path.join(ICI, 'brut')
UA = {'User-Agent': 'Exploratheque-educatif/1.0 (static educational site)'}
PAUSE = 4  # secondes entre deux appels

PAGES = [
    ('en', 'Energy'), ('fr', 'Énergie (physique)'),
    ('en', 'Joule'), ('en', 'Orders of magnitude (energy)'), ('en', 'Orders of magnitude (power)'),
    ('en', 'Conservation of energy'), ('en', 'Kinetic energy'), ('en', 'Potential energy'), ('en', 'Standard gravity'),
    ('en', 'Watt'), ('en', 'Kilowatt-hour'), ('en', 'Calorie'), ('en', 'Food energy'), ('en', 'Electronvolt'), ('en', 'Mole (unit)'),
    ('en', 'Energy conversion efficiency'), ('en', 'Incandescent light bulb'), ('en', 'LED lamp'), ('en', 'Electric motor'),
    ('en', 'Muscle'), ('en', 'Photosynthesis'), ('en', 'Photosynthetic efficiency'), ('en', 'Solar cell efficiency'), ('en', 'Kettle'),
    ('en', 'Specific heat capacity'), ('en', 'Sun'), ('en', 'Solar irradiance'),
    ('en', 'World energy supply and consumption'), ('en', 'Wind power'), ('en', 'Hydroelectricity'), ('en', 'Nuclear power'), ('en', 'Fossil fuel'), ('en', 'Solar power'),
    ('en', 'Laws of thermodynamics'), ('en', 'First law of thermodynamics'), ('en', 'Second law of thermodynamics'), ('en', 'Third law of thermodynamics'),
    ('en', 'Entropy'), ('en', 'Entropy (statistical thermodynamics)'), ('en', 'Microstate (statistical mechanics)'), ('en', 'Heat engine'), ('en', 'Carnot heat engine'),
    ('en', 'Nicolas Léonard Sadi Carnot'), ('en', 'Kelvin'), ('en', 'Absolute zero'), ('en', 'Arrow of time'), ('en', 'Entropy and life'),
    ('en', 'James Prescott Joule'), ('en', 'Perpetual motion'), ('en', 'Ludwig Boltzmann'), ('en', 'Heat'), ('en', 'Pendulum'), ('en', 'Basal metabolic rate'),
    ('en', 'Electric battery'), ('en', 'Lithium-ion battery'), ('en', 'Steam engine'), ('en', 'Thermodynamic temperature'),
]

def get(url, essais=8):
    for k in range(essais):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40).read()
        except urllib.error.HTTPError as e:
            if k == essais - 1 or e.code not in (429, 500, 502, 503, 504): raise
            attente = int(e.headers.get('Retry-After') or 0) or (15 + 20 * k)
            print(f'   refus {e.code} : on attend {attente} s'); time.sleep(attente)
        except Exception:
            if k == essais - 1: raise
            time.sleep(10 + 15 * k)

def nomFichier(langue, titre):
    t = titre.lower().replace(' ', '-').replace('–', '-').replace('(', '').replace(')', '').replace(chr(39), '')
    for a, b in (('é', 'e'), ('è', 'e'), ('ê', 'e'), ('à', 'a'), ('ç', 'c'), ('ô', 'o'), ('ó', 'o')): t = t.replace(a, b)
    return f"wikipedia-{langue}-{t}.txt"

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

# Les tableaux (ordres de grandeur, rendements) disparaissent du texte brut : pour ces pages on garde aussi le wikitexte.
WIKITEXTE = [('en', 'Orders of magnitude (energy)'), ('en', 'Orders of magnitude (power)'), ('en', 'Energy conversion efficiency'),
             ('en', 'World energy supply and consumption'), ('en', 'Food energy')]

def wikitexte(langue, titre):
    q = urllib.parse.urlencode({'action': 'query', 'format': 'json', 'prop': 'revisions', 'redirects': 1, 'titles': titre,
                                'rvprop': 'ids|timestamp|content', 'rvslots': 'main'})
    d = json.loads(get(f'https://{langue}.wikipedia.org/w/api.php?{q}'))
    page = next(iter(d['query']['pages'].values()))
    rev = page['revisions'][0]
    nom = nomFichier(langue, titre).replace('.txt', '-wikitexte.txt')
    with open(os.path.join(BRUT, nom), 'w') as f: f.write(entete(langue, page, rev, 'wikitexte') + rev['slots']['main']['*'])

if __name__ == '__main__':
    os.makedirs(BRUT, exist_ok=True)
    seules = sys.argv[1:]
    for langue, titre in PAGES:
        if seules and titre not in seules: continue
        if not seules and os.path.exists(os.path.join(BRUT, nomFichier(langue, titre))): continue
        print(titre, flush=True)
        try: wikipedia(langue, titre)
        except Exception as e: print('   ÉCHEC :', e)
        time.sleep(PAUSE)
    for langue, titre in WIKITEXTE:
        nom = nomFichier(langue, titre).replace('.txt', '-wikitexte.txt')
        if seules and titre not in seules: continue
        if not seules and os.path.exists(os.path.join(BRUT, nom)): continue
        print(titre, '(wikitexte)', flush=True)
        try: wikitexte(langue, titre)
        except Exception as e: print('   ÉCHEC :', e)
        time.sleep(PAUSE)
