# Sources de la planche Histoire (rayon « Faire de la science »)

Livres : `remise-en-question` (Les savants qui avaient tort) et `etre-sur` (Comment être sûr ?).

Tous les faits historiques, dates et nombres viennent des fichiers de `brut/`, téléchargés le **2026-12-10** par
`telecharger.py` : textes Wikipédia complets (CC BY-SA 4.0), chacun avec le **numéro de révision** exact dans son en-tête
(`https://<langue>.wikipedia.org/w/index.php?oldid=…`). Rien n'est écrit de mémoire.

## Comment c'est construit

```
python3 telecharger.py      # (re)télécharge brut/ (une page déjà là n'est pas retéléchargée)
python3 images.py           # portraits et photos Wikimedia Commons → ../images/ (≤ 640 px) + ../images/CREDITS.md + photos.json
python3 construire.py       # vérifie chaque fait de faits-source.py (citation mot pour mot dans brut/, valeur dans la citation)
                            # et écrit faits.json, lu par les livres
node ../../../../tests/science-histoire-check.mjs   # refait ces vérifications + calculs + chaque nombre écrit dans les textes
```

- `faits-source.py` : un fait = `(clé, valeur(s), fichier brut, citation)`. Les livres n'écrivent jamais un nombre historique
  à la main : ils passent par `n()`, `an()`, `v()` de `../histoire.js`, et chaque fait cité affiche sa source cliquable
  (`src()`), avec la citation exacte au survol.
- `photos.json` : auteur, licence et lien Commons de chaque image (aussi dans `../images/CREDITS.md`) ; le crédit est écrit
  sous chaque image.

## Pages utilisées (31)

| Sujet | Pages Wikipédia |
|---|---|
| Pierres tombées du ciel | en : L'Aigle (meteorite), Ernst Chladni |
| Dérive des continents | en : Alfred Wegener, Continental drift, Plate tectonics |
| Pluton | en : Pluto, IAU definition of planet, Eris (dwarf planet) |
| Phlogistique | en : Phlogiston theory, Antoine Lavoisier |
| Génération spontanée | en : Spontaneous generation, Louis Pasteur, Francesco Redi ; fr : Génération spontanée |
| Neptune | en : Discovery of Neptune, Urbain Le Verrier, Johann Gottfried Galle |
| Ulcères et *H. pylori* | en : Barry Marshall, Helicobacter pylori |
| Comment être sûr ? | en : Cold fusion, Replication crisis, Eddington experiment, Falsifiability, Scholarly peer review, Spherical Earth, Eratosthenes, Weather forecasting, Argument from authority, Appeal to nature, Anecdotal evidence ; fr : Évaluation par les pairs |

## Ce qui n'est pas un fait historique (et le livre le dit)

- **Dessins simplifiés** : les continents (bords dessinés pour s'emboîter, comme au plateau continental), les rayures
  magnétiques (sens tirés au hasard, graine fixe), la balance (elle penche, sans nombres), les ballons, la boîte de culture.
- **Le modèle de Neptune** : orbites rondes et nombres arrondis (non affichés) ; la courbe « observée » est calculée avec la
  vraie place de la planète du modèle. Le texte dit « modèle simplifié ».
- **La boîte de culture** : les taches apparaissent au 4e jour, comme la boîte oubliée de jeudi à lundi ; la source ne dit pas
  le jour exact où elles se voient (c'est écrit sous la boîte).
- **L'éclipse de 1919** : les points de mesure sont placés d'après les phrases des sources (« un peu au-dessus », « confirmé »),
  pas d'après des valeurs ; c'est écrit sous la règle.
- **Les labos de dés, l'article du relecteur, les phrases à trier** : imaginaires, et présentés comme tels.
- **Les zones « sûr à combien »** : nos estimations, présentées comme telles (« pas des mesures »).
