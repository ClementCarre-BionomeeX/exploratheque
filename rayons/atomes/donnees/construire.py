#!/usr/bin/env python3
"""Construit elements.json (lu par le site) à partir des fichiers de brut/ et de textes-fr.json.

Usage : python3 construire.py
Règle : une valeur absente des sources reste null (le site affiche « personne ne sait encore »).
Rien n'est inventé ici : chaque champ vient d'un fichier de brut/ (voir SOURCES.md),
sauf les textes français, écrits à partir des extraits PubChem (textes-fr.json).
"""
import json, os, re

ICI = os.path.dirname(os.path.abspath(__file__))
BRUT = os.path.join(ICI, 'brut')


def lire(nom):
    with open(os.path.join(BRUT, nom), encoding='utf-8') as f:
        return f.read()


def nombre(texte):
    """Premier nombre d'un texte (accepte « 1.5×10<sup>4</sup> », « 2.8×10<sup>−7</sup> »)."""
    if texte is None:
        return None
    t = texte.replace('&nbsp;', ' ').replace('−', '-').replace('<u>', '').replace('</u>', '')
    m = re.search(r'(-?\d+(?:\.\d+)?)\s*(?:×\s*10<sup>\s*(-?\d+)\s*</sup>)?', t)
    if not m:
        return None
    v = float(m.group(1))
    if m.group(2):
        v *= 10 ** int(m.group(2))
    return v


# ---------- 1. Tableau périodique PubChem ----------
tableau = json.loads(lire('pubchem-tableau-periodique.json'))['Table']
colonnes = tableau['Columns']['Column']
lignes = [dict(zip(colonnes, r['Cell'])) for r in tableau['Row']]

# ---------- 2. Extraits des pages élément PubChem ----------
pages = json.loads(lire('pubchem-elements-extraits.json'))


def textes(z, rubrique):
    return [' '.join(i['textes']) for i in pages[str(z)].get(rubrique, [])]


def predit(z, rubrique):
    return any('predicted' in t.lower() for t in textes(z, rubrique))


def radioactif(z):
    """Vrai si aucun isotope n'est marqué « Stable » dans la table AMDC recopiée par PubChem."""
    for info in pages[str(z)].get('Atomic Mass, Half Life, and Decay', []):
        if any(t.strip().startswith('Stable') for t in info['textes']):
            return False
    return True


UNITES = {'ys': 1e-24, 'zs': 1e-21, 'as': 1e-18, 'fs': 1e-15, 'ps': 1e-12, 'ns': 1e-9, 'us': 1e-6, 'ms': 1e-3,
          's': 1, 'm': 60, 'h': 3600, 'd': 86400, 'y': 31557600, 'ky': 31557600e3, 'My': 31557600e6,
          'Gy': 31557600e9, 'Ty': 31557600e12, 'Py': 31557600e15, 'Ey': 31557600e18, 'Zy': 31557600e21, 'Yy': 31557600e24}


def demi_vie_max_ans(z):
    """Plus longue demi-vie (en années) parmi les isotopes de la table AMDC, ou None."""
    meilleur = None
    for info in pages[str(z)].get('Atomic Mass, Half Life, and Decay', []):
        if not info['nom'].startswith('Half Life'):
            continue
        for t in info['textes']:
            m = re.match(r'\s*(\d+(?:\.\d+)?)\s*([a-zA-Z]+)\b', t)
            if m and m.group(2) in UNITES:
                v = float(m.group(1)) * UNITES[m.group(2)] / 31557600
                meilleur = v if meilleur is None or v > meilleur else meilleur
    return meilleur


def abondance_pubchem(z, rubrique):
    """« 5.63×104 milligrams per kilogram » : l'exposant a perdu son exposant dans le texte brut."""
    for t in textes(z, rubrique):
        if 'not applicable' in t.lower() or 'n/a' in t.lower():
            return None
        m = re.match(r'\s*(?:≤|<)?\s*(\d+(?:\.\d+)?)(?:×10(-?\d+))?\s', t)
        if m:
            v = float(m.group(1))
            if m.group(2):
                v *= 10 ** int(m.group(2))
            return v
    return None


