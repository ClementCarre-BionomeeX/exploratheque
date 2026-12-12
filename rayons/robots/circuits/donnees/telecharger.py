#!/usr/bin/env python3
"""Télécharge les sources brutes de la planche « L'électricité » (rayon Les robots).
usage : python3 telecharger.py [titre…]  → remplit brut/ (textes Wikipédia CC BY-SA avec numéro de révision).
Les appels sont espacés (PAUSE secondes) et réessayés avec une attente croissante quand Wikipédia répond
« too many requests » (code 429) : c'est ce qui était arrivé le 11/12 au soir."""
import json, os, sys, time, urllib.error, urllib.parse, urllib.request

ICI = os.path.dirname(os.path.abspath(__file__))
BRUT = os.path.join(ICI, 'brut')
UA = {'User-Agent': 'Exploratheque-educatif/1.0 (static educational site)'}
PAUSE = 6  # secondes entre deux pages

PAGES = [
    ('en', 'Electricity'),                     # l'ambre, Thalès, le mot « électricité »
    ('en', 'Electric current'),                # sens conventionnel, électrons dans l'autre sens, ampère
    ('en', 'Drift velocity'),                  # les électrons avancent lentement
    ('en', 'Voltage'),                         # la tension
    ('en', 'Ohm\'s law'),                      # U = R × I, Georg Ohm 1827
    ('en', 'Voltaic pile'),                    # Volta, 1800
    ('en', 'Static electricity'),              # ballon et cheveux
    ('en', 'Electrical conductor'),
    ('en', 'Insulator (electricity)'),
    ('en', 'Mains electricity by country'),    # 230 V en France
    ('en', 'AA battery'),                      # 1,5 V
    ('en', 'Nine-volt battery'),               # 9 V
    ('fr', 'Pile électrique'),                 # 1,5 V, 4,5 V (3 éléments), 9 V (6 éléments)
    ('en', 'Light-emitting diode'),            # couleurs, tension de seuil
    ('en', 'LED circuit'),                     # résistance de protection, 20 mA
    ('en', 'Electronic color code'),           # le code des couleurs des résistances
    ('en', 'Short circuit'),
    ('en', 'Lithium-ion battery'),             # chauffe
    ('en', 'Electric eel'),                    # un poisson électrique
    ('en', 'Series and parallel circuits'),
    ('en', 'Multimeter'),
    ('en', 'Breadboard'),
    ('en', 'Switch'),                          # interrupteurs, va-et-vient
    ('en', 'Multiway switching'),
    ('en', 'Incandescent light bulb'),
    ('en', 'Circuit diagram'),
    ('en', 'Electron'),
    ('en', 'Diode'),                           # seuil d'environ 0,7 V
    ('en', 'Volt'),
    ('en', 'Ampere'),
    ('en', 'Ohm'),
]

def get(url, essais=8):
    for k in range(essais):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40).read()
        except urllib.error.HTTPError as e:
            if k == essais - 1: raise
            attente = int(e.headers.get('Retry-After') or 0) or (20 * (k + 1) if e.code == 429 else 5 + 5 * k)
            print(f'   HTTP {e.code}, on attend {attente} s'); time.sleep(attente)
        except Exception:
            if k == essais - 1: raise
            time.sleep(5 + 10 * k)

def nomFichier(langue, titre):
    t = titre.lower().replace(' ', '-').replace('–', '-').replace('(', '').replace(')', '').replace(chr(39), '').replace('é', 'e')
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

# Extraits de wikitexte (tableaux que le texte brut supprime) : (langue, titre, début, longueur)
WIKITEXTE = [
    ('en', 'Light-emitting diode', '!Voltage (V)', 3200),   # le tableau des couleurs de LED et de leur tension
]

def wikitexte(langue, titre, debut, longueur):
    q = urllib.parse.urlencode({'action': 'query', 'format': 'json', 'prop': 'revisions', 'rvprop': 'content|ids|timestamp',
                                'rvslots': 'main', 'redirects': 1, 'titles': titre})
    d = json.loads(get(f'https://{langue}.wikipedia.org/w/api.php?{q}'))
    page = next(iter(d['query']['pages'].values())); rev = page['revisions'][0]
    t = rev['slots']['main']['*']; i = t.index(debut)
    with open(os.path.join(BRUT, nomFichier(langue, titre).replace('.txt', '-extrait.txt')), 'w') as f:
        f.write(entete(langue, page, rev, 'extrait du wikitexte') + t[i:i + longueur])

if __name__ == '__main__':
    os.makedirs(BRUT, exist_ok=True)
    seules = sys.argv[1:]
    for langue, titre in PAGES:
        if seules and titre not in seules: continue
        if not seules and os.path.exists(os.path.join(BRUT, nomFichier(langue, titre))): continue  # déjà là : on ne redemande pas
        print(titre)
        try: wikipedia(langue, titre)
        except Exception as e: print('   ÉCHEC :', e)
        time.sleep(PAUSE)
    for w in WIKITEXTE:
        if seules and w[1] not in seules: continue
        if not seules and os.path.exists(os.path.join(BRUT, nomFichier(w[0], w[1]).replace('.txt', '-extrait.txt'))): continue
        print(w[1], '(wikitexte)')
        try: wikitexte(*w)
        except Exception as e: print('   ÉCHEC :', e)
        time.sleep(PAUSE)
