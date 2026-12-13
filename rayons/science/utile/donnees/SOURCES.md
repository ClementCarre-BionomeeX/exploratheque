<!-- SPDX-License-Identifier: CC-BY-SA-4.0 -->
# Sources du livre « Vrai ou utile ? » (rayon Faire de la science, planche « Mesurer et modéliser »)

Tout texte vient de Wikipédia, téléchargé le 2026-12-13 par `telecharger.py` (texte brut avec numéro de révision, licence CC BY-SA 4.0).
Pour tout refaire : `python3 telecharger.py`.
Chaque fait utilisé par le livre est dans `../faits.js` avec sa phrase exacte (`cite`) ; `tests/science-vrai-utile-check.mjs` vérifie que la phrase est dans le fichier brut, que la valeur est dans la phrase et que l'adresse est la bonne révision. Il recalcule aussi la physique (retard des horloges, GPS, horizon, Terre aplatie) et la compare aux valeurs des sources.

Le livre réutilise des sources du livre « Tous les modèles sont faux… » (`../../modeles/donnees/SOURCES.md`) : la citation de George Box, les années des modèles de l'atome, l'échec de Bohr pour l'hélium, la règle de Naismith (5 km/h à pied), le tour de la Terre (40 000 km).

L'article de Neil Ashby, « Relativity in the Global Positioning System » (Living Reviews in Relativity, 2003), source des chiffres GPS de Wikipédia, n'a pas pu être téléchargé (pages protégées contre les robots) : on s'appuie sur la page Wikipédia qui le cite, et notre propre calcul retrouve ses valeurs à 1 % près.

