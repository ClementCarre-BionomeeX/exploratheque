#!/usr/bin/env python3
"""Construit ../donnees.js (module ES lu par les livres ET par les tests) à partir des fichiers de ce dossier.

Entrées :
  brut/wikipedia-articles.json   wikitexte des articles (telecharger.py)
  brut/resumes-articles.json     résumés d'articles scientifiques (Europe PMC)
  brut/pope97-absorption-eau.txt absorption de l'eau pure, Pope & Fry 1997
  faits.json                     chaque nombre utilisé, avec sa citation mot pour mot
  especes-abysses.json           espèces de la planche (ecrire-especes.py + telecharger.py photos)
  photos-livres.json             photos des pages
  regles-fabrique.json           règles du livre « Fabrique ton animal des abysses »

Vérifie que chaque citation se trouve bien dans la source (sinon : erreur, rien n'est écrit).
Usage : python3 construire.py
"""
import json, os, re, sys

ICI = os.path.dirname(os.path.abspath(__file__))
def lire(n): return json.load(open(os.path.join(ICI, n), encoding='utf-8'))

ART = lire('brut/wikipedia-articles.json')['articles']
RES = lire('brut/resumes-articles.json')['resumes']

def nettoyer(t):
    """Wikitexte sans les références <ref>…</ref> (mêmes règles que tests/vivant-abysses-check.mjs)."""
    return re.sub(r'<ref[^>]*/>|<ref.*?</ref>', '', t, flags=re.S)

def url_article(a): return f"https://en.wikipedia.org/w/index.php?oldid={ART[a]['revision']}"

erreurs = []

# ---------- Faits ----------
faits = {}
for f in lire('faits.json'):
    if 'article' in f:
        if f['article'] not in ART: erreurs.append(f'{f["id"]} : article absent {f["article"]}'); continue
        brut = ART[f['article']]['wikitexte']
        texte = brut + '\n' + nettoyer(brut)
        source = f"Wikipédia (anglais), « {ART[f['article']]['titre']} », {url_article(f['article'])}"
    else:
        r = RES[f['resume']]
        texte = r['abstractText']
        source = f"{r['authorString']} ({r['pubYear']}), « {r['title'].rstrip('.')} »" + (f", {r['journalTitle']}" if r.get('journalTitle') else '') + f", {r['url']}"
    if f['citation'] not in texte:
        erreurs.append(f'{f["id"]} : citation introuvable : {f["citation"][:80]}')
    v = f['valeur']
    if v is not None and f.get('verifNombre', True):
        chiffres = f['citation'].replace(',', '')
        rep = ('%g' % v)
        if rep not in chiffres: erreurs.append(f'{f["id"]} : la valeur {rep} n\'est pas dans la citation')
    faits[f['id']] = {'v': v, 'u': f.get('unite'), 'source': source}

# ---------- Espèces ----------
especes = lire('especes-abysses.json')
for e in especes:
    for x in e['faits']:
        a = [k for k, v in ART.items() if str(v['revision']) == x['source'].split('oldid=')[1]]
        if not a or x['citation'] not in nettoyer(ART[a[0]]['wikitexte']):
            erreurs.append(f'espèce {e["id"]} : citation introuvable : {x["citation"][:60]}')

# ---------- Absorption de l'eau pure (Pope & Fry 1997) ----------
absorption = []
for ligne in open(os.path.join(ICI, 'brut/pope97-absorption-eau.txt'), encoding='latin-1'):
    m = re.match(r'^\s*([0-9.]+)\s+([0-9.eE+-]+)\s*$', ligne)
    if m: absorption.append([float(m.group(1)), round(float(m.group(2)) * 100, 6)])  # 1/cm → 1/m
# Bandes de couleur : modèle « Spectral colors simple table » (Wikipédia)
gab = ART['Template:Spectral colors simple table']['wikitexte']
bandes = []
for nom, fr in [('violet', 'violet'), ('blue', 'bleu'), ('cyan', 'cyan'), ('green', 'vert'), ('yellow', 'jaune'), ('orange', 'orange'), ('red', 'rouge')]:
    m = re.search(r"'''(?:\[\[)?(?:[^|\]]*\|)?" + nom + r"(?:\]\])?'''.*?\n\|(\d+)–(\d+)", gab, flags=re.S)
    if not m: erreurs.append('bande ' + nom); continue
    bandes.append({'nom': fr, 'min': int(m.group(1)), 'max': int(m.group(2))})

# ---------- Eau qui bout selon la pression (Dean & Lange, via « Water (data page) ») ----------
eau = ART['Water (data page)']['wikitexte']
i = eau.find('Steam table'); j = eau.find('|}', i)
lignes = [l.strip('| ').strip() for l in eau[i:j].split('\n')]
ebullition = []
k = 0
while k < len(lignes) - 1:
    if re.fullmatch(r'[0-9.]+', lignes[k]) and re.fullmatch(r'[0-9.]+', lignes[k + 1]) and (k == 0 or lignes[k - 1] == '-'):
        ebullition.append([float(lignes[k]), round(float(lignes[k + 1]) / 100, 4)])  # °C, kPa → bar
        k += 2
    else:
        k += 1
if len(ebullition) < 20: erreurs.append(f'table de vapeur : {len(ebullition)} lignes seulement')

# ---------- Règles de la fabrique ----------
regles = lire('regles-fabrique.json') if os.path.exists(os.path.join(ICI, 'regles-fabrique.json')) else None
if regles:
    for r in regles['regles']:
        for s in r.get('faits', []):
            if s not in faits: erreurs.append(f'règle {r["id"]} : fait inconnu {s}')
    ids = {e['id'] for e in especes}
    for a in regles['animauxReels']:
        if a['id'] not in ids: erreurs.append(f'animal réel inconnu {a["id"]}')

if erreurs:
    print('\n'.join(erreurs)); sys.exit(1)

sortie = {
    'FAITS': faits, 'ESPECES': especes, 'PHOTOS_LIVRES': lire('photos-livres.json'),
    'ABSORPTION': absorption, 'BANDES': bandes, 'EBULLITION': ebullition, 'REGLES': regles,
    'SOURCE_POPE': 'R. M. Pope et E. S. Fry (1997), « Absorption spectrum (380–700 nm) of pure water. II. Integrating cavity measurements », Applied Optics 36, 8710–8723 ; données : https://omlc.org/spectra/water/data/pope97.txt',
    'SOURCE_SPECTRE': f"Wikipédia (anglais), modèle « Spectral colors simple table », {url_article('Template:Spectral colors simple table')}",
    'SOURCE_VAPEUR': f"Dean & Lange (1999), table de vapeur recopiée dans Wikipédia (anglais), « Water (data page) », {url_article('Water (data page)')}",
}
with open(os.path.join(ICI, '..', 'donnees.js'), 'w', encoding='utf-8') as f:
    f.write('// FICHIER FABRIQUÉ par donnees/construire.py — ne pas modifier à la main.\n')
    for k, v in sortie.items():
        f.write(f'export const {k} = {json.dumps(v, ensure_ascii=False)};\n')
print(f'{len(faits)} faits, {len(especes)} espèces, {len(absorption)} longueurs d\'onde, {len(bandes)} couleurs, {len(ebullition)} points d\'ébullition')
