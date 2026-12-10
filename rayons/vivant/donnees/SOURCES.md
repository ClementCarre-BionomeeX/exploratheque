# Sources des données du rayon Vivant (planche « Tout le vivant »)

Toutes les valeurs de `especes.json` et `reperes.json` viennent des fichiers de `brut/`, téléchargés le **2026-12-10**
par `telecharger.py`, puis vérifiés et assemblés par `construire.mjs`. Rien n'est complété de mémoire :
une valeur absente des sources reste `null` et les pages disent « la source ne le dit pas ».

## Pour tout refaire

```
cd rayons/vivant/donnees
python3 telecharger.py          # réseau : GBIF, Wikipédia, Wikidata, Commons (reprend là où il s'est arrêté)
node construire.mjs             # sans réseau : vérifie les citations, fusionne les planches, écrit especes.json et reperes.json
```

`construire.mjs` fusionne la liste de base (`especes-commun.json`) et **tous** les fichiers
`rayons/vivant/<planche>/donnees/especes-<planche>.json` (schéma : `../commun/SCHEMA-ESPECE.md`).
Les formats acceptés pour les sources des planches sont décrits dans `SCHEMA-ESPECE.md`. Le coordinateur relance seulement `node rayons/vivant/donnees/construire.mjs` après avoir réuni les branches.

## Comment une valeur est sourcée

Dans `especes-commun.json`, chaque chiffre (taille, profondeur, poids, surface), chaque « où il vit / ce qu'il mange »
et **chaque fait** porte `{ "brut": "<fichier>", "citation": "<mots recopiés tels quels>" }`.
`construire.mjs` refuse d'écrire `especes.json` si une citation n'est pas mot pour mot dans le fichier brut ;
`tests/vivant-commun-check.mjs` vérifie en plus que chaque nombre affiché se retrouve dans sa citation.
Le nom et l'adresse de la source (titre de l'article, numéro de révision) sont repris de `brut/wikipedia/<x>.json`.

| Fichiers de `brut/` | Source | Ce qu'on en tire |
|---|---|---|
| `wikipedia/<id>.fr.txt`, `<id>.en.txt` (+ `.json` : titre, révision, date, élément Wikidata) | Wikipédia en français et en anglais (CC BY-SA 4.0), texte complet de l'article via l'API (`prop=extracts&explaintext`) | tailles, profondeurs, poids, habitats, nourriture, faits étonnants (citations) |
| `wikipedia/_en.<Titre>.txt`, `_fr.<Titre>.txt` | Wikipédia : articles généraux (Opisthokont, Osteichthyes, Protostome, Eukaryote, Fungus, Arthropod, Vertebrate, Three-domain system, Challenger Deep, Aphotic zone, 1 euro coin, Bus, Eiffel Tower, Human hair, Sand, Red blood cell…) | l'arbre du vivant et les caractères de l'atelier (`commun/arbre.js`, `commun/caracteres.js`), les repères de taille et de profondeur (`reperes-commun.json`) |
| `gbif/<id>.json` | GBIF, <https://api.gbif.org/v1/species/match> (CC0 / CC BY) | classification (règne, embranchement, classe, ordre, famille), lien GBIF |
| `photos.json` | Wikidata (propriété P18, image) puis l'API de Wikimedia Commons (`imageinfo`, `extmetadata`) | fichier Commons, auteur, licence, adresse de la page ; l'image elle-même est dans `../commun/images/` (crédits : `../commun/images/CREDITS.md`) |

Exceptions et choix :

- **Humain** : l'image Wikidata est la plaque de Pioneer (dessin nu) ; remplacée par une photo de Commons choisie dans `telecharger.py` (`Akha cropped hires.JPG`).
- **Hanneton** : l'article « Hanneton commun » est une page d'homonymie ; on prend « Melolontha melolontha ».
- **Pénicillium** : la souche de Fleming est rangée aujourd'hui dans *Penicillium rubens* (article anglais) ; l'article français s'appelle encore « Penicillium chrysogenum ».
- **Armillaire** : pas de longueur (`taille_m: null`) mais `surface_km2` (9,1 km², colonie de l'Oregon). Le zoom et le duel la comparent avec le côté du carré de même surface (√9,1 km² ≈ 3 km), et le disent.
- **Pieuvre** : `taille_m` = manteau 25 cm + bras 1 m (les deux nombres sont dans la citation).
- **Riftia** et **bousier** : la source ne donne pas la profondeur (Riftia) ni la taille (bousier) : laissées à `null`.
- **Calmar géant** : 13 m = longueur avec les deux longs tentacules (Wikipédia fr) ; l'article anglais donne 5 m sans les tentacules et 10 m de tentacules : les deux sont cités sur la fiche.

## Repères (`reperes-commun.json` → `reperes.json`)

Pièce de 1 €, bus, tour Eiffel, fond de la fosse des Mariannes, limite de la lumière du Soleil, spore d'amanite,
globule rouge, épaisseur d'un cheveu, grain de sable : chacun avec sa citation (fichiers `_en.*` de `brut/wikipedia/`).
La règle de 30 cm est une longueur par définition. « Ta taille » est mesurée par l'enfant (1,40 m au départ, à remplacer).

## L'arbre du vivant

`commun/arbre.js` suit les articles Wikipédia cités dans chaque nœud (champ `source`).
L'arbre de l'atelier (`commun/caracteres.js`, 9 espèces) est vérifié par `tests/vivant-commun-check.mjs` :
chaque groupe y est exactement l'ancêtre commun, dans `arbre.js`, des espèces qu'il contient.
Les deux caractères « 🧬 » (opisthocontes, protostomiens) sont établis surtout par l'ADN (et l'embryon) : l'appli le dit.

## Identifiants partagés avec les planches

Six espèces de la liste de base portent l'identifiant choisi par la planche qui les décrit aussi, pour n'avoir qu'une fiche :
`pieuvre-dumbo`, `poisson-limace-des-mariannes`, `ver-geant-des-sources` (Riftia), `armillaria-ostoyae`,
`ophiocordyceps-unilateralis`, `marasme-des-oreades`. Les fichiers bruts et images portent ces mêmes noms.
