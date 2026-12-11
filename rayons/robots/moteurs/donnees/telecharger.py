#!/usr/bin/env python3
"""Télécharge les sources brutes des planches « Faire bouger » et « À fabriquer » (rayon Les robots).
usage : python3 telecharger.py  → remplit brut/ (textes Wikipédia CC BY-SA avec numéro de révision)."""
import json, os, sys, time, urllib.parse, urllib.request

ICI = os.path.dirname(os.path.abspath(__file__))
BRUT = os.path.join(ICI, 'brut')
UA = {'User-Agent': 'Exploratheque-educatif/1.0 (static educational site)'}

PAGES = [
    ('en', 'Electromagnet'), ('en', 'Hans Christian Ørsted'), ('en', 'William Sturgeon'),
    ('en', 'Electric motor'), ('en', 'Brushed DC electric motor'), ('en', 'Commutator (electric)'),
    ('en', 'Brushless DC electric motor'), ('en', 'H-bridge'), ('en', 'Pulse-width modulation'),
    ('en', 'Servomotor'), ('en', 'Servo (radio control)'), ('en', 'Stepper motor'),
    ('en', 'Pneumatic cylinder'), ('en', 'Hydraulic cylinder'), ('en', 'Loudspeaker'), ('en', 'Artificial muscle'),
    ('en', 'Gear'), ('en', 'Gear train'), ('en', 'Bicycle gearing'),
    ('en', 'Homopolar motor'), ('en', 'Lithium-ion battery'), ('en', 'Light-emitting diode'), ('en', 'Neodymium magnet'),
    ('en', 'Micro Bit'), ('en', 'Arduino'), ('en', 'Raspberry Pi'), ('en', 'Fused filament fabrication'),
    ('en', 'Relay'), ('en', 'Electric bell'), ('en', 'Short circuit'), ('en', 'Mains electricity'),
    ('fr', 'Électroaimant'), ('fr', 'Pont en H'), ('fr', 'Moteur à courant continu'), ('fr', 'Servomoteur'),
]

def get(url, essais=6):
    for k in range(essais):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40).read()
        except Exception:
            if k == essais - 1: raise
            time.sleep(5 + 10 * k)

def nomFichier(langue, titre):
    s = titre.lower()
    for a, b in [(' ', '-'), ('–', '-'), ('(', ''), (')', ''), ("'", ''), ('é', 'e'), ('ø', 'o'), ('à', 'a'), ('É'.lower(), 'e')]:
        s = s.replace(a, b)
    return f"wikipedia-{langue}-{s}.txt"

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
    print(nomFichier(langue, titre), rev['revid'], len(page['extract']))

if __name__ == '__main__':
    os.makedirs(BRUT, exist_ok=True)
    for langue, titre in PAGES:
        if len(sys.argv) > 1 and titre not in sys.argv[1:]: continue
        wikipedia(langue, titre); time.sleep(1)
