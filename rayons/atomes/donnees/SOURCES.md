# Sources des données du rayon Atomes

Toutes les valeurs de `elements.json` viennent des fichiers de `brut/`, téléchargés le **2026-12-09**
par `telecharger.py`, puis transformés par `construire.py`. Une valeur absente des sources reste `null` :
le site affiche alors « personne ne sait encore » (éléments jamais fabriqués en quantité visible) ou
« pas de mesure dans nos sources ». Rien n'est complété de mémoire.

Pour tout refaire : `python3 telecharger.py && python3 construire.py`.

| Fichier de `brut/` | Source | Ce qu'on en tire |
|---|---|---|
| `pubchem-tableau-periodique.json` | PubChem, <https://pubchem.ncbi.nlm.nih.gov/rest/pug/periodictable/JSON> (fichier complet) | symbole, nom anglais, masse atomique, couleur CPK, état standard, fusion et ébullition (K), densité (g/cm³), famille, année de découverte |
| `pubchem-elements-extraits.json` | PubChem, pages élément `https://pubchem.ncbi.nlm.nih.gov/rest/pug_view/data/element/<Z>/JSON` (Z = 1…118). Rubriques recopiées mot pour mot : période, groupe, description physique, classification, densité, fusion, ébullition, abondance dans la croûte et l'océan, histoire, description, usages, sources, table des isotopes. Textes de Jefferson Lab, Los Alamos National Laboratory, CIAAW, IUPAC ; table des isotopes de l'AMDC (AIEA) | période et groupe (place dans le tableau) ; mention « predicted » (valeur prévue, jamais mesurée) ; abondance dans la croûte (mg/kg) et l'océan (mg/L) ; radioactivité (aucun isotope marqué « Stable ») et plus longue demi-vie ; base de tous les textes français |
| `wikipedia-resistivite.json` | Wikipédia (anglais), « Electrical resistivities of the elements (data page) », wikitext, révision 1292265395 (CRC Handbook, Lange, WebElements) | résistivité électrique à 20 °C → conductivité comparée au cuivre. Ligne « use » ; sinon ligne WebElements. Éléments dont la page signale une valeur « [sic] » laissés à null (P, Se). Carbone : graphite. |
| `wikipedia-conductivite-thermique.json` | Wikipédia (anglais), « Thermal conductivities of the elements », révision 1353716085 (CRC Handbook) | conductivité thermique (W/(m·K)), colonne « Usable value ». Carbone : graphite. |
| `wikipedia-abondances.json` | Wikipédia (anglais), « Abundances of the elements (data page) », révision 1287279459 | abondance dans le Système solaire (colonne Y2 Ahrens, sinon Y1 Kaye & Laby), ramenée à une fraction de tous les atomes |
| `wikipedia-corps-humain.json` | Wikipédia (anglais), « Composition of the human body », révision 1389198560 | masse (kg) de chaque élément dans un adulte moyen de 70 kg |
| `wikipedia-fr-precisions.json` | Wikipédia (français), pages « Aluminium » (révision 241032220), « Calcium » (236912713), « Gadolinium » (240419652), « Dysprosium » (240622340), « Holmium » (241068261), wikitext téléchargé le **2026-12-13** | précisions tranchées le 13/12 (voir plus bas) : année où le métal a été isolé (aluminium, calcium) ; température sous laquelle un aimant attire le gadolinium, le dysprosium, l'holmium |
| `wikidata-noms-fr.json` | Wikidata, requête SPARQL sur <https://query.wikidata.org/sparql> (libellés français des éléments chimiques, P1086 numéro atomique) | nom français |
| `nucleosynthese-johnson.svg` | Wikimedia Commons, « Nucleosynthesis periodic table.svg » (CMG Lee, d'après Jennifer Johnson, Ohio State University), <https://upload.wikimedia.org/wikipedia/commons/3/31/Nucleosynthesis_periodic_table.svg>. Les données sont dans le script Python inclus dans le fichier. | origine des atomes du Système solaire (Big Bang, rayons cosmiques, petites étoiles, grosses étoiles qui explosent, naines blanches qui explosent, fusion d'étoiles à neutrons, laboratoire). Éléments 104 à 118 absents de ce tableau : notés « laboratoire » (les pages PubChem disent qu'ils n'ont été que fabriqués). |

## Textes français (`textes-fr.json`)

Origine du nom, découverte, aspect, où le trouver, usages, fait étonnant, danger, magnétisme :
écrits en français simple **uniquement à partir des extraits PubChem** de chaque élément
(Jefferson Lab, Los Alamos, CIAAW, IUPAC), le champ `sources` dit lesquels. Quand un extrait ne dit rien, le champ est `null`.

## Précisions tranchées le 13/12 (`METAL_ISOLE`, `AIMANT_AU_FROID` dans `construire.py`)

- **Aluminium et calcium** : PubChem donne « Ancient » comme année de découverte. Ce que l'Antiquité connaissait,
  c'est l'alun et la chaux, pas le métal. On met l'année où le métal a été isolé : **1825** (aluminium, Ørsted)
  et **1808** (calcium, Davy), d'après Wikipédia (français) et les extraits PubChem (Jefferson Lab, Los Alamos).
  Le champ `noteDecouverte` le dit à l'enfant. `construire.py` s'arrête si la phrase citée disparaît de la page.
- **Aimant au froid** : le gadolinium n'est attiré qu'en dessous d'environ 19 °C (point de Curie ≈ 292 K),
  le dysprosium en dessous d'environ −183 °C (≈ 90 K), l'holmium en dessous d'environ −254 °C (≈ 19 K),
  d'après Wikipédia (français). Champ `aimantFroid`.

## Repères fixes utilisés par les fiches (pas des données d'élément)

Congélateur −18 °C, eau qui bout 100 °C, four de cuisine 250 °C, lave environ 1 200 °C,
surface du Soleil environ 5 500 °C ; eau : 1 g/cm³. Ce sont des repères pour se représenter les nombres.
