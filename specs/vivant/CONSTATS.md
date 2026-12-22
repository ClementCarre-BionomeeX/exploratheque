# Constats — rayons « Le vivant » et « Faire de la science »

Défauts du site vus en écrivant les specs. Corrections du 22/12/2026 : chaque entrée dit « ✅ corrigé » ou « ⏸ non corrigé ».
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
   ✅ corrigé le 22/12 (`rayons/science/livres/remise-en-question.js`:249), tranché par Clément : sans pari, la phrase s'arrête à « … avant de lire la suite. » ; la réponse n'est écrite qu'après un pari. Le scénario n'est plus `@bug` et vérifie que la réponse n'est pas lue.

2. **La machine mystère : annoncer une règle fausse ajoute un test « pari NON » que je n'ai pas fait.**
   Où : `rayons/science/methode/machine-ui.js` l. 241-266 (`app.annoncer` : `app.poser(ex.t); app.tester(ex.idee, ex.t)`).
   Reproduire : livre « La machine mystère », page « Annoncer la règle », annoncer « chaque nombre = celui d'avant + 2 ».
   Le contre-exemple s'ajoute à mes tests, affiché « tu pariais NON 🎯 — 😮 surprise », et il compte dans « tests qui
   cherchaient le NON » alors que je n'ai rien parié.
   Scénario `@bug` : `specs/science/methode/machine-mystere.feature`, « Défaut : le contre-exemple de la machine est compté comme un de mes paris NON ».
   ✅ corrigé le 22/12 (`rayons/science/methode/machine-ui.js`:267, affichage l. 192 et 205 ; `atelier-ui.js`:400) : l'essai reste dans la liste (il élimine l'idée) mais sans pari, affiché « essai montré par la machine » ; il ne compte ni en 🎯 ni en 😮. `machines.js` n'est pas touché. Il compte toujours dans « Tests : n » (donc −8 points au défi, sans les +5 du pari NON offert avant).

3. **La fiche d'une espèce : « combien de fois toi » perd sa virgule.**
   Où : `rayons/vivant/livres/espece.js` (hypothèse `fois-toi`, l. 156 et son format).
   Reproduire : fiche du Calmar géant, page « Grand ou petit ? », écrire 9,3, verrouiller. 13 m ÷ 1,40 m ≈ 9,3, affiché « 9 fois ».
   Scénario `@bug` : `specs/vivant/tout-le-vivant/fiches-especes.feature`, « Défaut : j'écris 9,3, le livre affiche « 9 fois »… »
   (le même scénario montre « Presque pile ! » pour une valeur égale : voir `specs/commun/CONSTATS.md` n° 10).
   ✅ corrigé le 22/12 (`rayons/vivant/livres/espece.js`:171) : une décimale gardée en dessous de 10 fois (« 9,3 fois »).

4. **Des milliards de spores : « 4,65 milliards spores lâchées ».**
   Où : `rayons/vivant/livres/sporee.js` l. 169 (`${enMots(n)} spores lâchées`). Il manque « de » après « milliards ».
   Reproduire : page du jeu des spores, lancer un essai avec le plus grand nombre de spores. Pas de scénario.
   ✅ corrigé le 22/12 (`rayons/vivant/livres/sporee.js`:46, 164, 171) : « de » après million(s) et milliard(s). Scénario ajouté dans `champignons/sporee.feature`.

5. **Une expérience honnête : « 1 pots sur 2 recevront l'engrais ».**
   Où : `rayons/science/methode/jardin-ui.js` l. 116. Reproduire : page « Combien de plantes ? », choisir 2 plantes. Pas de scénario.
   ✅ corrigé le 22/12 (`rayons/science/methode/jardin-ui.js`:116 et 118) : « 1 pot sur 2 recevra l'engrais », dans les deux phrases. Scénario ajouté dans `specs/science/methode/experience-honnete.feature`.

6. **La grande descente : « Montre-moi le sommet de l'Everest » s'arrête à 2 088 m au lieu de 2 087 m.**
   Où : `rayons/vivant/livres/descente.js` l. 200 (`data-action="aller"`), arrondi du défilement. Sans gravité.
   Scénario `@bug` : `specs/vivant/abysses/descente.feature`, « Défaut : « Montre-moi le sommet de l'Everest » s'arrête à 2 088 m… ».
   ✅ confirmé puis corrigé le 22/12 (`rayons/vivant/livres/descente.js`:134 et 173) : à moins d'un pixel de la profondeur demandée, le livre affiche celle-ci (2 087 m).

7. **Les fiches des espèces : la fiche du Scarabée doré n'a aucun fait.**
   Où : `rayons/vivant/donnees/especes.json` (`chrysina-resplendens`, venu de `insectes/donnees/especes-insectes.json`) : `faits: []`,
   pas de taille non plus. Les 56 autres fiches ont au moins un fait sourcé. Reproduire : ouvrir la fiche depuis « Les fiches des espèces ».
   Scénario `@bug` : `specs/vivant/regles-du-rayon.feature`.
   ✅ corrigé le 22/12 (`rayons/vivant/insectes/donnees/construire.py`:103, puis `especes-insectes.json` et `donnees/especes.json` refabriqués) : 2 faits, tirés de sources déjà citées par le livre « Des couleurs sans peinture » (PubMed 20302426 ; Wikipédia en, « Structural coloration »). Ce sont des faits sur les scarabées en général : aucune source du site ne parle de cette espèce, et Wikipédia n'était pas joignable. Toujours pas de taille. Total : 239 faits.

8. **Le duel des espèces : « Toi : 1 cartes · Ordinateur : 1 cartes ».**
   Où : `rayons/vivant/livres/duel-especes.js` l. 68 (le compteur met toujours « cartes » au pluriel).
   Reproduire : « Le duel des espèces », une partie où il reste une carte à chacun.
   Scénario `@bug` : `specs/vivant/tout-le-vivant/duel-especes.feature`, « Défaut : avec une carte chacun, le compteur écrit « 1 cartes » ».
   ✅ corrigé le 22/12 (`rayons/vivant/livres/duel-especes.js`:68) : « 1 carte », et « 0 carte » (zéro prend le singulier).

## Défaut du composant commun, vu aussi dans ces rayons

- « Presque pile ! » pour une réponse exactement juste : noté une seule fois, dans `specs/commun/CONSTATS.md` n° 10.
  ✅ corrigé le 22/12 dans `commun/hypothese.js` (autre tranche) : les scénarios d'ici attendent maintenant « Pile la bonne valeur ! »
  (`abysses/couleurs-abysses.feature`, `abysses/neige-marine.feature`, `abysses/chute-de-baleine.feature`, `tout-le-vivant/fiches-especes.feature`).

## Observations (pas des défauts sûrs)

- Les fiches des espèces : chercher « cetoine » (sans accent) rend 2 cartes ; la recherche ignore bien les accents.
- Qui es-tu, petite bête ? : un message de la clé dit « si un papillon et … a cette caractéristique » (accord du verbe).
- Qui es-tu, petite bête ? : au défi 1, « 14 pattes » répond « Nos sources ne disent pas clairement… » (scénario écrit ainsi).
- Les champignons zombies : la page 4 montre les observations sans demander l'hypothèse de la page 3.
- Le bousier et la Voie lactée : le bouton du jeu marche avant l'hypothèse (la réponse reste cachée ; scénario écrit ainsi).
- Les deux livres des machines disent qu'une idée « est morte » : une image, pas un exemple morbide (voir QUESTIONS.md n° 4).
