#!/usr/bin/env python3
"""Télécharge les données brutes de la liste de base du rayon Vivant dans brut/.

Usage : python3 telecharger.py [id …]      (sans argument : toute la liste)

Pour chaque espèce de LISTE :
  - GBIF « species/match » (classification)          → brut/gbif/<id>.json
  - Wikipédia fr et en, texte complet de l'article   → brut/wikipedia/<id>.fr.txt, <id>.en.txt (+ .json : titre, révision, élément Wikidata)
  - Wikidata : image principale (P18) ; Commons : auteur, licence, vignette 800 px
                                                      → brut/photos.json et ../commun/images/<id>.jpg (réduite)
Les fichiers de brut/ sont des copies des sources (CC BY-SA pour Wikipédia, CC0 pour Wikidata, CC0/CC BY pour GBIF) ;
voir SOURCES.md.
"""
import html, json, os, re, subprocess, sys, time, urllib.parse, urllib.request

ICI = os.path.dirname(os.path.abspath(__file__))
BRUT = os.path.join(ICI, 'brut')
IMAGES = os.path.join(ICI, '..', 'commun', 'images')
AGENT = 'exploratheque-donnees/1.0 (site educatif)'

# id, nom latin, titre Wikipédia fr, titre Wikipédia en, fichier Commons imposé (sinon P18 de Wikidata)
LISTE = [
    # Abysses
    ('baudroie-abyssale', 'Melanocetus johnsonii', 'Melanocetus johnsonii', 'Melanocetus johnsonii', None),
    ('calmar-geant', 'Architeuthis dux', 'Calmar géant', 'Giant squid', None),
    ('calmar-colossal', 'Mesonychoteuthis hamiltoni', 'Calmar colossal', 'Colossal squid', None),
    ('poisson-limace-des-mariannes', 'Pseudoliparis swirei', 'Pseudoliparis swirei', 'Pseudoliparis swirei', None),
    ('poisson-ogre', 'Anoplogaster cornuta', 'Anoplogaster cornuta', 'Anoplogaster cornuta', None),
    ('ver-de-pompei', 'Alvinella pompejana', 'Ver de Pompéi', 'Pompeii worm', None),
    ('ver-geant-des-sources', 'Riftia pachyptila', 'Riftia pachyptila', 'Riftia pachyptila', None),
    ('pieuvre-dumbo', 'Grimpoteuthis', 'Grimpoteuthis', 'Grimpoteuthis', None),
    ('requin-lutin', 'Mitsukurina owstoni', 'Requin lutin', 'Goblin shark', None),
    ('isopode-geant', 'Bathynomus giganteus', 'Bathynomus giganteus', 'Bathynomus giganteus', None),
    ('calmar-vampire', 'Vampyroteuthis infernalis', 'Vampyroteuthis infernalis', 'Vampire squid', None),
    # Insectes
    ('goliath', 'Goliathus goliatus', 'Goliathus goliatus', 'Goliathus goliatus', None),
    ('scarabee-hercule', 'Dynastes hercules', 'Dynastes hercules', 'Dynastes hercules', None),
    ('lucane-cerf-volant', 'Lucanus cervus', 'Lucane cerf-volant', 'Lucanus cervus', None),
    ('bousier', 'Scarabaeus satyrus', 'Scarabaeus satyrus', 'Scarabaeus satyrus', None),
    ('scarabee-bombardier', 'Brachinus crepitans', 'Brachinus crepitans', 'Brachinus crepitans', None),
    ('cetoine-doree', 'Cetonia aurata', 'Cétoine dorée', 'Cetonia aurata', None),
    ('chrysina-gloriosa', 'Chrysina gloriosa', 'Chrysina gloriosa', 'Chrysina gloriosa', None),
    ('hanneton', 'Melolontha melolontha', 'Melolontha melolontha', 'Common cockchafer', None),
    ('coccinelle', 'Coccinella septempunctata', 'Coccinelle à sept points', 'Coccinella septempunctata', None),
    ('meganeura', 'Meganeura monyi', 'Meganeura', 'Meganeura', None),
    ('fourmi-rousse', 'Formica rufa', 'Fourmi rousse des bois', 'Formica rufa', None),
    # Champignons
    ('amanite-tue-mouches', 'Amanita muscaria', 'Amanite tue-mouches', 'Amanita muscaria', None),
    ('amanite-phalloide', 'Amanita phalloides', 'Amanite phalloïde', 'Amanita phalloides', None),
    ('armillaria-ostoyae', 'Armillaria ostoyae', 'Armillaria ostoyae', 'Armillaria ostoyae', None),
    ('ophiocordyceps-unilateralis', 'Ophiocordyceps unilateralis', 'Ophiocordyceps unilateralis', 'Ophiocordyceps unilateralis', None),
    ('levure', 'Saccharomyces cerevisiae', 'Saccharomyces cerevisiae', 'Saccharomyces cerevisiae', None),
    ('penicillium', 'Penicillium rubens', 'Penicillium chrysogenum', 'Penicillium rubens', None),
    ('morille', 'Morchella esculenta', 'Morille commune', 'Morchella esculenta', None),
    ('marasme-des-oreades', 'Marasmius oreades', 'Marasme des Oréades', 'Marasmius oreades', None),
    # Repères
    ('humain', 'Homo sapiens', 'Homo sapiens', 'Human', 'Akha cropped hires.JPG'),
    ('baleine-bleue', 'Balaenoptera musculus', 'Baleine bleue', 'Blue whale', None),
    ('sequoia', 'Sequoia sempervirens', 'Séquoia à feuilles d\'if', 'Sequoia sempervirens', None),
    ('bacterie-coli', 'Escherichia coli', 'Escherichia coli', 'Escherichia coli', None),
    ('chene', 'Quercus robur', 'Chêne pédonculé', 'Quercus robur', None),
    ('pieuvre', 'Octopus vulgaris', 'Pieuvre commune', 'Common octopus', None),
    ('thon-rouge', 'Thunnus thynnus', 'Thon rouge de l\'Atlantique', 'Atlantic bluefin tuna', None),
]

