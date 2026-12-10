#!/usr/bin/env python3
"""Vignettes : petites photos libres (Wikimedia Commons) posées à côté des noms d'êtres vivants.

Lit rayons/vivant/vignettes-liste.json. Pour chaque entrée :
  - trouve le fichier Commons (« File:… » imposé, ou image principale de l'article « wp:<langue>:<titre> ») ;
  - vérifie que la licence est libre (CC0, CC BY, CC BY-SA, domaine public) ;
  - télécharge une copie de 800 px, la réduit à 600 px au plus (JPEG qualité 76, ImageMagick `convert`)
    dans <dossier>/images/vignette-<id>.jpg ;
  - écrit <dossier>/vignettes.js (FICHIER FABRIQUÉ : export const VIGNETTES = {id: {fichier, nom, latin, note, auteur, licence, url}})
  - écrit la section « Vignettes » de <dossier>/images/CREDITS.md (entre deux marques, le reste du fichier est gardé).
Les chemins `fichier` partent de la racine du site (utilisables tels quels depuis livre.html).

usage (depuis la racine du dépôt) : python3 rayons/vivant/telecharger-vignettes.py [id …]
  sans argument : toutes les entrées ; une image déjà présente n'est pas retéléchargée (sauf si son id est donné).
"""
import json, os, re, subprocess, sys, time, html, urllib.parse, urllib.request, urllib.error

RACINE = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
LISTE = os.path.join(RACINE, 'rayons', 'vivant', 'vignettes-liste.json')
CACHE = os.path.join(RACINE, 'rayons', 'vivant', 'vignettes-sources.json')  # fichier Commons + crédits résolus (gardé)
UA = {'User-Agent': 'exploratheque-edu/1.0 (site educatif statique)'}
LIBRES = re.compile(r'^(CC0|CC BY(-SA)? [0-9.]+.*|Public domain|PD.*|No restrictions)$', re.I)
DEBUT, FIN = '<!-- vignettes : début (écrit par rayons/vivant/telecharger-vignettes.py) -->', '<!-- vignettes : fin -->'
TAILLE, QUALITE = 600, 76


def get(url):
    for k in range(8):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code != 429: raise
            time.sleep(15 * (k + 1))
        except (urllib.error.URLError, TimeoutError):
            time.sleep(5 + 3 * k)
    raise RuntimeError(url)


def api(hote, params):
    return json.loads(get(f'https://{hote}/w/api.php?' + urllib.parse.urlencode({**params, 'format': 'json'})))


def fichier_de(source):
    if source.startswith('File:'):
        return source[5:]
    _, langue, titre = source.split(':', 2)
    d = api(f'{langue}.wikipedia.org', {'action': 'query', 'titles': titre, 'prop': 'pageimages', 'piprop': 'name', 'redirects': 1})
    for p in d['query']['pages'].values():
        if 'pageimage' in p:
            return p['pageimage'].replace('_', ' ')
    raise RuntimeError(f'pas d\'image principale pour {source}')


def infos(fichier):
    d = api('commons.wikimedia.org', {'action': 'query', 'titles': 'File:' + fichier, 'prop': 'imageinfo',
                                      'iiprop': 'url|extmetadata', 'iiurlwidth': 800})
    p = next(iter(d['query']['pages'].values()))
    ii = p['imageinfo'][0]
    m = ii['extmetadata']
    propre = lambda k: html.unescape(re.sub(r'<[^>]+>', '', m.get(k, {}).get('value', ''))).strip()
    auteur = re.sub(r'\s+', ' ', propre('Artist')) or 'auteur inconnu'
    licence = propre('LicenseShortName')
    if not LIBRES.match(licence):
        raise RuntimeError(f'licence non libre ou inconnue pour {fichier} : {licence!r}')
    return {'commons': fichier, 'auteur': auteur[:120], 'licence': licence,
            'url': 'https://commons.wikimedia.org/wiki/File:' + urllib.parse.quote(fichier.replace(' ', '_')),
            'telecharger': ii.get('thumburl') or ii['url']}


def main(ids):
    liste = json.load(open(LISTE, encoding='utf-8'))['vignettes']
    cache = json.load(open(CACHE, encoding='utf-8')) if os.path.exists(CACHE) else {}
    for v in liste:
        cle = f"{v['dossier']}/{v['id']}"
        dest = os.path.join(RACINE, v['dossier'], 'images', f"vignette-{v['id']}.jpg")
        if os.path.exists(dest) and cle in cache and cache[cle].get('source') == v['source'] and v['id'] not in ids:
            continue
        print('→', cle, v['source'], flush=True)
        f = fichier_de(v['source'])
        inf = infos(f)
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        brut = dest + '.brut'
        open(brut, 'wb').write(get(inf.pop('telecharger')))
        subprocess.run(['convert', brut + '[0]', '-auto-orient', '-strip', '-background', 'white', '-flatten',
                        '-resize', f'{TAILLE}x{TAILLE}>', '-quality', str(QUALITE), dest], check=True)
        os.remove(brut)
        cache[cle] = {'source': v['source'], **inf}
        json.dump(cache, open(CACHE, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        time.sleep(1)
    # fichiers fabriqués, dossier par dossier
    dossiers = {}
    for v in liste:
        dossiers.setdefault(v['dossier'], []).append(v)
    for dossier, vs in dossiers.items():
        tout = {}
        for v in vs:
            c = cache[f"{dossier}/{v['id']}"]
            tout[v['id']] = {'fichier': f"{dossier}/images/vignette-{v['id']}.jpg", 'nom': v['nom'], 'latin': v['latin'],
                             'note': v['note'], 'auteur': c['auteur'], 'licence': c['licence'], 'url': c['url']}
        js = ('// FICHIER FABRIQUÉ par rayons/vivant/telecharger-vignettes.py (liste : rayons/vivant/vignettes-liste.json) — ne pas modifier à la main.\n'
              '// Petites photos libres (Wikimedia Commons) à poser à côté des noms d\'êtres vivants ; à afficher avec commun/vignette.js.\n'
              f'export const VIGNETTES = {json.dumps(tout, ensure_ascii=False, indent=1)};\n')
        open(os.path.join(RACINE, dossier, 'vignettes.js'), 'w', encoding='utf-8').write(js)
        lignes = [DEBUT, '', '## Vignettes (petites photos à côté des noms)', '',
                  f'Réduites à {TAILLE} px au plus (JPEG qualité {QUALITE}) par `rayons/vivant/telecharger-vignettes.py`.', '',
                  '| Fichier | Être vivant | Identification | Auteur | Licence | Source |', '|---|---|---|---|---|---|']
        for i, t in tout.items():
            lignes.append(f"| vignette-{i}.jpg | {t['nom']} ({t['latin'] or '—'}) | {t['note'] or 'espèce exacte'} | {t['auteur']} | {t['licence']} | <{t['url']}> |")
        lignes += ['', FIN]
        chemin = os.path.join(RACINE, dossier, 'images', 'CREDITS.md')
        ancien = open(chemin, encoding='utf-8').read() if os.path.exists(chemin) else f'# Crédits des images ({dossier})\n'
        ancien = re.sub(re.escape(DEBUT) + r'.*?' + re.escape(FIN) + r'\n?', '', ancien, flags=re.S).rstrip() + '\n\n'
        open(chemin, 'w', encoding='utf-8').write(ancien + '\n'.join(lignes) + '\n')
    print('ok :', sum(len(v) for v in dossiers.values()), 'vignettes')


if __name__ == '__main__':
    main(set(sys.argv[1:]))
