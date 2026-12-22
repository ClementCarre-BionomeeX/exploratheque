#!/usr/bin/env python3
"""Vérifie et complète donnees/faits.json (planche Insectes).

Chaque fait = { v, u, src, cite } écrit à la main à partir des fichiers de brut/.
Ce script :
  - vérifie que la citation « cite » se trouve mot pour mot dans brut/<src> (espaces normalisés) ;
  - vérifie que chaque nombre de « v » apparaît dans la citation (en chiffres, ou en toutes lettres en anglais) ;
  - ajoute « url » (adresse exacte de la révision) et « court » (nom court de la source) lus dans l'en-tête du fichier brut.
usage : python3 donnees/construire.py   → « N faits vérifiés » (code de sortie 1 en cas d'erreur)
"""
import json, os, re, sys

ICI = os.path.dirname(os.path.abspath(__file__))
MOTS = {1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight', 9: 'nine', 10: 'ten',
        11: 'eleven', 12: 'twelve', 14: 'fourteen', 20: 'twenty', 1000000: 'a million'}

def norm(t):
    return re.sub(r'\s+', ' ', t).strip()

def entete(src):
    lignes = open(os.path.join(ICI, 'brut', src)).read().split('\n')
    m = re.match(r'Source : Wikipédia \((\w+)\), « (.+?) », révision', lignes[0])
    if m: return lignes[1].strip(), f'Wikipédia {m.group(1)} : {m.group(2)}'
    m = re.match(r'Source : PubMed PMID (\d+), (\S+)', lignes[0])
    if m: return m.group(2), f'PubMed {m.group(1)}'
    m = re.match(r'Source : (.+?), (https?://\S+)', lignes[0])
    if m: return m.group(2), m.group(1)
    raise ValueError(f'en-tête inconnu dans {src}')

def nombreDansCitation(x, cite):
    c = cite.replace(',', '').replace(' ', '').replace(' ', ' ')
    nombres = re.findall(r'\d+(?:\.\d+)?', c)
    if any(float(k) == float(x) for k in nombres): return True
    mot = MOTS.get(int(x)) if float(x).is_integer() else None
    return bool(mot and re.search(rf'\b{mot}\b', cite, re.I))

def main():
    chemin = os.path.join(ICI, 'faits.json')
    faits = json.load(open(chemin))
    erreurs = []
    for cle, f in faits.items():
        try:
            texte = norm(open(os.path.join(ICI, 'brut', f['src'])).read())
        except FileNotFoundError:
            erreurs.append(f'{cle} : fichier brut absent {f["src"]}'); continue
        if norm(f['cite']) not in texte: erreurs.append(f'{cle} : citation introuvable dans {f["src"]}')
        vals = f['v'] if isinstance(f['v'], list) else ([] if f['v'] is None else [f['v']])
        for x in vals:
            if not nombreDansCitation(x, f['cite']): erreurs.append(f'{cle} : {x} absent de la citation')
        f['url'], f['court'] = entete(f['src'])
    json.dump(faits, open(chemin, 'w'), ensure_ascii=False, indent=1)
    if erreurs:
        print('\n'.join(erreurs)); sys.exit(1)
    print(f'{len(faits)} faits vérifiés')

# ---------- Les espèces que la planche met en avant (fiches du rayon Vivant, schéma : commun/SCHEMA-ESPECE.md) ----------
# (id, nomFr, nomLatin, groupe, taille_m, tailleMesure, poids_kg, photo, [(texte, clé du fait)], [livres])
def fr(x):
    return f'{x:,}'.replace(',', '\u202f').replace('.', ',') if isinstance(x, int) else str(x).replace('.', ',')

TITRES = {'cle-determination': 'Qui es-tu, petite bête ?', 'scarabee-loupe': 'Le scarabée à la loupe', 'metamorphose': 'La métamorphose',
          'records-insectes': 'Les records des insectes', 'compter-insectes': "Compter ce qu'on ne peut pas compter",
          'pas-de-geant': 'Pourquoi pas de scarabée géant ?', 'couleurs-insectes': 'Des couleurs sans peinture',
          'bousier-etoiles': 'Le bousier et la Voie lactée', 'bombardier': 'Le scarabée bombardier'}

# le fait d'où vient taille_m de chaque espèce (source de la valeur dans la fiche)
TAILLE_FAIT = {'goliath': 'goliathAdulte', 'scarabee-hercule': 'herculeLongueur', 'titan': 'titanLongueur', 'lucane-cerf-volant': 'lucaneMale',
               'coccinelle': 'coccinelleLongueur', 'cetoine-doree': 'cetoineLongueur', 'chrysina-gloriosa': 'chrysinaLongueur', 'meganeura': 'meganeuraEnvergure'}

