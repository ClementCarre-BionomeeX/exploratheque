#!/usr/bin/env python3
# SPDX-License-Identifier: LGPL-3.0-or-later
"""Télécharge les images du livre « Les matériaux des Anciens » (Wikimedia Commons uniquement), réduites à 640 px au plus,
et écrit ../images/CREDITS.md et ../images/credits.json (auteur, licence, adresse) pour les légendes.
usage : python3 images.py [--tout]   (sans --tout : ne télécharge que les images qui manquent)"""
import io, json, os, re, sys, time, urllib.parse, urllib.request, html
from PIL import Image

ICI = os.path.dirname(os.path.abspath(__file__))
IMG = os.path.join(ICI, '..', 'images')
UA = {'User-Agent': 'Exploratheque-educatif/1.0 (static educational site)'}
IMAGES = {  # id : fichier Commons
    'alun': 'Potassium alum octahedral crystal.jpg',
    'four-a-chaux': 'LimestoneKilnsTalybont.jpg',
    'tableau-lavoisier': 'Tableau des substances simples of Antoine Lavoisier.jpg',
    'davy': 'Sir Humphry Davy, Bt by Sir Thomas Lawrence.jpg',
    'pile-volta': 'Pile de Volta.jpg',
    'bleu-egyptien': 'Egyptian blue.jpg',
    'char-solaire': 'Trundholm Sun Chariot.jpg',
    'pepite-or': 'GoldNuggetUSGOV.jpg',
    'verre-romain': 'Roman glass, 1-200 AD, AM Naxos, 190517.jpg',
    'pyramidion': 'Washington Monument-setting the capstone.jpg',
    'laiton-sesterce': 'Impero, augusto, sesterzio in oricalco (roma), 15 ac..JPG',  # le mélangeur : le laiton des Romains
    'acier-wootz': 'South Indian Wootz Steel Sword.jpg',                            # le mélangeur : l'acier
}

def get(url, essais=6):
    for k in range(essais):
        try: return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read()
        except Exception:
            if k == essais - 1: raise
            time.sleep(5 + 10 * k)

def texte(h): return html.unescape(re.sub(r'<[^>]+>', '', h or '')).strip()
AUTEURS = {'pepite-or': 'auteur inconnu (gouvernement des États-Unis)', 'char-solaire': 'Dbachmann (qui l\'a envoyée sur Commons ; pas d\'auteur indiqué)'}  # champs Commons trop longs ou vides

credits = {}
try: deja = {} if '--tout' in sys.argv else json.load(open(os.path.join(IMG, 'credits.json')))
except FileNotFoundError: deja = {}
for id_, fichier in IMAGES.items():
    if id_ in deja and deja[id_]['titre'] == fichier and os.path.exists(os.path.join(IMG, deja[id_]['fichier'])):
        credits[id_] = deja[id_]; continue  # déjà là : on garde
    q = urllib.parse.urlencode({'action': 'query', 'format': 'json', 'prop': 'imageinfo', 'iiprop': 'url|extmetadata',
                                'iiurlwidth': 640, 'titles': 'File:' + fichier})
    p = next(iter(json.loads(get('https://commons.wikimedia.org/w/api.php?' + q))['query']['pages'].values()))
    i = p['imageinfo'][0]; m = i['extmetadata']
    url = i.get('thumburl') or i['url']
    ext = '.jpg'
    im = Image.open(io.BytesIO(get(url)))
    if im.mode in ('RGBA', 'LA', 'P'):  # transparence : fond blanc
        im = im.convert('RGBA'); fond = Image.new('RGB', im.size, 'white'); fond.paste(im, mask=im.split()[3]); im = fond
    im = im.convert('RGB'); im.thumbnail((640, 640))  # 640 px au plus de côté
    im.save(os.path.join(IMG, id_ + ext), quality=85)
    credits[id_] = {'fichier': id_ + ext, 'titre': fichier, 'auteur': AUTEURS.get(id_) or texte(m.get('Artist', {}).get('value')) or 'inconnu',
                    'licence': texte(m.get('LicenseShortName', {}).get('value')), 'page': i['descriptionurl']}
    print(id_, credits[id_]['licence']); time.sleep(2)

json.dump(credits, open(os.path.join(IMG, 'credits.json'), 'w'), ensure_ascii=False, indent=1)
with open(os.path.join(IMG, 'CREDITS.md'), 'w') as f:
    f.write('# Crédits des images (livre « Les matériaux des Anciens », rayon Atomes)\n\nToutes viennent de Wikimedia Commons, réduites à 640 px de large au plus par `donnees/images.py`.\n\n')
    f.write('| Fichier | Image Commons | Auteur | Licence |\n|---|---|---|---|\n')
    for c in credits.values(): f.write(f"| `{c['fichier']}` | [{c['titre']}]({c['page']}) | {c['auteur']} | {c['licence']} |\n")
with open(os.path.join(IMG, 'credits.js'), 'w') as f:
    f.write('// SPDX-License-Identifier: LGPL-3.0-or-later\n// Écrit par donnees/images.py : crédits des images (Wikimedia Commons)\nexport default ' + json.dumps(credits, ensure_ascii=False, indent=1) + ';\n')
