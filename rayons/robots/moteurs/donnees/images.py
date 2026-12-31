#!/usr/bin/env python3
"""Télécharge les images de la planche (Wikimedia Commons uniquement), réduites à 640 px au plus,
et écrit ../images/CREDITS.md et ../images/credits.json (auteur, licence, adresse) pour les légendes.
usage : python3 images.py [--tout]   (sans --tout : ne télécharge que les images qui manquent)"""
import io, json, os, re, sys, time, urllib.parse, urllib.request, html
from PIL import Image

ICI = os.path.dirname(os.path.abspath(__file__))
IMG = os.path.join(ICI, '..', 'images')
UA = {'User-Agent': 'Exploratheque-educatif/1.0 (static educational site)'}
IMAGES = {  # id : fichier Commons
    'grue-aimant': 'Industrial lifting magnet.jpg',
    'sturgeon': 'Sturgeon electromagnet.png',
    'henry': 'Joseph Henry electromagnet.png',
    'oersted': 'ETH-BIB-Oersted, Hans Christian (1777-1851)-Portrait-Portr 08146.tif',
    'moteur-ouvert': 'Entire DC machine cut open.jpg',
    'servo': 'Two hobby servo motors.jpg',
    'pas-a-pas': '28BYJ-48 unipolar stepper motor with ULN2003 driver.jpg',
    'verin': 'A pneumatic cylinder (Max. press 1.0MPa).jpg',
    'haut-parleur': 'Cutaway View Of Altec 604 Duplex Loudspeaker.jpg',
    'anticythere': 'Antikythera Fragment A (Front).webp',
    'cassette': 'Shimano Hyperglide cassette 8-speed CS-HG51 11-32.jpg',
    'homopolaire': 'Homopolar Motor Large.jpg',
    'led': '5mm Red LED.jpg',
    'microbit': 'BBC micro bit v2.jpg',
    'arduino': 'Arduino Uno - R3.jpg',
    'pico': 'Raspberry Pi Pico top and bottom.jpg',
    'pelleteuse': 'Blmexcavsm.jpg',
    # planche « Les cristaux qui bougent » (piézoélectricité)
    'allume-gaz': 'Allume gaz gros plan 1.jpg',
    'balance-curie': 'Piezoelectric balance presented by Pierre Curie to Lord Kelvin, Hunterian Museum, Glasgow.jpg',
    'interrupteur-sans-pile': 'Batteryless & Wireless Wallswitch.jpg',
    'moteur-piezo': 'Insides of a piezoelectric motor.JPG',
    'quartz-diapason': 'Inside QuartzCrystal-Tuningfork.jpg',  # « Les vérins », choix Huile : une pelleteuse et ses vérins hydrauliques
}

def get(url, essais=10):
    for k in range(essais):
        try: return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read()
        except Exception:
            if k == essais - 1: raise
            time.sleep(30 + 40 * k)

def texte(h): return html.unescape(re.sub(r'<[^>]+>', '', h or '')).strip()
AUTEURS = {'henry': 'auteur inconnu', 'oersted': 'auteur inconnu (ETH-Bibliothek Zürich)'}  # champs Commons trop longs ou vides

credits = {}
try: deja = {} if '--tout' in sys.argv else json.load(open(os.path.join(IMG, 'credits.json')))
except FileNotFoundError: deja = {}
for id_, fichier in IMAGES.items():
    if id_ in deja and deja[id_]['titre'] == fichier and os.path.exists(os.path.join(IMG, deja[id_]['fichier'])):
        credits[id_] = deja[id_]; continue  # déjà là : on garde
    q = urllib.parse.urlencode({'action': 'query', 'format': 'json', 'prop': 'imageinfo', 'iiprop': 'url|extmetadata',
                                'iiurlwidth': 640, 'titles': 'File:' + fichier})
    p = next(iter(json.loads(get('https://commons.wikimedia.org/w/api.php?' + q))['query']['pages'].values()))
    if 'imageinfo' not in p: print('   ABSENTE :', fichier); continue
    i = p['imageinfo'][0]; m = i['extmetadata']
    url = i['url']  # l'original (upload.wikimedia.org) : on le réduit nous-mêmes à 640 px
    ext = '.jpg'
    im = Image.open(io.BytesIO(get(url)))
    if im.mode in ('RGBA', 'LA', 'P'):  # transparence : fond blanc
        im = im.convert('RGBA'); fond = Image.new('RGB', im.size, 'white'); fond.paste(im, mask=im.split()[3]); im = fond
    im = im.convert('RGB'); im.thumbnail((640, 640))  # 640 px au plus de côté
    im.save(os.path.join(IMG, id_ + ext), quality=85)
    credits[id_] = {'fichier': id_ + ext, 'titre': fichier, 'auteur': AUTEURS.get(id_) or texte(m.get('Artist', {}).get('value')) or 'inconnu',
                    'licence': texte(m.get('LicenseShortName', {}).get('value')), 'page': i['descriptionurl']}
    print(id_, credits[id_]['licence']); time.sleep(20)

json.dump(credits, open(os.path.join(IMG, 'credits.json'), 'w'), ensure_ascii=False, indent=1)
with open(os.path.join(IMG, 'CREDITS.md'), 'w') as f:
    f.write('# Crédits des images (planches « Faire bouger » et « À fabriquer » (rayon Les robots))\n\nToutes viennent de Wikimedia Commons, réduites à 640 px de large au plus par `donnees/images.py`.\n\n')
    f.write('| Fichier | Image Commons | Auteur | Licence |\n|---|---|---|---|\n')
    for c in credits.values(): f.write(f"| `{c['fichier']}` | [{c['titre']}]({c['page']}) | {c['auteur']} | {c['licence']} |\n")
with open(os.path.join(IMG, 'credits.js'), 'w') as f:
    f.write('// SPDX-License-Identifier: LGPL-3.0-or-later\n// Écrit par donnees/images.py : crédits des images (Wikimedia Commons)\nexport default ' + json.dumps(credits, ensure_ascii=False, indent=1) + ';\n')
