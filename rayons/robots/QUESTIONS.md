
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