# ---------- 3. Wikipédia : résistivité électrique (valeur « use » à 20 °C) ----------
def resistivites():
    """Ω·m à 20 °C. Ordre : ligne « use » de la page (293 K, sinon 298, 300, 273 K),
    sinon ligne WEL (WebElements, 293-298 K). Un élément dont une ligne porte « [sic] »
    (valeur douteuse signalée par la page elle-même) est laissé de côté."""
    w = json.loads(lire('wikipedia-resistivite.json'))['parse']['wikitext']
    blocs = re.split(r'^! colspan="7" \| ', w, flags=re.M)[1:]

    def en_ohm_metre(texte, defaut):
        t = texte.replace('&nbsp;', ' ')
        v = nombre(t)
        if v is None:
            return None
        if 'nΩm' in t:
            return v * 1e-9
        if 'µΩm' in t or 'μΩm' in t:
            return v * 1e-6
        if 'mΩm' in t:
            return v * 1e-3
        if 'Ωm' in t:
            return v
        return v * defaut

    res = {}
    for b in blocs:
        m = re.match(r'<!--\s*(\d+)\s*\w+\s*-->([^\n]*)', b)
        if not m:
            continue
        z, nom = int(m.group(1)), m.group(2)
        if z == 6 and 'diamond' in nom:
            continue  # carbone : on garde le graphite (mines de crayon)
        if z in res or '[sic]' in b:
            continue
        rangees = b.split('\n|-')
        valeur = None
        for r in rangees:
            if valeur is not None:
                break
            r = r.strip('\n')
            if re.match(r'(?:\|[^\n]*\n)?\|\s*use\b', r) or r.startswith('| use') or '\n| use' in r:
                une = re.search(r'use\s*\|\|\s*colspan="6"\s*\|[ \t]*(?:\([^)]*\))?[ \t]*([^\n]*)', r)
                if une and une.group(1).strip():
                    valeur = en_ohm_metre(une.group(1), 1e-8)  # sans unité : celle de la ligne LNG
                else:
                    for temp in ('293', '298', '300', '273'):
                        c = re.search(r'<!--at' + temp + r'-->[ \t]*([^\n]*)', r)
                        if c and c.group(1).strip():
                            valeur = en_ohm_metre(c.group(1), 1)
                            if valeur is not None:
                                break
        if valeur is None:
            for r in rangees:
                if r.strip('\n').startswith('| WEL'):
                    c = re.search(r'\(293 K–298 K\)\s*([^\n]*)', r.replace('&nbsp;', ' '))
                    if c:
                        valeur = en_ohm_metre(c.group(1), 1e-8)
        if valeur is not None:
            res[z] = valeur
    return res


# ---------- 4. Wikipédia : conductivité thermique (« usable value ») ----------
def conductivites_thermiques():
    w = json.loads(lire('wikipedia-conductivite-thermique.json'))['parse']['wikitext']
    res = {}
    for ligne in w.split('\n'):
        m = re.match(r'\|\s*(\d+)\s*\|\|\s*(\w+)\s*\|\|\s*\[\[[^\]]*\]\]\s*\|\|\s*(.*?)\s*(?:\|\||$)', ligne)
        if not m:
            continue
        z, cellule = int(m.group(1)), m.group(3)
        if z == 6 and 'graphite' in cellule:  # graphite, comme pour l'électricité
            cellule = cellule[cellule.index('(graphite)') + len('(graphite)'):]
        cellule = cellule.replace('&nbsp;', ' ')
        m2 = re.search(r'\(?(\d+(?:\.\d+)?)(?:[–-]\d+(?:\.\d+)?\))?\s*(m?)W/\(m·K\)', cellule)
        if not m2:
            continue
        v = float(m2.group(1)) * (1e-3 if m2.group(2) == 'm' else 1)
        res[z] = v
    return res


# ---------- 5. Wikipédia : abondance dans le Système solaire (Ahrens, atomes pour Si = 1) ----------
def abondances_solaires():
    w = json.loads(lire('wikipedia-abondances.json'))['parse']['wikitext']
    partie = w[w.index('==Sun and Solar System=='):]
    partie = partie[:partie.index('\n==', 5)]
    res = {}
    for m in re.finditer(r'<!--\s*(\d+)\s*\w+\s*-->.*?\n\|\s*<!--S1-->([^\n]*)\n\|\s*<!--Y1-->([^\n]*)\n\|\s*<!--Y2-->([^\n]*)', partie):
        z = int(m.group(1))
        v = None
        for cell in (m.group(4), m.group(3)):  # Y2 sinon Y1
            if '|' in cell:
                v = nombre(cell.split('|', 1)[1])
                if v is not None:
                    break
        if v is not None:
            res[z] = v
    total = sum(res.values())
    return {z: v / total for z, v in res.items()}  # fraction des atomes


