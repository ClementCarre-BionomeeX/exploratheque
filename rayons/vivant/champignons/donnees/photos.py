#!/usr/bin/env python3
"""Télécharge la photo principale de quelques articles Wikipédia (anglais) depuis Wikimedia Commons,
vérifie que la licence est libre, la réduit (800 px max, JPEG qualité 80 via ImageMagick `convert`)
et écrit ../images/CREDITS.md + ../images/credits.json (auteur, licence, lien).
usage : python3 photos.py"""
import json, os, re, subprocess, time, html, urllib.parse, urllib.request, urllib.error

ICI = os.path.dirname(os.path.abspath(__file__))
IMAGES = os.path.join(ICI, '..', 'images')
UA = {'User-Agent': 'exploratheque-edu/1.0 (site educatif statique)'}
# id de la photo -> article Wikipédia anglais dont on prend l'image principale (ou fichier Commons imposé)
PHOTOS = {
    'amanite-phalloide': 'Amanita phalloides',
    'rond-sorciere': 'Fairy ring',
    'fourmi-zombie': 'Ophiocordyceps unilateralis',
    'mycelium': 'Mycelium',
    'sporee': 'Spore print',
    'armillaire': 'Armillaria ostoyae',
    'marasme': 'Marasmius oreades',
    'vesse-geante': 'Calvatia gigantea',
    'ganoderme': 'Ganoderma applanatum',
    'bois-pourri': 'Wood-decay fungus',
    'beauveria': 'Beauveria bassiana',
}
LIBRES = re.compile(r'^(CC0|CC BY(-SA)? [0-9.]+|Public domain|PD|CC BY-SA [0-9.]+ .*|CC BY [0-9.]+ .*)', re.I)

def get(url):
    for k in range(8):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code != 429: raise
            time.sleep(15 * (k + 1))
        except (urllib.error.URLError, TimeoutError):
            time.sleep(5)
    raise RuntimeError(url)

def api(params):
    return json.loads(get('https://en.wikipedia.org/w/api.php?' + urllib.parse.urlencode({**params, 'format': 'json'})))

def texte(h):
    return html.unescape(re.sub(r'<[^>]+>', '', h or '')).strip()

def main():
    os.makedirs(IMAGES, exist_ok=True)
    fichierCredits = os.path.join(IMAGES, 'credits.json')
    credits = json.load(open(fichierCredits)) if os.path.exists(fichierCredits) else {}
    for id_, article in PHOTOS.items():
        if id_ in credits and os.path.exists(os.path.join(IMAGES, credits[id_]['fichier'])):
            continue
        time.sleep(4)
        d = api({'action': 'query', 'prop': 'pageimages', 'piprop': 'name', 'titles': article, 'redirects': 1})
        page = next(iter(d['query']['pages'].values()))
        nom = page.get('pageimage')
        if not nom:
            print('pas d\'image', article); continue
        time.sleep(4)
        d = api({'action': 'query', 'prop': 'imageinfo', 'iiprop': 'url|extmetadata', 'iiurlwidth': 800, 'titles': 'File:' + nom})
        info = next(iter(d['query']['pages'].values()))['imageinfo'][0]
        meta = info['extmetadata']
        licence = texte(meta.get('LicenseShortName', {}).get('value'))
        if not LIBRES.match(licence):
            print('licence refusée', nom, licence); continue
        auteur = texte(meta.get('Artist', {}).get('value')) or 'inconnu'
        brut = os.path.join(IMAGES, id_ + '.orig')
        with open(brut, 'wb') as f:
            f.write(get(info.get('thumburl') or info['url']))
        sortie = id_ + '.jpg'
        subprocess.run(['convert', brut, '-resize', '800x800>', '-strip', '-quality', '80', os.path.join(IMAGES, sortie)], check=True)
        os.remove(brut)
        credits[id_] = {'fichier': sortie, 'auteur': auteur[:120], 'licence': licence,
                        'url': info['descriptionurl'], 'article': article}
        print('photo', id_, licence, auteur[:60])
        json.dump(credits, open(fichierCredits, 'w'), ensure_ascii=False, indent=1)
    lignes = ['# Crédits des photos (planche Champignons)', '',
              'Photos de Wikimedia Commons, réduites à 800 px (JPEG qualité 80) par `donnees/photos.py`.', '',
              '| Fichier | Auteur | Licence | Source |', '|---|---|---|---|']
    for c in credits.values():
        lignes.append(f"| {c['fichier']} | {c['auteur']} | {c['licence']} | <{c['url']}> |")
    open(os.path.join(IMAGES, 'CREDITS.md'), 'w').write('\n'.join(lignes) + '\n')

if __name__ == '__main__':
    main()
