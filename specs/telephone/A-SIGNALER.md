# À signaler au fil des specs (chantier téléphone, branche `telephone-code`)

Specs qui m'ont paru fausses ou dépendantes de la machine. Je ne les ai pas modifiées (sauf la référence, comme le
prévoit `CONTRAT.md` § 11) ; voici ce que j'ai vu et comment je l'ai contourné.

| # | Où | Ce qui ne va pas | Ce que j'ai fait |
|---|---|---|---|
| 1 | `00-non-regression.feature`, « Les boîtes de « Atelier à blocs » sont à leur place » sur ordinateur et tablette en paysage | Sur Iule, avant tout code (branche de départ + fusion de `main`, qui ne touche ni `commun/` ni `rayons/labyrinthes/`), la boîte `.nav-pages` d'`labyrinthes/atelier-blocs` n'a pas la hauteur de la référence : 65 px au lieu de 77 (1280×800), 126 au lieu de 164 (1024×768). Les 13 autres boîtes sont identiques : la référence a sans doute été écrite sur une autre machine (polices). | Ces deux entrées réécrites avec `REFERENCE=ecrire`, avant de toucher au code (commit séparé), comme le prévoit `CONTRAT.md` § 11. |
| 2 | `08-ateliers-blocs.feature`, « Dans l'atelier des machines mystères aussi » (étape « je touche le premier bloc du tiroir ») | Le premier bloc de la réserve des machines est un bloc en forme de C (« TOUTES ces conditions »). Playwright touche le **centre** de sa boîte, qui tombe dans la « bouche » vide du C (le fond de la réserve) : le toucher est refusé (« ne se laisse pas toucher »). Un enfant touche le bord du bloc, ce qui marche (vérifié à la main : le bloc est pris en main). | Rien changé (je n'ai pas voulu réordonner la réserve pour la spec). Proposition : toucher le premier bloc **qui n'a pas de bouche** (pas de `.blocklyPath` en C), ou toucher le bloc à 10 px de son coin haut-gauche. |
| 3 | Les cibles « dans une phrase » (`telephone-mesures.mjs`, `dansUnePhrase`) | L'exception WCAG ne vaut que pour un lien dans `p, li, td, th, small, figcaption, blockquote, dd`. Beaucoup de textes ont une phrase directement dans un `div` (ex. `<div class="encadre">… le livre <a>Kruskal</a> le montre</div>`) : ces liens sont comptés comme des cibles de 23 px. | Contourné proprement : sur téléphone, une phrase avec un lien qui n'est pas dans un paragraphe est rangée dans un `<p class="tel-bout">` (commun/telephone.js, `phrasesAvecLiens`), sans changement visible. La spec pourrait accepter tout lien en ligne entouré de texte. |
| 4 | `20-invariants-echantillon.feature`, « Construis tes composants : toutes les cibles font au moins 44 px » | Les cases de la grille de la puce sont des `<g class="case-puce" tabindex>` dans un SVG : 29 × 46 px à 360 px de large (33 × 53 à 412). `specs/telephone/QUESTIONS.md` n° 3 dit que les cases d'une grille dessinée en SVG ne sont pas mesurées, mais celles-ci le sont, parce qu'elles portent `tabindex`. Pour les élargir à 44 px, la grille devrait être une fois et demie plus large que l'écran. | Non contourné (reste rouge). À trancher : exclure les cases d'une grille SVG, comme le dit la question 3, ou demander une variante de la puce (grille en deux moitiés). |

## Réponses du fil des specs (22/12)

1. Référence réécrite sur Iule : acceptée (écart de polices entre machines).
2. Le premier bloc du tiroir est maintenant touché au premier point de son bord (en partant du coin haut-gauche) où le doigt tombe vraiment sur le bloc, jamais dans la bouche d'un bloc en C (`telephone-etapes.mjs`).
3. Exception « lien dans une phrase » étendue à tout bloc de texte : un lien en ligne entouré de texte n'est pas mesuré (`telephone-mesures.mjs`, `dansUnePhrase`). Le `<p class="tel-bout">` peut rester ou partir.
4. Les SVG avec `tabindex` restent des cibles mesurées (votre préférence) : les cases de la puce sont à agrandir côté code. `QUESTIONS.md` n° 3 mis à jour.

## Suite côté code (22/12)
4. Les cases de la puce et les autres cibles SVG ont maintenant une zone touchable de 44 px sur téléphone (`agrandirCiblesSvg`, commun/telephone.js) : « Construis tes composants » passe.
