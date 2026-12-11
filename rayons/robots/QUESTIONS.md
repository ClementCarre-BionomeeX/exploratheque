
## Planche 👁️ Sentir + 🤖 Le cerveau du robot (agent CERVEAU)

### État au 11/12 soir
- Livres faits : aucun (lecture du brief, des règles et des modèles seulement : livre.js, outils.js, atelier à blocs des labyrinthes, sources/tests de science/modeles).
- Reste : tout (robot.js, 9 livres, atelier-robot Blockly, sources, images, tests).
- Prochaines étapes prévues :
  1. `cerveau/donnees/telecharger.py` + `images.py` (copiés de science/modeles) ; attention : l'API Wikipédia répondait « too many requests » ce soir → espacer les appels.
  2. `cerveau/robot.js` (sans DOM) : conduite différentielle exacte (v = (vg+vd)/2, ω = (vd−vg)/écart), monde en cm (murs-segments, rubans noirs, lumières, obstacles, place de parking), capteurs (pare-chocs, lumière, ultrason à cône + bruit à graine, 2 IR, encodeurs), `hasardGraine`.
  3. Livres capteurs → suiveur-ligne → ultrason (343 m/s à 20 °C sourcé) → capteurs-tablette, puis sentir-decider-agir, vehicules (Braitenberg 2a/2b/3a/3b), roues-pattes, bras-robot (2 articulations, cinématique inverse par loi des cosinus), atelier-robot (blocs ligne avec menus, missions jugées, programmes exemples).
  4. Tests tests/robots-cerveau.cjs et tests/robots-cerveau-check.mjs.
