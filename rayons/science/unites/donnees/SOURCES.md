# Sources du livre « Le Système international : les unités du monde » (rayon Faire de la science)

Textes téléchargés le 2026-12-21 par `telecharger.py` : Wikipédia (texte brut avec numéro de révision, CC BY-SA 4.0) et la
Brochure du SI du BIPM (9e édition, version 4.01, CC BY 4.0, PDF converti en texte par `pdftotext`). Pour tout refaire :
`python3 telecharger.py && python3 images.py`.
Chaque fait utilisé par le livre est dans `../faits.js` avec sa phrase exacte (`cite`) ; `tests/science-unites-si-check.mjs`
vérifie que la phrase est dans le fichier brut, que la valeur est dans la phrase et que l'adresse est la bonne.
Les images viennent de Wikimedia Commons (`images.py`, crédits dans `../images/CREDITS.md`).

| Fichier de `brut/` | Source | Ce qu'on en tire |
|---|---|---|
| `bipm-brochure-si-9-en.txt` | BIPM, « Le Système international d'unités (SI) », Brochure du SI, 9e édition (SI Brochure - 9th ed./version 4.01 EN), en anglais, <https://www.bipm.org/documents/20126/41483022/SI-Brochure-9-EN.pdf> | les 7 constantes et les définitions de 2019, la masse réalisable partout, les préfixes (majuscules/minuscules), les règles d'écriture (espace, pluriel, °C, sec, mps), le kilogramme seul avec un préfixe |
| `wikipedia-en-2019-revision-of-the-si.txt` | Wikipédia (en), « 2019 revision of the SI », révision 1387620881 du 2026-11-24T21:33:51Z, <https://en.wikipedia.org/w/index.php?oldid=1387620881> | vote de novembre 2018 (26e CGPM), 20 mai 2019, retraite du Grand K |
| `wikipedia-en-ampere.txt` | Wikipédia (en), « Ampere », révision 1390722083 du 2026-12-10T17:17:59Z, <https://en.wikipedia.org/w/index.php?oldid=1390722083> | lu pour vérifier, rien de chiffré n'en est tiré |
| `wikipedia-en-atom.txt` | Wikipédia (en), « Atom », révision 1386107569 du 2026-11-17T00:02:33Z, <https://en.wikipedia.org/w/index.php?oldid=1386107569> | un atome ≈ 100 pm |
| `wikipedia-en-calorie.txt` | Wikipédia (en), « Calorie », révision 1389253917 du 2026-12-02T17:37:02Z, <https://en.wikipedia.org/w/index.php?oldid=1389253917> | calorie = 4,184 J |
| `wikipedia-en-candela.txt` | Wikipédia (en), « Candela », révision 1377246614 du 2026-09-28T13:58:47Z, <https://en.wikipedia.org/w/index.php?oldid=1377246614> | une bougie ≈ 1 cd, candela = chandelle |
| `wikipedia-en-celsius.txt` | Wikipédia (en), « Celsius », révision 1392385053 du 2026-12-19T13:59:07Z, <https://en.wikipedia.org/w/index.php?oldid=1392385053> | zéro absolu 0 K = −273,15 °C |
| `wikipedia-en-display-size.txt` | Wikipédia (en), « Display size », révision 1391118567 du 2026-12-12T13:09:11Z, <https://en.wikipedia.org/w/index.php?oldid=1391118567> | diagonale des écrans en pouces |
| `wikipedia-en-earth.txt` | Wikipédia (en), « Earth », révision 1392514723 du 2026-12-20T11:48:27Z, <https://en.wikipedia.org/w/index.php?oldid=1392514723> | tour de la Terre ≈ 40 000 km, Lune à 384 400 km = 1,28 seconde-lumière, Soleil à 8 minutes-lumière |
| `wikipedia-en-eiffel-tower.txt` | Wikipédia (en), « Eiffel Tower », révision 1392556899 du 2026-12-20T19:03:10Z, <https://en.wikipedia.org/w/index.php?oldid=1392556899> | tour Eiffel 330 m |
| `wikipedia-en-hair.txt` | Wikipédia (en), « Hair », révision 1387689862 du 2026-11-25T03:26:11Z, <https://en.wikipedia.org/w/index.php?oldid=1387689862> | cheveu 0,017 à 0,18 mm |
| `wikipedia-en-hertz.txt` | Wikipédia (en), « Hertz », révision 1388901713 du 2026-11-30T20:16:39Z, <https://en.wikipedia.org/w/index.php?oldid=1388901713> | 1 Hz = une fois par seconde, cœur ≈ 1,2 Hz |
| `wikipedia-en-history-of-the-metre.txt` | Wikipédia (en), « History of the metre », révision 1386788064 du 2026-11-20T16:12:34Z, <https://en.wikipedia.org/w/index.php?oldid=1386788064> | 1790, un dix-millionième du quart de méridien, Dunkerque–Barcelone 1799, Mètre des Archives, mètre de 1889 et 29 copies |
| `wikipedia-en-horsepower.txt` | Wikipédia (en), « Horsepower », révision 1392662715 du 2026-12-21T09:50:46Z, <https://en.wikipedia.org/w/index.php?oldid=1392662715> | cheval-vapeur ≈ 735,5 W |
| `wikipedia-en-inch.txt` | Wikipédia (en), « Inch », révision 1390418142 du 2026-12-09T07:26:33Z, <https://en.wikipedia.org/w/index.php?oldid=1390418142> | pouce = 25,4 mm |
| `wikipedia-en-international-prototype-of-the-kilogram.txt` | Wikipédia (en), « International Prototype of the Kilogram », révision 1379792633 du 2026-10-12T00:04:24Z, <https://en.wikipedia.org/w/index.php?oldid=1379792633> | le Grand K : 1889–2019, balle de golf, 90 % platine, 39 mm, trois clés, écarts entre copies, ≈ 50 µg |
| `wikipedia-en-international-system-of-units.txt` | Wikipédia (en), « International System of Units », révision 1389993056 du 2026-12-06T22:43:33Z, <https://en.wikipedia.org/w/index.php?oldid=1389993056> | les 7 unités de base, 22 unités dérivées nommées, nom SI en 1960 |
| `wikipedia-en-joule.txt` | Wikipédia (en), « Joule », révision 1387005392 du 2026-11-21T23:31:54Z, <https://en.wikipedia.org/w/index.php?oldid=1387005392> | 1 J = 1 N sur 1 m |
| `wikipedia-en-kelvin.txt` | Wikipédia (en), « Kelvin », révision 1389960994 du 2026-12-06T19:18:50Z, <https://en.wikipedia.org/w/index.php?oldid=1389960994> | °C + 273,15 = K |
| `wikipedia-en-kilowatt-hour.txt` | Wikipédia (en), « Kilowatt-hour », révision 1389459246 du 2026-12-03T21:10:53Z, <https://en.wikipedia.org/w/index.php?oldid=1389459246> | 1 kWh = 3,6 MJ ; bouilloire ≈ 0,1 kWh |
| `wikipedia-en-knot-unit.txt` | Wikipédia (en), « Knot (unit) », révision 1390668891 du 2026-12-10T11:23:25Z, <https://en.wikipedia.org/w/index.php?oldid=1390668891> | mille marin 1 852 m |
| `wikipedia-en-led-circuit.txt` | Wikipédia (en), « LED circuit », révision 1386963344 du 2026-11-21T19:00:14Z, <https://en.wikipedia.org/w/index.php?oldid=1386963344> | 20 mA dans une petite LED |
| `wikipedia-en-light-year.txt` | Wikipédia (en), « Light-year », révision 1390611993 du 2026-12-10T05:09:46Z, <https://en.wikipedia.org/w/index.php?oldid=1390611993> | année-lumière = 9 460 730 472 580,8 km |
| `wikipedia-en-mars-climate-orbiter.txt` | Wikipédia (en), « Mars Climate Orbiter », révision 1383561435 du 2026-11-03T09:50:40Z, <https://en.wikipedia.org/w/index.php?oldid=1383561435> | 23 septembre 1999, livres-force·secondes au lieu de newtons·secondes, facteur 4,45 |
| `wikipedia-en-metre-convention.txt` | Wikipédia (en), « Metre Convention », révision 1392226286 du 2026-12-18T12:34:35Z, <https://en.wikipedia.org/w/index.php?oldid=1392226286> | 20 mai 1875, 17 pays ; prototypes aux Archives en 1799 |
| `wikipedia-en-metric-prefix.txt` | Wikipédia (en), « Metric prefix », révision 1391645897 du 2026-12-15T09:52:18Z, <https://en.wikipedia.org/w/index.php?oldid=1391645897> | ronna, quetta, ronto, quecto (2022), données, Terre ≈ 6 Rg, Jupiter ≈ 2 Qg, 1 L d'eau ≈ 1 kg |
| `wikipedia-en-mile.txt` | Wikipédia (en), « Mile », révision 1392558167 du 2026-12-20T19:15:57Z, <https://en.wikipedia.org/w/index.php?oldid=1392558167> | mile = 1 609,344 m |
| `wikipedia-en-mole-unit.txt` | Wikipédia (en), « Mole (unit) », révision 1390478175 du 2026-12-09T15:02:13Z, <https://en.wikipedia.org/w/index.php?oldid=1390478175> | 6,022 140 76 × 10²³, 12 g de carbone 12 |
| `wikipedia-en-mount-everest.txt` | Wikipédia (en), « Mount Everest », révision 1392335873 du 2026-12-19T04:28:36Z, <https://en.wikipedia.org/w/index.php?oldid=1392335873> | Everest 8 848,86 m |
| `wikipedia-en-newton-unit.txt` | Wikipédia (en), « Newton (unit) », révision 1382648421 du 2026-10-29T16:53:00Z, <https://en.wikipedia.org/w/index.php?oldid=1382648421> | N = kg·m/s², pomme de 100 g ≈ 1 N |
| `wikipedia-en-ohm.txt` | Wikipédia (en), « Ohm », révision 1388679432 du 2026-11-29T11:33:34Z, <https://en.wikipedia.org/w/index.php?oldid=1388679432> | définition de l'ohm |
| `wikipedia-en-pascal-unit.txt` | Wikipédia (en), « Pascal (unit) », révision 1390667398 du 2026-12-10T11:13:19Z, <https://en.wikipedia.org/w/index.php?oldid=1390667398> | 1 Pa = 1 N/m², air ≈ 1 013 hPa |
| `wikipedia-en-pound-mass.txt` | Wikipédia (en), « Pound (mass) », révision 1386417782 du 2026-11-18T12:05:36Z, <https://en.wikipedia.org/w/index.php?oldid=1386417782> | livre = 0,453 592 37 kg |
| `wikipedia-en-red-blood-cell.txt` | Wikipédia (en), « Red blood cell », révision 1380241183 du 2026-10-14T16:47:22Z, <https://en.wikipedia.org/w/index.php?oldid=1380241183> | globule rouge 6,2 à 8,2 µm |
| `wikipedia-en-sand.txt` | Wikipédia (en), « Sand », révision 1390356234 du 2026-12-09T01:11:50Z, <https://en.wikipedia.org/w/index.php?oldid=1390356234> | grain de sable 0,0625 à 2 mm |
| `wikipedia-en-second.txt` | Wikipédia (en), « Second », révision 1387891447 du 2026-11-25T22:11:01Z, <https://en.wikipedia.org/w/index.php?oldid=1387891447> | 86 400 s par jour, seconde du césium depuis 1967 |
| `wikipedia-en-speed-of-light.txt` | Wikipédia (en), « Speed of light », révision 1389663362 du 2026-12-05T00:17:54Z, <https://en.wikipedia.org/w/index.php?oldid=1389663362> | lu pour vérifier la vitesse de la lumière (la valeur citée vient du BIPM) |
| `wikipedia-en-units-of-measurement-in-france-before-the-french-revolution.txt` | Wikipédia (en), « Traditional French units of measurement », révision 1383581153 du 2026-11-03T13:47:54Z, <https://en.wikipedia.org/w/index.php?oldid=1383581153> | unités de ville en ville, livres de Marseille, Montpellier, Toulon, Toulouse, lieue 3,268 à 5,849 km, un quart de million d'unités, fraudes |
| `wikipedia-en-volt.txt` | Wikipédia (en), « Volt », révision 1390688644 du 2026-12-10T13:54:17Z, <https://en.wikipedia.org/w/index.php?oldid=1390688644> | définition du volt, pile alcaline 1,5 V |
| `wikipedia-en-watt.txt` | Wikipédia (en), « Watt », révision 1391156857 du 2026-12-12T18:26:58Z, <https://en.wikipedia.org/w/index.php?oldid=1391156857> | 1 W = 1 J/s |
| `wikipedia-fr-metre.txt` | Wikipédia (fr), « Mètre », révision 242271210 du 2026-12-13T17:45:29Z, <https://fr.wikipedia.org/w/index.php?oldid=242271210> | Talleyrand (9 mars 1790, « modèle invariable pris dans la nature »), Delambre et Méchain (six années) |
| `wikipedia-fr-systeme-international-d-unites.txt` | Wikipédia (fr), « Système international d'unités », révision 241881869 du 2026-12-02T17:28:18Z, <https://fr.wikipedia.org/w/index.php?oldid=241881869> | lu pour vérifier les noms français, rien de chiffré n'en est tiré |
| `wikipedia-fr-unites-de-mesure-de-l-ancien-regime.txt` | Wikipédia (fr), « Anciennes unités de mesure françaises », révision 241599913 du 2026-11-23T10:08:04Z, <https://fr.wikipedia.org/w/index.php?oldid=241599913> | « chaque ville, chaque village eut ses poids et ses mesures » |
