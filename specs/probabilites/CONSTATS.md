# Constats — rayons Probabilités (dés), Cartes et Atomes

Ce que les specs ont fait remonter. **Le 22/12, les neuf défauts ci-dessous ont été corrigés dans le site** (ligne « ✅ corrigé » sous chacun) :
leurs scénarios décrivent maintenant le bon comportement et ne portent plus `@bug`. Ce qui suit garde la trace de ce qui avait été vu.
Dans les features, un scénario qui attend un de ces défauts porte `@bug` et le commentaire
`# CONSTATS probabilites n° X` (X = le numéro ci-dessous ; la règle est dans `specs/LISEZMOI.md`). Il décrit ce qu'on voit
aujourd'hui : il passe, et il cassera le jour où le défaut sera corrigé. La liste de tous les défauts du site, tous
rayons confondus, est dans `specs/DEFAUTS.md`.
Les numéros gardent leur lettre : « probabilites n° C3 ».

## Défauts de fonctionnement

**C3 — « Je sais déjà quelque chose », labo des indices : des cartes grisées restent comptées comme gagnantes.** (`@bug`)
- Où : `rayons/cartes/widgets.js`, `grilleCartes` : `griser()` ajoute la carte à `g.grises` PUIS appelle `basculer(id, false)`,
  or `basculer` sort tout de suite si la carte est grisée. Une carte déjà choisie reste donc « choisie » une fois grisée,
  et `vider()` ne peut plus l'enlever. Révélé par `rayons/cartes/livres/je-sais-deja.js`, page « Le labo des indices ».
- Reproduire : ouvrir la page « Le labo des indices », répondre à la 1re question (les 2 as noirs sont choisis), puis à la 2e.
  Le compteur dit « 4 cartes qui gagnent sur 6 cartes encore possibles … 2 chances sur 3 » alors que le texte dit
  « 2 dames sur 6 cartes ». Après la 3e question : « 2 cartes qui gagnent sur 12 » alors que le texte dit « aucun as n'est possible (0 %) ».
- Scénario `@bug` : `specs/cartes/03-je-sais-deja.feature`, « Défaut : des cartes grisées restent comptées comme gagnantes sous la grille ».
- ✅ corrigé le 22/12 (`rayons/cartes/widgets.js:110` : `griser()` enlève la carte du choix AVANT de la griser). Le scénario dit maintenant « 2 cartes qui gagnent sur 6 », puis « 0 carte qui gagne sur 12 » et « sur 20 » : « Une carte grisée ne compte plus comme gagnante sous la grille ».

**C10 — « La lumière et les couleurs », règle des couleurs : la réponse est affichée avant l'hypothèse.** (`@bug`)
- Où : `rayons/atomes/livres/lumiere-couleurs.js`, page « La règle des couleurs » (hypothèse `vert-nm`).
- Reproduire : ouvrir la page. La question demande « le vert, c'est vers combien de nanomètres ? », mais la règle de droite
  affiche déjà « 530 nanomètres : du vert. » et son curseur est libre (ailleurs, l'appli est masquée ou verrouillée tant que
  l'hypothèse n'est pas verrouillée).
- Scénario `@bug` : `specs/atomes/08-lumiere-couleurs.feature`, « Défaut : la règle des couleurs montre déjà « 530 nanomètres : du vert. » avant mon hypothèse ».
- ✅ corrigé le 22/12 (`rayons/atomes/livres/lumiere-couleurs.js:192-217` et `:718`) : la règle, son curseur, ses défis et son aide (« le vert vers 530 ») restent cachés derrière « 🔒 Fais d'abord ton hypothèse, à gauche : la règle s'ouvre ensuite. » ; le verrou de l'hypothèse l'ouvre (aussi quand on revient sur la page avec une hypothèse déjà faite). Le défi « Trouve le vert » n'est donc plus coché tout seul à l'arrivée. Scénario : « La règle des couleurs reste fermée avant mon hypothèse, puis s'ouvre sur le vert ».

