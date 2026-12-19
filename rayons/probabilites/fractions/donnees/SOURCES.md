# Sources du livre « Fractions et pourcentages » (rayon Probabilités)

Tout texte vient de Wikipédia, téléchargé le 2026-12-19 par `telecharger.py` (texte brut avec numéro de révision). Pour tout refaire : `python3 telecharger.py`.
Chaque fait utilisé par le livre est dans `../faits.js` avec sa phrase exacte (`cite`) ; `tests/probabilites-fractions-check.mjs` vérifie que la phrase est dans le fichier brut, que la valeur est dans la phrase et que l'adresse est la bonne révision. Dans le livre, chaque petit lien « 📖 source » ouvre la révision lue.
Pas de photo : les tablettes, pizzas, faces de dé, grilles, règles et la frise sont des dessins SVG faits par le livre.

| Fichier de `brut/` | Source | Ce qu'on en tire |
|---|---|---|
| `wikipedia-fr-fraction-mathematiques.txt` | Wikipédia (fr), « Fraction (mathématiques) », révision 234483211 du 2026-03-26T15:13:02Z, <https://fr.wikipedia.org/w/index.php?oldid=234483211> | numérateur (haut) et dénominateur (bas) ; parts nécessairement égales ; les 3/7 d'une tarte ; le rectangle en 4 dont on colore 3 ; multiplier ou diviser le haut et le bas : fraction équivalente ; simplifier ; 3/7 = 3 divisé par 7 |
| `wikipedia-en-fraction.txt` | Wikipédia (en), « Fraction », révision 1390763097 du 2026-12-10T21:07:34Z, <https://en.wikipedia.org/w/index.php?oldid=1390763097> | latin *fractus*, « cassé » ; manuscrit de Bakhshali (vers 400), haut sur bas sans trait ; barre horizontale chez Al-Hassār (Fès, vers 1200) |
| `wikipedia-fr-fraction-egyptienne.txt` | Wikipédia (fr), « Fraction égyptienne », révision 241854940 du 2026-12-01T21:23:48Z, <https://fr.wikipedia.org/w/index.php?oldid=241854940> | fractions de numérateur 1 ; sommes de fractions unitaires, 2/3 et 3/4 parfois directement ; papyrus Rhind vers 1650 av. J.-C. ; l'exemple 2/5 = 1/3 + 1/15 de la frise |
| `wikipedia-fr-pourcentage.txt` | Wikipédia (fr), « Pourcentage », révision 241014377 du 2026-11-04T14:32:11Z, <https://fr.wikipedia.org/w/index.php?oldid=241014377> | origine italienne « per cento » ; manuscrit vers 1425 « p.oo », le p perdu, la barre penchée ; pourcentages au-delà de 100 % ; 30 € → 48 € = 160 % |
| `wikipedia-en-percentage.txt` | Wikipédia (en), « Percentage », révision 1359144253 du 2026-06-13T11:17:13Z, <https://en.wikipedia.org/w/index.php?oldid=1359144253> | latin *per centum* ; fraction de 100 ; 45 % = 45/100 = 0,45 ; les deux ronds du % viennent de « cento » |
| `wikipedia-fr-nombre-decimal.txt` | Wikipédia (fr), « Nombre décimal », révision 242405577 du 2026-12-17T23:35:00Z, <https://fr.wikipedia.org/w/index.php?oldid=242405577> | lire 0,25 : le nombre sans virgule divisé par autant de 10 que de chiffres après la virgule |
| `wikipedia-en-replication-crisis.txt` | Wikipédia (en), « Replication crisis », révision 1390374381 du 2026-12-09T03:41:01Z, <https://en.wikipedia.org/w/index.php?oldid=1390374381> | le « 36 % de 97 études » que cite le livre « Comment être sûr ? » (rayon science) |

## Ce qui n'est pas une source extérieure

- Les chances des paris (dés, cartes, deux dés) sont **comptées** par `../calculs.js` (on énumère les faces, les 52 cartes ou les 36 cases) ; le test les recompte autrement.
- Les phrases des autres livres (« 25 % », « 33,3 % », « 75 % », « 36 % », « 30 % de trop ») sont recopiées de leurs fichiers ; le test vérifie qu'elles y sont toujours.
- « 36 % de 97 ≈ 35 » est un calcul (0,36 × 97 = 34,92), pas un fait de la source.
