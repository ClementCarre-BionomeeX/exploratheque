# Sources du livre « La lumière et les couleurs » (rayon Atomes)

Tous les faits du livre sont dans `../faits.js` : chaque fait porte la **phrase exacte** de sa source et le fichier où elle se trouve.
`tests/atomes-lumiere-check.mjs` vérifie que chaque phrase est bien dans son fichier, que chaque nombre est dans sa phrase,
que les tableaux recopiés (bandes de couleurs, LED, flammes) sont identiques aux tableaux de Wikipédia, et que les calculs sont justes.
Rien n'est complété de mémoire.

Pour tout retélécharger : `python3 telecharger.py` (textes, téléchargés le **2026-12-19**) et `python3 images.py` (images Commons).

## Calculs (pas des faits copiés)

- **Énergie d'un photon** : E = h·c / λ (formule de la page « Photon »), avec les valeurs exactes du Système international : h = 6,626 070 15 × 10⁻³⁴ J·s, c = 299 792 458 m/s, 1 eV = 1,602 176 634 × 10⁻¹⁹ J, soit E (eV) ≈ 1 239,84 / λ (nm). Le test vérifie que ce calcul redonne les énergies du tableau des couleurs.
- **Bleu du ciel** : la lumière renvoyée par l'air varie comme 1/λ⁴ (page « Rayleigh scattering ») ; le livre la compte en « fois plus que le rouge à 700 nm » : (700/λ)⁴.
- **Couleurs à l'écran** : approximation classique (Dan Bruton) d'une longueur d'onde en couleur d'écran, seulement pour dessiner (un écran ne peut pas montrer une couleur pure).
- **Lampes, objets, peintures** : modèle simplifié à trois couleurs (rouge, vert, bleu) ; chaque objet renvoie ou garde chacune. C'est un dessin pour comprendre la règle sourcée (« la couleur vient de ce qui n'est pas absorbé »), pas une mesure.
- **Ultraviolet 300 nm et infrarouge 1 000 nm** (graphique des photons), **infrarouge lointain 1 500 nm** (capteur) : longueurs d'onde d'exemple choisies dans ces zones.

## Fichiers de `brut/`