**C5 — « C'est quoi, un atome ? », Le grand zoom : même remarque, en plus léger.**
- Où : `rayons/atomes/livres/atome.js`, page « Le grand zoom » (hypothèse `zooms`).
- Le bouton « 🔍 Zoomer ×10 » marche avant l'hypothèse « combien de zooms ? » : on peut compter les zooms au lieu de prédire.
  (Le départ est à 1 cm et la question part de 1 mm, donc la réponse n'est pas donnée telle quelle.)
- Scénario `@bug` : `specs/atomes/06-atome.feature`, « Défaut : le zoom marche déjà avant mon hypothèse ».
- ✅ corrigé le 22/12 (`rayons/atomes/atome/applis.js:117,134,227` et `rayons/atomes/livres/atome.js:107,118`) : sur la page « Le grand zoom », les boutons et le curseur du zoom sont grisés, avec « 🔒 Fais d'abord ton hypothèse, à gauche : le zoom s'ouvre ensuite. », jusqu'au verrou. La page d'avant (« Tout est fait d'atomes ») garde son zoom libre : elle n'a pas d'hypothèse. Scénario : « Le zoom reste fermé avant mon hypothèse ».

## Phrases mal accordées (fabriquées par le code)

**C1 — Atelier à blocs des dés : « Il y a 21 points % d'écart ».**
- Où : `rayons/probabilites/livres/atelier-blocs.js` (prédictions en pourcentage : l'écart est formaté en « points » et l'unité « % »
  est ajoutée derrière) et `commun/hypothese.js` (phrase d'écart).
- Reproduire : page d'un défi en %, répondre loin du résultat. Scénario `@bug` : `specs/probabilites/09-atelier-blocs.feature`, « Défaut : l'écart s'écrit « 21 points % d'écart » ».
- ✅ corrigé le 22/12 (`rayons/probabilites/livres/atelier-blocs.js:100`) : le « % » est écrit par `format`, il n'y a plus d'unité recollée derrière l'écart. On lit « Il y a 21 points d'écart ». Rien à changer dans `commun/hypothese.js`.

**C2 — « Et, ou, sauf » : « A ET B : 1 cartes ».**
- Où : `rayons/cartes/livres/et-ou-sauf.js`, `app.maj` (pas de singulier). Reproduire : au laboratoire, choisir deux conditions qui n'ont qu'une carte commune.
- Scénario `@bug` : `specs/cartes/02-et-ou-sauf.feature`, « Défaut : avec une seule carte commune, le bilan écrit « A ET B : 1 cartes » ».
- ✅ corrigé le 22/12 (`rayons/cartes/livres/et-ou-sauf.js:76`) : « A ET B : 1 carte (celle qui a les deux cadres) », et « 0 carte (aucune n'a les deux cadres) ».

**C4 — Tableau des éléments : « solide, liquide ou gaz à 20 °c ».**
- Où : `rayons/atomes/livres/tableau.js`, `choisir()` : le nom de la propriété est passé en minuscules, « °C » devient « °c ».
  Reproduire : colorier par « Solide, liquide ou gaz à 20 °C », toucher un élément. Pas de scénario.
- ✅ corrigé le 22/12 (`rayons/atomes/livres/tableau.js:56`) : seule la première lettre passe en minuscule. Une ligne d'exemple l'attend dans `specs/atomes/02-tableau.feature` (« La valeur du fer pour… »).

**C6 — « Les matériaux des Anciens », l'élément caché : « Ce n'est pas calcium : c'est le aluminium. »** (`@bug`)
- Où : `rayons/atomes/livres/materiaux-anciens.js` ligne 535 (`comparer`) : pas d'article devant le mauvais élément, pas d'élision devant le bon.
- Scénario `@bug` : `specs/atomes/07-materiaux-anciens.feature`, « Défaut : la correction écrit « Ce n'est pas calcium : c'est le aluminium. » ».
- ✅ corrigé le 22/12 (`rayons/atomes/livres/materiaux-anciens.js:17` et `:537-538`) : « Ce n'est pas le calcium : c'est l'aluminium. », « c'est bien l'étain. ».

**C7 — « La lumière et les couleurs » : « LED bleu », « des atomes de aluminium », « Chaque photon verte ».** (`@bug`)
- Où : `rayons/atomes/livres/lumiere-couleurs.js`, applis des LED (nom de couleur au masculin, « de » sans élision) et du silicium
  (la couleur de la lampe, au féminin, accolée à « photon »).
- Scénarios `@bug` : `specs/atomes/08-lumiere-couleurs.feature`, « Défaut : l'appli des LED écrit « des atomes de aluminium » et « LED bleu » » et « Défaut : l'appli du silicium écrit « Chaque photon verte » ».
- ✅ corrigé le 22/12 (`rayons/atomes/livres/lumiere-couleurs.js:504,522,524,554`) : « LED bleue / verte / violette / ultraviolette », « Dedans, il y a ces atomes : aluminium, gallium… », « Chaque photon de lumière verte ».

**C11 — « Est-ce un jeu juste ? » : le signe moins n'est pas toujours le même.** (`@bug`)
- Les nombres négatifs sont écrits tantôt avec le signe moins « − » (« −13 », « −0,25 »), tantôt avec le tiret « - »
  (« Bilan : -13 jetons », « Ton hypothèse : -10 jetons »). Où : `rayons/cartes/livres/jeu-juste.js`, ligne 63.
- Scénario `@bug` : `specs/cartes/06-jeu-juste.feature`, « Défaut : le bilan et la comparaison écrivent « -13 » avec un tiret… ».
- ✅ corrigé le 22/12 (`rayons/cartes/livres/jeu-juste.js:9,66` et le `format` des trois hypothèses en jetons) : partout le signe moins « − » (« Bilan : −13 jetons », « Ton hypothèse : −10 jetons. Le résultat : −13 jetons. »).

## Petites remarques (pas des défauts sûrs, pas de scénario)

- `rayons/probabilites/moteur/programme-des.js`, `test()` : un opérateur inconnu (par exemple `'>='` au lieu de `'≥'`) est traité
  en silence comme « vaut ». Pas atteignable depuis les blocs, seulement par un programme écrit à la main.
- Tableau des éléments : « radioactif ? : stable » (le point d'interrogation du nom de propriété reste dans la phrase).
- ⏸ Ces deux remarques n'ont pas été touchées le 22/12 : ce ne sont pas des défauts sûrs.
