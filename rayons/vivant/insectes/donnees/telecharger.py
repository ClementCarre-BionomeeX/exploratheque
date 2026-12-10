#!/usr/bin/env python3
"""Télécharge les sources brutes de la planche Insectes (textes Wikipédia, résumés PubMed).
usage : python3 telecharger.py   → remplit brut/ (textes CC BY-SA avec numéro de révision)."""
import json, os, sys, time, urllib.parse, urllib.request

ICI = os.path.dirname(os.path.abspath(__file__))
BRUT = os.path.join(ICI, 'brut')
UA = {'User-Agent': 'Exploratheque-educatif/1.0 (static educational site)'}

# (langue, titre de page)
PAGES = [
    ('en', 'Beetle'),
    ('en', 'Onthophagus taurus'),
    ('en', 'Goliathus'),
    ('en', 'Titan beetle'),
    ('en', 'Hercules beetle'),
    ('en', 'Melolontha melolontha'),
    ('en', 'Lucanus cervus'),
    ('en', 'Coccinella septempunctata'),
    ('en', 'Coccinellidae'),
    ('en', 'Scarabaeidae'),
    ('en', 'Lucanidae'),
    ('en', 'Ground beetle'),
    ('en', 'Longhorn beetle'),
    ('en', 'Weevil'),
    ('en', 'Dung beetle'),
    ('en', 'Bombardier beetle'),
    ('en', 'Meganeura'),
    ('en', 'Carboniferous'),
    ('en', 'Insect'),
    ('en', 'Respiratory system of insects'),
    ('en', 'Mark and recapture'),
    ('en', 'Cetonia aurata'),
    ('en', 'Chrysina gloriosa'),
    ('en', 'Structural coloration'),
    ('en', 'Thin-film interference'),
    ('en', 'Holometabolism'),
    ('en', 'Hemimetabolism'),
    ('en', 'Tiger beetle'),
    ('en', 'Square–cube law'),
    ('en', 'Arachnid'),
    ('en', 'Myriapoda'),
    ('en', 'Woodlouse'),
    ('en', 'Lepidoptera'),
    ('en', 'Fly'),
    ('en', 'Hymenoptera'),
    ('en', 'Hemiptera'),
    ('en', 'Orthoptera'),
    ('en', 'Odonata'),
    ('en', 'Hydroquinone'),
    ('en', 'Hydrogen peroxide'),
    ('en', 'Insect flight'),
    ('en', 'Dichotomous key'),
    ('en', 'Atmosphere of Earth'),
    ('en', 'Desert locust'),
    ('en', 'Scarabaeus satyrus'),
    ('en', 'Milky Way'),
    ('en', 'Refractive index'),
    ('en', "Fick's laws of diffusion"),
    ('en', 'Polarized 3D system'),
    ('en', 'Flea'),
]

def get(url, essais=6):
    for k in range(essais):  # le réseau (DNS) est parfois capricieux : on réessaie
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40).read()
        except Exception as e:
            if k == essais - 1: raise
            time.sleep(5 + 10 * k)

def nomFichier(langue, titre):
    return f"wikipedia-{langue}-{titre.lower().replace(' ', '-').replace('–', '-').replace('(', '').replace(')', '').replace("'", '')}.txt"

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

# Résumés d'articles (PubMed). On garde l'identifiant, le titre, la revue et le résumé.
PUBMED = {
    'dacke-2013-voie-lactee': '23352694',      # Dacke et al. 2013, Curr Biol : les bousiers s'orientent avec la Voie lactée
    'dean-1990-bombardier': '2349480',         # Dean et al. 1990, Science : le jet pulsé du bombardier
    'arndt-2015-bombardier': '25931557',       # Arndt et al. 2015, Science : origine des pulsations (rayons X)
    'saito-2017-ailes-coccinelle': '28507159', # Saito et al. 2017, PNAS : pliage des ailes de la coccinelle
    'brady-2010-chrysina': '20302426',        # Brady & Cummings 2010, Am Nat : Chrysina gloriosa et lumière polarisée circulaire
}

def extrait(nom, t):
    """Les résumés d'articles ne sont pas sous licence libre : on ne garde que la référence (1re ligne : revue et date,
    puis le titre) et les phrases citées dans faits.json (citation courte, droit de citation)."""
    import re
    cites = [f['cite'] for f in json.load(open(os.path.join(ICI, 'faits.json'))).values() if f['src'] == f'pubmed-{nom}.txt']
    plat = re.sub(r'\s+', ' ', t)
    blocs = [b.strip() for b in t.split('\n\n') if b.strip()]
    ref = ' '.join(blocs[:2]).replace('\n', ' ')
    phrases = [p for p in re.split(r'(?<=[a-z0-9)][.;])\s+', plat) if any(re.sub(r'\s+', ' ', c) in p or p in c for c in cites)]
    return ref + '\n\nExtraits cités (résumé de l\'article, phrases utilisées par le site) :\n' + '\n'.join(f'« {p} »' for p in phrases) + '\n'

def pubmed(nom, pmid):
    q = urllib.parse.urlencode({'db': 'pubmed', 'id': pmid, 'rettype': 'abstract', 'retmode': 'text'})
    t = get(f'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?{q}').decode()
    with open(os.path.join(BRUT, f'pubmed-{nom}.txt'), 'w') as f:
        f.write(f'Source : PubMed PMID {pmid}, https://pubmed.ncbi.nlm.nih.gov/{pmid}/ — téléchargé le {time.strftime("%Y-%m-%d")}\n\n' + extrait(nom, t))

# Extraits de wikitexte (tableaux que le texte brut de Wikipédia n'inclut pas) : (langue, titre, début, longueur)
WIKITEXTE = [('fr', 'Renault Clio V', 'Masse à vide', 400)]

def wikitexte(langue, titre, debut, longueur):
    q = urllib.parse.urlencode({'action': 'query', 'format': 'json', 'prop': 'revisions', 'rvprop': 'content|ids|timestamp',
                                'rvslots': 'main', 'titles': titre})
    d = json.loads(get(f'https://{langue}.wikipedia.org/w/api.php?{q}'))
    page = next(iter(d['query']['pages'].values())); rev = page['revisions'][0]
    t = rev['slots']['main']['*']; i = t.index(debut)
    nom = nomFichier(langue, titre).replace('.txt', '-extrait.txt')
    with open(os.path.join(BRUT, nom), 'w') as f:
        f.write(f"Source : Wikipédia ({langue}), « {page['title']} », révision {rev['revid']} du {rev['timestamp']}\n"
                f"https://{langue}.wikipedia.org/w/index.php?oldid={rev['revid']}\n"
                f"Licence : CC BY-SA 4.0 — extrait du wikitexte téléchargé le {time.strftime('%Y-%m-%d')}\n\n" + t[i:i + longueur])

if __name__ == '__main__':
    os.makedirs(BRUT, exist_ok=True)
    seules = sys.argv[1:]
    for langue, titre in PAGES:
        if seules and titre not in seules: continue
        if not seules and os.path.exists(os.path.join(BRUT, nomFichier(langue, titre))): continue
        print(titre); wikipedia(langue, titre); time.sleep(2)
    for w in WIKITEXTE:
        if seules and w[1] not in seules: continue
        print(w[1]); wikitexte(*w)
    for nom, pmid in PUBMED.items():
        if seules and nom not in seules: continue
        if not seules and os.path.exists(os.path.join(BRUT, f"pubmed-{nom}.txt")): continue
        print(nom); pubmed(nom, pmid); time.sleep(0.4)
