#!/usr/bin/env python3
"""Télécharge les données brutes du rayon Atomes dans brut/.

Usage : python3 telecharger.py [dossier-cache-pubchem]
  Le dossier-cache facultatif contient des eN.json déjà téléchargés depuis
  https://pubchem.ncbi.nlm.nih.gov/rest/pug_view/data/element/N/JSON (évite 118 requêtes).

Les fichiers écrits dans brut/ sont des copies (ou des extraits recopiés mot pour mot)
des sources ; voir SOURCES.md.
"""
import json, os, sys, time, urllib.parse, urllib.request

ICI = os.path.dirname(os.path.abspath(__file__))
BRUT = os.path.join(ICI, 'brut')
AGENT = 'exploratheque-donnees/1.0 (site educatif)'


def telecharger(url, essais=15):
    for i in range(essais):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': AGENT})
            with urllib.request.urlopen(req, timeout=60) as r:
                return r.read()
        except Exception as e:  # le DNS est parfois capricieux : on réessaie
            if i == essais - 1:
                raise
            time.sleep(2)


def ecrire(nom, contenu):
    with open(os.path.join(BRUT, nom), 'wb') as f:
        f.write(contenu if isinstance(contenu, bytes) else contenu.encode('utf-8'))
    print('écrit', nom)


# Rubriques gardées des pages élément de PubChem (texte recopié tel quel)
RUBRIQUES = {
    'Element Name', 'Element Period Number', 'Element Group Number', 'Physical Description', 'Element Classification', 'Density', 'Melting Point',
    'Boiling Point', 'Estimated Crustal Abundance', 'Estimated Oceanic Abundance', 'History',
    'Description', 'Uses', 'Sources', 'Atomic Mass, Half Life, and Decay',
}


def extraire_pubchem(donnees):
    rec = donnees['Record']
    refs = {r['ReferenceNumber']: r.get('SourceName', '') for r in rec.get('Reference', [])}
    sortie = {}

    def parcourir(s):
        for x in s.get('Section', []):
            h = x.get('TOCHeading', '')
            if h in RUBRIQUES:
                for info in x.get('Information', []):
                    v = info.get('Value', {})
                    textes = [m.get('String', '') for m in v.get('StringWithMarkup', [])]
                    if 'Number' in v:
                        textes = [str(n) for n in v['Number']]
                    sortie.setdefault(h, []).append({
                        'source': refs.get(info.get('ReferenceNumber'), ''),
                        'nom': info.get('Name', ''),
                        'textes': textes,
                    })
            parcourir(x)

    parcourir(rec)
    return sortie


PAGES_FR = ('Aluminium', 'Calcium', 'Gadolinium', 'Dysprosium', 'Holmium')


def wikipedia_fr():
    sortie = {}
    for page in PAGES_FR:
        url = ('https://fr.wikipedia.org/w/api.php?action=parse&format=json&formatversion=2&prop=wikitext%7Crevid&page='
               + urllib.parse.quote(page))
        sortie[page] = json.loads(telecharger(url))['parse']
    return sortie


def main():
    os.makedirs(BRUT, exist_ok=True)
    cache = sys.argv[1] if len(sys.argv) > 1 else None

    # 1. Tableau périodique PubChem (fichier complet)
    ecrire('pubchem-tableau-periodique.json', telecharger('https://pubchem.ncbi.nlm.nih.gov/rest/pug/periodictable/JSON'))

    # 2. Pages élément PubChem (extrait des rubriques utiles)
    elements = {}
    for z in range(1, 119):
        chemin = cache and os.path.join(cache, f'e{z}.json')
        if chemin and os.path.exists(chemin):
            brut = open(chemin, 'rb').read()
        else:
            brut = telecharger(f'https://pubchem.ncbi.nlm.nih.gov/rest/pug_view/data/element/{z}/JSON')
            time.sleep(0.3)
        elements[z] = extraire_pubchem(json.loads(brut))
    ecrire('pubchem-elements-extraits.json', json.dumps(elements, ensure_ascii=False, indent=1))

    # 3. Pages Wikipédia (anglais) : texte source (wikitext) + numéro de version
    pages = {
        'wikipedia-resistivite.json': 'Electrical_resistivities_of_the_elements_(data_page)',
        'wikipedia-conductivite-thermique.json': 'Thermal_conductivities_of_the_elements',
        'wikipedia-abondances.json': 'Abundances_of_the_elements_(data_page)',
        'wikipedia-corps-humain.json': 'Composition_of_the_human_body',
    }
    for nom, page in pages.items():
        url = ('https://en.wikipedia.org/w/api.php?action=parse&format=json&formatversion=2&prop=wikitext%7Crevid&page='
               + urllib.parse.quote(page))
        ecrire(nom, telecharger(url))

    # 3 bis. Pages Wikipédia (français) : précisions tranchées le 13/12 (date où le métal a été isolé
    # pour Al et Ca ; température sous laquelle Gd, Dy, Ho sont attirés par un aimant)
    ecrire('wikipedia-fr-precisions.json', json.dumps(wikipedia_fr(), ensure_ascii=False))

    # 4. Wikidata : noms français des éléments
    q = ('SELECT ?z ?el ?fr ?sym WHERE { ?el wdt:P1086 ?z; wdt:P246 ?sym . FILTER(?z <= 118) '
         '?el wdt:P31/wdt:P279* wd:Q11344 . ?el rdfs:label ?fr FILTER(lang(?fr)="fr") } ORDER BY ?z')
    ecrire('wikidata-noms-fr.json', telecharger('https://query.wikidata.org/sparql?format=json&query=' + urllib.parse.quote(q)))

    # 5. Origine des éléments (J. Johnson), données incluses dans le SVG de Wikimedia Commons
    ecrire('nucleosynthese-johnson.svg', telecharger('https://upload.wikimedia.org/wikipedia/commons/3/31/Nucleosynthesis_periodic_table.svg'))


if __name__ == '__main__':
    main()