| Fichier de `brut/` | Source | Ce qu'on en tire |
|---|---|---|
| `wikipedia-en-classical-mechanics.txt` | Wikipédia (en), « Classical mechanics », révision 1382006987 du 2026-10-26T00:51:05Z, <https://en.wikipedia.org/w/index.php?oldid=1382006987> | Newton donne des résultats justes loin de la vitesse de la lumière ; au-delà, il faut la relativité restreinte |
| `wikipedia-en-cruise-aeronautics.txt` | Wikipédia (en), « Cruise (aeronautics) », révision 1358544840 du 2026-06-09T10:54:28Z, <https://en.wikipedia.org/w/index.php?oldid=1358544840> | avion de ligne : 900 km/h (Mach 0,85) |
| `wikipedia-en-error-analysis-for-the-global-positioning-system.txt` | Wikipédia (en), « Error analysis for the Global Positioning System », révision 1377400056 du 2026-09-29T05:31:20Z, <https://en.wikipedia.org/w/index.php?oldid=1377400056> | horloges GPS : −7,2 µs/jour (vitesse), +45,8 µs/jour (hauteur), +38,6 µs/jour en tout, 11,4 km/jour d'erreur sans correction (cite Ashby 2003) |
| `wikipedia-en-escape-velocity.txt` | Wikipédia (en), « Escape velocity », révision 1390997521 du 2026-12-11T21:27:22Z, <https://en.wikipedia.org/w/index.php?oldid=1390997521> | vitesse de libération : 40 270 km/h |
| `wikipedia-en-figure-of-the-earth.txt` | Wikipédia (en), « Figure of the Earth », révision 1390392819 du 2026-12-09T05:34:51Z, <https://en.wikipedia.org/w/index.php?oldid=1390392819> | modèle plat suffisant pour les petites surfaces (une ville), rayon moyen 6 371 km, 21 km entre rayons polaire et équatorial, 45 m entre pôle Nord et pôle Sud |
| `wikipedia-en-flame-test.txt` | Wikipédia (en), « Flame test », révision 1385097951 du 2026-11-11T21:29:10Z, <https://en.wikipedia.org/w/index.php?oldid=1385097951> | la lumière émise est propre à chaque élément |
| `wikipedia-en-global-positioning-system.txt` | Wikipédia (en), « Global Positioning System », révision 1391184475 du 2026-12-12T21:48:29Z, <https://en.wikipedia.org/w/index.php?oldid=1391184475> | 38 µs par jour, corrigé par le GPS ; orbite de rayon 26 600 km (altitude 20 200 km) |
| `wikipedia-en-horizon.txt` | Wikipédia (en), « Horizon », révision 1387966832 du 2026-11-26T05:16:21Z, <https://en.wikipedia.org/w/index.php?oldid=1387966832> | horizon géométrique sur une Terre sphérique ; exemple du bateau à 20 km vu de 10 m : 6 m cachés ; la réfraction de l'air |
| `wikipedia-en-international-space-station.txt` | Wikipédia (en), « International Space Station », révision 1389724444 du 2026-12-05T07:55:33Z, <https://en.wikipedia.org/w/index.php?oldid=1389724444> | Station spatiale : 28 200 km/h |
| `wikipedia-en-large-hadron-collider.txt` | Wikipédia (en), « Large Hadron Collider », révision 1390276506 du 2026-12-08T15:02:50Z, <https://en.wikipedia.org/w/index.php?oldid=1390276506> | protons : facteur de Lorentz ≈ 6 930, ≈ 0,999999990 c |
| `wikipedia-en-parker-solar-probe.txt` | Wikipédia (en), « Parker Solar Probe », révision 1389748616 du 2026-12-05T11:54:36Z, <https://en.wikipedia.org/w/index.php?oldid=1389748616> | sonde Parker : 690 000 km/h |
| `wikipedia-en-speed-of-light.txt` | Wikipédia (en), « Speed of light », révision 1389663362 du 2026-12-05T00:17:54Z, <https://en.wikipedia.org/w/index.php?oldid=1389663362> | c = 299 792 458 m/s exactement |
| `wikipedia-en-time-dilation.txt` | Wikipédia (en), « Time dilation », révision 1382761380 du 2026-10-30T04:06:02Z, <https://en.wikipedia.org/w/index.php?oldid=1382761380> | une horloge en mouvement bat plus lentement, facteur γ, Einstein 1905, Hafele et Keating 1971 (horloges dans des avions de ligne) |
| `wikipedia-en-world-geodetic-system.txt` | Wikipédia (en), « World Geodetic System », révision 1390432560 du 2026-12-09T08:57:51Z, <https://en.wikipedia.org/w/index.php?oldid=1390432560> | WGS 84 = système du GPS ; a = 6 378 137 m, f = 1/298,257223563, b = 6 356 752,3142 m, GM = 3,986004418 × 10¹⁴ m³/s² |
| `wikipedia-fr-mecanique-newtonienne.txt` | Wikipédia (fr), « Mécanique newtonienne », révision 240525460 du 2026-10-19T18:07:58Z, <https://fr.wikipedia.org/w/index.php?oldid=240525460> | « tout en étant plus simple, elle fournit des résultats très voisins de ceux de la relativité restreinte » ; cas particulier aux faibles vitesses ; force et accélération |
| `wikipedia-fr-test-de-flamme.txt` | Wikipédia (fr), « Test de flamme », révision 238233745 du 2026-07-30T18:30:09Z, <https://fr.wikipedia.org/w/index.php?oldid=238233745> | la couleur d'une flamme vient des « sauts » d'électrons (lien avec le modèle de Bohr) |

## Calculs (pas des mesures)

- Retard d'une horloge qui file à la vitesse v : 1 − √(1 − v²/c²) (relativité restreinte) ; Newton : 0.
- Vitesse d'un satellite GPS : √(GM ÷ r) avec GM (WGS 84) et r = 26 600 km → 3,87 km/s ≈ 14 000 km/h.
- Effet de la hauteur sur l'horloge : GM/c² × (1/R − 1/r) (relativité générale, champ faible), R = 6 371 km.
- Horizon : √(2Rh) ; partie cachée d'un bateau à d km : (d − horizon)² ÷ 2R ; creux sous une planche de longueur d : d² ÷ 2R.

## Réglages et exemples (pas des mesures)

Vélo 20 km/h et voiture sur l'autoroute 130 km/h : exemples de tous les jours. Bateau de 30 m de haut, yeux à 1,6 m (debout) : réglages du dessin. Plan de la ligne de bus : inventé. Les dessins exagèrent la courbe de la Terre et son aplatissement (60 fois), et c'est écrit sous chaque dessin.
