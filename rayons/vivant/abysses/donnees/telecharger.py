#!/usr/bin/env python3
"""Télécharge les sources brutes de la planche « Les abysses » dans brut/.

- Wikipédia (anglais) : texte brut de chaque article + numéro de révision (licence CC BY-SA 4.0).
- Pope & Fry (1997) : absorption de l'eau pure, 380-700 nm (omlc.org).
- Photos : une image libre (Wikimedia Commons) par espèce, réduite à 800 px, crédits dans ../images/CREDITS.md.

Usage : python3 telecharger.py            (tout)
        python3 telecharger.py photos     (seulement les photos)
Le réseau est parfois capricieux : chaque requête est réessayée.
"""
import json, os, sys, time, subprocess, urllib.request, urllib.parse

ICI = os.path.dirname(os.path.abspath(__file__))
BRUT = os.path.join(ICI, 'brut')
IMAGES = os.path.join(ICI, '..', 'images')
AGENT = 'exploratheque-educatif/1.0 (site educatif statique)'

ARTICLES = [
    # milieu
    'Pelagic zone', 'Mesopelagic zone', 'Bathypelagic zone', 'Abyssal zone', 'Hadal zone', 'Photic zone',
    'Deep sea', 'Deep-sea fish', 'Challenger Deep', 'Trieste (bathyscaphe)', 'Thermocline',
    'Electromagnetic absorption by water', 'Color of water', 'Underwater diving', 'Atmosphere (unit)',
    # bioluminescence, neige, sources, baleines
    'Bioluminescence', 'Counter-illumination', 'Luciferin', 'Luciferase', 'Marine snow', 'Martin curve', 'Biological pump',
    'Hydrothermal vent', 'Chemosynthesis', 'Whale fall', 'Osedax',
    # espèces
    'Sperm whale', "Cuvier's beaked whale", 'Pseudoliparis swirei', 'Pseudoliparis belyaevi', 'Melanocetus johnsonii',
    'Vampire squid', 'Pelican eel', 'Macropinna microstoma', 'Argyropelecus', 'Lanternfish', 'Malacosteus niger',
    'Atolla wyvillei', 'Grimpoteuthis', 'Enypniastes', 'Hirondellea gigas', 'Bathynomus giganteus', 'Kiwa hirsuta',
    'Chrysomallon squamiferum', 'Riftia pachyptila', 'Pompeii worm', 'Hagfish', 'Giant squid', 'Gigantactis',
    'Histioteuthis', 'Bathypterois grallator', 'Anoplogaster',
    # repères physiques
    'Visible spectrum', 'Template:Spectral colors simple table', 'Water (data page)', 'Mount Everest',
]

def get(url, binaire=False, essais=8):
    for k in range(essais):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': AGENT})
            with urllib.request.urlopen(req, timeout=60) as r:
                d = r.read()
                return d if binaire else d.decode('utf-8')
        except Exception as e:  # réseau capricieux : on réessaie
            if k == essais - 1: raise
            time.sleep((20 if getattr(e, 'code', 0) == 429 else 2) * (k + 1))

def api(params, site='en.wikipedia.org'):
    params = {**params, 'format': 'json', 'formatversion': '2'}
    return json.loads(get(f'https://{site}/w/api.php?' + urllib.parse.urlencode(params)))

def articles():
    """Wikitexte des articles, par paquets de 10 titres (une seule requête par paquet : on ménage Wikipédia)."""
    sortie = {}
    for i in range(0, len(ARTICLES), 10):
        paquet = ARTICLES[i:i + 10]
        r = api({'action': 'query', 'prop': 'revisions|pageimages', 'rvprop': 'ids|timestamp|content', 'rvslots': 'main',
                 'piprop': 'name', 'titles': '|'.join(paquet), 'redirects': 1})
        noms = {x['to']: x['from'] for x in r['query'].get('redirects', []) + r['query'].get('normalized', [])}
        for p in r['query']['pages']:
            t = p.get('title'); demande = noms.get(t, t); demande = noms.get(demande, demande)
            if p.get('missing'): print('ABSENT', demande, flush=True); continue
            if 'revisions' not in p:  # réponse trop grosse : on le redemande seul
                r1 = api({'action': 'query', 'prop': 'revisions|pageimages', 'rvprop': 'ids|timestamp|content', 'rvslots': 'main',
                          'piprop': 'name', 'titles': t})
                p = r1['query']['pages'][0]; time.sleep(2)
            rev = p['revisions'][0]
            sortie[demande] = {'titre': t, 'revision': rev['revid'], 'date_revision': rev['timestamp'], 'image': p.get('pageimage'),
                               'url': 'https://en.wikipedia.org/wiki/' + urllib.parse.quote(t.replace(' ', '_')),
                               'wikitexte': rev['slots']['main']['content']}
            print('article', t, rev['revid'], flush=True)
        time.sleep(3)
    with open(os.path.join(BRUT, 'wikipedia-articles.json'), 'w') as f:
        json.dump({'telecharge_le': time.strftime('%Y-%m-%d'), 'licence': 'CC BY-SA 4.0 (Wikipédia)', 'articles': sortie}, f, ensure_ascii=False, indent=1)

RESUMES = ['10.1038/srep45750']  # Martini & Haddock 2017 (Scientific Reports, CC BY) : part des animaux lumineux