# ---------- 6. Wikipédia : corps humain (fraction de la masse) ----------
def corps_humain():
    """Masse (kg) de chaque élément dans un adulte moyen de 70 kg (colonne « Mass (kg) »)."""
    w = json.loads(lire('wikipedia-corps-humain.json'))['parse']['wikitext']
    debut = w.index('! Atomic number !! Element')
    table = w[debut:w.index('|}', debut)]
    res = {}
    for ligne in table.split('\n'):
        m = re.match(r'\|\s*(\d+)\s*\|\|\s*\[\[[^\]]+\]\]\*?\s*\|\|', ligne)
        if not m:
            continue
        cellules = ligne.split('||')
        if len(cellules) < 4:
            continue
        kg = cellules[3]
        s = re.search(r'data-sort-value="([^"]+)"', kg)
        v = float(s.group(1)) if s else nombre(re.sub(r'<ref.*', '', kg).strip())
        if v is None:
            v2 = re.search(r'\{\{val\|([\d.]+)\|e=(-?\d+)\}\}', kg)
            v = float(v2.group(1)) * 10 ** int(v2.group(2)) if v2 else None
        if v is not None:
            res[int(m.group(1))] = v
    return res


# ---------- 7. Origine (J. Johnson, via le SVG de Wikimedia Commons) ----------
ORIGINES = {'b': 'big-bang', 'j': 'rayons-cosmiques', 'y': 'petites-etoiles', 'o': 'etoiles-neutrons',
            'g': 'grosses-etoiles', 'c': 'naines-blanches', 'z': 'laboratoire'}


def origines():
    svg = lire('nucleosynthese-johnson.svg')
    bloc = svg[svg.index("datass = [[field.strip()"):]
    bloc = bloc[bloc.index("'''") + 3:]
    bloc = bloc[:bloc.index("'''")]
    res = {}
    z = 0
    for ligne in bloc.strip('\n').split('\n'):
        champs = [c.strip() for c in ligne.split('|')]
        if not champs[0]:
            continue  # lignes de légende
        z += 1
        res[z] = {'symbole': champs[0], 'codes': [ORIGINES[c] for c in champs[4]]}
    return res


# ---------- 8. Wikidata : noms français ----------
def noms_fr():
    d = json.loads(lire('wikidata-noms-fr.json'))['results']['bindings']
    return {int(b['z']['value']): b['fr']['value'] for b in d}


FAMILLES = {
    'Nonmetal': 'non-métal', 'Noble gas': 'gaz noble', 'Alkali metal': 'métal alcalin',
    'Alkaline earth metal': 'métal alcalino-terreux', 'Metalloid': 'métalloïde', 'Halogen': 'halogène',
    'Post-transition metal': 'métal pauvre', 'Transition metal': 'métal de transition',
    'Lanthanide': 'lanthanide', 'Actinide': 'actinide',
}
ETATS = {'Solid': 'solide', 'Liquid': 'liquide', 'Gas': 'gaz'}


# Précisions tranchées le 13/12 (QUESTIONS.md n° 4 et 5), chacune vérifiée dans brut/wikipedia-fr-precisions.json.
# Aluminium et calcium : PubChem dit « Ancient », mais c'est l'alun et la chaux qu'on connaissait ;
# le métal lui-même a été isolé en 1825 (Ørsted) et en 1808 (Davy).
METAL_ISOLE = {
    13: ('Aluminium', 'En 1825, le chimiste et physicien danois [[Hans Christian Ørsted]]', 1825,
         "Dans l'Antiquité, on connaissait déjà l'alun (une poudre qui contient de l'aluminium), mais pas le métal."),
    20: ('Calcium', "ce n'est qu'en [[1808]] que le calcium fut découvert", 1808,
         "Dans l'Antiquité, on connaissait déjà la chaux (qui contient du calcium), mais pas le métal."),
}
# Gadolinium, dysprosium, holmium : attirés par un aimant seulement quand il fait assez froid
# (point de Curie : Gd ≈ 19 °C, Dy ≈ 90 K, Ho ≈ 19 K).
AIMANT_AU_FROID = {
    64: ('Gadolinium', '{{tmp|19|°C}}', "seulement au frais : en dessous d'environ 20 °C"),
    66: ('Dysprosium', '{{conversion|90.', "seulement au grand froid : en dessous d'environ −180 °C"),
    67: ('Holmium', '{{conversion|19|K|°C}}', "seulement au grand froid : en dessous d'environ −250 °C"),
}


def precisions_fr():
    w = json.loads(lire('wikipedia-fr-precisions.json'))
    for table in (METAL_ISOLE, AIMANT_AU_FROID):
        for z, (page, preuve, *_reste) in table.items():
            if preuve not in w[page]['wikitext']:
                raise SystemExit(f'précision {z} introuvable dans Wikipédia ({page})')