# Articles généraux (arbre du vivant, zoom des tailles) : texte complet, même format
ARTICLES = [
    ('fr', 'Opisthokonta'), ('en', 'Opisthokont'), ('en', 'Fungus'), ('fr', 'Fungi'),
    ('fr', 'Osteichthyes'), ('en', 'Osteichthyes'), ('en', 'Protostome'), ('en', 'Ecdysozoa'), ('en', 'Lophotrochozoa'),
    ('fr', 'Arbre phylogénétique'), ('fr', 'Phylogénie'), ('en', 'Phylogenetic tree'), ('en', 'Cladistics'),
    ('en', 'Eukaryote'), ('en', 'Spore'), ('en', 'Largest organisms'), ('fr', 'Chitine'), ('en', 'Chitin'),
    ('en', 'Vertebrate'), ('en', 'Arthropod'), ('en', 'Cephalopod'), ('en', 'Chondrichthyes'),
    ('en', 'Three-domain system'), ('en', 'Human hair'), ('en', 'Bus'), ('en', 'Sand'),
    ('en', 'Challenger Deep'), ('en', 'Aphotic zone'), ('en', '1 euro coin'), ('en', 'Eiffel Tower'), ('en', 'Armillaria ostoyae'),
    ('en', 'Bacteria'), ('en', 'Red blood cell'), ('en', 'Basidiospore'), ('en', 'Insect'), ('en', 'Mammal'), ('en', 'Animal'),
]


def telecharger(url, essais=8):
    for i in range(essais):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': AGENT})
            with urllib.request.urlopen(req, timeout=60) as r:
                return r.read()
        except Exception as e:  # 429 (trop de requêtes) : on attend plus longtemps
            if i == essais - 1:
                raise
            attente = 30 * (i + 1) if getattr(e, 'code', None) == 429 else 2 + i
            print(f'  ({e}) nouvel essai dans {attente} s', flush=True)
            time.sleep(attente)


def jget(url):
    return json.loads(telecharger(url))


def article(langue, titre):
    """Texte complet (sans balises) d'un article, avec titre exact, révision et élément Wikidata."""
    q = urllib.parse.urlencode({'action': 'query', 'format': 'json', 'formatversion': 2, 'redirects': 1, 'titles': titre,
                                'prop': 'extracts|revisions|pageprops', 'explaintext': 1, 'rvprop': 'ids|timestamp', 'ppprop': 'wikibase_item'})
    d = jget(f'https://{langue}.wikipedia.org/w/api.php?{q}')
    p = d['query']['pages'][0]
    if p.get('missing'):
        return None
    return {'langue': langue, 'titre': p['title'], 'url': f"https://{langue}.wikipedia.org/wiki/{urllib.parse.quote(p['title'].replace(' ', '_'))}",
            'revision': p['revisions'][0]['revid'], 'date': p['revisions'][0]['timestamp'], 'wikidata': p.get('pageprops', {}).get('wikibase_item'),
            'texte': p.get('extract', '')}


