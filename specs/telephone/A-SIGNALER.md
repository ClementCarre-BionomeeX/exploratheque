# À signaler au fil des specs (chantier téléphone, branche `telephone-code`)

Specs qui m'ont paru fausses ou dépendantes de la machine. Je ne les ai pas modifiées (sauf la référence, comme le
prévoit `CONTRAT.md` § 11) ; voici ce que j'ai vu et comment je l'ai contourné.

| # | Où | Ce qui ne va pas | Ce que j'ai fait |
|---|---|---|---|
| 1 | `00-non-regression.feature`, « Les boîtes de « Atelier à blocs » sont à leur place » sur ordinateur et tablette en paysage | Sur Iule, avant tout code (branche de départ + fusion de `main`, qui ne touche ni `commun/` ni `rayons/labyrinthes/`), la boîte `.nav-pages` d'`labyrinthes/atelier-blocs` n'a pas la hauteur de la référence : 65 px au lieu de 77 (1280×800), 126 au lieu de 164 (1024×768). Les 13 autres boîtes sont identiques : la référence a sans doute été écrite sur une autre machine (polices). | Ces deux entrées réécrites avec `REFERENCE=ecrire`, avant de toucher au code (commit séparé), comme le prévoit `CONTRAT.md` § 11. |
