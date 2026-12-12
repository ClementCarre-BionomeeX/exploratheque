#!/usr/bin/env python3
"""Télécharge les images de la planche (Wikimedia Commons uniquement), réduites à 640 px au plus,
et écrit ../images/CREDITS.md et ../images/credits.json (auteur, licence, adresse) pour les légendes.
usage : python3 images.py"""
import io, json, os, re, time, urllib.error, urllib.parse, urllib.request, html
from PIL import Image

ICI = os.path.dirname(os.path.abspath(__file__))
IMG = os.path.join(ICI, '..', 'images')
UA = {'User-Agent': 'Exploratheque-educatif/1.0 (static educational site)'}
IMAGES = {  # id : fichier Commons
    'hc-sr04': 'HC SR04 Ultrasonic Module.jpg',
    'suiveur': 'Line following robot.JPG',
    'suiveur-dessous': 'BottomViewLineFollower.jpg',
    'roomba': 'Roomba original.jpg',
    'roomba-dessous': 'Roomba 805 underside.jpg',
    'unimate': 'Unimate 500 PUMA Deutsches Museum.jpg',
    'sojourner': 'Sojourner on Mars PIA01122.jpg',
    'tortue-walter': "Replica of Grey Walter's tortoise (3572415081).jpg",
    'photoresistance': '25mm light-dependent resistor (LDR) (1).jpg',
    'disque-encodeur': 'Optical positioning disk.jpg',
    'bras-industriel': 'Industrial robot.jpg',
    'lauron': 'Lauron4c 2009 FZI Karlsruhe.jpg',
    'roues-curiosity': 'Mars Science Laboratory wheels.jpg',
}

def get(url, essais=8):
    for k in range(essais):
        try: return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read()
        except urllib.error.HTTPError as e:  # « too many requests » : on attend ce que le serveur demande
            if k == essais - 1: raise
            time.sleep(int(e.headers.get('Retry-After') or 0) or (15 + 20 * k))
        except Exception:
            if k == essais - 1: raise
            time.sleep(10 + 15 * k)

def texte(h): return html.unescape(re.sub(r'<[^>]+>', '', h or '')).strip()
AUTEURS = {}  # champs Commons trop longs ou vides

credits = {}
for id_, fichier in IMAGES.items():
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
    print(id_, credits[id_]['licence']); time.sleep(5)

json.dump(credits, open(os.path.join(IMG, 'credits.json'), 'w'), ensure_ascii=False, indent=1)
with open(os.path.join(IMG, 'CREDITS.md'), 'w') as f:
    f.write('# Crédits des images (planches « Sentir » et « Le cerveau du robot »)\n\nToutes viennent de Wikimedia Commons, réduites à 640 px de large au plus par `donnees/images.py`.\n\n')
    f.write('| Fichier | Image Commons | Auteur | Licence |\n|---|---|---|---|\n')
    for c in credits.values(): f.write(f"| `{c['fichier']}` | [{c['titre']}]({c['page']}) | {c['auteur']} | {c['licence']} |\n")
with open(os.path.join(IMG, 'credits.js'), 'w') as f:
    f.write('// SPDX-License-Identifier: LGPL-3.0-or-later\n// Écrit par donnees/images.py : crédits des images (Wikimedia Commons)\nexport default ' + json.dumps(credits, ensure_ascii=False, indent=1) + ';\n')