def ecrire_article(nom, a):
    os.makedirs(os.path.join(BRUT, 'wikipedia'), exist_ok=True)
    with open(os.path.join(BRUT, 'wikipedia', nom + '.txt'), 'w') as f:
        f.write(a['texte'])
    meta = {k: v for k, v in a.items() if k != 'texte'}
    with open(os.path.join(BRUT, 'wikipedia', nom + '.json'), 'w') as f:
        json.dump(meta, f, ensure_ascii=False, indent=1)


def nettoyer(t):
    t = html.unescape(re.sub(r"<[^>]+>", "", t or ""))
    return re.sub(r'\s+', ' ', t).strip()


def photo(id_, fichier, qid):
    if not fichier and qid:
        d = jget(f'https://www.wikidata.org/wiki/Special:EntityData/{qid}.json')
        c = d['entities'][qid]['claims'].get('P18')
        if c:
            fichier = c[0]['mainsnak']['datavalue']['value']
    if not fichier:
        return None
    q = urllib.parse.urlencode({'action': 'query', 'format': 'json', 'formatversion': 2, 'titles': 'File:' + fichier,
                                'prop': 'imageinfo', 'iiprop': 'url|extmetadata', 'iiurlwidth': 960})
    d = jget(f'https://commons.wikimedia.org/w/api.php?{q}')
    ii = d['query']['pages'][0]['imageinfo'][0]
    m = ii['extmetadata']
    info = {'fichierCommons': fichier, 'url': ii['descriptionurl'],
            'auteur': nettoyer(m.get('Artist', {}).get('value')), 'licence': nettoyer(m.get('LicenseShortName', {}).get('value')),
            'licenceUrl': m.get('LicenseUrl', {}).get('value'), 'vignette': ii.get('thumburl') or ii['url']}
    brut = telecharger(info['vignette'])
    tmp = os.path.join(IMAGES, id_ + '.orig')
    with open(tmp, 'wb') as f:
        f.write(brut)
    dest = os.path.join(IMAGES, id_ + '.jpg')
    subprocess.run(['convert', tmp + '[0]', '-auto-orient', '-resize', '640x640>', '-strip', '-background', 'white', '-flatten',
                    '-quality', '72', '-interlace', 'Plane', dest], check=True)
    os.remove(tmp)
    info['fichier'] = 'commun/images/' + id_ + '.jpg'
    return info


def main():
    os.makedirs(os.path.join(BRUT, 'gbif'), exist_ok=True)
    os.makedirs(IMAGES, exist_ok=True)
    choix = set(sys.argv[1:])
    chemin_photos = os.path.join(BRUT, 'photos.json')
    photos = json.load(open(chemin_photos)) if os.path.exists(chemin_photos) else {}
    for id_, latin, fr, en, fichier in LISTE:
        if choix and id_ not in choix:
            continue
        deja = os.path.exists(os.path.join(BRUT, 'gbif', id_ + '.json')) and id_ in photos
        if deja and not choix:
            continue  # déjà téléchargé (pour tout refaire : donner les id voulus)
        time.sleep(1)
        g = jget('https://api.gbif.org/v1/species/match?' + urllib.parse.urlencode({'name': latin, 'verbose': 'false'}))
        json.dump(g, open(os.path.join(BRUT, 'gbif', id_ + '.json'), 'w'), ensure_ascii=False, indent=1)
        qid = None
        for langue, titre in (('fr', fr), ('en', en)):
            a = article(langue, titre)
            if a:
                ecrire_article(f'{id_}.{langue}', a)
                qid = qid or a['wikidata']
            else:
                print('  article absent :', langue, titre)
        try:
            p = photo(id_, fichier, qid)
        except Exception as e:
            print('  photo impossible :', e)
            p = None
        if p:
            photos[id_] = p
        print(id_, g.get('matchType'), qid, p and p['licence'])
        json.dump(photos, open(chemin_photos, 'w'), ensure_ascii=False, indent=1)
    if not choix:
        for langue, titre in ARTICLES:
            if os.path.exists(os.path.join(BRUT, 'wikipedia', f"_{langue}.{titre.replace(' ', '_')}.txt")):
                continue
            time.sleep(1)
            a = article(langue, titre)
            if a:
                ecrire_article(f"_{langue}.{titre.replace(' ', '_')}", a)


if __name__ == '__main__':
    main()
