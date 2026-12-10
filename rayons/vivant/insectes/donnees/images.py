#!/usr/bin/env python3
"""Télécharge les photos (Wikimedia Commons, licences libres) de la planche Insectes, les réduit (640 px, JPEG q75)
et écrit images/CREDITS.md + donnees/photos.json (auteur, licence, lien) lus par les livres.
usage : python3 donnees/images.py      (ImageMagick « convert » requis)"""
import html, json, os, re, subprocess, time, urllib.parse, urllib.request

ICI = os.path.dirname(os.path.abspath(__file__))
IMAGES = os.path.join(ICI, '..', 'images')
UA = {'User-Agent': 'Exploratheque-educatif/1.0 (static educational site)'}
LIBRES = re.compile(r'^(CC BY(-SA)? [0-9.]+|CC0|Public domain|CC BY-SA [0-9.]+ .*|CC BY [0-9.]+ .*|GFDL.*|Attribution|PD.*|Copyrighted free use)', re.I)

# fichier local → article Wikipédia (anglais) dont on prend l'image principale, ou « File:… » sur Commons
PHOTOS = {
    'hanneton': 'Melolontha melolontha', 'lucane': 'Lucanus cervus', 'coccinelle': 'Coccinella septempunctata',
    'carabe': 'Carabus', 'rosalie': 'Rosalia alpina', 'balanin': 'Curculio nucum', 'goliath': 'Goliathus goliatus',
    'titan': 'Titan beetle', 'hercule': 'Dynastes hercules', 'onthophage': 'Onthophagus taurus',
    'cetoine': 'Cetonia aurata', 'chrysina-gloriosa': 'Chrysina gloriosa', 'chrysina-resplendens': 'Chrysina resplendens',
    'bousier': 'Dung beetle', 'brachine': 'Brachinus crepitans', 'bombardier': 'Bombardier beetle',
    'meganeura': 'Meganeura', 'scarabee-sacre': 'Scarabaeus sacer', 'papillon': 'Lepidoptera', 'mouche': 'Fly',
    'abeille': 'Western honey bee', 'punaise': 'Graphosoma italicum', 'criquet': 'Desert locust', 'libellule': 'Odonata',
    'araignee': 'Araneus diadematus', 'cloporte': 'Oniscus asellus', 'mille-pattes': 'Lithobius forficatus', 'cicindele': 'Tiger beetle',
}

# Les stades (livre « La métamorphose ») et quelques ajouts : fichier Commons choisi à la main, sujet vérifié
# dans la description et les catégories du fichier. Quand ce n'est pas l'espèce exacte, le sujet le dit.
PHOTOS.update({
    'hanneton-oeuf': ('File:Egg.Oryctes nasicornis.jpg', 'Oryctes nasicornis, œuf (autre scarabéidé : pas de photo libre d\'œuf de hanneton)'),
    'hanneton-larve': ('File:Melolontha melolontha 08.JPG', 'Melolontha melolontha, larve'),
    'hanneton-nymphe': ('File:Melolontha melolontha 02.JPG', 'Melolontha melolontha, nymphe'),
    'lucane-oeuf': ('File:Lucanus cervus akbesianus Ei.JPG', 'Lucanus cervus akbesianus (sous-espèce), œuf'),
    'lucane-larve': ('File:Lucanus cervus larva.JPG', 'Lucanus cervus, larve'),
    'lucane-nymphe': ('File:Lucanus cervus male pupa.jpg', 'Lucanus cervus, nymphe mâle'),
    'coccinelle-oeuf': ('File:Coccinella septempunctata ova.jpg', 'Coccinella septempunctata, œufs'),
    'coccinelle-larve': ('File:Coccinella septempunctata - lifecycle A - 03 - mature larva.jpg', 'Coccinella septempunctata, larve'),
    'coccinelle-nymphe': ('File:Coccinella septempunctata - lifecycle A - 07 - pupa.jpg', 'Coccinella septempunctata, nymphe'),
    'criquet-oeuf': ('File:Egg pod after dissection (2387939583).jpg', 'Chorthippus brunneus, œufs (autre criquet : pas de photo sûre d\'œufs de criquet pèlerin)'),
    'criquet-larve': ('File:Desert locust solitary hopper1.jpg', 'Schistocerca gregaria, larve'),
    'puce': ('File:Pulex irritans human flea.jpg', 'Pulex irritans'),
    'bousier-satyrus': ('File:Scarabaeus satyrus (Boheman, 1860) (3847992837) (2).jpg', 'Scarabaeus satyrus (spécimen de collection)'),
    # image principale de l'article Wikipédia (en) de l'espèce
    'cercope': 'Philaenus spumarius', 'puceron': 'Aphis fabae', 'elephant': 'African bush elephant',
    'gorille': 'Western gorilla', 'tortue': 'European pond turtle',
})