def resumes():
    """Résumés d'articles scientifiques (Europe PMC)."""
    sortie = {}
    for doi in RESUMES:
        r = json.loads(get('https://www.ebi.ac.uk/europepmc/webservices/rest/search?' + urllib.parse.urlencode(
            {'query': f'DOI:"{doi}"', 'resultType': 'core', 'format': 'json'})))['resultList']['result'][0]
        sortie[doi] = {k: r.get(k) for k in ('title', 'authorString', 'journalTitle', 'pubYear', 'abstractText', 'license')}
        sortie[doi]['url'] = 'https://doi.org/' + doi
    with open(os.path.join(BRUT, 'resumes-articles.json'), 'w') as f:
        json.dump({'telecharge_le': time.strftime('%Y-%m-%d'), 'resumes': sortie}, f, ensure_ascii=False, indent=1)

def pope():
    with open(os.path.join(BRUT, 'pope97-absorption-eau.txt'), 'wb') as f:
        f.write(get('https://omlc.org/spectra/water/data/pope97.txt', binaire=True))

LICENCES_OK = ('CC BY', 'CC0', 'Public domain', 'PD', 'CC-BY', 'Attribution')

# Photos des pages des livres (pas des espèces)
PHOTOS_LIVRES = [
    {'id': 'fumeur-noir', 'nomFr': 'Fumeur noir (source hydrothermale)', 'nomLatin': 'source hydrothermale, Atlantique', 'photo': {'commons': 'Blacksmoker_in_Atlantic_Ocean.jpg'}},
    {'id': 'chute-baleine', 'nomFr': 'Squelette de baleine au fond', 'nomLatin': 'chute de baleine', 'photo': {'commons': 'Whalefall_hires.jpg'}},
    {'id': 'neige', 'nomFr': 'Neige marine', 'nomLatin': 'neige marine', 'photo': {'commons': 'Marine_snow.jpg'}},
    {'id': 'trieste', 'nomFr': 'Le bathyscaphe Trieste', 'nomLatin': 'Trieste (1960)', 'photo': {'commons': 'Bathyscaphe_Trieste.jpg'}},
]

def photos():
    """Une photo libre par espèce de especes-abysses.json (champ photo.commons) et pour les pages des livres."""
    import re
    with open(os.path.join(ICI, 'especes-abysses.json')) as f:
        especes = json.load(f)
    os.makedirs(IMAGES, exist_ok=True)
    credits = ['# Crédits des photos de la planche « Les abysses »', '',
               'Toutes viennent de Wikimedia Commons, réduites à 800 px de large au plus (JPEG qualité 80).', '',
               '| Fichier | Espèce | Auteur | Licence | Source |', '|---|---|---|---|---|']
    for e in especes + PHOTOS_LIVRES:
        ph = e.get('photo')
        if not ph or not ph.get('commons'): continue
        r = api({'action': 'query', 'titles': 'File:' + ph['commons'], 'prop': 'imageinfo',
                 'iiprop': 'url|extmetadata', 'iiurlwidth': 800}, site='commons.wikimedia.org')
        p = r['query']['pages'][0]
        ii = p['imageinfo'][0]; m = ii['extmetadata']
        lic = m.get('LicenseShortName', {}).get('value', '')
        import html
        def propre(v): return re.sub(r'\s+', ' ', html.unescape(re.sub('<[^>]+>', ' ', v or ''))).strip()
        auteur = propre(m.get('Artist', {}).get('value', '')).split(' You must')[0]
        if not auteur or auteur.lower() in ('null', 'unknown author', 'unknown authorunknown author'):
            auteur = propre(m.get('Credit', {}).get('value', '')) or 'auteur inconnu'
        auteur = re.sub(r'Unknown author ?Unknown author', 'auteur inconnu', auteur)[:160]
        if 'Ifremer' in ph['commons'] and 'Ifremer' not in auteur: auteur = 'Ifremer, ' + auteur
        if not any(l.lower() in lic.lower() for l in LICENCES_OK):
            print('LICENCE REFUSÉE', ph['commons'], lic); continue
        dest = os.path.join(IMAGES, e['id'] + '.jpg')
        tmp = dest + '.tmp'
        with open(tmp, 'wb') as f: f.write(get(ii.get('thumburl') or ii['url'], binaire=True))
        subprocess.run(['convert', tmp + '[0]', '-resize', '800x800>', '-strip', '-quality', '80', dest], check=True)
        os.remove(tmp)
        ph.update({'fichier': f'rayons/vivant/abysses/images/{e["id"]}.jpg', 'auteur': auteur or 'inconnu', 'licence': lic,
                   'url': ii['descriptionurl']})
        credits.append(f'| {e["id"]}.jpg | {e["nomLatin"]} | {auteur} | {lic} | {ii["descriptionurl"]} |')
        print('photo', e['id'], lic, auteur)
        time.sleep(2)
    with open(os.path.join(ICI, 'especes-abysses.json'), 'w') as f:
        json.dump(especes, f, ensure_ascii=False, indent=1)
    with open(os.path.join(ICI, 'photos-livres.json'), 'w') as f:
        json.dump(PHOTOS_LIVRES, f, ensure_ascii=False, indent=1)
    with open(os.path.join(IMAGES, 'CREDITS.md'), 'w') as f:
        f.write('\n'.join(credits) + '\n')

if __name__ == '__main__':
    os.makedirs(BRUT, exist_ok=True)
    quoi = sys.argv[1:] or ['articles', 'resumes', 'pope']
    for q in quoi: globals()[q]()
