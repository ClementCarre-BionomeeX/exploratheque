#!/usr/bin/env python3
"""Télécharge les photos (Wikimedia Commons, licences libres) de la planche Histoire du rayon « Faire de la science », les réduit (640 px, JPEG q75)
et écrit images/CREDITS.md + donnees/photos.json (auteur, licence, lien) lus par les livres.
usage : python3 donnees/images.py      (ImageMagick « convert » requis)"""
import html, json, os, re, subprocess, time, urllib.parse, urllib.request

ICI = os.path.dirname(os.path.abspath(__file__))
IMAGES = os.path.join(ICI, '..', 'images')
UA = {'User-Agent': 'Exploratheque-educatif/1.0 (static educational site)'}
LIBRES = re.compile(r'^(CC BY(-SA)? [0-9.]+|CC0|Public domain|CC BY-SA [0-9.]+ .*|CC BY [0-9.]+ .*|GFDL.*|Attribution|PD.*|Copyrighted free use)', re.I)

# fichier local → article Wikipédia (anglais) dont on prend l'image principale, ou « File:… » sur Commons
PHOTOS = {
    'wegener': ('Alfred Wegener', 'Alfred Wegener'), 'pasteur': ('Louis Pasteur', 'Louis Pasteur'),
    'le-verrier': ('Urbain Le Verrier', 'Urbain Le Verrier'), 'galle': ('Johann Gottfried Galle', 'Johann Gottfried Galle'),
    'biot': ('Jean-Baptiste Biot', 'Jean-Baptiste Biot'), 'chladni': ('Ernst Chladni', 'Ernst Chladni'),
    'marshall': ('Barry Marshall', 'Barry Marshall'), 'warren': ('Robin Warren', 'Robin Warren'),
    'lavoisier': ('Antoine Lavoisier', 'Antoine Lavoisier'), 'pluton': ('Pluto', 'Pluton photographiée par la sonde New Horizons'),
    'aigle': ("L'Aigle (meteorite)", "Un morceau de la météorite de L'Aigle"), 'redi': ('Francesco Redi', 'Francesco Redi'),
    'helicobacter': ('Helicobacter pylori', 'Helicobacter pylori vue au microscope'),
}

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
    t = re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', t or ''))).strip()
    return t.replace('Unknown authorUnknown author', 'auteur inconnu').replace('Unknown author', 'auteur inconnu')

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
        source, sujet = source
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
        f.write('# Crédits des photos (planche Histoire du rayon « Faire de la science »)\n\nToutes viennent de Wikimedia Commons, réduites à 640 px. '
                'Refaire : `python3 donnees/images.py`.\n\n| Fichier | Sujet | Auteur | Licence | Lien |\n|---|---|---|---|---|\n')
        for nom, i in sorted(infos.items()):
            f.write(f"| {i['fichier']} | {i['sujet']} | {i['auteur'].replace('|', '/')} | {i['licence']} | {i['url']} |\n")