def get(url, essais=6):
    for k in range(essais):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read()
        except Exception:
            if k == essais - 1: raise
            time.sleep(5 + 10 * k)

def api(base, **p):
    p.update(format='json')
    return json.loads(get(f'{base}?{urllib.parse.urlencode(p)}'))

def nettoyer(t):
    return html.unescape(re.sub(r'<[^>]+>', '', t or '')).strip()

def fichierDe(source):
    if source.startswith('File:'): return source
    d = api('https://en.wikipedia.org/w/api.php', action='query', prop='pageimages', piprop='name', redirects=1, titles=source)
    p = next(iter(d['query']['pages'].values()))
    return 'File:' + p['pageimage']

if __name__ == '__main__':
    os.makedirs(IMAGES, exist_ok=True)
    sortie = os.path.join(ICI, 'photos.json')
    infos = json.load(open(sortie)) if os.path.exists(sortie) else {}
    for nom, source in PHOTOS.items():
        source, sujet = source if isinstance(source, tuple) else (source, source)
        local = os.path.join(IMAGES, f'{nom}.jpg')
        if nom in infos and os.path.exists(local): continue
        fichier = fichierDe(source)
        d = api('https://commons.wikimedia.org/w/api.php', action='query', prop='imageinfo', titles=fichier,
                iiprop='url|extmetadata', iiurlwidth=900)
        ii = next(iter(d['query']['pages'].values()))['imageinfo'][0]
        m = ii['extmetadata']
        licence = nettoyer(m.get('LicenseShortName', {}).get('value'))
        if not LIBRES.match(licence): print('   LICENCE REFUSÉE', nom, fichier, licence); continue
        brut = os.path.join(IMAGES, f'{nom}.tmp')
        open(brut, 'wb').write(get(ii.get('thumburl') or ii['url']))
        subprocess.run(['convert', brut, '-auto-orient', '-resize', '640x640>', '-strip', '-quality', '75', local], check=True)
        os.remove(brut)
        infos[nom] = {'fichier': f'{nom}.jpg', 'commons': fichier, 'auteur': nettoyer(m.get('Artist', {}).get('value'))[:160],
                      'licence': licence, 'url': ii['descriptionurl'], 'sujet': sujet}
        print(nom, '←', fichier, '|', licence)
        time.sleep(4)
    json.dump(infos, open(sortie, 'w'), ensure_ascii=False, indent=1)
    with open(os.path.join(IMAGES, 'CREDITS.md'), 'w') as f:
        f.write('# Crédits des photos (planche Insectes)\n\nToutes viennent de Wikimedia Commons, réduites à 640 px. '
                'Refaire : `python3 donnees/images.py`.\n\n| Fichier | Sujet | Auteur | Licence | Lien |\n|---|---|---|---|---|\n')
        for nom, i in sorted(infos.items()):
            f.write(f"| {i['fichier']} | {i['sujet']} | {i['auteur'].replace('|', '/')} | {i['licence']} | {i['url']} |\n")
