#!/usr/bin/env python3
"""Télécharge les images de la planche « L'électricité » (rayon Les robots) (Wikimedia Commons uniquement), réduites à 640 px au plus,
et écrit ../images/CREDITS.md et ../images/credits.json (auteur, licence, adresse) pour les légendes.
usage : python3 images.py"""
import io, json, os, re, time, urllib.parse, urllib.request, html
from PIL import Image

ICI = os.path.dirname(os.path.abspath(__file__))
IMG = os.path.join(ICI, '..', 'images')
UA = {'User-Agent': 'Exploratheque-educatif/1.0 (static educational site)'}
IMAGES = {  # id : fichier Commons
    'pile-volta': 'VoltaBattery.JPG',
    'resistances': 'Resistors on tape.jpg',
    'led': '5mm Red LED.jpg',
    'plaque-essai': '400 points breadboard.jpg',
    'multimetre': 'Digital Multimeter Aka.jpg',
    'pile-9v': 'Nine Volt Battery.JPG',
    'photoresistance': 'Photoresistor with orange background-7536.jpg',
    'potentiometre': 'Potentiometer.jpg',
    'buzzer': 'Piezo.jpg',
    'condensateurs': 'Electrolytic capacitors-P1090328.JPG',
}

def get(url, essais=8):  # appels espacés et réessayés : Wikimedia répond parfois « too many requests » (429)
    for k in range(essais):
        try: return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read()
        except Exception as e:
            if k == essais - 1: raise
            print('   attente', e); time.sleep(15 + 15 * k)

def texte(h): return html.unescape(re.sub(r'<[^>]+>', '', h or '')).strip()
AUTEURS = {}  # champs Commons trop longs ou vides : à remplir à la main si besoin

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
    f.write('# Crédits des images (planche « L’électricité », rayon Les robots)\n\nToutes viennent de Wikimedia Commons, réduites à 640 px de large au plus par `donnees/images.py`.\n\n')
    f.write('| Fichier | Image Commons | Auteur | Licence |\n|---|---|---|---|\n')
    for c in credits.values(): f.write(f"| `{c['fichier']}` | [{c['titre']}]({c['page']}) | {c['auteur']} | {c['licence']} |\n")
with open(os.path.join(IMG, 'credits.js'), 'w') as f:
    f.write('// SPDX-License-Identifier: LGPL-3.0-or-later\n// Écrit par donnees/images.py : crédits des images (Wikimedia Commons)\nexport default ' + json.dumps(credits, ensure_ascii=False, indent=1) + ';\n')
