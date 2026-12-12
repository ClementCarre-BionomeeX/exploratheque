# Sources du livre « La forme des dés » (rayon Probabilités)

Tout texte vient de Wikipédia, téléchargé le 2026-12-12 par `telecharger.py` (texte brut avec numéro de révision). Pour tout refaire : `python3 telecharger.py && python3 images.py`.
Chaque fait utilisé par le livre est dans `../faits.js` avec sa phrase exacte (`cite`) ; `tests/probas-formes-check.mjs` vérifie que la phrase est dans le fichier brut, que la valeur est dans la phrase et que l'adresse est la bonne révision. Dans le livre, chaque petit lien « 📖 source » ouvre la révision lue.
Les photos viennent de Wikimedia Commons (`images.py`, crédits dans `../images/CREDITS.md`) ; `des-longs.jpg` est un rendu des fichiers 3D des dés longs imprimés à la maison.

| Fichier de `brut/` | Source | Ce qu'on en tire |
|---|---|---|
| `wikipedia-fr-solide-de-platon.txt` | Wikipédia (fr), « Solide de Platon », révision 239222941 du 2026-09-04T15:56:43Z, <https://fr.wikipedia.org/w/index.php?oldid=239222941> | 4, 6, 8, 12, 20 faces ; au moins 3 faces par coin ; somme des angles < 360° ; 60°, 90°, 108°, ≥ 120° ; Euclide (Éléments, vers 300 av. J.-C.) ; Théétète ; S − A + F = 2 ; Gygax 1974 |
| `wikipedia-en-platonic-solid.txt` | Wikipédia (en), « Platonic solid », révision 1388340272 du 2026-11-27T18:38:51Z, <https://en.wikipedia.org/w/index.php?oldid=1388340272> | définition (faces régulières pareilles, même nombre à chaque coin), « only five », Euclide livre XIII proposition 18, solides de Platon comme dés justes |
| `wikipedia-fr-de.txt` | Wikipédia (fr), « Dé », révision 240004511 du 2026-10-02T15:09:56Z, <https://fr.wikipedia.org/w/index.php?oldid=240004511> | D2 = pièce ; D4 lu le long des arêtes ; D5 prisme triangulaire ; trop de faces : lecture difficile |
| `wikipedia-en-dice.txt` | Wikipédia (en), « Dice », révision 1390922642 du 2026-12-11T13:23:14Z, <https://en.wikipedia.org/w/index.php?oldid=1390922642> | dés justes par symétrie ; D10 = trapézoèdre pentagonal ; face en haut (doubles pyramides multiples de 4, trapézoèdres 6, 10, 14…) ; dés longs (tout nombre, bouts en pointe, arête pour les impairs, daldøs) ; « par continuité » (Diaconis et Keller) |
| `wikipedia-fr-trapezoedre.txt` | Wikipédia (fr), « Trapézoèdre », révision 241033302 du 2026-11-05T04:21:51Z, <https://fr.wikipedia.org/w/index.php?oldid=241033302> | 2n faces en cerf-volant ; trapézoèdre pentagonal à 10 faces |
| `wikipedia-en-trapezohedron.txt` | Wikipédia (en), « Trapezohedron », révision 1383989010 du 2026-11-06T00:57:46Z, <https://en.wikipedia.org/w/index.php?oldid=1383989010> | le D10 est juste (convexe, faces échangeables) ; n = 3 : cube étiré le long d'une diagonale |
| `wikipedia-fr-bipyramide.txt` | Wikipédia (fr), « Bipyramide », révision 215250481 du 2024-05-20T14:42:08Z, <https://fr.wikipedia.org/w/index.php?oldid=215250481> | l'octaèdre est la seule double pyramide régulière ; tout ordre possible avec des triangles isocèles pareils |
| `wikipedia-en-bipyramid.txt` | Wikipédia (en), « Bipyramid », révision 1367553549 du 2026-08-03T20:10:59Z, <https://en.wikipedia.org/w/index.php?oldid=1367553549> | 2n faces, 3n arêtes, n + 2 sommets |
| `wikipedia-fr-triacontaedre-rhombique.txt` | Wikipédia (fr), « Triacontaèdre rhombique », révision 234520513 du 2026-03-27T13:43:32Z, <https://fr.wikipedia.org/w/index.php?oldid=234520513> | utilisé comme dé « d30 » |
| `wikipedia-en-rhombic-triacontahedron.txt` | Wikipédia (en), « Rhombic triacontahedron », révision 1383869267 du 2026-11-05T07:01:37Z, <https://en.wikipedia.org/w/index.php?oldid=1383869267> | 30 losanges, 60 arêtes, 32 sommets ; coordonnées (icosaèdre + dodécaèdre) utilisées pour le dessin |
| `wikipedia-en-isohedral-figure.txt` | Wikipédia (en), « Isohedral figure », révision 1390792565 du 2026-12-11T00:06:07Z, <https://en.wikipedia.org/w/index.php?oldid=1390792565> | faces échangeables par symétrie = dés justes ; un isoèdre a toujours un nombre pair de faces ; familles (Platon, doubles pyramides, trapézoèdres, Catalan) |
| `wikipedia-en-euler-characteristic.txt` | Wikipédia (en), « Euler characteristic », révision 1368656473 du 2026-08-10T09:31:55Z, <https://en.wikipedia.org/w/index.php?oldid=1368656473> | lu pour vérifier, rien de chiffré n'en est tiré |
| `wikipedia-en-prism-geometry.txt` | Wikipédia (en), « Prism (geometry) », révision 1389041079 du 2026-12-01T13:01:56Z, <https://en.wikipedia.org/w/index.php?oldid=1389041079> | lu pour vérifier, rien de chiffré n'en est tiré |

Pas de page « Polyèdre isoédral » en français : la page anglaise « Isohedral figure » la remplace.

## Réglages des dessins (pas des mesures)

Choisis pour les dessins et dits comme tels : hauteur des pointes des doubles pyramides (1,3 par défaut, rayon de la base 1) et des trapézoèdres (1,15) ; D14 = double pyramide à 7 côtés de hauteur 1,5 ; dés longs : longueur 3, largeur des faces et pointes (0,9 × apothème, bout réduit à 0,22) recopiées des réglages du fichier d'impression `des_longs.py` ; « roule mal » quand deux faces voisines font un pli de moins de 30° (le D30 en fait 36°, une double pyramide à 20 faces 29°) ou quand la double pyramide fait moins de 0,55 de haut.
