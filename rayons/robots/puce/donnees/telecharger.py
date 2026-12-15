#!/usr/bin/env python3
"""Télécharge les sources brutes de la planche « Dans la puce : les semi-conducteurs » (rayon Les robots).
usage : python3 telecharger.py [titre…]  → remplit brut/ (textes Wikipédia CC BY-SA avec numéro de révision).
Les appels sont espacés (PAUSE secondes) et réessayés avec une attente croissante quand Wikipédia répond
« too many requests » (code 429) : c'est ce qui était arrivé le 11/12 au soir."""
import json, os, sys, time, urllib.error, urllib.parse, urllib.request

ICI = os.path.dirname(os.path.abspath(__file__))
BRUT = os.path.join(ICI, 'brut')
UA = {'User-Agent': 'Exploratheque-educatif/1.0 (static educational site)'}
PAUSE = 6  # secondes entre deux pages

PAGES = [
    ('en', 'Semiconductor'),                   # entre conducteur et isolant, la chaleur libère des électrons
    ('en', 'Silicon'),                         # groupe 14, 4 électrons de valence, structure du diamant, sable
    ('en', 'Intrinsic semiconductor'),         # silicium pur
    ('en', 'Extrinsic semiconductor'),         # dopage N et P
    ('en', 'Doping (semiconductor)'),          # phosphore, bore, ordres de grandeur du dopage
    ('en', 'Electron hole'),                   # le trou
    ('en', 'P–n junction'),                    # la jonction
    ('en', 'Depletion region'),                # la zone vide
    ('en', 'Diode'),                           # seuil du silicium
    ('en', 'Light-emitting diode'),            # recombinaison, couleur selon le matériau
    ('en', 'Photodiode'),                      # la lumière libère des charges
    ('en', 'Photoresistor'),
    ('en', 'Solar cell'),
    ('en', 'Transistor'),                      # 1947, interrupteur et amplificateur
    ('en', 'Bipolar junction transistor'),     # NPN
    ('en', 'MOSFET'),                          # le transistor des puces
    ('en', 'Transistor count'),                # des milliards
    ('en', 'Integrated circuit'),
    ('en', 'Wafer (electronics)'),             # la galette
    ('en', 'Photolithography'),
    ('en', 'Czochralski method'),              # le gros cristal
    ('en', 'Monocrystalline silicon'),         # pureté
    ('en', 'Diamond cubic'),                   # structure du silicium
    ('en', 'Band gap'),
    ('en', 'Semiconductor device fabrication'),# salles blanches
    ('fr', 'Semi-conducteur'),
    ('fr', 'Dopage (semi-conducteur)'),
    ('en', 'Electron mobility'),               # les électrons vont plus vite que les trous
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
    t = titre.lower().replace(' ', '-').replace('–', '-').replace('(', '').replace(')', '').replace(chr(39), '').replace('é', 'e').replace('–', '-')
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
    ('en', 'Light-emitting diode', '!Voltage (V)', 3200),   # le tableau des couleurs de LED et de leurs matériaux
    ('en', 'Diode', '{| class="wikitable"\n|+Forward threshold', 700),  # le seuil d'une diode au silicium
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
