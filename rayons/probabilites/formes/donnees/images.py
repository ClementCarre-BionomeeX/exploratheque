#!/usr/bin/env python3
# SPDX-License-Identifier: LGPL-3.0-or-later
"""Télécharge les photos de vrais dés du livre « La forme des dés » (Wikimedia Commons uniquement),
réduites à 640 px au plus, et écrit ../images/CREDITS.md et ../images/credits.js (auteur, licence, adresse).
Ajoute aussi la photo des dés longs imprimés à la maison (copie réduite de apercu-des-longs.png, voir MAISON).
usage : python3 images.py"""
import io, json, os, re, time, urllib.parse, urllib.request, html
from PIL import Image

ICI = os.path.dirname(os.path.abspath(__file__))
IMG = os.path.join(ICI, '..', 'images')
UA = {'User-Agent': 'Exploratheque-educatif/1.0 (static educational site)'}
IMAGES = {  # id : fichier Commons
    'platoniciens': 'BluePlatonicDice2.jpg',
    'd10': 'Würfel, pentagonales Trapezoeder (W10) -- 2021 -- 5627.jpg',
    'd30': 'D30.jpg',
    'd50': 'D50 trapezohedron dice.JPG',
    'd2': 'D02.JPG',
    'd5': 'D05.jpg',
    'daldos': 'Daldøs die.jpg',
}
# Image faite à la maison (pas Commons) : rendu Blender des fichiers STL des dés longs imprimés en 3D
MAISON = {
    'des-longs': {'source': os.path.expanduser('~/Documents/des-longs/apercu-des-longs.png'),
                  'titre': 'Dés imprimés en 3D à la maison', 'auteur': 'Dés imprimés en 3D à la maison',
                  'licence': 'CC BY-SA 4.0 (L\'Exploratheque)', 'page': ''},
}

def get(url, essais=6):
    for k in range(essais):
        try: return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read()
        except Exception:
            if k == essais - 1: raise
            time.sleep(5 + 10 * k)

def texte(h): return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', h or ''))).strip()

def enregistrer(im, id_):
    if im.mode in ('RGBA', 'LA', 'P'):  # transparence : fond blanc
        im = im.convert('RGBA'); fond = Image.new('RGB', im.size, 'white'); fond.paste(im, mask=im.split()[3]); im = fond
    im = im.convert('RGB'); im.thumbnail((640, 640))  # 640 px au plus de côté
    im.save(os.path.join(IMG, id_ + '.jpg'), quality=85)

credits = {}
for id_, fichier in IMAGES.items():
    q = urllib.parse.urlencode({'action': 'query', 'format': 'json', 'prop': 'imageinfo', 'iiprop': 'url|extmetadata',
                                'iiurlwidth': 640, 'titles': 'File:' + fichier})
    p = next(iter(json.loads(get('https://commons.wikimedia.org/w/api.php?' + q))['query']['pages'].values()))
    i = p['imageinfo'][0]; m = i['extmetadata']
    enregistrer(Image.open(io.BytesIO(get(i.get('thumburl') or i['url']))), id_)
    credits[id_] = {'fichier': id_ + '.jpg', 'titre': fichier, 'auteur': texte(m.get('Artist', {}).get('value')) or 'inconnu',
                    'licence': texte(m.get('LicenseShortName', {}).get('value')), 'page': i['descriptionurl']}
    print(id_, credits[id_]['auteur'], '|', credits[id_]['licence']); time.sleep(2)
for id_, c in MAISON.items():
    enregistrer(Image.open(c['source']), id_)
    credits[id_] = {'fichier': id_ + '.jpg', 'titre': c['titre'], 'auteur': c['auteur'], 'licence': c['licence'], 'page': c['page']}

with open(os.path.join(IMG, 'CREDITS.md'), 'w') as f:
    f.write('# Crédits des images (livre « La forme des dés »)\n\nLes photos viennent de Wikimedia Commons, réduites à 640 px au plus par `../donnees/images.py`.\n'
            '`des-longs.jpg` est un rendu des fichiers 3D des dés longs imprimés à la maison (« Dés imprimés en 3D à la maison »).\n\n')
    f.write('| Fichier | Image | Auteur | Licence |\n|---|---|---|---|\n')
    for c in credits.values():
        lien = f"[{c['titre']}]({c['page']})" if c['page'] else c['titre']
        f.write(f"| `{c['fichier']}` | {lien} | {c['auteur']} | {c['licence']} |\n")
with open(os.path.join(IMG, 'credits.js'), 'w') as f:
    f.write('// SPDX-License-Identifier: LGPL-3.0-or-later\n// Écrit par donnees/images.py : crédits des images\nexport default ' + json.dumps(credits, ensure_ascii=False, indent=1) + ';\n')