| Fichier | Source | Adresse | Licence |
|---|---|---|---|
| `wikipedia-en-additive-color.txt` | Wikipédia (en), « Additive color », révision 1342020228 du 2026-03-06T14:31:41Z | <https://en.wikipedia.org/w/index.php?oldid=1342020228> | CC BY-SA 4.0 — texte téléchargé le 2026-12-19 |
| `wikipedia-en-bioluminescence.txt` | Wikipédia (en), « Bioluminescence », révision 1390050121 du 2026-12-07T05:59:00Z | <https://en.wikipedia.org/w/index.php?oldid=1390050121> | CC BY-SA 4.0 — texte téléchargé le 2026-12-19 |
| `wikipedia-en-chlorophyll.txt` | Wikipédia (en), « Chlorophyll », révision 1391790020 du 2026-12-16T01:14:09Z | <https://en.wikipedia.org/w/index.php?oldid=1391790020> | CC BY-SA 4.0 — texte téléchargé le 2026-12-19 |
| `wikipedia-en-color.txt` | Wikipédia (en), « Color », révision 1389756917 du 2026-12-05T13:26:34Z | <https://en.wikipedia.org/w/index.php?oldid=1389756917> | CC BY-SA 4.0 — texte téléchargé le 2026-12-19 |
| `wikipedia-en-diffuse-sky-radiation.txt` | Wikipédia (en), « Diffuse sky radiation », révision 1383024650 du 2026-10-31T15:55:23Z | <https://en.wikipedia.org/w/index.php?oldid=1383024650> | CC BY-SA 4.0 — texte téléchargé le 2026-12-19 |
| `wikipedia-en-dispersion-optics.txt` | Wikipédia (en), « Dispersion (optics) », révision 1343132132 du 2026-03-12T12:54:35Z | <https://en.wikipedia.org/w/index.php?oldid=1343132132> | CC BY-SA 4.0 — texte téléchargé le 2026-12-19 |
| `wikipedia-en-electromagnetic-spectrum.txt` | Wikipédia (en), « Electromagnetic spectrum », révision 1390990726 du 2026-12-11T20:39:55Z | <https://en.wikipedia.org/w/index.php?oldid=1390990726> | CC BY-SA 4.0 — texte téléchargé le 2026-12-19 |
| `wikipedia-en-flame-test-tableau.txt` | Wikipédia (en), « Flame test », révision 1385097951 du 2026-11-11T21:29:10Z | <https://en.wikipedia.org/w/index.php?oldid=1385097951> | CC BY-SA 4.0 — extrait du wikitexte téléchargé le 2026-12-19 |
| `wikipedia-en-flame-test.txt` | Wikipédia (en), « Flame test », révision 1385097951 du 2026-11-11T21:29:10Z | <https://en.wikipedia.org/w/index.php?oldid=1385097951> | CC BY-SA 4.0 — texte téléchargé le 2026-12-19 |
| `wikipedia-en-light-emitting-diode-tableau.txt` | Wikipédia (en), « Light-emitting diode », révision 1392280366 du 2026-12-18T20:56:29Z | <https://en.wikipedia.org/w/index.php?oldid=1392280366> | CC BY-SA 4.0 — extrait du wikitexte téléchargé le 2026-12-19 |
| `wikipedia-en-light-emitting-diode.txt` | Wikipédia (en), « Light-emitting diode », révision 1392280366 du 2026-12-18T20:56:29Z | <https://en.wikipedia.org/w/index.php?oldid=1392280366> | CC BY-SA 4.0 — texte téléchargé le 2026-12-19 |
| `wikipedia-en-modele-spectral-colors-simple-table-tableau.txt` | Wikipédia (en), « Template:Spectral colors simple table », révision 1371101177 du 2026-08-24T15:51:59Z | <https://en.wikipedia.org/w/index.php?oldid=1371101177> | CC BY-SA 4.0 — extrait du wikitexte téléchargé le 2026-12-19 |
| `wikipedia-en-morpho-genus.txt` | Wikipédia (en), « Morpho (genus) », révision 1377990561 du 2026-10-02T08:46:04Z | <https://en.wikipedia.org/w/index.php?oldid=1377990561> | CC BY-SA 4.0 — texte téléchargé le 2026-12-19 |
| `wikipedia-en-opticks.txt` | Wikipédia (en), « Opticks », révision 1384230160 du 2026-11-07T06:41:05Z | <https://en.wikipedia.org/w/index.php?oldid=1384230160> | CC BY-SA 4.0 — texte téléchargé le 2026-12-19 |
| `wikipedia-en-photodiode.txt` | Wikipédia (en), « Photodiode », révision 1391588584 du 2026-12-15T03:53:23Z | <https://en.wikipedia.org/w/index.php?oldid=1391588584> | CC BY-SA 4.0 — texte téléchargé le 2026-12-19 |
| `wikipedia-en-photon.txt` | Wikipédia (en), « Photon », révision 1392355362 du 2026-12-19T07:20:43Z | <https://en.wikipedia.org/w/index.php?oldid=1392355362> | CC BY-SA 4.0 — texte téléchargé le 2026-12-19 |
| `wikipedia-en-photoresistor.txt` | Wikipédia (en), « Photoresistor », révision 1382072049 du 2026-10-26T12:14:26Z | <https://en.wikipedia.org/w/index.php?oldid=1382072049> | CC BY-SA 4.0 — texte téléchargé le 2026-12-19 |
| `wikipedia-en-rainbow.txt` | Wikipédia (en), « Rainbow », révision 1391217193 du 2026-12-13T02:16:56Z | <https://en.wikipedia.org/w/index.php?oldid=1391217193> | CC BY-SA 4.0 — texte téléchargé le 2026-12-19 |
| `wikipedia-en-rayleigh-scattering.txt` | Wikipédia (en), « Rayleigh scattering », révision 1391582550 du 2026-12-15T03:11:36Z | <https://en.wikipedia.org/w/index.php?oldid=1391582550> | CC BY-SA 4.0 — texte téléchargé le 2026-12-19 |
| `wikipedia-en-rgb-color-model.txt` | Wikipédia (en), « RGB color model », révision 1389748686 du 2026-12-05T11:55:31Z | <https://en.wikipedia.org/w/index.php?oldid=1389748686> | CC BY-SA 4.0 — texte téléchargé le 2026-12-19 |
| `wikipedia-en-structural-coloration.txt` | Wikipédia (en), « Structural coloration », révision 1388627879 du 2026-11-29T02:57:07Z | <https://en.wikipedia.org/w/index.php?oldid=1388627879> | CC BY-SA 4.0 — texte téléchargé le 2026-12-19 |
| `wikipedia-en-subtractive-color.txt` | Wikipédia (en), « Subtractive color », révision 1381618179 du 2026-10-23T18:26:26Z | <https://en.wikipedia.org/w/index.php?oldid=1381618179> | CC BY-SA 4.0 — texte téléchargé le 2026-12-19 |
| `wikipedia-en-visible-spectrum.txt` | Wikipédia (en), « Visible spectrum », révision 1384363413 du 2026-11-07T22:17:57Z | <https://en.wikipedia.org/w/index.php?oldid=1384363413> | CC BY-SA 4.0 — texte téléchargé le 2026-12-19 |

Les fichiers `*-tableau.txt` sont des extraits du wikitexte (les tableaux disparaissent du texte brut).
Les images : `../images/CREDITS.md`.

Une donnée vient aussi du rayon Atomes : l'hélium découvert grâce au spectroscope (rubrique History de PubChem, `rayons/atomes/donnees/brut/pubchem-elements-extraits.json`, élément 2).
