#!/usr/bin/env python3
"""Télécharge les sources brutes de la planche « Mesurer et modéliser » (rayon Faire de la science).
usage : python3 telecharger.py [titre…]  → remplit brut/ (textes Wikipédia CC BY-SA avec numéro de révision)."""
import json, os, sys, time, urllib.parse, urllib.request

ICI = os.path.dirname(os.path.abspath(__file__))
BRUT = os.path.join(ICI, 'brut')
UA = {'User-Agent': 'Exploratheque-educatif/1.0 (static educational site)'}

# (langue, titre de page) : texte brut complet
PAGES = [
    ('en', 'All models are wrong'),            # la phrase de George Box
    ('en', 'Mental chronometry'),              # temps de réaction humain
    ('en', 'Fully automatic time'),            # chronomètre à la main contre chronométrage électrique
    ('en', 'Pendulum'),                        # loi du pendule
    ('en', "Galileo's Leaning Tower of Pisa experiment"),  # la légende de Pise, l'expérience de pensée, Apollo 15
    ('en', 'Regression toward the mean'),      # Galton, les meilleurs du premier tour
    ('en', 'Base rate fallacy'),               # la maladie rare et le test
    ('en', 'Logistic function'),               # Verhulst, croissance limitée
    ('en', 'Overfitting'),                     # le « serpent » qui passe par tous les points
    ('en', 'Map–territory relation'),          # « la carte n'est pas le territoire »
    ('en', 'Significant figures'),             # chiffres significatifs
    ('en', 'Standard gravity'),                # g
    ('en', 'Earth'),                           # tour de la Terre (ficelle)
    ('en', 'Law of large numbers'),            # la moyenne de beaucoup de mesures
    ('fr', 'Temps de réaction'),
    ('en', "Naismith's rule"),
    ('en', 'Atomic theory'),                   # Dalton, Thomson, Rutherford, Bohr, Schrödinger
    ('en', 'Plum pudding model'),
    ('en', 'Rutherford model'),
    ('en', 'Rutherford scattering experiments'),
    ('en', 'Bohr model'),
    ('en', 'Balmer series'),
    ('en', 'Atomic orbital'),
    ('en', 'John Dalton'),             # une recette (un modèle) pour le temps de marche en montagne
]

# Extraits de wikitexte (formules que le texte brut supprime) : (langue, titre, début, longueur)
WIKITEXTE = [
    ('en', 'Pendulum', 'If the amplitude is limited to small swings', 1500),
]

def get(url, essais=6):
    for k in range(essais):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40).read()
        except Exception:
            if k == essais - 1: raise
            time.sleep(5 + 10 * k)

def nomFichier(langue, titre):
    return f"wikipedia-{langue}-{titre.lower().replace(' ', '-').replace('–', '-').replace('(', '').replace(')', '').replace(chr(39), '').replace('é', 'e')}.txt"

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
