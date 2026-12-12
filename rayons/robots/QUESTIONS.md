
## Planche 👁️ Sentir + 🤖 Le cerveau du robot (agent CERVEAU)

### État au 12/12
- Les 9 livres sont publiés (plus de `bientot`) : capteurs, suiveur-ligne, ultrason, capteurs-tablette, sentir-decider-agir, vehicules, roues-pattes, bras-robot, atelier-robot.
- Moteur : `cerveau/robot.js` (sans DOM : conduite différentielle exacte, pare-chocs, lumière, ultrason à cône + bruit à graine, 2 capteurs de ligne, encodeurs, véhicules de Braitenberg), `cerveaux.js` (piste, suiveurs), `interprete.js` + `blocs.js` + `missions.js` (atelier), `espace.js` (copie de l'espace Blockly des labyrinthes), `bras.js`.
- Sources : `cerveau/donnees/SOURCES.md` (27 pages Wikipédia avec révision), photos `cerveau/images/CREDITS.md` (13 photos Commons) + la vignette chauve-souris de `rayons/atomes`.
- Tests : `tests/robots-cerveau.cjs` (+ `robots-cerveau-gestes*.cjs`, dont un vrai clic de souris sur un menu de bloc) et `tests/robots-cerveau-check.mjs`.

### Questions (j'ai appliqué ma recommandation ; à revoir si besoin)
- Q1. Atelier : les blocs moteurs et les « si » ne prennent pas de temps ; seul « attendre » fait passer le temps (un tour de boucle vide prend un pas de 0,02 s). À la fin du programme, les moteurs s'arrêtent. Choisi pour que « avancer + attendre 5 s » fasse exactement 150 cm. Alternative : chaque bloc prend un petit temps (plus réaliste, moins prévisible).
- Q2. Atelier : « tourner sur place » est réglé pour faire un quart de tour en 1 seconde (roues à ≈ 9,4 cm/s), pour que le carré soit faisable sans fractions de seconde bizarres.
- Q3. Les lampes sont posées sur un pied (5 cm) contre lequel le robot se cogne : le Fonceur de Braitenberg « fonce dedans ». Les véhicules ont un petit réflexe pare-chocs (dit dans le livre) sinon ils restent collés aux murs.
- Q4. Mur en biais (ultrason) : les bords de cette pièce « couverts de mousse » n'envoient pas d'écho (sinon le son passe à côté du mur et revient du bord, ce qui embrouille la leçon).
- Q5. Le suiveur de ligne et l'arrêt ultrason lisent leurs capteurs 10 fois par seconde (sinon un robot simulé ne sort jamais de la ligne et la leçon « trop vite = perdu » disparaît).
- Q6. La photo du Unimate est un Unimate 500 PUMA (Deutsches Museum), pas celui de 1961 : c'est dit dans la légende.
- Q7. Tablette : l'inclinaison est corrigée pour une tablette tenue en paysage ; pas testé sur un vrai appareil (sans capteur : simulation avec curseurs, dite comme telle).
- Q8. Bras : à certains angles permis (épaule 180°, coude 160°), l'avant-bras passe à travers le socle gris (détail de dessin).

### État au 11/12 soir
- Livres faits : aucun (lecture du brief, des règles et des modèles seulement : livre.js, outils.js, atelier à blocs des labyrinthes, sources/tests de science/modeles).
- Reste : tout (robot.js, 9 livres, atelier-robot Blockly, sources, images, tests).
- Prochaines étapes prévues :
  1. `cerveau/donnees/telecharger.py` + `images.py` (copiés de science/modeles) ; attention : l'API Wikipédia répondait « too many requests » ce soir → espacer les appels.
  2. `cerveau/robot.js` (sans DOM) : conduite différentielle exacte (v = (vg+vd)/2, ω = (vd−vg)/écart), monde en cm (murs-segments, rubans noirs, lumières, obstacles, place de parking), capteurs (pare-chocs, lumière, ultrason à cône + bruit à graine, 2 IR, encodeurs), `hasardGraine`.
  3. Livres capteurs → suiveur-ligne → ultrason (343 m/s à 20 °C sourcé) → capteurs-tablette, puis sentir-decider-agir, vehicules (Braitenberg 2a/2b/3a/3b), roues-pattes, bras-robot (2 articulations, cinématique inverse par loi des cosinus), atelier-robot (blocs ligne avec menus, missions jugées, programmes exemples).
  4. Tests tests/robots-cerveau.cjs et tests/robots-cerveau-check.mjs.

## ⚡ Planche « L'électricité » (agent CIRCUITS)

### État au 12/12
- **Livres faits (tous publiés, `bientot` enlevé) :** electricite, circuit, tension-courant, composants, lire-schema, labo-circuits.
- **Moteur :** `circuits/symboles.js` (module partagé, API en tête de fichier : `symbole`, `svgSymbole`, `dessin`, `NOMS`), `circuits/solveur.js` (vraie analyse nodale modifiée + diodes à seuil itérées), `circuits/pieces.js` (réglages du modèle), `circuits/bac.js` (grille, courant animé, multimètre V/A, vue dessin/schéma, électrons), `circuits/plans.js` (circuits tout prêts).
- **Sources :** 31 textes Wikipédia avec révision dans `circuits/donnees/brut/` (+ un extrait de wikitexte : le tableau des couleurs de LED), `donnees/SOURCES.md`, 61 faits cités dans `faits.js` ; 10 photos Commons ≤ 640 px (`circuits/images/CREDITS.md`). Téléchargements espacés de 6 s et réessayés sur « 429 too many requests ».
- **Tests :** `tests/robots-circuits.cjs` (toutes les pages et Montre-moi aux 3 tailles + gestes de chaque livre) et `tests/robots-circuits-check.mjs` (877 vérifications : faits, photos, calculateur contre la main, réglages dans les fourchettes, chaque nombre des textes).

### Questions et choix appliqués (à revoir)
- **C1 — 220 V ou 230 V ?** Le brief dit 220 V ; la valeur sourcée est 230 V (norme européenne depuis 1990). *Choix appliqué :* 230 V partout, avec la source.
- **C2 — LED qui grille :** aucune source simple pour « le » courant qui grille une LED. *Choix appliqué :* règle du jeu dite comme telle (au-delà de 50 mA), le courant habituel (20 mA) est sourcé.
- **C3 — lampe, moteur, photorésistance, résistance interne des piles :** valeurs choisies (15 Ω, 10 Ω, 1 kΩ–100 kΩ, 0,2 / 0,6 / 1,5 Ω), présentées comme « réglages du modèle » dans les encadrés 🧩.
- **C4 — seuil de la diode simple (0,7 V) :** pas trouvé dans notre extrait Wikipédia ; utilisé seulement dans le calcul, jamais écrit dans les textes.
- **C5 — inverseur sur la grille :** posé sur un point (la patte commune), ses deux sorties vont aux deux voisins (gauche/droite ou haut/bas). Permet le va-et-vient sur la grille.
- **C6 — « Le schéma d'un robot » (lire-schema) :** le petit robot photorésistance + moteur ne marche pas pour de vrai (trop peu de courant) ; *choix :* le dire franchement et en faire une leçon (il faut un cerveau entre capteur et moteur), plutôt que tricher dans le calcul.
- **C7 — photo de pile ronde :** les photos Commons trouvées montrent des marques ; laissée de côté (dessin à la place).
- **C8 — liens vers la planche 🛠️ À fabriquer (agent MOTEURS) :** cités par leur nom, sans lien direct tant que ces livres sont `bientot`.
