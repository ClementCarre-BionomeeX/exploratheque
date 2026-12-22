# Constats — rayons « Le vivant » et « Faire de la science »

Défauts du site vus en écrivant les specs. Le site n'a pas été modifié.
Dans les features, un scénario qui attend un de ces défauts porte `@bug` et le commentaire
`# CONSTATS vivant n° X` (X = le numéro ci-dessous ; la règle est dans `specs/LISEZMOI.md`). Il décrit ce qu'on voit
aujourd'hui : il passe, et il cassera le jour où le défaut sera corrigé. La liste de tous les défauts du site, tous
rayons confondus, est dans `specs/DEFAUTS.md`.
Ce fichier couvre les deux rayons : un défaut de « Faire de la science » se note aussi « vivant n° X ».

## Défauts

1. **Les savants qui avaient tort : sans pari, la réponse est donnée quand même.**
   Où : `rayons/science/livres/remise-en-question.js` l. 249 (`sceneResultat`).
   Reproduire : ouvrir directement une page « … Ce qui s'est passé » (par exemple ☄️) sans avoir parié à la page d'avant.
   On lit : « Tu n'as pas encore parié : reviens à la page précédente pour faire ton hypothèse avant de lire la suite.
   Ce qui s'est passé : « 🌌 Elles viennent de l'espace ». » La règle « hypothèse d'abord » est contournée, pour les 7 enquêtes.
   Scénario `@bug` : `specs/science/histoire/savants-qui-avaient-tort.feature`. La phrase est écrite exprès dans le code :
   c'est peut-être un choix plus qu'un défaut (à trancher).

2. **La machine mystère : annoncer une règle fausse ajoute un test « pari NON » que je n'ai pas fait.**
   Où : `rayons/science/methode/machine-ui.js` l. 241-266 (`app.annoncer` : `app.poser(ex.t); app.tester(ex.idee, ex.t)`).
   Reproduire : livre « La machine mystère », page « Annoncer la règle », annoncer « chaque nombre = celui d'avant + 2 ».
   Le contre-exemple s'ajoute à mes tests, affiché « tu pariais NON 🎯 — 😮 surprise », et il compte dans « tests qui
   cherchaient le NON » alors que je n'ai rien parié.
   Scénario `@bug` : `specs/science/methode/machine-mystere.feature`, « Défaut : le contre-exemple de la machine est compté comme un de mes paris NON ».

3. **La fiche d'une espèce : « combien de fois toi » perd sa virgule.**
   Où : `rayons/vivant/livres/espece.js` (hypothèse `fois-toi`, l. 156 et son format).
   Reproduire : fiche du Calmar géant, page « Grand ou petit ? », écrire 9,3, verrouiller. 13 m ÷ 1,40 m ≈ 9,3, affiché « 9 fois ».
   Scénario `@bug` : `specs/vivant/tout-le-vivant/fiches-especes.feature`, « Défaut : j'écris 9,3, le livre affiche « 9 fois »… »
   (le même scénario montre « Presque pile ! » pour une valeur égale : voir `specs/commun/CONSTATS.md` n° 10).

4. **Des milliards de spores : « 4,65 milliards spores lâchées ».**
   Où : `rayons/vivant/livres/sporee.js` l. 169 (`${enMots(n)} spores lâchées`). Il manque « de » après « milliards ».
   Reproduire : page du jeu des spores, lancer un essai avec le plus grand nombre de spores. Pas de scénario.

5. **Une expérience honnête : « 1 pots sur 2 recevront l'engrais ».**
   Où : `rayons/science/methode/jardin-ui.js` l. 116. Reproduire : page « Combien de plantes ? », choisir 2 plantes. Pas de scénario.

6. **La grande descente : « Montre-moi le sommet de l'Everest » s'arrête à 2 088 m au lieu de 2 087 m.**
   Où : `rayons/vivant/livres/descente.js` l. 200 (`data-action="aller"`), arrondi du défilement. Sans gravité.
   Scénario `@bug` : `specs/vivant/abysses/descente.feature`, « Défaut : « Montre-moi le sommet de l'Everest » s'arrête à 2 088 m… ».

7. **Les fiches des espèces : la fiche du Scarabée doré n'a aucun fait.**
   Où : `rayons/vivant/donnees/especes.json` (`chrysina-resplendens`, venu de `insectes/donnees/especes-insectes.json`) : `faits: []`,
   pas de taille non plus. Les 56 autres fiches ont au moins un fait sourcé. Reproduire : ouvrir la fiche depuis « Les fiches des espèces ».
   Scénario `@bug` : `specs/vivant/regles-du-rayon.feature`.

8. **Le duel des espèces : « Toi : 1 cartes · Ordinateur : 1 cartes ».**
   Où : `rayons/vivant/livres/duel-especes.js` l. 68 (le compteur met toujours « cartes » au pluriel).
   Reproduire : « Le duel des espèces », une partie où il reste une carte à chacun.
   Scénario `@bug` : `specs/vivant/tout-le-vivant/duel-especes.feature`, « Défaut : avec une carte chacun, le compteur écrit « 1 cartes » ».

## Défaut du composant commun, vu aussi dans ces rayons

- « Presque pile ! » pour une réponse exactement juste : noté une seule fois, dans `specs/commun/CONSTATS.md` n° 10.
  Scénarios `@bug` d'ici : `abysses/couleurs-abysses.feature`, `abysses/neige-marine.feature`, `tout-le-vivant/fiches-especes.feature`.

## Observations (pas des défauts sûrs)

- Les fiches des espèces : chercher « cetoine » (sans accent) rend 2 cartes ; la recherche ignore bien les accents.
- Qui es-tu, petite bête ? : un message de la clé dit « si un papillon et … a cette caractéristique » (accord du verbe).
- Qui es-tu, petite bête ? : au défi 1, « 14 pattes » répond « Nos sources ne disent pas clairement… » (scénario écrit ainsi).
- Les champignons zombies : la page 4 montre les observations sans demander l'hypothèse de la page 3.
- Le bousier et la Voie lactée : le bouton du jeu marche avant l'hypothèse (la réponse reste cachée ; scénario écrit ainsi).
- Les deux livres des machines disent qu'une idée « est morte » : une image, pas un exemple morbide (voir QUESTIONS.md n° 4).