def especes(faits, photos):
    V = lambda k: faits[k]['v']
    E = [
        ('goliath', 'Goliath', 'Goliathus goliatus', 'insecte (coléoptère, scarabéidé)', V('goliathAdulte')[1] / 100, 'longueur', None, 'goliath',
         [(f"La larve peut dépasser {V('goliathLarve')} grammes et mesurer {V('goliathLarveLongueur')} mm ; l'adulte ne pèse qu'environ la moitié.", 'goliathLarve'),
          (f"Les adultes mesurent de {V('goliathAdulte')[0]} à {V('goliathAdulte')[1]} cm.", 'goliathAdulte')], ['records-insectes']),
        ('scarabee-hercule', 'Scarabée hercule', 'Dynastes hercules', 'insecte (coléoptère, scarabéidé)', V('herculeLongueur') / 1000, 'longueur', None, 'hercule',
         [(f"Le mâle atteint {V('herculeLongueur')} mm en comptant sa corne : le plus long coléoptère si on compte les cornes.", 'herculeLongueur'),
          (f"Sans la corne, le corps mesure de {V('herculeCorps')[0]} à {V('herculeCorps')[1]} mm.", 'herculeCorps')], ['records-insectes']),
        ('titan', 'Titan', 'Titanus giganteus', 'insecte (coléoptère, longicorne)', V('titanLongueur') / 1000, 'longueur', None, 'titan',
         [(f"Un des plus grands insectes connus : plus de {V('titanLongueur')} mm de long.", 'titanLongueur')], ['records-insectes', 'pas-de-geant']),
        ('lucane-cerf-volant', 'Lucane cerf-volant', 'Lucanus cervus', 'insecte (coléoptère, lucanidé)', V('lucaneMale') / 100, 'longueur', None, 'lucane',
         [(f"Sa larve met de {V('lucaneLarve')[0]} à {V('lucaneLarve')[1]} ans à se transformer, mais l'adulte ne vit que quelques semaines.", 'lucaneLarve'),
          ("Les mandibules des mâles ressemblent à des bois de cerf.", 'mandibulesCerf')], ['metamorphose', 'cle-determination', 'scarabee-loupe']),
        ('hanneton', 'Hanneton commun', 'Melolontha melolontha', 'insecte (coléoptère, scarabéidé)', None, None, None, 'hanneton',
         [(f"Sa larve, le ver blanc, vit {V('hannetonLarve')[0]} à {V('hannetonLarve')[1]} ans sous terre ; l'adulte vit {V('hannetonAdulte')[0]} à {V('hannetonAdulte')[1]} semaines.", 'hannetonLarve'),
          (f"Le mâle a {V('lamellesHanneton')[0]} lamelles au bout des antennes, la femelle {V('lamellesHanneton')[1]}.", 'lamellesHanneton')], ['metamorphose', 'scarabee-loupe']),
        ('coccinelle', 'Coccinelle à sept points', 'Coccinella septempunctata', 'insecte (coléoptère, coccinellidé)', V('coccinelleLongueur')[1] / 1000, 'longueur', None, 'coccinelle',
         [(f"De l'œuf à l'adulte, il ne faut qu'environ {V('coccinelleCycle')} semaines.", 'coccinelleCycle')], ['metamorphose', 'cle-determination']),
        ('onthophage', 'Onthophage taureau', 'Onthophagus taurus', 'insecte (coléoptère, scarabéidé bousier)', None, None, None, 'onthophage',
         [(f"Il a tiré {fr(V('forceBousier'))} fois sa propre masse : l'animal le plus fort par rapport à sa taille.", 'forceBousier')], ['records-insectes']),
        ('bousier', 'Bousier africain', 'Scarabaeus satyrus', 'insecte (coléoptère, scarabéidé bousier)', None, None, None, 'bousier',
         [("Il roule sa boule tout droit la nuit en se guidant sur la Voie lactée.", 'satyrusNuit'),
          ("Dans un planétarium, il s'oriente aussi bien sous la Voie lactée seule que sous tout le ciel étoilé.", 'dackePlanetarium')], ['bousier-etoiles']),
        ('scarabee-bombardier', 'Scarabée bombardier', 'Brachinus crepitans', 'insecte (coléoptère, carabidé)', None, None, None, 'brachine',
         [(f"Il tire un jet chimique presque à {V('bombardierTemperature')} °C.", 'bombardierTemperature'),
          (f"Le jet est fait d'environ {V('bombardierCadence')} petites explosions par seconde.", 'bombardierCadence')], ['bombardier']),
        ('cetoine-doree', 'Cétoine dorée', 'Cetonia aurata', 'insecte (coléoptère, scarabéidé)', V('cetoineLongueur') / 1000, 'longueur', None, 'cetoine',
         [("Son vert métallique n'est pas un pigment : c'est la structure de sa carapace, qui renvoie une lumière qui tourne vers la gauche.", 'cetoineStructure'),
          ("À travers des lunettes de cinéma 3D, un œil la voit brillante, l'autre sans couleur.", 'cetoinePolarisee')], ['couleurs-insectes']),
        ('chrysina-gloriosa', 'Scarabée glorieux', 'Chrysina gloriosa', 'insecte (coléoptère, scarabéidé)', V('chrysinaLongueur')[1] / 1000, 'longueur', None, 'chrysina-gloriosa',
         [("Ses bandes argentées et vertes viennent de fibres de chitine rangées en spirale, comme un cristal liquide.", 'chrysinaCristal'),
          ("Avec un filtre qui bloque la lumière tournant à droite, il paraît presque noir.", 'bradyNoir')], ['couleurs-insectes']),
        ('chrysina-resplendens', 'Scarabée doré', 'Chrysina resplendens', 'insecte (coléoptère, scarabéidé)', None, None, None, 'chrysina-resplendens',
         [("Il fait partie des scarabées, dont les carapaces sont une des rares sources naturelles de « lumière qui tourne » (polarisée circulairement).", 'bradyRare'),
          ("Chez les scarabées, de minuscules structures en spirale dans la carapace donnent des couleurs irisées, qui changent selon l'angle.", 'spiraleScarabees')], ['couleurs-insectes']),
        ('rosalie-des-alpes', 'Rosalie des Alpes', 'Rosalia alpina', 'insecte (coléoptère, longicorne)', None, None, None, 'rosalie',
         [("Comme la plupart des longicornes, ses antennes sont aussi longues que son corps, ou plus.", 'antennesLongues')], ['cle-determination']),
        ('balanin-des-noisettes', 'Balanin des noisettes', 'Curculio nucum', 'insecte (coléoptère, charançon)', None, None, None, 'balanin',
         [("Comme tous les charançons, sa tête se prolonge en un long museau.", 'museau')], ['cle-determination']),
        ('meganeura', 'Meganeura', 'Meganeura monyi', 'insecte disparu (proche des libellules)', V('meganeuraEnvergure')[1] / 100, 'envergure', None, 'meganeura',
         [(f"Environ {V('meganeuraEnvergure')[0]} à {V('meganeuraEnvergure')[1]} cm d'envergure, il y a environ {V('meganeuraAge')} millions d'années.", 'meganeuraEnvergure')], ['pas-de-geant']),
    ]
    import json as _j
    cle = _j.load(open(os.path.join(ICI, 'cle.json')))
    sortie = []
    for (id_, nomFr, latin, groupe, taille, mesure, poids, ph, fts, livres) in E:
        def source(k):
            if k in faits: f = faits[k]
            else:  # questions de la clé
                q = cle['questions'][k]; f = {'src': q['src'], 'cite': q['cite']}; f['url'], f['court'] = entete(q['src'])
            return {'nom': f['court'], 'url': f['url'], 'citation': f['cite'], 'brut': f"insectes/donnees/brut/{f['src']}"}
        p = photos.get(ph)
        e = {'id': id_, 'nomFr': nomFr, 'nomLatin': latin, 'groupe': groupe, 'planche': 'insectes', 'branche': 'insectes',
             'classification': {'regne': 'Animalia', 'embranchement': 'Arthropoda', 'classe': 'Insecta', 'ordre': 'Meganisoptera' if id_ == 'meganeura' else 'Coleoptera'},
             'taille_m': taille, 'profondeur_m': None, 'poids_kg': poids,
             'faits': [{'texte': t, 'source': source(k)} for t, k in fts],
             'liens': [{'l': f'vivant/{l}', 'titre': TITRES[l]} for l in livres],
             'photo': {'fichier': f"insectes/images/{p['fichier']}", 'auteur': p['auteur'], 'licence': p['licence'], 'url': p['url']} if p else None}
        if mesure: e['tailleMesure'] = mesure
        if taille is not None and id_ in TAILLE_FAIT: e['valeurs'] = {'taille_m': source(TAILLE_FAIT[id_])}
        sortie.append(e)
    return sortie

