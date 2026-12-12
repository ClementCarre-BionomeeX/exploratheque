#!/usr/bin/env python3
"""Télécharge les sources brutes des planches « 👁️ Sentir » et « 🤖 Le cerveau du robot » (rayon Les robots).
usage : python3 telecharger.py [titre…]  → remplit brut/ (textes Wikipédia CC BY-SA avec numéro de révision).
Copié de rayons/science/modeles/donnees/telecharger.py, avec des appels espacés : le 11/12 au soir, l'API
répondait « too many requests ». On attend PAUSE secondes entre deux pages, et en cas de refus (429, 503)
on attend ce que dit « Retry-After » (ou de plus en plus longtemps) avant de réessayer.
Un fichier déjà présent n'est pas retéléchargé (sauf si on donne son titre)."""
import json, os, sys, time, urllib.error, urllib.parse, urllib.request

ICI = os.path.dirname(os.path.abspath(__file__))
BRUT = os.path.join(ICI, 'brut')
UA = {'User-Agent': 'Exploratheque-educatif/1.0 (static educational site)'}
PAUSE = 4  # secondes entre deux appels

PAGES = [
    ('en', 'Speed of sound'),              # 343 m/s dans l'air à 20 °C
    ('fr', 'Vitesse du son'),
    ('en', 'Ultrasound'),                  # au-dessus de 20 kHz, on n'entend plus
    ('en', 'Animal echolocation'),         # chauves-souris, dauphins
    ('en', 'Parking sensor'),              # capteurs de recul des voitures
    ('en', 'Braitenberg vehicle'),         # les petits véhicules (1984)
    ('en', 'William Grey Walter'),         # les tortues qui cherchent la lumière (1948-1949)
    ('en', 'Robot'),                       # le mot robot (Čapek 1920)
    ('en', 'Differential wheeled robot'),  # deux roues, deux moteurs
    ('en', 'Rotary encoder'),              # compter les tours de roue
    ('en', 'Accelerometer'),               # tablette : sens du bas
    ('en', 'Gyroscope'),
    ('en', 'Magnetometer'),
    ('en', 'Photoresistor'),               # capteur de lumière
    ('en', 'Infrared'),                    # lumière invisible des capteurs de ligne
    ('en', 'Limit switch'),                # le pare-chocs
    ('en', 'Thermostat'),                  # sentir-décider-agir le plus simple
    ('en', 'Roomba'),                      # aspirateur robot : pare-chocs, capteurs de vide
    ('en', 'Inverse kinematics'),          # le bras qui attrape
    ('en', 'Robotic arm'),
    ('en', 'Unimate'),                     # premier robot industriel
    ('en', 'Continuous track'),            # chenilles
    ('en', 'Legged robot'),                # pattes
    ('en', 'Rocker-bogie'),                # roues des robots sur Mars
    ('en', 'Sojourner (rover)'),
    ('en', 'Sensor'),
    ('en', 'Proprioception'),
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
    for a, b in (('é', 'e'), ('è', 'e'), ('ê', 'e'), ('à', 'a'), ('ç', 'c'), ('ô', 'o')): t = t.replace(a, b)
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
