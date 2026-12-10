#!/usr/bin/env python3
"""Télécharge les extraits de Wikipédia (texte brut + numéro de révision) qui servent de sources
aux livres de la planche « Champignons ». Les fichiers vont dans brut/ (licence CC BY-SA 4.0).
usage : python3 telecharger.py"""
import json, os, time, urllib.parse, urllib.request, urllib.error, datetime

ICI = os.path.dirname(os.path.abspath(__file__))
BRUT = os.path.join(ICI, 'brut')
ARTICLES = {
    'en': ['Amanita phalloides', 'Mushroom poisoning', 'Mycelium', 'Hypha', 'Mycorrhiza', 'Mycorrhizal network',
           'Armillaria ostoyae', 'Spore print', 'Basidiospore', 'Calvatia gigantea', 'Ganoderma applanatum',
           'Fungus', 'Opisthokont', 'Chitin', 'Wood-decay fungus', 'Decomposition', 'Carboniferous',
           'Fairy ring', 'Marasmius oreades', 'Ophiocordyceps unilateralis', 'Entomopathogenic fungus',
           'Beauveria bassiana', 'Saprotrophic nutrition', 'Agaricus bisporus', 'Amanita muscaria',
           'Plant litter', 'Coarse woody debris', 'Spore', 'Aeroplankton'],
    'fr': ['Amanite phalloïde', 'Mycétisme', 'Centre antipoison', 'Rond de sorcière', 'Mycorhize', 'Sporée',
           'Fungi', 'Ophiocordyceps unilateralis', 'Mycélium', 'Opisthokonta',
           "Service d'aide médicale urgente", 'Bois mort', 'Litière (écologie)'],
}
UA = {'User-Agent': 'exploratheque-edu/1.0 (site educatif statique)'}

def get(url):
    for essai in range(6):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            if e.code != 429: raise
            time.sleep(10 * (essai + 1))  # Wikipédia demande de ralentir
        except (urllib.error.URLError, TimeoutError):
            time.sleep(5)  # réseau capricieux : on réessaie
    raise RuntimeError('trop de refus : ' + url)

def main():
    os.makedirs(BRUT, exist_ok=True)
    for langue, titres in ARTICLES.items():
        for t in titres:
            nom = f"wikipedia-{langue}-{t.lower().replace(' ', '-').replace('ï', 'i').replace('é', 'e').replace('è', 'e')}.json"
            if os.path.exists(os.path.join(BRUT, nom)) and not os.environ.get('TOUT'):
                continue  # déjà là (TOUT=1 pour tout retélécharger)
            time.sleep(6)
            q = urllib.parse.urlencode({'action': 'query', 'prop': 'extracts|revisions', 'explaintext': 1,
                                        'rvprop': 'ids|timestamp', 'titles': t, 'format': 'json', 'redirects': 1})
            d = get(f'https://{langue}.wikipedia.org/w/api.php?{q}')
            page = next(iter(d['query']['pages'].values()))
            if 'extract' not in page:
                print('ABSENT', langue, t); continue
            sortie = {
                'source': f"https://{langue}.wikipedia.org/wiki/{urllib.parse.quote(page['title'].replace(' ', '_'))}",
                'titre': page['title'], 'revision': page['revisions'][0]['revid'],
                'date_revision': page['revisions'][0]['timestamp'],
                'telecharge_le': datetime.date.today().isoformat(),
                'licence': 'CC BY-SA 4.0 (Wikipédia)', 'texte': page['extract'],
            }
            with open(os.path.join(BRUT, nom), 'w', encoding='utf-8') as f:
                json.dump(sortie, f, ensure_ascii=False, indent=1)
            print('ok', nom, len(page['extract']))

LATINS = ['Amanita phalloides', 'Armillaria ostoyae', 'Marasmius oreades', 'Calvatia gigantea', 'Ganoderma applanatum',
          'Ophiocordyceps unilateralis', 'Beauveria bassiana']

def nomsFr():
    """Titre de l'article Wikipédia français relié à chaque article anglais (nom français usuel) → brut/noms-fr.json"""
    fichier = os.path.join(BRUT, 'noms-fr.json')
    if os.path.exists(fichier) and not os.environ.get('TOUT'):
        return
    q = urllib.parse.urlencode({'action': 'query', 'prop': 'langlinks', 'lllang': 'fr', 'format': 'json', 'redirects': 1,
                                'titles': '|'.join(LATINS)})
    d = get(f'https://en.wikipedia.org/w/api.php?{q}')
    noms = {p['title']: (p.get('langlinks') or [{}])[0].get('*') for p in d['query']['pages'].values()}
    json.dump({'source': 'Wikipédia (anglais), liens interlangues vers le français', 'telecharge_le': datetime.date.today().isoformat(),
               'noms': noms}, open(fichier, 'w'), ensure_ascii=False, indent=1)
    print('noms français', noms)

if __name__ == '__main__':
    main()
    nomsFr()