def tableSources(F):
    """Réécrit le tableau « Fichiers de brut/ » à la fin de SOURCES.md (qui utilise quel fichier)."""
    C = json.load(open(os.path.join(ICI, 'cle.json')))
    usage = {}
    for k, f in F.items(): usage.setdefault(f['src'], []).append(k)
    for k, q in C['questions'].items(): usage.setdefault(q['src'], []).append(f'clé:{k}')
    lignes = []
    for fic in sorted(os.listdir(os.path.join(ICI, 'brut'))):
        t = open(os.path.join(ICI, 'brut', fic)).read().split('\n')
        lignes.append(f"| `{fic}` | {t[0].replace('Source : ', '')} {t[1] if t[1].startswith('http') else ''} | {', '.join(usage.get(fic, ['(non cité)']))} |")
    chemin = os.path.join(ICI, 'SOURCES.md'); txt = open(chemin).read()
    debut = txt.index('## Fichiers de `brut/`')
    open(chemin, 'w').write(txt[:debut] + '## Fichiers de `brut/`\n\n| Fichier | Source | Faits qui l\'utilisent |\n|---|---|---|\n' + '\n'.join(lignes) + '\n')

if __name__ == '__main__':
    main()
    F = json.load(open(os.path.join(ICI, 'faits.json')))
    P = json.load(open(os.path.join(ICI, 'photos.json')))
    E = especes(F, P)
    json.dump(E, open(os.path.join(ICI, 'especes-insectes.json'), 'w'), ensure_ascii=False, indent=1)
    print(f'{len(E)} espèces écrites dans especes-insectes.json')
    tableSources(F)