def main():
    rho = resistivites()
    kth = conductivites_thermiques()
    sol = abondances_solaires()
    humain = corps_humain()
    orig = origines()
    noms = noms_fr()
    fr = json.load(open(os.path.join(ICI, 'textes-fr.json'), encoding='utf-8'))
    precisions_fr()
    rho_cuivre = rho[29]
    elements = []
    for l in lignes:
        z = int(l['AtomicNumber'])
        sym = l['Symbol']
        etat_brut = l['StandardState']
        etat_prevu = etat_brut.startswith('Expected') or any('unknown' in t.lower() for t in textes(z, 'Physical Description'))
        etat = ETATS.get(etat_brut.replace('Expected to be a ', '').strip())
        periode = int(textes(z, 'Element Period Number')[0])
        g = textes(z, 'Element Group Number')[0]
        if 'Lanthanide' in g or 'Actinide' in g:
            groupe, ligne_tableau, colonne = None, (9 if 'Lanthanide' in g else 10), z - (57 if 'Lanthanide' in g else 89) + 3
        else:
            groupe = int(re.match(r'\d+', g).group())
            ligne_tableau, colonne = periode, groupe
        annee = l['YearDiscovered']
        o = orig.get(z)
        if o and o['symbole'] != sym:
            raise SystemExit(f'origines décalées en {z}')
        t = fr[str(z)]
        e = {
            'z': z, 'symbole': sym, 'nom': noms.get(z), 'nomAnglais': l['Name'],
            'masse': float(l['AtomicWeight']) if l['AtomicWeight'] else None,
            'famille': FAMILLES.get(l['GroupBlock'], l['GroupBlock']),
            'periode': periode, 'groupe': groupe, 'ligne': ligne_tableau, 'colonne': colonne,
            'etat': etat, 'etatPrevu': etat_prevu,
            'fusionK': float(l['MeltingPoint']) if l['MeltingPoint'] else None,
            'fusionPrevue': predit(z, 'Melting Point'),
            'ebullitionK': float(l['BoilingPoint']) if l['BoilingPoint'] else None,
            'ebullitionPrevue': predit(z, 'Boiling Point'),
            'densite': float(l['Density']) if l['Density'] else None,  # g/cm³
            'densitePrevue': predit(z, 'Density'),
            'decouverte': None if annee in ('', None) else ('Antiquité' if annee == 'Ancient' else int(annee)),
            'couleur': '#' + l['CPKHexColor'] if l['CPKHexColor'] else None,
            'resistivite': rho.get(z),  # Ω·m à 20 °C
            'conductiviteVsCuivre': round(rho_cuivre / rho[z], 6) if z in rho else None,
            'conductiviteThermique': kth.get(z),  # W/(m·K)
            'radioactif': radioactif(z),
            'demiVieMaxAns': demi_vie_max_ans(z) if radioactif(z) else None,
            'origines': o['codes'] if o else (['laboratoire'] if z > 103 else None),
            'croute': abondance_pubchem(z, 'Estimated Crustal Abundance'),  # mg/kg
            'ocean': abondance_pubchem(z, 'Estimated Oceanic Abundance'),  # mg/L
            'systemeSolaire': sol.get(z),  # fraction des atomes
            'corpsHumainKg': humain.get(z),  # kg dans un adulte de 70 kg
            'aspectAnglais': next((x for x in textes(z, 'Physical Description') if len(x) > 8), None),
        }
        e.update({k: t.get(k) for k in ('origineNom', 'decouverte', 'aspect', 'ouTrouver', 'usages', 'surprise', 'danger', 'magnetique', 'sources')})
        e['decouvreur'] = (t.get('decouverte') or {}).get('qui')
        e['recitDecouverte'] = (t.get('decouverte') or {}).get('texte')
        e['decouverte'] = None if annee in ('', None) else ('Antiquité' if annee == 'Ancient' else int(annee))
        if z in METAL_ISOLE:
            e['decouverte'], e['noteDecouverte'] = METAL_ISOLE[z][2], METAL_ISOLE[z][3]
        if z in AIMANT_AU_FROID:
            e['aimantFroid'] = AIMANT_AU_FROID[z][2]
        elements.append(e)
    sortie = os.path.join(ICI, 'elements.json')
    with open(sortie, 'w', encoding='utf-8') as f:
        f.write('[\n' + ',\n'.join(json.dumps(e, ensure_ascii=False) for e in elements) + '\n]\n')
    manque = {k: sum(1 for e in elements if e[k] is None) for k in ('fusionK', 'ebullitionK', 'densite', 'resistivite', 'conductiviteThermique', 'croute', 'systemeSolaire', 'corpsHumainKg', 'origines')}
    print('écrit', sortie, len(elements), 'éléments ; valeurs absentes :', manque)


if __name__ == '__main__':
    main()
