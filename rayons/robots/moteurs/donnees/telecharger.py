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
    ('en', 'AA battery'), ('en', 'Relay'), ('en', 'Electric bell'), ('en', 'Short circuit'), ('en', 'Mains electricity'),
    ('en', 'Piezoelectric motor'), ('en', 'Quartz clock'), ('en', 'Piezoelectric speaker'),
    ('en', 'Crystal oscillator'), ('en', 'Pierre Curie'), ('en', 'Jacques Curie'), ('en', 'Inchworm motor'),
    ('en', 'Scanning tunneling microscope'), ('en', 'Lighter'), ('fr', 'Piézoélectricité'), ('en', 'Ultrasonic motor'),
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

def extrait(langue, titre, section, nom):
    """Extrait de wikitexte d'une section (les tableaux disparaissent du texte brut)."""
    q = urllib.parse.urlencode({'action': 'parse', 'format': 'json', 'page': titre, 'prop': 'sections|revid'})
    d = json.loads(get(f'https://{langue}.wikipedia.org/w/api.php?{q}'))['parse']
    num = next(x['index'] for x in d['sections'] if x['line'] == section)
    q = urllib.parse.urlencode({'action': 'parse', 'format': 'json', 'page': titre, 'prop': 'wikitext|revid', 'section': num})
    p = json.loads(get(f'https://{langue}.wikipedia.org/w/api.php?{q}'))['parse']
    entete = (f"Source : Wikipédia ({langue}), « {p['title']} », section « {section} » (wikitexte), révision {p['revid']}\n"
              f"https://{langue}.wikipedia.org/w/index.php?oldid={p['revid']}\n"
              f"Licence : CC BY-SA 4.0 — texte téléchargé le {time.strftime('%Y-%m-%d')}\n\n")
    with open(os.path.join(BRUT, nom), 'w') as f: f.write(entete + p['wikitext']['*'])
    print(nom, p['revid'])

EXTRAITS = [('en', 'Light-emitting diode', 'Colors and materials', 'wikipedia-en-light-emitting-diode-couleurs.txt')]

if __name__ == '__main__':
    os.makedirs(BRUT, exist_ok=True)
    for langue, titre in PAGES:
        if len(sys.argv) > 1 and titre not in sys.argv[1:]: continue
        wikipedia(langue, titre); time.sleep(1)
    for langue, titre, section, nom in EXTRAITS:
        if len(sys.argv) > 1 and titre not in sys.argv[1:]: continue
        extrait(langue, titre, section, nom); time.sleep(1)
