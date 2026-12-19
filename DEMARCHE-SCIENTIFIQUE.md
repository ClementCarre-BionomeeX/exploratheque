# Démarche scientifique : audit des questions et défis

> Règle de Clément (19/12) : « il faut que les questions sur tous les livres suivent une démarche qui favorise la pensée
> scientifique plus que juste le clic au hasard ou juste cliquer pour cliquer ». Voir ECRIRE-UN-LIVRE.md,
> « Hypothèse d'abord, réponse ensuite », et le composant `commun/hypothese.js` (« 🔬 Mon hypothèse »).

Fichier **généré** par `node tests/audit-demarche.cjs <adresse>` (inventaire relevé dans les pages : `tests/demarche-inventaire.json`)
et la revue humaine `tests/demarche-revue.cjs` (classes, notes, conversions). Pour le mettre à jour sans recrawler :
`node tests/audit-demarche.cjs --ecrire`. Relevé du 2026-12-19.

**Classes** (une ligne = une page qui a une interaction ; les pages de lecture seule ne sont pas listées) :
- **a** — hypothèse puis vérification : l'enfant prédit ou choisit **une** réponse avant de voir, puis on compare et on explique ;
- **b** — essai-erreur possible : on peut recliquer jusqu'à la bonne réponse, ou réussir en tâtonnant sans réfléchir ;
- **c** — clic sans enjeu : « Montre-moi », exploration libre, on clique pour voir, sans question posée.
- « (auto) » : classe repérée par le script, pas encore relue à la main ; « ? » : repérage incertain.

**Conversion** : rappel de ce qu'on sait → hypothèse ou estimation (+ « parce que… ») verrouillée **avant** de voir → résultat →
comparaison expliquée sans juger. Les « Montre-moi » qui ne font que montrer restent (c) : ils ne posent pas de question.

## Bilan

| rayon | pages avec interaction | a | b | c | relues | converties |
|---|---|---|---|---|---|---|
| Labyrinthes | 170 | 0 | 20 | 150 | 168 | 93 |
| Probabilités : les dés | 94 | 1 | 19 | 74 | 94 | 42 |
| Probabilités : les cartes | 65 | 12 | 10 | 43 | 65 | 44 |
| Atomes | 74 | 3 | 17 | 54 | 74 | 18 |
| Villes et réseaux | 40 | 0 | 15 | 25 | 40 | 30 |
| Le vivant | 166 | 2 | 29 | 135 | 165 | 83 |
| Faire de la science | 118 | 24 | 41 | 53 | 114 | 38 |
| Les robots | 327 | 10 | 141 | 176 | 326 | 226 |
| Créer et raconter | 203 | 5 | 29 | 169 | 203 | 41 |
| **tout le site** | 1257 | 57 | 321 | 879 | 1249 | 615 |

### Où on en est

- **Tous les rayons** ont été relus à la main page par page le 19/12, et les conversions sont faites et testées (voir les statuts).
  Les quelques lignes « (auto) » restantes sont des pages ajoutées depuis (ex. le mode Plan d'expérience de l'atelier des machines).
- Le composant : `commun/hypothese.js` (API en tête du fichier et dans ECRIRE-UN-LIVRE.md), testé par `tests/hypothese.cjs`.

## Par rayon, par livre, par page

### Labyrinthes (`labyrinthes`)

170 pages avec interaction : a = 0, b = 20, c = 150 · revues à la main : 168 · converties : 93

#### Le secret des labyrinthes parfaits (`labyrinthes/secret`)

les deux règles et le compteur magique se déduisent avant d'être montrés

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Un labyrinthe parfait | **c** | toucher deux cases : le chemin s'allume (illustre la définition) | gardé : exploration qui illustre la définition donnée juste avant, rien à deviner |
| 2 | Règle 1 : tout est relié | **c** | « Montre-moi un labyrinthe coupé » | converti : on remet UN mur — rien ne change ou une partie coupée ? (raison : un seul chemin), puis le labyrinthe coupé |
| 3 | Règle 2 : pas de boucle | **c** | « Montre-moi une boucle » | converti : on casse UN mur de plus — boucle parfois ou toujours ? (raison : déjà reliés), puis la boucle |
| 4 | Le compteur magique | **c** | casser des murs au hasard, regarder familles et compteur | converti : estimer le nombre minimum de murs pour 1 famille sur 12 cases (11), puis l'exploration libre |
| 5 | Regarde les familles fusionner | **c** | film des familles qui fusionnent | converti : 17 murs intérieurs, combien debout à la fin ? (6) ; le film attend le verrou |
| 6 | À toi ! | **b** | atelier libre : casser des murs jusqu'à un labyrinthe parfait | gardé : atelier de construction jugé sur le résultat (tout relié, sans boucle), règle et compteur donnés ; un labyrinthe faux n'est pas validé |
| 7 | Pourquoi cases − 1 ? | **c** (auto) | exploration libre dans l'appli |  |
| 8 | Le secret pour inventer | **c** (auto) | exploration libre dans l'appli |  |

#### L'arbre binaire (`labyrinthes/arbre-binaire`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Une seule règle | **c** | Montre-moi un labyrinthe fait comme ça | gardé : exemple après la règle |
| 2 | Et au bord ? | **c** | Montre-moi les bords | gardé : illustre les bords décrits juste au-dessus |
| 3 | Regarde, pas à pas | **c** | film pas à pas libre | converti : « combien de lancers de pièce sur 4 × 4 ? » (9 = 3 × 3, les bords n'ont pas le choix), film bloqué jusqu'au verrou |
| 4 | À toi ! | **c** | À toi : fabriquer avec ses lancers | gardé : jugé par le juge qui rejoue la méthode avec les dés de l'enfant |
| 5 | Chaque case a sa flèche | **c** | Montre-moi les flèches | gardé : illustration de la preuve |
| 6 | Toutes les flèches mènent au coin | **c** | toucher une case : suivre les flèches | gardé : exploration qui illustre la preuve écrite |
| 7 | Et pas de boucle | **c** | défi : et si nord ou sud ? Montre-moi | converti : variante pariée (des cases coupées), puis « Remontre-moi » |

#### Le serpentin (`labyrinthes/sidewinder`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Ligne par ligne | **c** | Montre-moi un serpentin (animation) | gardé : montre un exemple après la règle |
| 2 | Les séries et leurs portes | **c** | Montre-moi les séries | gardé : illustration, le texte compte les portes |
| 3 | Regarde, pas à pas | **c** | film pas à pas libre | converti : « combien de lancers de pièce sur 5 × 4 ? » (12, la règle des bords), film bloqué jusqu'au verrou |
| 4 | À toi ! | **c** | À toi : fabriquer avec ses dés | gardé : jugé par le juge qui rejoue la méthode |
| 5 | Un territoire qui grandit par une seule porte | **c** | Montre-moi le territoire qui grandit | gardé : illustration de la preuve |
| 6 | Le compteur tombe juste | **c** | deux Montre-moi : deux portes / zéro porte | converti : deux variantes pariées (boucle / coupé) avant de les voir |

#### La promenade au hasard (`labyrinthes/aldous-broder`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Une promenade au hasard | **c** | Montre-moi une promenade | gardé : exemple après la règle |
| 3 | Regarde, pas à pas | **c** | film pas à pas libre | converti : estimation du nombre de pas sur 4 × 4 (log, ×2), lue dans le film ; film bloqué avant |
| 4 | À toi ! | **c** | À toi : promenade avec ses dés | gardé : jugé par le juge |
| 5 | Une seule porte par case nouvelle | **c** | Montre-moi l'ordre + défi « tout casser » | converti : variante « casser chaque mur traversé » pariée (boucle) ; l'ordre de découverte gardé |

#### Le fil d'Ariane (`labyrinthes/backtracker`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Le fil d'Ariane | **c** | Montre-moi (exemple) | gardé : exemple |
| 2 | Le fil, c'est une pile | **c** | Montre-moi la pile | gardé : illustration de la pile |
| 3 | Regarde, pas à pas | **c** | film pas à pas libre | converti : « combien de reculs ? » (16 = une sortie de pile par case), film bloqué avant |
| 4 | À toi ! | **c** | À toi | gardé : jugé par le juge |
| 5 | Le territoire grandit par une seule porte | **c** | Montre-moi l'ordre d'arrivée | gardé : illustration de la preuve |
| 6 | Personne n'est oublié | **c** | défi : sauter au hasard au lieu de reculer | converti : variante pariée (coupé) avant le Montre-moi |

#### Chasse et tue (`labyrinthes/chasse-et-tue`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Avancer… puis chasser | **c** | Montre-moi (animation) | gardé : exemple |
| 2 | La chasse | **c** | Montre-moi une chasse | converti : le pion coincé est montré, l'enfant choisit la case que la chasse trouvera (cases candidates rangées par nom), puis la chasse est montrée |
| 3 | Regarde, pas à pas | **c** | film pas à pas libre | converti : « combien de reculs ? » (0 : pas de pile, on saute sur la case chassée), film bloqué avant |
| 4 | À toi ! | **c** | À toi | gardé : jugé par le juge |

#### La tache qui pousse (`labyrinthes/prim`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Une tache d'encre | **c** | Montre-moi (exemple) | gardé : exemple |
| 2 | La liste « à visiter » | **c** | Montre-moi la liste à un moment | gardé : illustration de la liste |
| 3 | Regarde, pas à pas | **c** | film pas à pas libre | converti : « combien de poussées ? » (15), compteur magique caché jusqu'au verrou, film bloqué avant |
| 4 | À toi ! | **c** | À toi | gardé : jugé par le juge |
| 5 | Une seule porte à chaque fois | **c** | Montre-moi l'ordre + défi deux portes | converti : variante « deux portes une fois » pariée (boucle) ; l'ordre gardé |

#### Les familles qui fusionnent (`labyrinthes/kruskal`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Chaque case, sa famille | **c** | Montre-moi (exemple) | gardé : exemple |
| 2 | Même couleur ? On garde le mur | **c** | Montre-moi un mur à garder | gardé : illustre la règle donnée juste avant |
| 3 | Regarde, pas à pas | **c** | film pas à pas libre | converti : lancers du dé des murs moins de / pile / plus de 15, film bloqué avant |
| 4 | À toi ! | **c** | À toi | gardé : jugé par le juge |
| 5 | Jamais deux portes dans la même famille | **c** | défi : casser un mur dans une même famille | converti : variante pariée (boucle) |
| 7 | Aller plus vite ? | **c** | 3 versions + Lancer 200 fois | converti : estimation des tirages du naïf sur 6 × 4 (log) avant de voir ; filtré, exact et « 200 fois » montrés après le verrou |

#### Le promeneur qui efface ses boucles (`labyrinthes/wilson`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Un promeneur cherche le labyrinthe | **c** | Montre-moi (exemple) | gardé : exemple |
| 2 | Effacer les boucles | **c** | Montre-moi une boucle effacée | gardé : illustration de la règle |
| 3 | Regarde, pas à pas | **c** | film pas à pas libre | converti : estimation des pas de tous les promeneurs (log, ×2), comparée à la promenade au hasard ; film bloqué avant |
| 4 | À toi ! | **c** | À toi | gardé : jugé par le juge |
| 5 | Un seul chemin pour entrer | **c** | défi : ne pas effacer les boucles | converti : variante pariée (boucle) |

#### Ligne par ligne (`labyrinthes/eller`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Une ligne à la fois | **c** | Montre-moi (exemple) | gardé : exemple |
| 2 | Deux règles qui sauvent tout | **c** | Montre-moi une case obligée de descendre | gardé : illustre la règle donnée juste avant |
| 3 | Regarde, pas à pas | **c** | film pas à pas libre | converti : « sur 24 murs intérieurs, combien gardés ? » (24 − 15 = 9), film bloqué avant |
| 4 | À toi ! | **c** | À toi | gardé : jugé par le juge |
| 6 | Aucune famille abandonnée | **c** | défi : oublier l'obligation de descendre | converti : variante pariée (coupé) |

#### La division (`labyrinthes/division`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | À l'envers : on ajoute des murs | **c** | Montre-moi (animation) | gardé : exemple |
| 2 | Un mur, une porte | **c** | Montre-moi le premier mur | gardé : illustration des trois questions |
| 3 | Regarde, pas à pas | **c** | film pas à pas libre | converti : portes moins / autant / plus que les murs (autant), film bloqué avant |
| 4 | À toi ! | **c** | À toi | gardé : jugé par le juge |
| 5 | Deux moitiés, une seule porte | **c** | deux Montre-moi : sans porte / deux portes | converti : deux variantes pariées (coupé / boucle) |
| 6 | Le compteur descend pile au bon endroit | **c** | Montre-moi le compteur | converti : « sur quel nombre s'arrête le compteur (6 × 6, part de 60) ? » (35) avant l'animation |

#### Le labyrinthe qui pousse tout seul (`labyrinthes/automate`)

le contre-exemple : chaque mesure devient une prédiction

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Un labyrinthe qui pousse | **c** | « Montre-moi le labyrinthe pousser » | gardé : présentation de l'automate, rien à deviner encore |
| 2 | Deux sortes de grilles | **c** | le même labyrinthe dans les deux grilles | converti : 4 × 4 cases → combien de cellules de côté ? (2 × 4 + 1 = 9), puis la double grille |
| 3 | La règle B3/S1234 | **c** | toucher une case : ce qu'elle deviendra | converti : un mur serré (≥ 5 voisines murs) entouré — reste mur ou s'écroule ? Puis le toucher libre |
| 4 | Génération par génération | **c** | lecteur génération par génération, mesures affichées | converti : « sera-t-il parfait ? » (parfait / boucle / coupé / les deux) ; le lecteur et ses mesures n'apparaissent qu'après le verrou |
| 5 | Le verdict : aucune garantie | **c** | 3 « Montre-moi » : tout relié ? boucles ? coupées ? | gardé : le verdict est parié p. 4 ; ces boutons montrent où sont morceaux, boucles et cases coupées |
| 6 | Change la règle | **b** | change la règle, 📏 Mesurer autant qu'on veut | converti : chaque mesure passe par un pari compact (parfait / boucle / coupé / les deux), « Mesurer » sans pari demande de parier |
| 7 | 1) Le cadre | **c** | réparation 1 : le cadre | gardé : démonstration d'une procédure, rien à deviner |
| 8 | 2) Relier les couloirs | **c** | réparation 2 : relier les couloirs | gardé : démonstration d'une procédure |
| 9 | 3) La tresse | **c** | réparation 3 : tresse ou couper les boucles | gardé : choix de méthode, pas une réponse à deviner |
| 10 | 4) Le chemin | **c** | réparation 4 : le chemin | gardé : démonstration d'une procédure |
| 11 | Personne ne regarde tout le labyrinthe | **c** | « Essaie 20 graines au hasard » | converti : estimer combien de parfaits sur 20 (0), puis le calcul |
| 12 | Pourquoi les autres méthodes n'ont pas besoin de réparations | **c** | « Montre-moi un fil d'Ariane, mesuré pareil » | gardé : comparaison qui montre, la conclusion est écrite |

#### La courbe de Hilbert (`labyrinthes/hilbert`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Un couloir qui passe partout | **c** | niveaux + tracer le couloir | gardé : montre la définition |
| 2 | La recette : quatre copies | **c** | « Montre-moi la recette » | gardé : montre la recette |
| 3 | Pourquoi tourner les copies ? | **c** | « Montre-moi quatre copies pas tournées » | converti : quatre U pas tournés, un seul couloir ? (non, bouts trop loin) |
| 4 | Regarde, pas à pas | **c** | film du niveau 2 | converti : combien de changements de couleur ? (3 portes) ; le film attend le verrou |
| 5 | Trace-la toi-même | **c** | atelier : trace-la toi-même | gardé : construction jugée sur le résultat (jugerCouloir) |
| 6 | Chaque case, une seule fois | **c** | « Montre-moi les numéros du niveau 3 » | gardé : illustre la preuve écrite |
| 7 | Et pour une grille 6 × 6 ? | **b** | défi 6 × 6 puis « Montre-moi le serpent » | converti : « un couloir pour 6 × 6 existe-t-il ? » (oui, le serpent devient la raison qui aide) |

#### Le labyrinthe fractal (`labyrinthes/fractal`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Un labyrinthe dans chaque case | **c** | « Montre-moi » le niveau 2 | gardé : montre la définition |
| 2 | La recette | **c** | « Montre-moi la recette » | gardé : montre la recette |
| 3 | Encore plus loin | **c** | choisir modèle et niveau | converti : modèle 2 × 2, niveau 4 — combien de cases ? (256) ; les boutons de niveaux après le verrou |
| 4 | Regarde, pas à pas | **c** | film de la recette | converti : passages à la fin (9 × 8 + 8 = 80) ; le film attend le verrou |
| 5 | Fabrique ton labyrinthe fractal | **c** | atelier : fabrique ton fractal | gardé : construction jugée sur le résultat (jugerFractal) |
| 6 | Pourquoi il reste parfait | **c** | « Montre-moi les blocs comme des familles » | gardé : illustre la preuve écrite |
| 7 | Et avec deux portes ? | **b** | « Que se passe-t-il si… ? » deux portes / porte oubliée | converti : deux variantes pariées (boucle ; coupé) avant les « Montre-moi » |

#### Le labyrinthe tressé (`labyrinthes/tresse`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Des culs-de-sac partout | **c** | « Montre-moi les culs-de-sac » | converti : compter les culs-de-sac du labyrinthe affiché (4, tolérance 1) |
| 2 | Tresser : ouvrir les culs-de-sac | **c** | « Montre-moi » le tressage | converti : combien de murs à casser ? (4, un par cul-de-sac ici) |
| 3 | Ce n'est plus un labyrinthe parfait | **b** | toucher deux cases : deux chemins ? (les règles étaient écrites) | converti : « encore parfait ? » (boucle) ; l'explication et le toucher après le verrou |
| 4 | Regarde, pas à pas | **c** | film du tressage | converti : passages à la fin = 35 + murs cassés (estimation, tolérance 2) ; le film attend le verrou |
| 5 | À toi de tresser | **b** | atelier : casser jusqu'à plus de case orange | gardé : la règle (orange = cul-de-sac) est appliquée case par case, le juge vérifie le résultat |
| 6 | Toujours relié, jamais parfait | **c** | « Montre-moi les boucles » | gardé : illustre la preuve écrite |
| 7 | Pourquoi c'est plus difficile | **b** | main droite dans le parfait / dans le tressé | converti : « la main droite trouvera-t-elle le trésor ? » (non, îlots) avant la promenade ; le parfait reste un « Montre-moi » |

#### Le labyrinthe à un seul chemin (`labyrinthes/unicursal`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Un labyrinthe sans aucun choix | **c** | « Montre-moi le chemin » | gardé : montre la définition |
| 2 | L'idée : la main sur le mur | **c** | « Montre-moi les deux voies » | gardé : montre l'idée |
| 3 | La recette des 4 petites cases | **c** | recette, toucher une case | gardé : exploration de la recette |
| 4 | Regarde, pas à pas | **c** | film du doublage | converti : passages à la fin (35 : un seul chemin = parfait) ; le film attend le verrou |
| 5 | Double ce labyrinthe | **c** | atelier : double ce labyrinthe | gardé : construction jugée sur le résultat (jugerDouble) |
| 6 | Jamais de carrefour | **c** | « Montre-moi les sorties » | gardé : illustre la preuve écrite |
| 7 | Une seule boucle, grâce au parfait | **c** | « Et avec un labyrinthe qui a des boucles ? » | converti : modèle tressé doublé — une ou plusieurs boucles ? (plusieurs) |

#### Un seul chemin (`labyrinthes/un-seul-chemin`)

planche Sortir du labyrinthe ; films bloqués jusqu'au verrou (chemins/vue.js : hypothese de page)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Trouver la sortie | **c** | Montre-moi vue d'en haut / vue de la souris | gardé : ne fait que montrer les deux façons de voir |
| 2 | Un seul chemin | **c** | toucher deux cases ; « Et dans un labyrinthe tressé ? » | converti : combien de chemins dans un tressé (un / plusieurs) avant le Montre-moi ; toucher deux cases gardé (exploration après la règle) |
| 3 | Le chemin, pas à pas | **c** | film du seul chemin | converti : estimer la longueur du chemin (repère : pas de rue) avant le film |
| 4 | Trace le chemin | **b** | trace le chemin (on peut tâtonner) | gardé : c'est le jeu de labyrinthe lui-même ; les coups impossibles sont refusés, la longueur est prédite page 3 |
| 5 | Le même chemin pour tout le monde | **c** | Montre-moi toutes les méthodes | converti : combien de méthodes trouveront le même chemin (règle « un seul chemin ») |

#### La main sur le mur (`labyrinthes/main-sur-le-mur`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | La règle de la main droite | **c** | Montre-moi la main droite | gardé : illustre la règle |
| 2 | Pas à pas | **c** | film main droite | converti : combien de pas, allers-retours compris (rappel : longueur du chemin) |
| 3 | À toi, main droite | **b** | à toi : après une faute, la bonne case était dite et on recliquait | converti : un seul essai par pas, la souris fait le bon pas, bilan « N fois sur M » |
| 4 | Le tour de la haie | **c** | tour de la haie, fromage au milieu | converti : combien de fois dans chaque couloir (2) avant le tour ; « fromage au milieu » derrière le verrou |
| 5 | Quand ça rate | **c** | Quand ça rate | converti : trouve / tourne en rond dans le labyrinthe à îlots, conclusion écrite derrière le verrou |
| 6 | Un cap et un compteur | **c** | main droite puis Pledge | converti : le Pledge sort-il ? (« main droite » gardé : illustre le problème) |
| 7 | Le Pledge pas à pas | **c** | film du Pledge | gardé : l'issue est pariée page 6, le film détaille le compteur |
| 8 | Pourquoi le compteur ? | **c** | Pledge sans compteur | converti : sort / tourne en rond, explication du compteur derrière le verrou |

#### La craie de Trémaux (`labyrinthes/tremaux`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Des traits de craie | **c** | Montre-moi la craie | gardé : illustre les règles |
| 2 | Pas à pas | **c** | film Trémaux | converti : au plus combien de traits sur un couloir (déduit des règles) |
| 3 | À toi, avec la craie | **b** | à toi : une règle cassée était refusée, on recliquait | converti : un seul essai par pas, la souris prend un couloir permis, bilan « N fois sur M » |
| 4 | Pourquoi ça marche partout | **c** | piège de la main droite | converti : combien de pas pour la craie (borne 2 × couloirs donnée) |

#### Boucher les culs-de-sac (`labyrinthes/culs-de-sac`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Un cul-de-sac ne mène nulle part | **c** | Montre-moi boucher | gardé : illustre la règle |
| 2 | Tout d'un seul coup | **c** | tout d'un seul coup | converti : combien de tours (plus longue impasse) avant l'animation |
| 3 | Pas à pas | **c** | film boucher | converti : combien de cases resteront (= le chemin) avant le film |
| 4 | À toi de boucher | **c** | à toi de boucher | gardé : plusieurs coups justes possibles, chaque refus explique la règle, pas de bonne case à deviner |
| 5 | Pourquoi il ne reste que le chemin | **c** | dans un labyrinthe tressé | converti : que reste-t-il (le chemin / presque tout) avant le Montre-moi |

#### Le fil et l'onde (`labyrinthes/profondeur-largeur`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | En profondeur : le fil | **c** | Montre-moi le fil | gardé : illustre la méthode |
| 2 | En largeur : l'onde | **c** | Montre-moi l'onde | gardé : illustre la méthode |
| 3 | Le fil, pas à pas | **c** | film du fil | converti : combien de cases visitées avant le fromage |
| 4 | L'onde, pas à pas | **c** | film de l'onde | converti : quel nombre dans la case du fromage (= longueur du chemin) |
| 5 | Sois l'onde | **b** | sois l'onde : après une faute, on recliquait | converti : un seul essai par case, l'onde prend la bonne, bilan « N fois sur M » |
| 6 | Le plus court chemin | **c** | fil et onde dans un tressé | converti : le fil fait X pas, combien pour l'onde ? (chercher un raccourci) |
| 7 | L'onde des deux côtés | **c** | une onde, deux ondes | converti : combien de cases pour les deux ondes (référence : une onde) ; « une onde » gardé avant |
| 8 | Les deux ondes, pas à pas | **c** | film des deux ondes | gardé : le pari est page 7, le film détaille la rencontre |

#### A*, l'onde avec une boussole (`labyrinthes/a-etoile`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | La boussole | **c** | Montre-moi les estimations | converti : le vrai chemin est-il plus court / égal / plus long que l'estimation ? |
| 2 | Le score | **c** | Montre-moi A* | gardé : illustre le score |
| 3 | Pas à pas | **c** | film A* | converti : combien de cases A* regardera (référence : l'onde) |
| 4 | Choisis la prochaine case | **b** | choisis la prochaine case : après une faute, on recliquait | converti : un seul essai par case, A* prend la bonne, bilan « N fois sur M » |
| 5 | Moins de cases que l'onde | **c** | onde contre A*, labyrinthe et salle | converti : combien de cases pour A* dans la salle (référence : l'onde, gardée avant) ; le reste derrière le verrou |
| 6 | Ne jamais exagérer | **c** | boussole juste / qui exagère | converti : avec × 3, le plus court ou un plus long ? |
| 7 | Le glouton pressé | **c** | A* et le glouton | converti : le glouton fait-il mieux, pareil ou pire qu'A* ? |

#### La course des chercheurs (`labyrinthes/course`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Sur la ligne de départ | **c** | la course | converti : qui regardera le moins de cases ? « Départ » éteint jusqu'au verrou, manches (« Une autre course ») |
| 2 | À l'aveugle | **c** | à l'aveugle | converti : combien de chercheurs peuvent courir (4) avant le départ |
| 3 | Lancer 200 fois | **b** | lancer 200 fois | converti : qui a la plus petite moyenne ? « Lancer 200 fois » éteint jusqu'au verrou |
| 4 | Selon la fabrication | **c** | tableau des fabrications | converti : cases regardées par le glouton sur l'arbre binaire (10 + 10 − 1) avant le tableau |
| 5 | Alors, qui gagne ? | **c** | synthèse, course libre | gardé : course libre après tous les paris |

#### Atelier libre (`labyrinthes/atelier-libre`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Ton atelier | **c** | atelier libre | gardé : exploration libre de tous les outils |
| 2 | Invente ta méthode | **b** | invente ta méthode, « Valide » autant qu'on veut | converti : « Valide » caché ; parier sur le verdict (parfait / boucle / coupé / les deux) lance la vérification, une manche par vérification |

#### Atelier à blocs (`labyrinthes/atelier-blocs`)

les réponses sont calculées par l'interprète au moment de la question ; défis : prédire le nombre de réussites avant la vérification

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Un programme, c'est une recette | **c** | Montre-moi les couloirs : « est-ce parfait ? » | converti : variante pariée (des cases coupées) avant de lancer |
| 2 | Le pion | **c** | Montre-moi huit sauts | gardé : présente le bloc « aller en » |
| 3 | Les murs et les marques | **c** | Montre-moi l'équerre | converti : sur quelle case finit le pion ? (E5) avant de lancer |
| 4 | Le hasard | **c** | Montre-moi le serpent | converti : fera-t-il toujours ses 12 pas ? (parfois coincé, ~28 %) |
| 5 | Si, tant que, pour chaque | **c** | Montre-moi coincé / confettis | gardé : présentent les blocs tant que / si / pour chaque |
| 6 | La mémoire : la pile et la liste | **c** | Montre-moi le fil (pile) | gardé : présente la pile |
| 7 | Lecture, vitesse et juge | **c** | Montre-moi un programme qui tourne en rond | converti : s'arrêtera-t-il ? (jamais) avant de lancer |
| 8 | Les méthodes en blocs | **c** | boutons des méthodes en blocs (choisir un programme à regarder) | gardé : catalogue de programmes, pas une question (l'audit y voyait des choix) |
| 9 | Tout d'un seul coup | **c** | Montre-moi l'arbre binaire tout d'un coup / case par case | converti : « en même temps, encore parfait ? » parié ; l'explication et les deux Montre-moi après le verrou |
| 10 | Quand on ne peut pas tout faire d'un coup | **c** | grandir case par case / en même temps / serpentin | converti : « grandir » en même temps parié (coupé) ; case par case et le serpentin gardés (démonstrations) |
| 11 | Les familles, en différence | **c** | naïf / filtré / exact | gardé : démonstrations des blocs ; l'estimation des tirages est faite dans le livre des familles |
| 12 | Plus vite… mais pas pareil | **c** | Lancer 200 fois | converti : le filtré fera-t-il plus, autant ou moins de passages au bord que l'exact ? réponse tirée des 200 essais |
| 13 | Défi 1 : jamais vers l'ouest | **b** | défi 1 : « Vérifie » autant qu'on veut | converti : prédire sur combien des 5 hasards le programme réussit, puis tous essayés et comparés ; une manche par version |
| 14 | Défi 2 : 5 blocs au plus | **b** | défi 2 : 5 blocs | converti : idem (un programme de plus de 5 blocs ne peut pas être verrouillé) |
| 15 | Défi 3 : répare ce programme | **b** | défi 3 : réparer | converti : idem ; « Montre-moi le programme » (à réparer) gardé |
| 16 | Le pion souris | **c** | Montre-moi une souris pas très maligne | converti : sortira-t-elle ? (tourne en rond) avant de la voir |
| 17 | La main sur le mur, en blocs | **c** | main droite / gauche / en 5 blocs | converti : la main droite en 5 blocs fait-elle les mêmes pas ? (oui) ; droite et gauche gardées |
| 18 | Le piège de l'île | **c** | Montre-moi la main droite près d'une île | converti : sortira-t-elle ? (tourne en rond) |
| 19 | Pledge : compter ses virages | **c** | Montre-moi Pledge sur l'île | converti : Pledge sortira-t-il ? (oui, le compteur ne revient pas à 0 autour de l'île) |
| 20 | Trémaux : la craie | **c** | Montre-moi Trémaux sur l'île | gardé : démonstration de la craie (même question que Pledge) |
| 21 | Défi souris 1 : 5 blocs au plus | **b** | défi souris 1 | converti : prédire sur combien des 8 labyrinthes la souris sort, puis tous essayés |
| 22 | Défi souris 2 : le labyrinthe tressé | **b** | défi souris 2 (tressés) | converti : idem sur 8 tressés ; « mettre la main droite » gardé |
| 23 | La vue d'en haut : A* | **c** | Montre-moi A* / Compare les pas | converti : estimer les pas de Pledge quand A* en fait 8 (32) avant « Compare les pas » ; Montre-moi A* gardé |
| 24 | Défi souris 3 : pas un pas de trop | **b** | défi souris 3 (plus court) | converti : prédire sur combien des 12 labyrinthes elle prend le plus court chemin |


### Probabilités : les dés (`probabilites`)

94 pages avec interaction : a = 1, b = 19, c = 74 · revues à la main : 94 · converties : 42

#### Fractions et pourcentages (`probabilites/fractions`)

Les défis « colorie » se vérifient une seule fois (🔒 Je vérifie), la fraction écrite floutée jusque-là.

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | « 1 chance sur 6 » | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 2 | Une part d'un tout | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 3 | Découpe toi-même | **b** | défis de découpe avec « bravo / est-ce le bon nombre de parts ? » en direct : on tâtonnait jusqu'au bravo | converti : « 🔒 Je vérifie » une fois par défi, fraction écrite floutée avant, forme figée après, écart expliqué et noté |
| 4 | 2 sur 12 = 1 sur 6 | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 5 | Simplifier | **b** | défis « autant que le modèle » validés en direct | converti : même démarche : colorier, « 🔒 Je vérifie » une fois, calcul du bon nombre de parts expliqué |
| 6 | Quelle part est la plus grosse ? | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 7 | Quel pari est meilleur ? | **a** | choisir A / B / pareil puis voir (déjà un seul choix), mais « ✔ Bien vu / ✘ Pas cette fois » | converti : comparaison sans juger (« Ton pari… C'est bien ça / Une surprise ») + historique ; pas de parce que (10 duels à la suite) |
| 8 | Pour cent = sur 100 | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 9 | Colorie un pourcentage | **b** | grille de 100 avec « pas encore assez / un peu trop » en direct | converti : « 🔒 Je vérifie » une fois, compte des cases et règle floutés avant, grille figée après |
| 10 | Quand ça ne tombe pas juste | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 11 | Le nombre à virgule | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 12 | Trouve les trios | **b** | trios jugés un par un (« ✘ essaie encore ») | converti : les 4 trios sont proposés (numérotés, défaisables) puis « 🔒 Je vérifie » une fois ; trios faux expliqués |
| 13 | Les % des autres livres | **c** | « Montre-moi » de chaque citation sur la grille (repéré à tort comme question à choix) | gardé : un « Montre-moi » montre, il ne pose pas de question |

#### La somme de deux dés (`probabilites/somme-deux-des`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Deux dés, une somme | **b** | pari en touchant une colonne, changeable, contours exacts déjà visibles | converti : Mon hypothèse (somme la plus fréquente) + parce que, contours floutés, puis 1 000 lancers avec la colonne pariée |
| 2 | Comment lire le graphique | **c** | « Montre-moi » pas à pas pour apprendre à lire le diagramme | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 3 | Toutes les façons de tomber | **c** | « Montre-moi le 7 / 2 / 12 » qui comptaient à la place de l'enfant | converti : hypothèse « combien de cases font 7 ? » avant les « Montre-moi » (bloqués), texte de la réponse caché |
| 4 | Compter les chances | **c** | toucher des cases pour lire la chance de leur somme | gardé : exploration après la leçon, le calcul est déjà expliqué |
| 5 | Un lancer, c'est imprévisible | **c** | lancer une fois, puis encore | gardé : montrer qu'un lancer est imprévisible : rien à prévoir |
| 6 | Beaucoup de lancers, c'est prévisible | **c** | « Lancer 10 000 fois » sans question | converti : hypothèse « après 10 000 lancers, les barres seront… » puis la simulation |
| 7 | Quatre courses en même temps | **c** | « devine » écrit dans le texte, sans verrou | converti : hypothèse « les 4 courses auront-elles la même somme en tête ? », réponse tirée de la simulation |
| 8 | Un D4 et un D6 | **c** | D4 + D6 montré, plateau expliqué avant | converti : hypothèse « combien de sommes à égalité en tête ? », chances et contours floutés |
| 9 | Deux dés pareils : un toit pointu | **b** | défi D6 + D12 vérifié dans l'appli en changeant les dés jusqu'au bravo | converti : hypothèse avec la règle du plateau (12 − 6 + 1), vérifiée par l'appli |
| 10 | Ce qu'on a appris | **c** | appli libre | gardé : page « À retenir » |

#### Faire au moins… (`probabilites/au-moins`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Que veut dire « au moins » ? | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 2 | L'escalier des chances | **c** | « Montre-moi » au moins 6, 5, 4, 1 pour lire l'escalier (repéré à tort comme question à choix) | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 3 | Avec un D20 | **b** | pari « plus ou moins que 1 sur 3 » en boutons recliquables, escalier visible | converti : Mon hypothèse + parce que, escalier flouté, « Montre-moi » bloqué |
| 4 | Avec deux dés | **b** | pari « plus ou moins de la moitié » recliquable | converti : Mon hypothèse + parce que (enlever le 7), escalier flouté |
| 5 | Le truc du contraire | **c** | « le truc du contraire » expliqué puis montré | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 6 | Vérifier avec des lancers | **c** | « Lancer 10 000 fois » sans question | converti : hypothèse « combien de fois au moins 8 sur 10 000 ? » à partir de la chance calculée, vérifiée par la simulation |
| 7 | Un D20 ou deux D6 ? | **b** | choix D20 / 2D6 recliquable | converti : Mon hypothèse + parce que, escalier et réglages floutés |
| 8 | Ce qu'on a appris | **c** | appli libre | gardé : page « À retenir » |

#### Le meilleur de deux dés (`probabilites/meilleur-de-deux`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Garder le meilleur | **b** | pari en touchant une colonne, contours et comparateur visibles | converti : Mon hypothèse (nombre le plus fréquent) + parce que, contours, grille et comparateur floutés, puis 100 lancers |
| 2 | La grille du meilleur | **c** | « Montre-moi les 6 / les 1 », texte avec la réponse | converti : hypothèse « combien de cases gardent un 6 ? » (piège du 6 et 6 compté deux fois) |
| 3 | Avantage au D20 | **c** | chances de l'avantage écrites puis montrées | converti : hypothèse « faire 20 avec l'avantage : pareil, 2 fois, 4 fois, 20 fois plus ? » |
| 4 | Le désavantage | **c** | le désavantage, miroir de la page d'avant | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 5 | L'astuce du rectangle | **c** | l'astuce du rectangle, expliquée puis montrée | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 6 | Vérifier avec des lancers | **c** | lancer 10 000 fois, 4 courses | gardé : vérification libre après les hypothèses des pages 1 à 3 |
| 7 | Ce qu'on a appris | **c** | appli libre | gardé : page « À retenir » |

#### Combien de lancers pour un 6 ? (`probabilites/attendre-le-6`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Combien de lancers ? | **b** | pari 3 / 6 / 10 recliquable, réponse donnée 4 pages plus loin | converti : hypothèse en nombre (moyenne) + parce que, vérifiée tout de suite par 10 000 parties ; la page 5 la rappelle |
| 2 | Jouer quelques parties | **c** | jouer des parties à la main | gardé : expérience pour voir l'imprévisible, rien à prévoir |
| 3 | La chance de chaque partie | **c** | « Montre-moi les colonnes 1, 2, 3 », réponse dans le texte | converti : hypothèse « quel nombre de lancers est le plus fréquent ? » (1, pas 6), contours floutés |
| 4 | Le dé n'a pas de mémoire | **c** | texte seul (« le 6 doit-il arriver ? Non. ») | converti : hypothèse sur l'erreur du joueur avant l'explication |
| 5 | La moyenne se rapproche | **c** | jouer 10 000 parties, 4 courses | gardé : la courbe de la moyenne ; l'hypothèse de la page 1 y est rappelée |
| 6 | Avec d'autres dés | **c** | « D4 / D20 » montrés, règle écrite avant | converti : hypothèse « moyenne d'attente du 20 sur un D20 », vérifiée par 10 000 parties |
| 7 | Ce qu'on a appris | **c** | appli libre | gardé : page « À retenir » |

#### Le livre des classiques (`probabilites/classiques`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Deux façons de tirer un nombre | **c** | lire le comparateur D20 / 3D6 | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 2 | Faire 18 | **b** | pari D20 / 3D6 recliquable, comparateur visible | converti : Mon hypothèse + parce que, comparateur et contours floutés |
| 3 | Les bords et le milieu | **c** | bords et milieu, expliqués puis montrés | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 4 | Plus de dés, plus au milieu | **c** | quatre bosses montrées, chances écrites | converti : hypothèse « quelle façon fait la bosse la plus serrée ? » |
| 5 | 4D6 sans le plus petit | **c** | 4D6 sans le plus petit : moyennes écrites puis montrées | converti : hypothèse en nombre (moyenne), comparée à 3D6 |
| 6 | Avantage et désavantage | **c** | avantage et désavantage (le livre « Le meilleur de deux dés » pose les questions) | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 7 | Un D100 avec deux D10 | **c** | D100 et 10D10 montrés | converti : hypothèse « 10D10 est-il équitable ? » |
| 8 | Un D6, ou deux D3 ? | **b** | pari en touchant une colonne, contours visibles | converti : hypothèse « résultat le plus fréquent de 2D3 », floutés, puis 100 lancers |
| 9 | Ce qu'on a appris | **c** | appli libre | gardé : page « À retenir » |

#### Les dés qui tournent en rond (`probabilites/non-transitifs`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Trois dés bizarres | **b** | pari « meilleur dé » en 4 boutons, cercle « qui bat qui » visible | converti : Mon hypothèse + parce que, cercle et score floutés |
| 2 | Un duel | **c** | « Montre-moi Rouge contre Vert », total écrit | converti : hypothèse « combien de ✔ sur 36 ? », grille et score floutés |
| 3 | Ça tourne en rond | **c** | changer de dé et voir l'ordinateur le battre | converti : hypothèse « tu prends Bleu : quel dé prend l'ordinateur ? » |
| 4 | Un duel ou mille duels | **c** | « 4 courses de 1 000 duels », pourcentage écrit | converti : hypothèse « combien de duels sur 1 000 ? », vérifiée par la simulation |
| 5 | La moyenne ne dit pas tout | **c** | appli libre | gardé : texte seul (la moyenne ne dit pas tout) |
| 6 | Les quatre dés d'Efron | **c** | dés d'Efron montrés, chances écrites | converti : hypothèse « le Jaune bat l'Orange combien de fois sur 6 ? » |
| 7 | Ce qu'on a appris | **c** | défi d'exploration (« trouves-tu un dé imbattable ? ») | gardé : dernière page : parcours-livre.js redessine le texte et efface une hypothèse ; la page 1 pose déjà la question |

#### La forme des dés (`probabilites/forme-des`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Qu'est-ce qu'un dé juste ? | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 2 | Les dés qu'on connaît | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 3 | Les dés parfaits | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 4 | Plier autour d'un coin | **c** | plier 3, 4, 5 triangles, 3 carrés, 3 pentagones | gardé : atelier de pliage qui montre ; la règle des 360° est demandée page suivante |
| 5 | Pourquoi pas un sixième ? | **c** | « 6 triangles, 4 carrés, 3 hexagones » montrés, règle écrite avant | converti : hypothèse « 6 triangles : coin, à plat ou chevauchement ? », jauge et réglages floutés |
| 6 | Le compte d'Euler | **c** | formule d'Euler donnée puis montrée | converti : hypothèse par induction (cube, D20 → D30 ?), fiche floutée |
| 7 | Les doubles pyramides | **c** | doubles pyramides au curseur | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 8 | Le D10, un trapézoèdre | **c** | le D10 | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 9 | Face en haut, ou pas ? | **c** | face ou arête en haut | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 10 | Juste en théorie, pas en pratique | **c** | trop plat, trop de faces | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 11 | Le D30, et le D2 | **c** | le D30 et le D2 | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 12 | Des faces qui ne comptent pas | **c** | dés longs | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 13 | Les dés imprimés à la maison | **c** | lancer un dé long | gardé : expérience libre |
| 14 | Pourquoi lire l'arête du haut ? | **c** | D5 long déjà affiché (réponse visible), explication écrite | converti : page ouverte sur le D4 long, hypothèse « D5 : en haut, face ou arête ? », fiche floutée |
| 15 | Vérifier : chaque face 1 fois sur N | **c** | « D7 : 10 000 lancers » sans question | converti : hypothèse « combien de 3 sur 10 000 ? », vérifiée par la simulation |
| 16 | À retenir | **c** | appli libre | gardé : page « À retenir » |

#### Atelier à blocs des dés (`probabilites/atelier-blocs`)

etatGarde sur tout le livre (les règles sont le travail de l'enfant) : inchangé.

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | L'atelier | **c** | charger un exemple | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 2 | Les dés | **c** | charger un exemple | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 3 | Je prends… | **c** | charger l'avantage / le désavantage (repéré à tort comme question à choix) | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 4 | J'ajoute, j'enlève | **c** | charger un exemple | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 5 | Garder les meilleurs | **c** | charger un exemple | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 6 | Compter les 6, les doubles | **c** | charger un exemple | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 7 | Si… alors… sinon | **c** | charger un exemple | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 8 | Et, ou : deux questions | **c** | « Montre-moi : … ou … », 11 cases écrites | converti : hypothèse « combien de cases pour le dé n°1 = 6 OU le dé n°2 = 6 ? » avant le « Montre-moi » (bloqué) |
| 9 | Relancer | **c** | charger un exemple | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 10 | Le tableau des cas | **c** | charger un exemple | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 11 | Deux règles face à face | **c** | charger la comparaison 3D6 / 4D6 | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 12 | Défi : le 7 avec trois dés | **b** | règle vérifiée à chaque bloc changé (« dès qu'elle marche, le livre te le dit ») | converti : chances floutées ; prédire le résultat le plus fréquent de sa règle, verrouiller, puis calcul + verdict ; changer la règle redemande une prédiction |
| 13 | Défi : mieux que 3D6 | **b** | idem | converti : prédire la chance d'au moins 15 (en %) |
| 14 | Défi : un D12 avec deux D6 | **b** | idem | converti : prédire « tous pareils de 1 à 12 ? » |
| 15 | Défi : battre 3D6 en duel | **b** | idem | converti : prédire combien de fois sur 100 la règle bat 3D6 |
| 16 | Défi : le 6 une fois sur deux | **b** | idem | converti : prédire combien de 6 sur 100 |
| 17 | Ouvrir un classique | **c** | ouvrir un classique en blocs | gardé : un « Montre-moi » montre, il ne pose pas de question |


### Probabilités : les cartes (`cartes`)

65 pages avec interaction : a = 12, b = 10, c = 43 · revues à la main : 65 · converties : 44

#### Compter les chances (`cartes/compter`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Un paquet de 52 cartes | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 2 | Tirer une carte au hasard | **c** | « Tire une carte » au hasard | gardé : on voit le hasard, rien à deviner |
| 3 | Compter les chances | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 4 | Simplifier la fraction | **c** | « Montre-moi avec les rois » : 1/13 écrit dessous | converti : hypothèse compacte « 4/52 simplifiée = ? » avant la grille |
| 5 | Le pourcentage | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 6 | À toi de choisir | **b** | défis : toucher des cartes jusqu'à « Bravo » | converti : manches : nombre de cartes verrouillé, puis la grille montre (inactive avant) |
| 7 | Fabrique une chance | **b** | choisir des cartes jusqu'à ce que la fraction tombe juste | converti : manches : nombre de cartes calculé avant, puis on construit le jeu |
| 8 | Parie d'abord ! | **a** | pari cœur / figure + « Dévoile » | converti : Mon hypothèse : rappel, parce que, la grille compte au verrou, comparaison |
| 9 | La simulation vérifie | **c** | simulation libre | converti : prédire les cœurs sur 1 000 tirages, simulateur bloqué jusqu'au verrou |

#### Et, ou, sauf (`cartes/et-ou-sauf`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Deux conditions | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 2 | ET : les deux à la fois | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 3 | OU : l'un, l'autre, ou les deux | **c** | « Montre-moi » OU : 22 affiché | converti : « cœur OU figure : combien ? » + parce que (double compte), avant la page du piège |
| 4 | Le piège du double compte | **c** | pastilles du double compte, après l'hypothèse p. 3 | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 5 | La règle du OU | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 6 | Quand il n'y a pas de piège | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 7 | SAUF : le contraire | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 8 | Le laboratoire | **b** | labo : réglages jusqu'aux ✔ | converti : chaque réglage = prédiction du nombre de cartes avant le résultat |
| 9 | Calcule avant de voir | **b** | « Vérifier » recliquable (« Pas tout à fait ») | converti : une réponse verrouillée par question, puis calcul et grille |
| 10 | Parie : roi OU rouge | **a** | pari cœur OU figure, déjà résolu p. 4 | converti : pari sur un cas nouveau (roi OU rouge) + rappel de la règle + parce que |
| 11 | La simulation tranche | **c** | simulation libre | converti : prédire sur 1 000 tirages avant d'ouvrir le simulateur |

#### Je sais déjà quelque chose (`cartes/je-sais-deja`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Une carte cachée | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 2 | On grise ce qui est impossible | **c** | texte donnant 1 sur 3 | converti : « sachant figure, chance du roi ? » avant la réponse écrite |
| 3 | Le nouveau total | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 4 | Un indice qui ne sert à rien | **c** | texte donnant « rien ne change » | converti : monte / pareil / baisse + parce que (un roi par famille) |
| 5 | Impossible ou certain | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 6 | Le labo des indices | **b** | labo : indices et cartes jusqu'aux ✔ | converti : trois hypothèses d'abord, labo flouté jusque-là |
| 7 | Devine la carte | **b** | « Devine la carte » : « essaie encore » jusqu'à la bonne | converti : une seule proposition, chance annoncée, notée dans Tes hypothèses |
| 8 | Parie : roi ou cœur ? | **a** | pari roi / cœur sachant figure | converti : rappel, parce que, comparaison ; Dévoile supprimé |
| 9 | Simuler un indice | **c** | simulation libre | converti : prédire les rois sur 1 000 figures gardées |

#### Deux cartes de suite (`cartes/deux-cartes`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Deux cartes l'une après l'autre | **c** | « Tirer deux cartes » | gardé : on voit le hasard, rien à deviner |
| 2 | Avec remise | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 3 | Sans remise | **c** | « Et si la 1re n'est pas un as ? » montrait 4/51 | converti : plus / pareil / moins avant de montrer |
| 4 | L'arbre des chances | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 5 | On multiplie le long des branches | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 6 | Avec remise, l'arbre change | **c** | texte donnant 1/169 > 1/221 | converti : « avec remise : plus ou moins souvent ? » + parce que ; mode avec remise bloqué jusqu'au verrou |
| 7 | Toutes les feuilles ensemble | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 8 | Fais pousser ton arbre | **b** | défis à explorer dans l'arbre | converti : défis 2 et 3 prédits d'abord, arbre flouté ; défi 1 = construction vérifiée |
| 9 | Exactement un as | **c** | 14,5 % écrit, « Montre-moi les chemins » | converti : ordre de grandeur + parce que avant les chemins |
| 10 | Parie : combien de fois ? | **a** | pari Léa / Tom, déjà résolu p. 6 | converti : « en 10 000 essais, combien de fois Léa ? » + rappel + parce que |
| 11 | Simuler un événement rare | **c** | simulation libre (rare) | converti : prédire le compte de Tom sur 10 000 essais |

#### Combien de façons ? (`cartes/combien-de-facons`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Ranger trois cartes | **c** | « Réfléchis, puis Montre-moi toutes les façons » | converti : nombre de façons verrouillé, puis la liste animée |
| 2 | Le truc des cases | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 3 | Une carte de plus | **c** | 4 × 3 × 2 × 1 = 24 écrit | converti : hypothèse pour 4 cartes + parce que |
| 4 | Le point d'exclamation | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 5 | Et pour une paire de cartes ? | **c** | 6 paires écrites | converti : nombre de paires d'as + parce que |
| 6 | La machine à factorielles | **b** | curseur glissé jusqu'aux ✔ | converti : trois estimations verrouillées, curseur bloqué jusque-là |
| 7 | 52 ! en entier | **c** | 52 ! montré d'entrée | converti : « combien de chiffres ? » à partir de 20 ! (19 chiffres) |
| 8 | Parie : ton mélange est-il unique ? | **a** | pari mélange unique | converti : rappel, parce que, comparaison ; Dévoile supprimé |
| 9 | Retrouver l'ordre de départ | **c** | simulation libre | converti : prédire les retours à l'ordre (4 cartes, 1 000 mélanges) |

#### Est-ce un jeu juste ? (`cartes/jeu-juste`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 2 | Quelques parties | **c** | quelques parties | gardé : montre que quelques parties ne concluent rien ; question posée p. 1 |
| 3 | La partie parfaite | **c** | bilan −13 écrit | converti : estimation du bilan avant la partie parfaite |
| 4 | Rendre le jeu juste | **c** | prix 4 écrit, pastilles +4 d'entrée | converti : estimation du prix juste ; +3 affiché jusqu'au verrou |
| 5 | Plusieurs prix | **c** | bilan +12 écrit | converti : estimation du bilan + parce que |
| 6 | Invente un jeu juste | **b** | curseur et cartes jusqu'au bilan 0 | converti : trois prix calculés d'abord, atelier bloqué jusque-là |
| 7 | Parie : la proposition du forain | **a** | pari du forain | converti : rappel, parce que, partie parfaite au verrou |
| 8 | Mille parties au stand | **c** | simulation libre | converti : prédire le bilan après 10 000 parties |

#### Les pièges du hasard (`cartes/pieges`)

Pari gardé et remontré verrouillé à la page qui explique.

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Piège n° 1 : parie ! | **a** | pari ; tirages du sac possibles avant | converti : rappel, parce que, comparaison ; sac bloqué jusqu'au verrou |
| 2 | Compte les faces | **a** | explication et Dévoile visibles sans pari | converti : explication après le pari |
| 3 | La simulation tranche | **c** | simulation libre | converti : prédire sur 1 000 tirages gardés |
| 4 | Piège n° 2 : garder ou changer ? | **a** | pari gros lot | converti : rappel, parce que, comparaison (quelques parties avant : la règle du jeu) |
| 5 | Compte les cas | **a** | explication visible sans pari | converti : explication après le pari |
| 6 | La simulation tranche | **c** | simulation libre | converti : prédire les parties gagnées en changeant |
| 7 | Piège n° 3 : parie ! | **a** | pari anniversaires | converti : rappel, parce que (soi / paires), comparaison |
| 8 | Compte les paires | **a** | explication et courbe sans pari | converti : explication et courbe après le pari |
| 9 | Essaie et simule | **b** | curseur jusqu'aux ✔ | converti : « 99 % dès combien ? » avant courbe et curseur ; simulation libre ensuite |


### Atomes (`atomes`)

Relu à la main le 19/12. « C'est quoi, un atome ? » repris après la fusion de frise-atome.

74 pages avec interaction : a = 3, b = 17, c = 54 · revues à la main : 74 · converties : 18

#### C'est quoi, un atome ? (`atomes/atome`)

Repris après la fusion de frise-atome (qui avait déjà ajouté l'hypothèse des neutrons et la balance).

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Tout est fait d'atomes | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 2 | Le grand zoom | **b** | pari « combien de zooms ×10 » en 3 boutons recliquables | converti : Mon hypothèse (nombre de zooms) + parce que (compter les zéros), puis le zoom |
| 3 | Combien d'atomes côte à côte ? | **b** | pari « un cheveu = combien d'atomes » en 3 boutons | converti : Mon hypothèse en ordres de grandeur avant le calcul 0,1 mm ÷ 100 pm |
| 4 | Peut-on voir un atome ? | **c** | photos à agrandir | gardé : lecture |
| 5 | Un noyau et des électrons | **c** | trouver proton / neutron / électron | gardé : repérage, le « à retenir » vient après |
| 6 | Un noyau minuscule… et lourd | **a** | hypothèse de la balance en 4 boutons (premier pari gardé), sans pourquoi | converti : Mon hypothèse (nombre, ordres de grandeur) + parce que ; puis la balance |
| 7 | Qui a trouvé quoi ? | **c** | frise des découvertes | gardé : lecture |
| 8 | Le nombre de protons décide de tout | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 9 | Neutre ou ion ? | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 10 | Combien de neutrons ? | **c** | « Montre-moi » carbone / fer / plomb : les règles des neutrons | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 11 | Ton hypothèse : combien de neutrons ? | **a** | hypothèse des neutrons : règle + nombre, verrouillés, puis le graphique de la nature (frise-atome) | gardé : déjà la démarche ; maintenant notée dans « Tes hypothèses » |
| 12 | Les neutrons : même élément, autre poids | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 13 | Trois défis | **b** | trois défis du constructeur | gardé : on construit un atome demandé : le résultat est vérifié, et les règles viennent d'être montrées ; à convertir en « prédis d'abord » si Clément le veut |
| 14 | Les électrons se rangent en couches | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 15 | Les électrons du dehors | **c** | électrons du dehors | gardé : exploration après la règle |
| 16 | Une couche pleine : tranquille | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 17 | Partager pour compléter | **c** | partager des électrons | gardé : exploration |
| 18 | Le jeu : qui se tient la main ? | **b** | jeu « qui se tient la main » par niveaux | gardé : à convertir (prédire le nombre de mains avant d'assembler) |
| 19 | Le silicium : 4 mains, comme le carbone | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 20 | Donner au lieu de partager | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 21 | Un modèle utile | **c** | le modèle | gardé : lecture |

#### L'atelier de chimie (`atomes/atelier-chimie`)

Gros livre à part (gros-livres/atelier-chimie) : hors de cet audit, à relire séparément.

#### Le tableau des 118 éléments (`atomes/tableau`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Les briques de tout | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 2 | Le numéro de chaque case | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 3 | Les lignes | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 4 | Les colonnes : des familles | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 5 | Pourquoi cette drôle de forme ? | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 6 | Colorier le tableau | **b** | « combien de liquides trouves-tu ? » : il suffisait de colorier et de compter | converti : Mon hypothèse (nombre 0-40, « parce que »), puis le coloriage montre les 2 liquides, comparaison chiffrée |
| 7 | Chaud, froid, lourd, léger | **c** | « Montre-moi » fonte et lourdeur, le texte donnait la réponse avant | converti : deux hypothèses à choix (où fondent les plus chauds ? où sont les plus lourds ?) avant de colorier |
| 8 | D'où viennent les atomes ? | **c** | « Montre-moi » origine et dates (le texte explique d'abord) | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 9 | À toi ! | **c** | toucher un élément pour lire sa valeur / ouvrir sa fiche | gardé : exploration libre, sans question |

#### Le duel des éléments (`atomes/duel`)

Jeu de cartes : on choisit la caractéristique où l'on pense gagner, carte adverse cachée, une seule fois par manche : c'est déjà un pari raisonné (a).

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | La règle du duel | **a** | choisir une caractéristique contre une carte cachée, une fois | gardé : déjà « pari puis vérification », avec les valeurs dites après |

#### Qui suis-je ? (`atomes/qui-suis-je`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Devine qui je suis | **b** | on pouvait cliquer les 6 éléments jusqu'au bon (un indice de plus à chaque erreur) | converti : une seule hypothèse par élément, « l'indice qui m'a décidé », puis l'indice qui contredisait l'hypothèse est cité (ou « il fallait un indice de plus ») |

#### Les matériaux des Anciens (`atomes/materiaux-anciens`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Avant le tableau | **c** | cartes de l'atelier : aller à une page | gardé : navigation |
| 2 | Les sept métaux | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 3 | Mélanger les métaux | **b** | mélangeur : essayer des paires jusqu'à un alliage | gardé : les trois recettes sont données juste avant dans le texte ; le mélangeur sert à les revoir (exploration), pas à deviner |
| 4 | La chaux : coller les pierres | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 5 | L'alun : fixer les couleurs | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 7 | Le défi de l'artisan romain | **b** | oui / non par objet, recliquable | converti : une hypothèse verrouillée par objet (version compacte), explication sourcée, « Montre-moi les réponses » sans rien noter |
| 8 | Les quatre éléments | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 9 | Démocrite : l'atome sans expérience | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 10 | Les alchimistes et les planètes | **b** | relier métal et planète : essayer jusqu'à « oui » | converti : indices d'abord, on propose les 7 paires, on vérifie une seule fois (bilan sur 7) |
| 11 | Lavoisier : ce qu'on ne peut pas casser | **b** | verdict par substance, recliquable | converti : une hypothèse verrouillée par substance, avec les questions qui aident (peut-on la peser ? un outil plus fort ?) |
| 12 | Davy et la pile électrique | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 13 | Pourquoi si tard ? | **c** | « Montre-moi ceux qui demandent l'électricité » sur l'échelle | gardé : lecture d'un dessin déjà expliqué dans le texte ; le dessin montre l'outil de chaque métal, une question avant serait déjà répondue |
| 14 | La frise des découvertes | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 15 | Plus cher que l'or ! | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 16 | Quand a-t-on su ? | **b** | ranger : on touchait jusqu'à ce que le bon soit accepté | converti : on range tout, puis on vérifie une seule fois (places justes, indice av. J.-C.) |
| 17 | L'élément caché | **b** | élément caché : « essaie encore » jusqu'au bon | converti : une hypothèse verrouillée par matériau, lien vers la fiche après |
| 18 | Le rêve des alchimistes… mais pas rentable | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 19 | Une annonce à lire avec un esprit scientifique | **c** | questions à ouvrir sur une annonce | gardé : ce sont les questions d'un esprit scientifique à lire, pas un quiz |
| 20 | Ce qu'on a appris | **c** | cartes de l'atelier | gardé : navigation |

#### La lumière et les couleurs (`atomes/lumiere-couleurs`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Une lumière pleine de couleurs | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 2 | L'arc-en-ciel | **b** | ranger l'arc-en-ciel : on retouchait jusqu'à la bonne couleur | converti : on range les 7, on vérifie une fois ; l'arc à l'envers est expliqué (le 2e arc) |
| 3 | La règle des couleurs | **b** | trouver le vert / rouge / UV au curseur (tâtonnement) | converti : Mon hypothèse « le vert, combien de nm ? » (violet 400, rouge 700), puis la règle ; les défis au curseur viennent après |
| 4 | Pourquoi le ciel est bleu | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 5 | Garder et renvoyer | **c** | lampe et objets : toucher pour l'explication | gardé : exploration expliquée, préparation du défi suivant |
| 6 | Défi : sous la lampe | **b** | défi sous la lampe : couleur recliquable | converti : une prévision verrouillée par question, explication en 3 étapes |
| 7 | Les lumières de l'écran | **b** | fabriquer des couleurs au curseur jusqu'à réussir | converti : Mon hypothèse « quelles lampes pour le bleu-vert ? » (+ parce que), puis les curseurs |
| 8 | Les peintures : l'inverse | **c** | pots de peinture à mélanger (défis) | gardé : exploration après la règle du texte ; à convertir comme l'écran si Clément le veut |
| 9 | Des grains de lumière : les photons | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 10 | Chaque atome a sa couleur | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 11 | Une LED, une couleur | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 12 | La lumière libère des électrons | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 13 | Des vivants qui s'allument | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 14 | Des couleurs sans peinture | **b** | pigment / structure / lumière, recliquable | converti : une hypothèse verrouillée par être vivant, avec l'indice (angle → structure, noir → lumière) |
| 15 | Ce qu'il faut retenir | **c** | résumé : cartes vers les pages | gardé : navigation |

#### Fiche d'un élément (118 fiches, un seul modèle) (`atomes/element`)

Un seul modèle pour les 118 fiches : les deux hypothèses ne s'affichent que si les valeurs sont mesurées (pas prévues par le calcul).

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Je suis le potassium | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 2 | Mon nom | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 3 | Solide, liquide ou gaz ? | **c** | l'état à 20 °C était écrit, puis curseur libre | converti : Mon hypothèse solide / liquide / gaz avec fonte et ébullition rappelées, carte floutée jusqu'au verrou, « les métaux sont solides » discuté (mercure) |
| 4 | Lourd ou léger ? | **c** | « Plonge-le dans l'eau » puis « il flotte ! » | converti : Mon hypothèse flotte / coule (rappel : 1 litre d'eau = 1 kg), carte floutée, surprise des métaux légers |
| 5 | Est-ce que je conduis ? | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 6 | Aimant, radioactivité, danger | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 7 | Où je suis né | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 8 | Où me trouver | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |


### Villes et réseaux (`villes`)

40 pages avec interaction : a = 0, b = 15, c = 25 · revues à la main : 40 · converties : 30

#### Relier toutes les villes (`villes/relier`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Des villes à relier | **c** | relier librement 6 villes (prise en main du geste) | gardé : découverte du geste, sans question ; la question du nombre de fils vient p. 4 |
| 2 | Règle 1 : tout est relié | **c** | « Montre-moi un pays coupé » puis ajouter un fil | converti : hypothèse « combien de fils ajouter au moins ? » (nombre + parce que), carte bloquée, puis on vérifie en reliant |
| 3 | Règle 2 : pas de boucle | **c** | « Montre-moi une boucle », le texte disait déjà que tout reste relié | converti : hypothèse « on coupe un fil rouge : que se passe-t-il ? » avant de pouvoir couper |
| 4 | À toi : le moins de fils | **b** | relier 7 villes, « J'ai fini » jusqu'au bravo | converti : hypothèse « combien de fils au moins pour 7 villes ? » verrouillée, puis la construction donne le résultat (comparaison à « J'ai fini ») |
| 5 | Parie : et pour 10 villes ? | **b** | pari en 5 boutons recliquables | converti : hypothèse à choix + parce que (« comme pour 7 villes »), les 3 réseaux au hasard sont le résultat |
| 6 | Pas à pas : les familles fusionnent | **c** | film pas à pas des familles | gardé : un film qui montre la méthode (la question vient d'être posée p. 5) |

#### Le moins de fil possible (`villes/moins-de-fil`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Mesurer un fil | **c** | règle libre, la remarque 1,4 km apparaissait au 1er toucher | converti : hypothèse « la diagonale d'un carreau mesure ? » (1 / 1,4 / 2 km + parce que), règle bloquée jusqu'au verrou |
| 2 | Bonus : le truc des carrés | **c** | règle libre avec les carrés | converti : hypothèse nombre « fil de 6 × 8 carreaux ? » (appliquer la règle → 10 km), puis la règle le mesure |
| 3 | À toi : le réseau le plus court | **b** | « Est-ce le plus court ? » répété jusqu'au bravo | converti : hypothèse sur l'idée qui donne le plus court (les plus courts d'abord / étoile / chaîne), vérifiée par le réseau de l'enfant ; comparaison avec son total et le minimum |
| 4 | Les familles qui fusionnent | **c** | film Kruskal | gardé : un film qui montre la méthode |
| 5 | La tache qui pousse | **c** | film Prim | gardé : un film qui montre la méthode |
| 6 | Deux méthodes, un seul total | **c** | « Montre-moi sur une nouvelle carte » (même total) | converti : hypothèse « même total, différent, ça dépend du départ ? » avant la 1re carte |
| 7 | Le truc de l'échange | **c** | « Montre-moi des échanges » | converti : hypothèse « à la fin des échanges, on aura le plus court / un peu plus / ça dépend ? » puis le film |

#### Le réseau qui résiste à une panne (`villes/panne`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Le saboteur | **c** | saboteur libre (toutes les coupures cassent le pays) | converti : hypothèse nombre « combien des 6 fils sont indispensables ? » (parce que : un seul chemin sans boucle), saboteur bloqué jusqu'au verrou |
| 2 | Une boucle, c'est un chemin de secours | **c** | « Montre-moi : on ajoute un fil » | converti : le fil D–E en tirets, hypothèse « combien de fils restent indispensables ? » (3), puis le coloriage |
| 3 | Les points faibles | **c** | saboteur villes, E déjà en orange | converti : hypothèse « combien de villes fragiles ? » (1), villes non colorées et saboteur bloqué avant le verrou |
| 4 | Défi : résister à n'importe quelle coupure | **b** | défi avec « Vérifier » répété et « 💡 Le meilleur » | converti : hypothèse raisonnée « combien de fils au moins ? » (2 fils par ville → 7, une grande boucle) avant de construire ; outils bloqués jusqu'au verrou |
| 5 | Une méthode simple | **c** | film de la méthode simple | gardé : un film qui montre la méthode |
| 6 | Simple, mais pas parfaite | **c** | deux « Montre-moi », le texte donnait les deux totaux | converti : hypothèse « le vrai meilleur fera moins / pareil ? » (parce que : pas de retour en arrière), totaux et boutons après |
| 7 | Variante : une ville en panne | **b** | défi villes en panne, la règle était écrite à la réussite | converti : hypothèse « résister aux villes ⇒ résister aux fils ? » avant de construire |

#### Le chemin le plus court (`villes/chemin-court`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Un réseau de routes | **b** | tracer un chemin, « essaie autre chose » jusqu'au plus court | converti : estimation « combien de km le plus court ? » (vol d'oiseau 10 km rappelé), puis le tracé de l'enfant ; comparaison avec son chemin et le plus court, sans « réessaie » |
| 3 | L'onde, pas à pas | **c** | film de l'onde | gardé : un film qui montre la méthode |
| 4 | À toi d'être l'onde | **b** | toucher les villes jusqu'à la bonne (« Pas encore ») | converti : une seule réponse par étape ; un mauvais choix est expliqué et l'onde avance ; bilan « k fois sur 9 » noté dans Tes hypothèses |

#### Le grand tour (`villes/grand-tour`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | La tournée du facteur | **b** | tracer un tour, verdict, « 💡 Le meilleur tour » | converti : après le tracé, hypothèse « ton tour est-il le meilleur ? » (+ parce que avec retours), puis la comparaison aux 60 tours ; « Le meilleur tour » après seulement |
| 2 | Combien de tours ? | **c** | le calcul 24 ÷ 2 = 12 était écrit, « Montre-moi les 12 tours » | converti : hypothèse nombre « combien de tours avec 5 villes ? », puis le film et le calcul |
| 3 | Une idée simple : le plus proche voisin | **c** | film du plus proche voisin, les totaux écrits | converti : hypothèse « le voisin fera le meilleur / un peu plus / beaucoup plus ? », totaux après |
| 4 | Quand le voisin se trompe | **c** | deux « Montre-moi », le % de trop écrit | converti : estimation « combien de % de trop ? » puis le meilleur tour |
| 5 | Défi : bats le plus proche voisin | **b** | défi : tracer jusqu'à battre le voisin | converti : après le tracé, hypothèse « ton tour bat-il le voisin ? » puis la comparaison (toi / voisin / meilleur) |
| 7 | L'astuce : décroiser | **c** | « Montre-moi : on décroise » | converti : hypothèse « en décroisant, on arrive au meilleur / coincé / plus long ? » puis le film |

#### Le carrefour qui raccourcit (`villes/carrefour`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 2 | Fais glisser le carrefour | **b** | faire glisser jusqu'au minimum, 120° dit à la réussite | converti : hypothèse « avec un carrefour, plus court / pareil / plus long ? » avant de pouvoir glisser ; le 120° est gardé pour la p. 3 |
| 3 | Le meilleur carrefour | **c** | « Montre-moi le meilleur carrefour », angles écrits | converti : hypothèse « quels angles au meilleur endroit ? » (120° / 90° / pas de règle), puis le carrefour glisse au meilleur |
| 4 | Pourquoi 120° ? | **c** | carrefour libre (élastiques) | gardé : exploration après l'explication, la question est posée p. 3 |
| 5 | Défi : quatre villes en carré | **b** | faire glisser deux carrefours + « Montre-moi le meilleur » | converti : hypothèse « deux carrefours : mieux, pareil ou moins bien que la croix ? » avant de glisser ; « Montre-moi » après |
| 6 | Quand le carrefour ne sert à rien | **b** | faire glisser jusqu'à C, la règle écrite avant | converti : hypothèse « où est le meilleur carrefour : milieu, C, dehors ? », règle écrite après le verrou |

#### Tracer sans lever le crayon (`villes/sans-lever`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Les sept ponts de Königsberg | **b** | essayer la promenade jusqu'à être coincé | converti : hypothèse « possible ou impossible ? » (+ raison libre), puis l'essai ; la comparaison arrive quand on est coincé (« être coincé ne prouve rien ») |
| 3 | La règle d'Euler | **b** | tracer la maison, « par où commencer ? » dit à la réussite | converti : hypothèse « par où commencer ? » (coins du bas / toit / partout) avec les nombres de routes, tracé ensuite |
| 4 | Parie, puis essaie | **b** | pari possible/impossible recliquable, « Bien parié ! / Raté ! » | converti : une hypothèse par carte (6 cartes), tracé bloqué jusqu'au verrou, comparaison par la règle d'Euler sans « raté » |
| 5 | Pourquoi deux points impairs au plus ? | **c** | film du papillon | gardé : un film qui illustre la démonstration |

#### Atelier des villes (`villes/atelier`)

Bac à sable de l'enfant : les questions sont posées dans les livres.

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Fabrique ta carte | **c** | fabriquer sa carte | gardé : création libre, sans question |
| 2 | Les méthodes, sur ta carte | **c** | les méthodes sur sa carte + défi « 30 % de trop » | gardé : les méthodes ont chacune leur hypothèse dans leur livre ; le défi est une invention de carte, pas un tâtonnement récompensé |


### Le vivant (`vivant`)

166 pages avec interaction : a = 2, b = 29, c = 135 · revues à la main : 165 · converties : 83

#### L'arbre du vivant (`vivant/arbre-du-vivant`)

Explorer l'arbre reste libre ; les questions de cousins et l'atelier passent par l'hypothèse.

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Tous cousins | **c** | toucher deux espèces dans l'arbre (exploration libre) | gardé : exploration de l'outil, pas de question |
| 2 | Toucher deux espèces | **c** | « Montre-moi » deux paires d'espèces | gardé : un « Montre-moi » montre la lecture de l'arbre |
| 3 | Les trois grandes branches | **c** | « Montre-moi » une bactérie et l'humain | gardé : un « Montre-moi » montre |
| 4 | Surprise n° 1 : le champignon | **b** | chêne ou goliath ? ✅/❌ en un clic, reposé à chaque visite ; la réponse écrite (signal commun « reponse ») déjà visible après une autre page | converti : Mon hypothèse dans la page (rappel, parce que : ressemblance / branches / héritage), arbre bloqué jusqu'au verrou, comparaison qui explique la fourche, réponse dans data-quand="hypothese-cousin-amanite" |
| 5 | Surprise n° 2 : la baudroie | **b** | requin lutin ou humain ? idem | converti : même hypothèse (cousin-baudroie), la surprise de l'os expliquée |
| 6 | Surprise n° 3 : le calmar | **b** | baudroie ou goliath ? idem | converti : même hypothèse (cousin-calmar) |
| 7 | À toi de deviner | **b** | questions au hasard en boucle, ✅/❌ | converti : une hypothèse par question (memoire: false), « Autre question ▶ » après la comparaison |
| 8 | Comment on fabrique un arbre ? | **c** | le tableau des caractères (lecture) | gardé : lecture du tableau, le travail se fait page 10 |
| 9 | Lire le tableau | **c** | « Montre-moi » regrouper le goliath et l'isopode | gardé : montre la méthode (la colonne la plus rare d'abord) |
| 10 | À toi de construire ! | **b** | « Vérifier » recliquable jusqu'au trophée, arbre des scientifiques ouvert avant | converti : l'arbre fini = l'hypothèse ; « 🔒 Je vérifie » une fois (arbre figé, noté dans Tes hypothèses), chaque groupe expliqué ; « Corriger » = nouvelle vérification notée ; trophée seulement du premier coup ; arbre des scientifiques après la 1re vérification |
| 11 | Et si on se trompe ? | **c** | « Montre-moi » le piège requin + calmar (regroupé dans l'arbre de l'enfant) | converti : hypothèse « proches cousins ? » (parce que : la mer / la colonne vertébrale), le jugement du groupe montré sans toucher à l'arbre de l'enfant |

#### Les fiches des espèces (`vivant/fiches-especes`)

Une galerie : on cherche et on filtre librement.

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Une fiche par être vivant | **c** | « Montre-moi toutes les fiches » | gardé : navigation |
| 2 | Les quatre familles de fiches | **c** | filtres par planche | gardé : navigation |
| 3 | Chercher une espèce | **c** | recherche (calmar, scarabée, Amanita) | gardé : apprendre à se servir de l'outil |
| 4 | Les records | **c** | tris « les plus grands / les plus profonds d'abord » qui donnaient les records | converti : deux hypothèses compactes (le plus grand, le plus profond) ; les boutons de tri et le tri de l'appli bloqués jusqu'aux verrous |

#### Le duel des espèces (`vivant/duel-especes`)

Un jeu de cartes : chaque manche est déjà un pari (la caractéristique où l'on se croit le plus fort, carte adverse cachée), une seule fois.

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | La règle du duel | **a** | le duel : un choix par manche, puis la carte adverse | gardé : déjà « parier puis voir », sans deuxième essai |
| 2 | Astuces | **a** | astuces + le même jeu | gardé : idem |
| 3 | Imprimer les cartes | **c** | imprimer les cartes | gardé : pas de question |

#### Qui suis-je ? (vivant) (`vivant/qui-suis-je-vivant`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Le jeu | **b** | six propositions : une mauvaise réponse se grisait, on recliquait jusqu'à la bonne | converti : une seule hypothèse par être vivant (parce que = l'indice qui a décidé), l'indice déjà lu qui la contredisait est cité, indice et réponse bloqués après le verrou |
| 2 | Par planche | **c** | choisir une planche (nouvelle partie) | gardé : un réglage du jeu (le jeu lui-même est converti) |
| 3 | Un exemple | **c** | exemple guidé (calmar colossal, « Un indice de plus ») | gardé : « Montre-moi » qui montre ; la réponse passe par l'hypothèse du jeu |

#### De la spore au calmar géant (`vivant/zoom-tailles`)

Le zoom reste une exploration ; les deux questions de fin passent par l'hypothèse.

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Un zoom pas comme les autres | **c** | zoom libre | gardé : exploration |
| 2 | Les plus petits : bactéries | **c** | « Montre-moi cette échelle » | gardé : un « Montre-moi » montre (la liste est dans le texte) |
| 3 | Spores et levures | **c** | idem | gardé : idem |
| 4 | L'épaisseur d'un cheveu | **c** | idem | gardé : idem |
| 5 | Les petites bêtes | **c** | idem | gardé : idem |
| 6 | Les scarabées | **c** | idem | gardé : idem |
| 7 | Les géants des insectes | **c** | idem | gardé : idem |
| 8 | À ta taille | **c** | idem | gardé : idem |
| 9 | Les géants de la mer | **c** | idem | gardé : idem |
| 10 | Les plus hauts | **c** | idem | gardé : idem |
| 11 | Bonus : le plus grand être vivant ? | **c** | « Bonus : le champignon géant » : le titre et le texte donnaient la réponse | converti : hypothèse baleine / séquoia / armillaire (parce que…), titre neutre, armillaire hors cadre jusqu'au verrou |
| 12 | Défi : des spores en file | **c** | défi des spores en file : le calcul était écrit sous la question | converti : estimation (échelle ×10) avant le calcul, calcul dans data-quand |

#### La grande descente (`vivant/descente`)

Colonne d'eau à faire défiler sur toutes les pages ; les mesures du tableau (lumière, température, pression) sont voilées tant que l'hypothèse de la page n'est pas verrouillée.

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Une colonne de 11 km | **c** | « Montre-moi » le sommet de l'Everest | gardé : un « Montre-moi » montre (repère sur la colonne) |
| 2 | La lumière s'éteint, couleur par couleur | **c** | texte donnait l'ordre des couleurs, puis « Montre-moi » 10 m / 100 m | converti : hypothèse « quelle couleur l'eau avale en premier ? » (rappel : la mer paraît bleue), barres de lumière voilées, réponse écrite et Montre-moi après le verrou |
| 3 | Cinq étages | **c** | « Y aller » pour chaque étage | gardé : navigation dans la colonne |
| 4 | Le froid | **c** | températures écrites + « Montre-moi la zone de minuit » | converti : hypothèse sur la température à 4 000 m (le Soleil chauffe par le haut), parce que (centre de la Terre, glace) discuté, température du tableau voilée |
| 5 | Le poids de l'eau | **b** | défi « cherche 100 kg avec la colonne » : on fait défiler jusqu'à tomber dessus | converti : estimation de la profondeur (règle 1 atm / 10 m rappelée), calcul expliqué, pression voilée jusqu'au verrou |
| 6 | Au fond : plus d'une tonne sur un ongle | **c** | la tonne au fond écrite, « Montre-moi le fond » | converti : estimation des kg sur l'ongle au fond (appui : 100 kg vers 960 m), calcul expliqué, pression voilée |
| 7 | Chacun son étage | **c** | « Montre-moi » deux animaux | gardé : un « Montre-moi » montre |
| 8 | Les plongeurs qui respirent de l'air | **c** | « Montre-moi » la baleine à bec | gardé : un « Montre-moi » montre |
| 9 | Jusqu'au fond | **c** | « Montre-moi » le Trieste, le poisson-limace | gardé : un « Montre-moi » montre |
| 10 | Ce qu'il faut retenir | **c** | résumé, colonne libre | gardé : bilan |

#### Rouge dans le noir (`vivant/couleurs-abysses`)

Labo des couleurs : les cases (résultat) sont voilées jusqu'au verrou ; le labo reste libre après.

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Un arc-en-ciel caché | **c** | « Montre-moi » poisson vert sous lumière rouge, explication écrite à côté | converti : hypothèse vert / rouge / marron / noir (un objet renvoie sa couleur), labo voilé, Montre-moi après |
| 2 | L'eau avale les couleurs | **c** | profondeurs du 1 % écrites, deux « Montre-moi » | converti : estimation de la profondeur du 1 % de rouge (appui : 444 m pour le bleu), liste et Montre-moi après le verrou |
| 3 | Un poisson rouge dans le bleu | **c** | « Montre-moi le poisson rouge », profondeur écrite après | converti : estimation de la profondeur où il paraît noir (rappel du 1 % rouge et orange), comparaison qui explique l'écart |
| 4 | Rouge ou noir : deux façons de disparaître | **c** | « Montre-moi » poisson noir / bleu | gardé : un « Montre-moi » montre (comparaison noir / bleu) |
| 5 | Défi : la meilleure cachette | **b** | défi cachette : on change de couleur jusqu'au « Bravo » | converti : une seule couleur choisie avec le tableau du 1 %, labo voilé, comparaison chiffrée (sur 100) + liste des couleurs qui cachent |
| 6 | Le poisson-dragon et sa lampe rouge | **c** | « Montre-moi » poisson ordinaire / poisson-dragon | converti : estimation de la portée de la lampe rouge (aller-retour), Montre-moi après le verrou |
| 7 | Ce qu'il faut retenir | **c** | résumé, labo libre | gardé : bilan |

#### Les lumières des abysses (`vivant/bioluminescence`)

Trois jeux ; sur les pages d'un jeu avec question, le jeu est voilé jusqu'au verrou puis libre.

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Trois animaux sur quatre | **c** | lecture (76 % écrit), jeu du leurre libre | converti : estimation « sur 100 animaux, combien brillent ? », résultat écrit après le verrou |
| 2 | La chimie de la lumière vivante | **c** | lecture (réaction chimique), jeu libre | gardé : lecture |
| 3 | Jeu 1 : le leurre de la baudroie | **c** | jeu du leurre + « Montre-moi le leurre allumé » | converti : hypothèse « leurre éteint : autant / moins / plus ? », comparaison avec une simulation (10 parties : 7,8 contre 0,2 proies), jeu après |
| 4 | Jeu 2 : effacer son ombre | **b** | jeu de l'ombre : curseur réglé à l'œil, tour après tour | converti : hypothèse « plus profond, le ventre brille plus / pareil / moins ? », lumière à imiter chiffrée pour chaque profondeur, jeu après |
| 5 | Jeu 3 : le flash et l'alarme | **b** | jeu du flash : « Rejouer » jusqu'à être sauvé | gardé : jeu de réflexe, la règle (1 à 3 m) est donnée ; il n'y a rien à deviner |
| 6 | Ce qu'il faut retenir | **c** | résumé, jeu libre | gardé : bilan |

#### La neige marine (`vivant/neige-marine`)

Flocons et barres des grammes voilés jusqu'au verrou ; règle de Martin utilisée pour estimer.

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Il neige dans la mer | **c** | lecture, neige libre | gardé : lecture |
| 2 | 100 g en surface… | **c** | 10 % écrit, « Montre-moi : lâche 100 flocons » | converti : estimation des grammes qui quittent la surface, appli voilée, Montre-moi après |
| 3 | La courbe de Martin | **c** | règle de Martin + « Montre-moi à 1 000 m » | converti : estimation à 1 000 m avec la règle (×10 → 14 %), calcul expliqué |
| 4 | Ce qui arrive au fond | **c** | 0,42 g écrit, défi « lâche plusieurs fois » (hasard) | converti : estimation à 4 000 m (4 fois plus profond, pas 10) ; le défi du hasard reste après le verrou |
| 5 | Qui mange la neige ? | **c** | deux « Montre-moi » (chaînes alimentaires) | gardé : un « Montre-moi » montre |
| 6 | Ça dépend des endroits | **c** | valeurs 1 % / 40 % écrites, « Montre-moi un endroit très riche » | converti : estimation à 40 % (proportionnalité : 4 fois plus au départ), calcul expliqué |
| 7 | Ce qu'il faut retenir | **c** | résumé | gardé : bilan |

#### La vie sans soleil (`vivant/sources-chaudes`)

Onglets thermomètre / marmite voilés pendant l'hypothèse de la page.

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | 1977 : une oasis dans le noir | **c** | lecture, thermomètre libre | gardé : lecture |
| 2 | Les fumeurs noirs | **c** | lecture | gardé : lecture |
| 3 | Promène le thermomètre | **b** | défi « trouve un endroit » : on promène le thermomètre jusqu'au « Bravo » | converti : hypothèse sur la plage de températures (raisonner avec les deux plages), thermomètre voilé puis posé à 36 °C, comparaison par plage |
| 4 | Pourquoi l'eau à 400 °C ne bout pas | **c** | « Montre-moi » 1 000 / 2 500 m, réponse écrite après | converti : estimation de la température d'ébullition à 1 000 m (appui : 100 °C, autocuiseur), marmite voilée, Montre-moi après |
| 5 | La chimiosynthèse | **c** | « Montre-moi les deux recettes » | gardé : un « Montre-moi » montre |
| 6 | Des animaux étonnants | **c** | lecture | gardé : lecture |
| 7 | Ce qu'il faut retenir | **c** | résumé | gardé : bilan |

#### Quand une baleine tombe (`vivant/chute-de-baleine`)

Ton sobre gardé (règle de table) : on parle de repas et d'étapes, pas de la mort de l'animal.

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Un festin tombé du ciel | **c** | curseur du temps libre | gardé : exploration de la frise |
| 2 | Étape 1 : les charognards | **c** | défi de calcul ; la réponse apparaissait en bougeant le curseur | converti : estimation des jours (15 t à 40 kg/jour), calcul expliqué après le verrou |
| 3 | Étape 2 : les opportunistes | **c** | « Montre-moi après 3 ans » | gardé : un « Montre-moi » montre |
| 4 | Étape 3 : les bactéries du soufre | **c** | « Montre-moi après 30 ans » | gardé : un « Montre-moi » montre |
| 5 | Étape 4 : le récif | **c** | « Montre-moi après 140 ans » | gardé : un « Montre-moi » montre |
| 6 | Défi : à toi de placer le temps | **b** | défi « place le curseur » jusqu'au « ✔ » | converti : hypothèse de l'étape à 10 ans avec les durées rappelées, puis la frise va à 10 ans |
| 7 | Ce qu'il faut retenir | **c** | résumé | gardé : bilan |

#### Fabrique ton animal des abysses (`vivant/fabrique-abysses`)

Atelier : l'animal construit reste d'une page à l'autre ; pendant un défi le juge est voilé, l'enfant prédit ses points avant de le voir.

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | À toi d'inventer | **c** | atelier libre | gardé : on invente, le juge explique |
| 2 | La couleur | **c** | « Montre-moi un animal rouge » (règles de la couleur) | gardé : un « Montre-moi » montre une règle |
| 3 | Les yeux | **c** | « Montre-moi de grands yeux » | gardé : un « Montre-moi » montre une règle |
| 4 | Les lumières | **c** | « Montre-moi un ventre lumineux » | gardé : un « Montre-moi » montre une règle |
| 5 | Bouche, corps et taille | **c** | « Montre-moi un corps mou » | gardé : un « Montre-moi » montre une règle |
| 6 | Défi : le roi du crépuscule | **b** | défi « parfait au crépuscule » : on change les traits jusqu'au « Bravo » affiché | converti : juge voilé ; l'enfant prédit ses points (somme des règles), le verdict cite les choix qui coûtent ; « Une autre version » = nouvelle prédiction |
| 7 | Défi : le monstre de minuit | **b** | défi minuit + bonus deux étages, par tâtonnement | converti : même prédiction des points pour minuit ; bonus = hypothèse « possible ? » (38 animaux sur 720) |
| 8 | Les vrais animaux | **c** | deux « Montre-moi » de vrais animaux | gardé : un « Montre-moi » montre |

#### Qui es-tu, petite bête ? (`vivant/cle-determination`)

La clé vérifie l'hypothèse : on prédit (groupe de la bête, nombre de questions) puis on suit ou construit la clé.

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Une clé pour reconnaître les bêtes | **c** | « Montre-moi la clé du livre » | gardé : un « Montre-moi » qui montre l'arbre, sans question |
| 2 | D'abord : est-ce un insecte ? | **c** | bête mystère : on suivait la clé (oui / non) sans rien prévoir ; « Une autre bête » à volonté | converti : hypothèse compacte du groupe (4 cartes, une seule réponse) avant les questions de la clé ; la comparaison cite la question qui sépare les deux groupes et signale un chemin qui ne collait pas à la photo |
| 3 | Les coléoptères : les ailes en étui | **c** | six familles (galerie) et « coléoptère mystère » | converti : le coléoptère mystère passe par la même hypothèse (4 familles) ; la galerie des familles reste un « Montre-moi » |
| 4 | Pourquoi un arbre ? | **c** | « Montre-moi la clé » (règle k − 1 expliquée) | gardé : lecture de la règle, utilisée par les défis suivants |
| 5 | Fabrique ta clé (défi 1) | **b** | atelier : une question qui ne sépare rien est refusée, on en essaie une autre jusqu'à finir | converti : prédire le nombre total de questions (3 pour 4 bêtes) ; construction bloquée jusqu'au verrou ; comparaison avec la clé construite (« chaque question a ajouté une case ») |
| 6 | Défi 2 : six coléoptères | **b** | défi 2 : construire en tâtonnant, la question « 3 questions au pire, est-ce possible ? » restait ouverte | converti : hypothèse oui / non verrouillée avant de construire ; réponse (non : chaque question ne met qu'une famille du côté oui) donnée quand la clé est finie |
| 7 | Défi 3 : huit bêtes | **b** | défi 3 : huit bêtes, construire jusqu'à ce que ça marche | converti : prédire le nombre total de questions (7) avant de construire, vérifié sur la clé finie |
| 8 | Essaie ta clé | **c** | essayer sa clé sur une bête au hasard | gardé : c'est l'usage de la clé déjà construite ; on répond en regardant la photo, rien à deviner |

#### Le scarabée à la loupe (`vivant/scarabee-loupe`)

Schéma à explorer : les parties qui donneraient la réponse attendent le verrou (fiche « fais d'abord ton hypothèse », bouton des élytres flou).

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Un scarabée vu de dessus | **c** | « Montre-moi le piège du pronotum » donnait la réponse | converti : hypothèse « le pronotum, c'est… » (tout le thorax / l'avant / l'abdomen), parce que « où sont accrochées les pattes » ; la partie pronotum du schéma attend le verrou |
| 2 | Les antennes en éventail | **c** | « Montre-moi les lamelles » | gardé : un « Montre-moi » d'observation |
| 3 | Les mandibules | **c** | « Montre-moi les mandibules » | gardé : un « Montre-moi » d'observation |
| 4 | Les élytres : des ailes devenues boucliers | **c** | le texte disait « quatre ailes » avant tout | converti : combien d'ailes (2 / 4 / aucune) avec le rappel « coléoptère = ailes en étui » ; ouvrir les élytres seulement après le verrou |
| 5 | Un origami vivant | **c** | « Réponse : il les plie » écrit d'avance | converti : hypothèse compacte (plier / enrouler / dépasser) + parce que (nervures) ; texte de Saito et dépliage après le verrou |
| 6 | Pattes, tarses et griffes | **c** | « Montre-moi les tarses » | gardé : vocabulaire (nombre de tarses), rien à raisonner avant |
| 7 | Le vocabulaire de l'entomologiste | **c** | récapitulatif, schéma libre | gardé : exploration libre du vocabulaire |

#### La métamorphose (`vivant/metamorphose`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Quatre vies en une | **c** | « Montre-moi les quatre stades » (cycle animé) | gardé : un « Montre-moi » qui montre |
| 2 | Le hanneton : 3 ans sous terre | **c** | frise du hanneton, « temps qui passe » | gardé : lecture de frise, durées sourcées données comme faits |
| 3 | Le lucane : jusqu'à 7 ans de larve | **c** | frise du lucane | gardé : lecture de frise (les « ? » des sources) |
| 4 | La coccinelle : tout en 6 semaines | **c** | le calcul de la larve (6 × 7 − 4 − 8 = 30 jours) était écrit | converti : estimer la durée de la larve à partir du cycle, de l'œuf et de la nymphe ; frise et cartes floues jusqu'au verrou ; comparaison qui montre le calcul (piège des semaines / jours) |
| 5 | Les trois sur la même frise | **c** | la part de vie en larve (≈ 91 %) était écrite | converti : « sur 100 jours de sa vie, combien en larve ? » en lisant la frise ; le calcul et l'encadré à retenir après le verrou |
| 7 | La métamorphose incomplète | **c** | « Montre-moi les deux » (complète / incomplète) | gardé : comparaison visuelle, sans question |

#### Les records des insectes (`vivant/records-insectes`)

Calculs « si tu étais un insecte » : on estime d'abord avec la règle (× 1 141, × 60, × 125 × 3,6), le curseur et le résultat sont flous jusqu'au verrou.

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Le plus fort du monde | **c** | curseur libre ; le calcul pour 30 kg était écrit | converti : estimation du nombre de voitures pour 30 kg (échelle des ordres de grandeur) ; « Montre-moi 20 / 50 kg » et curseur après le verrou |
| 2 | Attention au piège | **c** | le texte disait « il ne pourrait pas » | converti : hypothèse compacte « un bousier à ta taille tirerait-il autant ? » + parce que (le poids grandit plus vite que la force) |
| 3 | Les géants | **c** | « Montre-moi les géants à l'échelle » | gardé : lecture d'un graphique à l'échelle |
| 5 | Sauter comme une puce | **c** | curseur de taille, résultat immédiat | converti : hauteur du saut pour 1,35 m (règle × 60), dessin et curseur après le verrou |
| 6 | Courir comme une cicindèle | **c** | curseur de taille, résultat immédiat | converti : vitesse en km/h pour 1,35 m (× 125 puis × 3,6) ; le retour « 9 km/h » explique le piège de la taille |

#### Compter ce qu'on ne peut pas compter (`vivant/compter-insectes`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 2 | Comment compter l'invisible ? | **c** | « Montre-moi une prairie » : marquer, relâcher, reprendre | gardé : présentation de la méthode, la règle de trois n'est donnée qu'à la page suivante |
| 3 | La règle de trois | **c** | l'appli calculait l'estimation, puis « Révéler le vrai nombre » | converti : l'enfant estime lui-même (hypothèse compacte dans l'appli) avant de voir le vrai nombre ; la comparaison donne aussi la règle et dit si l'écart vient du hasard du filet |
| 4 | Recommencer 500 fois | **c** | 500 prairies ; « Montre-moi 10 / 80 » et le choix des filets | converti : « avec des filets de 80, les réponses seront… » (serrées / pareilles / étalées) ; choix des filets flou jusqu'au verrou, puis la série 80 × 80 se construit |
| 5 | Pourquoi si peu de colonnes ? | **c** | tableau des réponses possibles écrit d'avance | converti : « la formule peut-elle donner 200 ? » (oui / non) ; tableau et graphique cachés jusqu'au verrou |
| 6 | Les conditions pour que ça marche | **c** | défi « trop grande ou trop petite ? », réponse au « Révéler » de la prairie | converti : hypothèse compacte verrouillée + parce que (on divise par un plus petit nombre) ; exemple adouci (les marqués se cachent, plus d'oiseaux qui les mangent) |

#### Pourquoi pas de scarabée géant ? (`vivant/pas-de-geant`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Le cube qui grandit | **c** | le texte donnait × 9 et × 27 ; curseur libre | converti : volume du cube × 3, avec le rappel × 2 → × 8 ; tableau et curseur flous jusqu'au verrou |
| 2 | Le poids contre la force | **c** | le texte donnait « 10 fois plus » ; curseur libre | converti : charge par cm² de patte à × 10 (poids ÷ force = 1 000 ÷ 100) ; trois raisons proposées, dont les deux pièges |
| 3 | Respirer par des tuyaux | **c** | curseur libre avec la ligne de l'oxygène | gardé : on découvre la règle de la diffusion, la question vient page 4 |
| 4 | Le lucane géant étouffe | **c** | le texte donnait « 400 fois » | converti : temps de diffusion à × 20 avec la règle du carré ; le lucane × 20 montré après le verrou |

#### Des couleurs sans peinture (`vivant/couleurs-insectes`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 2 | La bulle de savon | **c** | labo de la couche mince, curseur d'épaisseur | gardé : exploration libre ; la règle exacte (longueurs d'onde) est hors de portée d'une estimation à 10 ans |
| 3 | La couleur change avec l'angle | **c** | la réponse (« vers le bleu ») apparaissait dès l'arrivée | converti : hypothèse bleu / rouge / pareil + parce que (trajet plus court) ; curseur d'angle flou jusqu'au verrou |
| 4 | Le secret de la cétoine : l'empilement | **c** | le texte disait « la bosse devient étroite » | converti : hypothèse étroite / large / pareille ; curseur des couches flou jusqu'au verrou |
| 6 | L'expérience des lunettes 3D | **c** | deux boutons « un œil / l'autre œil », réponse écrite | converti : « à travers le verre qui bloque la gauche, la cétoine paraît… » (rappel : sa lumière tourne à gauche) ; « l'autre œil » après le verrou |
| 7 | À quoi ça sert ? | **c** | lunettes, rappel | gardé : rappel visuel, sans question |

#### Le bousier et la Voie lactée (`vivant/bousier-etoiles`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 2 | Le jour : le soleil | **c** | jeu d'adresse : garder le soleil en place | gardé : jeu d'adresse (pas une réponse à deviner) ; la rectitude mesure le geste |
| 3 | La nuit : la lune | **c** | même jeu avec la lune | gardé : jeu d'adresse |
| 4 | Une nuit sans lune | **c** | le texte donnait le résultat étoiles / nuages | converti : « sous les nuages, le bousier… » (droit / se perd / s'arrête) + parce que ; résultat de Dacke et boutons après le verrou |
| 5 | L'expérience du planétarium | **c** | le résultat du planétarium était écrit | converti : « Voie lactée seule : aussi droit / moins / perdus » ; résultat après le verrou |
| 6 | 12 bousiers par ciel | **c** | la conclusion apparaissait dès l'arrivée | converti : estimer la rectitude moyenne sous les nuages (%) ; chemins flous jusqu'au verrou ; comparaison avec étoiles et Voie lactée |

#### Le scarabée bombardier (`vivant/bombardier`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 2 | Deux chambres | **c** | « Montre-moi un jet au ralenti » | gardé : animation qui montre |
| 3 | La catalase casse l'eau oxygénée | **b** | équilibrer en tâtonnant (− / +) jusqu'à la pastille verte | converti : prédire le nombre de H₂O₂ (atomes rappelés) ; réglages et tableau bloqués jusqu'au verrou ; l'appli pose le nombre prédit et le tableau des atomes vérifie |
| 4 | La réaction complète | **b** | même tâtonnement pour « ? H₂O » | converti : prédire le nombre de molécules d'eau, vérifié par le compte des atomes |
| 5 | Pourquoi c'est si chaud ? | **c** | animation de la glande | gardé : animation qui montre |
| 6 | 500 explosions par seconde | **c** | le calcul 70 ÷ 500 = 0,14 s était écrit | converti : estimer la durée d'un tir (repère : un clin d'œil) ; compteur de temps et ralentis flous jusqu'au verrou |
| 7 | Comment est-ce apparu ? | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |

#### On ne goûte jamais (`vivant/securite-champignons`)

Livre de sécurité : pas de jeu « devine s'il est mortel » (choix volontaire du livre, p. 3) ; les questions portent sur les astuces et les réflexes.

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 2 | L'amanite phalloïde | **c** | Montre-moi la fiche danger | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 3 | Pourquoi on ne la reconnaît pas d'un coup d'œil | **c** | Montre-moi les couleurs possibles | gardé : deviner si un champignon est mortel ferait croire qu'on peut le deviner |
| 4 | Les fausses astuces | **c** | cartes à retourner (toutes « faux »), sans avis demandé | converti : 9 hypothèses compactes « ça marche / ça ne marche pas » appuyées sur la règle de la p. 1, une seule réponse, puis le pourquoi ; « Montre-moi toutes les réponses » ne note rien |
| 6 | S'il y a un problème | **c** | Montre-moi les numéros | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 7 | Et toi, que fais-tu ? | **b** | 4 situations, on pouvait recliquer jusqu'au vert | converti : une hypothèse compacte par situation (une seule réponse), le bon réflexe expliqué sans juger |

#### Le réseau sous la forêt (`vivant/mycelium`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Le champignon n'est que le fruit | **c** | Montre-moi ce qu'il y a sous la terre | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 2 | Des filaments très fins | **c** | Montre-moi une spore qui germe ; « 1 km dans 10 cm³ » écrit d'avance | converti : estimation (log) des mètres de filament dans un dé à coudre, parce que (finesse), le chiffre écrit apparaît après le verrou ; la germination reste |
| 3 | Le marché sous la forêt | **c** | Montre-moi l'échange | gardé : animation qui illustre le texte, rien à prédire qui ne soit déjà écrit |
| 5 | À toi : construis le réseau | **b** | défi de construction jugé en direct, longueur du meilleur réseau visible : tâtonnement récompensé | converti : on construit sans voir la référence, « 🔒 Je vérifie mon réseau » une seule fois, comparaison expliquée (troncs communs, lignes droites) ; ↺ Recommencer = nouvelle manche |
| 6 | Ta forêt à toi | **c** | bac à sable + « Laisser pousser » | converti : hypothèse « le champignon automatique fera moins / autant / beaucoup plus de filament » avant de le lancer (bloqué jusque-là), réponse calculée sur la pousse réelle ; bac à sable libre ensuite |

#### Des milliards de spores (`vivant/sporee`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 2 | Des milliards de milliards | **c** | Montre-moi combien de temps pour compter (durée affichée d'emblée) | converti : estimation des années pour compter 4,65 milliards de spores (rappel : secondes par an), durée floutée jusqu'au verrou, Montre-moi après |
| 3 | Le voyage dans le vent | **c** | Montre-moi avec un grand vent | gardé : schéma qualitatif au hasard, pas une mesure sur laquelle parier |
| 4 | Une toute petite chance | **c** | Montre-moi avec 1 000 spores, curseurs libres, moyenne écrite | converti : hypothèse (aucun / environ 1 / des centaines) avec le calcul rappelé ; « Lâcher » et la moyenne bloqués jusqu'au verrou |
| 5 | Rare × énorme = presque sûr | **b** | Montre-moi 4,65 milliards ; défi « règle les curseurs pour 1 en moyenne » réussi par tâtonnement (moyenne affichée en direct) | converti : estimation de la moyenne (4 650), puis question compacte « combien de spores pour 1 en moyenne ? » ; les curseurs servent à vérifier après |
| 6 | Fais ta sporée (avec un adulte) | **c** | étapes de l'expérience de la sporée | converti : hypothèse sur la couleur de la sporée AVANT l'expérience (lamelles brunes), la dernière étape (le résultat) bloquée jusqu'au verrou |
| 7 | Qu'observer ? | **c** | Montre-moi le résultat ; la couleur écrite d'avance | converti : même hypothèse remontrée (ou posée), texte des observations après le verrou ; « Montre-moi le résultat » = h.montrer() |

#### Ni plante ni animal (`vivant/ni-plante-ni-animal`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 2 | Trois grandes différences | **b** | tableau oui/non, « Vérifier » recliquable | converti : colonne remplie en entier, « 🔒 Je vérifie ma colonne » une seule fois, cases figées, correction expliquée case par case ; ↺ Recommencer = nouvelle manche |
| 3 | Digérer… dehors ! | **c** | Montre-moi la digestion | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 4 | Où ranger les champignons ? | **b** | toucher une place sur l'arbre, « Essayer une autre place » | converti : Mon hypothèse (plantes / animaux / seul) + parce que (tableau, il ne bouge pas, règne à part), la place de l'arbre verrouille aussi ; arbre final après |

#### Les recycleurs de la forêt (`vivant/decomposeurs`)

La simulation reste libre, mais après la question de chaque page (commandes bloquées avant le verrou).

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 2 | Combien de temps pour disparaître ? | **c** | Montre-moi 10 ans | converti : % restant de la branche après 10 ans (demi-vie = 10 ans), parce que, simulation lancée par le verrou |
| 3 | Plus chaud, plus vite | **c** | Montre-moi 100 ans à +10 °C | converti : nouvelle demi-vie de la souche à +10 °C (60 ÷ 2,6 ≈ 23 ans), parce que diviser / multiplier |
| 4 | Le bois, un repas difficile | **b** | « Essaie : enlève les champignons… » + Montre-moi | converti : hypothèse sur ce qui reste de la souche sans champignons (lignine), écart chiffré |
| 5 | Une forêt sans recycleurs | **c** | Montre-moi sans recycleurs | converti : estimation des couches de litière après 100 automnes sans recycleurs (100) |

#### Les ronds de sorcières (`vivant/ronds-sorcieres`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 2 | Pourquoi un anneau, et pas un disque ? | **c** | curseur des années (rayon écrit) + Montre-moi 30 ans | converti : rayon après 30 ans à 20 cm/an (6 m), curseur bloqué jusqu'au verrou |
| 3 | À toi de mesurer | **b** | toucher centre et bord, « bonne mesure » recliquable | converti : estimation du rayon à l'œil avec la barre d'échelle, puis la mesure au doigt ; comparaison en nombre de barres ; « Un autre rond » = nouvelle manche |
| 4 | Deviner l'âge | **b** | 3 fourchettes, recliquables jusqu'au vert | converti : hypothèse compacte par rond (une seule fourchette), le calcul expliqué, « un zéro de trop / de moins » |
| 5 | Des ronds géants et très vieux | **c** | calcul de Belfort affiché d'emblée | converti : estimation de l'âge minimum (30 000 ÷ 40 = 750 ans), parce que (unités cm), calcul et « plus de 700 ans » après le verrou |

#### Les champignons zombies (`vivant/champignons-zombies`)

Raconté sobrement (pas d'image effrayante, pas de mort mise en avant).

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 2 | Le cycle, étape par étape | **c** | étapes du cycle + Montre-moi la morsure | gardé : récit pas à pas, rien à prédire |
| 3 | À toi : où et quand ? | **b** | réglages + « Comparer » recliquable | converti : ce qu'on sait (humidité, chemins des fourmis) → réglages = hypothèse, « 🔒 Je verrouille et je compare » une seule fois, réglages figés, écart expliqué (plus haut = plus sec…), gardé au retour |
| 4 | Pourquoi si précis ? | **c** | Montre-moi les observations | gardé : montre les observations (après l'hypothèse de la p. 3), sans question |


### Faire de la science (`science`)

Relu à la main le 19/12. L'atelier des machines et la machine mystère (boite-noire) sont repris par un autre agent (mode « Plan d'expérience ») : listés, pas modifiés ici.

118 pages avec interaction : a = 24, b = 41, c = 53 · revues à la main : 114 · converties : 38

#### La machine mystère (`science/boite-noire`)

⏸️ **Traité par le mode Plan d'expérience** (autre agent) : non modifié ici. Déjà fondé sur « parier OUI / NON avant chaque test ».

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Une machine qui cache une règle | **c** | présentation, premier essai | autre branche : traité par le mode « Plan d'expérience » |
| 2 | Parier avant de tester | **a** | parier OUI / NON avant chaque test | autre branche : traité par le mode « Plan d'expérience » |
| 3 | Annoncer la règle | **b** | annoncer la règle : une fausse idée donne un contre-exemple, on peut réessayer | autre branche : traité par le mode « Plan d'expérience » |
| 4 | 1960 : l'expérience de Peter Wason | **c** | l'expérience de Wason racontée | autre branche : traité par le mode « Plan d'expérience » |
| 5 | Chercher le NON | **c** | chercher le NON (Montre-moi) | autre branche : traité par le mode « Plan d'expérience » |
| 6 | Machine n° 2 | **b** | machine n° 2 : tester puis annoncer, réessais possibles | autre branche : traité par le mode « Plan d'expérience » |
| 7 | Machine n° 3 : attention au piège | **b** | machine n° 3, idem | autre branche : traité par le mode « Plan d'expérience » |
| 8 | Machine n° 4 | **b** | machine n° 4, idem | autre branche : traité par le mode « Plan d'expérience » |
| 9 | La machine à formes | **b** | machine à formes, idem | autre branche : traité par le mode « Plan d'expérience » |
| 10 | Ce que la machine nous apprend | **c** | bilan | autre branche : traité par le mode « Plan d'expérience » |

#### L'atelier des machines mystères (`science/atelier-machines`)

⏸️ **Traité par le mode Plan d'expérience** (autre agent) ; le mode scientifique prédit déjà avant de révéler.

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Bienvenue dans l'atelier | **c** | accueil | autre branche : traité par le mode « Plan d'expérience » |
| 2 | Les règles du jeu | **c** | règles du jeu (Montre-moi) | autre branche : traité par le mode « Plan d'expérience » |
| 3 | L'astuce du scientifique : cherche le NON | **c** | chercher le NON (Montre-moi) | autre branche : traité par le mode « Plan d'expérience » |
| 4 | Écrire une règle avec des blocs | **c** | écrire une règle en blocs | autre branche : traité par le mode « Plan d'expérience » |
| 5 | Les cinq mondes | **c** | les cinq mondes | autre branche : traité par le mode « Plan d'expérience » |
| 6 | Une machine au hasard | **b** | machine au hasard : tester jusqu'à deviner | autre branche : traité par le mode « Plan d'expérience » |
| 7 | Le parcours | **b** | parcours de machines | autre branche : traité par le mode « Plan d'expérience » |
| 8 | Le défi en peu d'essais | **b** | défi en peu d'essais | autre branche : traité par le mode « Plan d'expérience » |
| 9 | La machine du jour | **b** | machine du jour | autre branche : traité par le mode « Plan d'expérience » |
| 10 | Fabrique ta machine | **c** | fabriquer sa machine | autre branche : traité par le mode « Plan d'expérience » |
| 11 | Une bonne machine | **c** | une bonne machine | autre branche : traité par le mode « Plan d'expérience » |
| 12 | À deux : piège papa ! | **b** | à deux : piéger papa | autre branche : traité par le mode « Plan d'expérience » |
| 13 | Le mode scientifique | **a** | mode scientifique : prédire avant de révéler | autre branche : traité par le mode « Plan d'expérience » |
| 14 | Qu'est-ce qu'un plan d'expérience ? | **c** | tableau d'honneur | autre branche : traité par le mode « Plan d'expérience » |
| 15 | Il y a toujours une règle plus compliquée | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 16 | Le mode plan d'expérience | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 17 | Le labo 🥼 : sans aucune aide | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 18 | Le tableau d'honneur | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |

#### Une expérience honnête (`science/bonne-experience`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Est-ce que ça marche vraiment ? | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 2 | Le témoin | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 3 | Le soleil, caché derrière | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 4 | Tirer au sort | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 5 | Combien de plantes ? | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 6 | En aveugle : le cheval qui savait compter | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 7 | Le placebo | **c** | réglages du jardin (placebo) | gardé : exploration expliquée |
| 8 | Le défi du tricheur | **b** | défi du tricheur : régler et refaire 100 fois jusqu'à 90 sur 100 | converti : on règle, on PRÉDIT combien de fois sur 100 (+ quel piège), la prédiction lance les 100 expériences ; « Refaire 100 fois » bloqué avant |
| 9 | Mission 1 : SuperPousse | **b** | conclusion en 3 boutons recliquables | converti : une conclusion verrouillée, seulement après avoir lancé l'expérience (+ parce que : écart / tremblement / défaut) |
| 10 | Mission 2 : l'engrais mystère | **b** | conclusion en 3 boutons recliquables | converti : idem mission 1 |

#### Ensemble ne veut pas dire « à cause de » (`science/cause-ou-hasard`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Les glaces et les coups de soleil | **b** | pari oui / non / je ne sais pas en boutons du texte, recliquable | converti : Mon hypothèse (+ parce que), verrouillée ; « on ne peut pas encore savoir » est la réponse du scientifique |
| 3 | La cause cachée | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 4 | À température égale | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 5 | Tester une cause : l'expérience | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 6 | Grands pieds, bons lecteurs ? | **b** | cause cachée : on recliquait jusqu'à « l'âge » | converti : on teste ses idées en coloriant, puis UNE réponse (+ parce que), comparaison qui explique chaque fausse piste |
| 7 | Rien que le hasard | **c** | courbes au hasard (2, 10, 500) | gardé : simulation qui montre, après l'explication |

#### Mon carnet d'expériences (`science/carnet`)

Le carnet fait déjà écrire une hypothèse et une prédiction AVANT l'expérience (pages 3 et 4).

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Un carnet de scientifique | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 2 | La question | **a** | écrire sa question | gardé : déjà la démarche |
| 3 | L'hypothèse | **a** | écrire son hypothèse « je pense que… parce que… » | gardé : déjà la démarche |
| 4 | La prédiction | **a** | écrire sa prédiction avant | gardé : déjà la démarche |
| 5 | Le protocole | **a** | protocole | gardé : déjà la démarche |
| 6 | Repère l'erreur | **b** | repère l'erreur : 3 questions recliquables | converti : une réponse verrouillée par expérience ratée, explication dessous |
| 7 | Les résultats | **a** | résultats mesurés | gardé : déjà la démarche |
| 8 | La conclusion | **a** | conclusion | gardé : déjà la démarche |
| 9 | Ce que je ferais autrement | **a** | ce que je ferais autrement | gardé : déjà la démarche |
| 10 | Six idées d'expériences | **c** | six idées d'expériences à choisir | gardé : choisir une idée, pas une question |
| 11 | Vérifier et imprimer | **a** | vérifier et imprimer le carnet | gardé : vérification d'un travail raisonné |

#### Mesurer, c'est se tromper un peu (`science/mesurer`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Cinq enfants, un crayon | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 2 | Chronomètre une balle | **c** | chronométrer une balle | gardé : mesure, pas une question |
| 3 | Les mesures s'étalent | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 4 | Pourquoi la moyenne est meilleure | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 5 | Une mesure bizarre | **b** | mesure bizarre : « cherche encore » jusqu'à la bonne | converti : un seul soupçon ; si c'est une autre, on montre la bizarre et l'astuce (la plus loin du tas) |
| 6 | Le jeu du feu vert | **c** | jeu du feu vert (temps de réaction) | gardé : mesure de soi |
| 7 | Les chronos à la main se trompent | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 8 | Combien de chiffres écrire ? | **a** | pari « combien de chiffres » verrouillé, sans pourquoi | converti : Mon hypothèse + parce que (le chiffre qui tremble), comparaison |
| 9 | La barre d'erreur | **c** | barre d'erreur au curseur, vraie durée révélée à la fin | gardé : on règle sa barre (son estimation) puis on révèle : déjà « estimer puis vérifier » |

#### Tous les modèles sont faux… (`science/modeles`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 2 | Mesurer un pendule | **c** | mesurer un pendule | gardé : mesure |
| 3 | Deux recettes, un pari | **a** | pari « quelle recette va gagner » (pendule), sans pourquoi | converti : Mon hypothèse + parce que (mes points s'alignent / se courbent), la mesure de la corde de 2 m donne la réponse |
| 4 | Bonus : la vraie loi | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 5 | La règle et le serpent | **a** | pari règle / serpent, sans pourquoi | converti : Mon hypothèse + parce que (coller aux erreurs de mesure) |
| 6 | Les scarabées qui doublent | **b** | défi : toucher les générations jusqu'à la bonne (« plus loin », « plus tôt ») | converti : prédire la génération AVANT de compter la suite (curseur), puis on compte et on compare |
| 7 | La carte n'est pas le terrain | **a** | pari tout droit / par le tour ; le bouton « terrain » montrait la réponse avant | converti : rappel de la recette des randonneurs, parce que, « terrain » bloqué jusqu'au pari |
| 8 | Une chose que personne ne voit | **c** | frise des modèles de l'atome | gardé : navigation |
| 11 | Rutherford : tirer sur l'or | **c** | tirer des particules sur l'atome de Thomson ou de Rutherford | gardé : simulation qui compare deux modèles, après le texte ; à convertir en « prédis le rebond » si Clément le veut |
| 12 | Bohr : les barreaux | **c** | barreaux de Bohr : trouver les 4 couleurs | gardé : exploration |
| 13 | Le nuage | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |

#### Vrai ou utile ? (`science/vrai-ou-utile`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Deux questions différentes | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 2 | La Terre plate… pour ton jardin | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 3 | La boule, pour voir loin | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 4 | La boule un peu aplatie, pour le GPS | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 5 | Newton, le modèle de tous les jours | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 6 | Plus vite, toujours plus vite | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 7 | Lire le graphique pas à pas | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 8 | Le GPS a besoin d'Einstein | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 11 | Qu'est-ce qu'un modèle utile ? | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 12 | Jeu : quel modèle pour quelle tâche ? | **a** | jeu des modèles : une réponse par tâche, verrouillée, expliquée, points | gardé : déjà une seule réponse par tâche avec l'explication |

#### Quand l'intuition se trompe (`science/intuitions`)

Livre déjà construit sur « parier → tester → expliquer » ; les paris gagnent le rappel, le « parce que » et la comparaison.

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Parier d'abord | **c** | tableau de ses paris | gardé : bilan |
| 2 | Lourd ou léger ? | **a** | pari fer / bois ; « Relancer » montrait la course avant le pari | converti : rappel, parce que, comparaison ; « Relancer » seulement après |
| 3 | Les deux pierres attachées | **a** | pari de Galilée | converti : parce que (les deux raisons) et comparaison : les deux se défendent, donc l'idée de départ est fausse |
| 4 | La feuille et le livre | **a** | trois paris feuille / livre | converti : chacun avec parce que (l'air, la forme, l'abri) et comparaison |
| 5 | La ficelle autour de la Terre | **a** | pari de la ficelle | converti : rappel (tour = 6,28 × rayon), parce que, comparaison |
| 6 | Les scarabées dorés | **a** | pari des scarabées dorés ; on pouvait compter avant de parier | converti : rappel, parce que, « Étape suivante » bloquée avant le pari |
| 7 | À toi de compter | **b** | à toi de compter : « Vérifier » recliquable avec indices | converti : une seule vérification, puis le calcul complet expliqué |
| 8 | Les champions du premier tour | **a** | pari des champions ; « Un autre tournoi » montrait la réponse avant | converti : rappel (adresse + chance), parce que, autre tournoi après le pari |

#### Les savants qui avaient tort (`science/remise-en-question`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Même les grands savants se trompent | **c** | sommaire des enquêtes | gardé : navigation |
| 2 | Comment marche une enquête | **c** | cartes « raisons de changer d'avis » à lire | gardé : lecture |
| 3 | 1. ☄️ Des pierres tombées du ciel ? | **b** | indices + pari recliquable | converti : pari verrouillé + indice d'appui |
| 4 | ☄️ Ce qui s'est passé | **b** | tri du dossier de Biot + raison recliquable | converti : raison verrouillée, comparaison avec le pari |
| 5 | 2. 🧩 Les continents qui bougent | **b** | pari recliquable | converti : pari verrouillé + indice |
| 6 | 🧩 Ce qui s'est passé | **b** | puzzle, rayures, question recliquable | converti : questions verrouillées |
| 7 | 3. 🪐 Pluton n'est plus une planète | **b** | pari recliquable | converti : pari verrouillé + indice |
| 8 | 🪐 Ce qui s'est passé | **b** | astres rejugeables jusqu'au juste ; vote | converti : un verdict par astre, bilan ; vote gardé (c'est un avis) |
| 9 | 4. 🔥 Le feu invisible | **b** | pari recliquable | converti : pari verrouillé + indice |
| 10 | 🔥 Ce qui s'est passé | **a** | pesées prédites sans « pourquoi », « ✗ » | converti : Mon hypothèse par pesée + parce que |
| 11 | 5. 🍲 La vie qui sort de rien ? | **b** | pari recliquable | converti : pari verrouillé + indice |
| 12 | 🍲 Ce qui s'est passé | **b** | paris ballons facultatifs, modifiables | converti : 3 prévisions obligatoires verrouillées + parce que |
| 13 | 6. 🔭 La planète trouvée par le calcul | **b** | pari recliquable | converti : pari verrouillé + indice |
| 14 | 🔭 Ce qui s'est passé | **b** | curseur ajusté jusqu'à coller | gardé : c'est l'ajustement de Le Verrier lui-même (raison recliquable convertie) — QUESTIONS H4 |
| 15 | 7. 🦠 La bactérie de l'estomac | **b** | pari recliquable | converti : pari verrouillé + indice |
| 16 | 🦠 Ce qui s'est passé | **c** | curseur des jours, libre | converti : estimation des jours avant le curseur |
| 17 | Le grand jeu de la frise | **b** | frise cliquée jusqu'au bon ordre | converti : tout ranger puis vérifier une fois |
| 18 | Ce qu'on retient | **c** | sommaire | gardé : navigation |

#### Comment être sûr ? (`science/etre-sur`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Une preuve ou un avis ? | **a** | tri preuve / avis, une réponse par carte | gardé : déjà une réponse par carte ; ton adouci |
| 2 | Refais l'expérience ! | **b** | labos libres, verdict recliquable | converti : estimation du grand labo avant, verdict verrouillé |
| 3 | Une prédiction qui aurait pu rater | **b** | pari Newton / Einstein recliquable | converti : pari + raison verrouillés, comparaison finale |
| 4 | Les relecteurs | **b** | cliquer toutes les phrases trouve tout | converti : marquer puis rendre l'avis une fois |
| 5 | « Je ne sais pas encore » | **b** | 3 questions recliquables | converti : une réponse par question |
| 6 | Sûr à combien ? | **b** | curseur revalidable | converti : une estimation validée par phrase |
| 7 | Le détecteur d'arguments | **a** | détecteur : une réponse par carte | gardé : déjà une réponse par carte |
| 8 | Ce qu'on retient | **c** | cartes à retourner | gardé : lecture |


### Les robots (`robots`)

327 pages avec interaction : a = 10, b = 141, c = 176 · revues à la main : 326 · converties : 226

#### C'est quoi, l'électricité ? (`robots/electricite`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 2 | L'ambre qui attire | **c** | frotter le ballon, approcher les papiers | gardé : exploration du phénomène, pas de règle chiffrée à prévoir avant |
| 3 | Des électrons qui se promènent | **c** | « Montre-moi » brancher la pile (électrons qui glissent) | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 4 | Lents… mais tout de suite là | **b** | « parie » dans le texte, réponse dévoilée au clic « pousser » | converti : Mon hypothèse (vite / voiture / lent) + parce que (fil déjà plein), réponse écrite cachée jusqu'au verrou |
| 5 | Conducteur ou isolant ? | **b** | testeur : on touche les 8 objets et on lit la lampe | converti : une hypothèse par objet (s'allume / reste éteinte), lampe cachée « ? » jusqu'au verrou, comparaison avec la matière |
| 6 | La pile de Volta | **b** | pari 3 boutons « 3 éléments ? » dont la réponse est écrite dans le texte ; ➕ avant le pari | converti : 4 éléments (raisonner, pas relire), parce que (les poussées s'ajoutent), ➕/➖ bloqués jusqu'au verrou |

#### Le circuit qui fait le tour (`robots/circuit`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Allumer une lampe | **b** | « parie » dans le texte, on pose le fil et on voit | converti : hypothèse « par où revient le courant ? », plan de travail bloqué jusqu'au verrou, résultat = l'enfant pose le fil |
| 2 | Ouvert, fermé | **c** | couper un fil où on veut | converti : hypothèse « coupure loin de la lampe », puis coupure montrée et essais libres |
| 3 | L'interrupteur | **c** | ouvrir / fermer l'interrupteur | gardé : geste de découverte, la règle vient d'être vérifiée page 2 |
| 4 | Le court-circuit | **c** | question dans le texte, « Montre-moi » le court-circuit | converti : hypothèse lampe / moitié / fil + parce que (le chemin qui freine le moins) |
| 5 | L'une après l'autre : en série | **b** | pari 3 boutons sans raison, « Regarde bien » | converti : pari() Mon hypothèse + parce que, comparaison avec l'éclat en % |
| 6 | Chacune son chemin : en parallèle | **b** | pari 3 boutons sans raison | converti : pari() Mon hypothèse + parce que (toute la poussée), comparaison en % |
| 7 | Le va-et-vient de l'escalier | **c** | basculer les inverseurs | converti : hypothèse « un seul inverseur » avec la règle des lames, puis jeu libre |
| 8 | À toi de construire | **c** | plan libre + 3 défis | gardé : atelier libre qui reprend les pages vérifiées ; les plans raisonnés sont dans le Labo des circuits |

#### Pousser et couler : tension et courant (`robots/tension-courant`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | De l'eau dans des tuyaux | **c** | deux curseurs pompe / passage | converti : hypothèse pompe / passage / les deux, curseurs bloqués jusqu'au verrou |
| 2 | La tension, en volts | **c** | multimètre libre | converti : hypothèse « tension aux bouts d'un fil », la mesure la montre, puis mesures libres |
| 3 | Le courant, en ampères | **b** | « parie » dans le texte, mesures libres | converti : hypothèse courant dans la 2e lampe + parce que (les lampes mangent-elles ?), réponse écrite cachée |
| 4 | Plus on pousse, plus ça coule | **b** | « parie » dans le texte, mesures libres | converti : hypothèse « 2 → 4 piles », les 5 mesures tracées au verrou, texte caché avant |
| 5 | La loi d'Ohm | **b** | champ + « Vérifier » recliquable avec indice | converti : Mon hypothèse en nombre (mA), une seule réponse, écart chiffré + calcul du labo |
| 6 | En série, les poussées se partagent | **c** | « Montre-moi » trois mesures | converti : hypothèse tension d'une lampe en série, mesures au verrou |
| 7 | En parallèle, les courants s'ajoutent | **c** | « Montre-moi » trois mesures | converti : hypothèse courant de la pile en parallèle, mesures au verrou |
| 8 | Le courant va du + au −… et les électrons ? | **c** | « Montre-moi » les électrons | gardé : une convention, rien à prévoir |

#### La boîte des composants (`robots/composants`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Ouvre la boîte | **c** | ouvrir les 13 fiches | gardé : lecture |
| 3 | Le jeu des anneaux | **a** | jeu des anneaux : une réponse par résistance, mais « Pas celle-là » | converti : Mon hypothèse compacte (une carte = verrou), lecture des anneaux en comparaison, notée |
| 4 | La LED : une lumière à sens unique | **c** | « parie » dans le texte, Montre-moi, plan libre (on pouvait griller avant) | converti : hypothèse brille / faible / grille + parce que, plan bloqué jusqu'au verrou |
| 5 | Avec sa résistance | **c** | mesurer le courant de la LED | converti : hypothèse « combien de mA avec 470 Ω ? » (trop / quelques / rien), mesure au verrou |
| 6 | Calculer la résistance | **c** | calculatrice qui donne tout, question finale sans réponse | converti : hypothèse « pile ronde + LED bleue » (petite / grande / impossible), calculatrice bloquée jusqu'au verrou |
| 7 | La diode, un clapet | **c** | retourner la diode | converti : hypothèse s'éteint / pareil / plus fort, retournement au verrou |
| 8 | Un œil très simple | **c** | jour / nuit sur la photorésistance | converti : hypothèse « la nuit, la LED… », réponse écrite cachée |
| 9 | Le quiz de la boîte | **a** | quiz 8 questions, une réponse chacune, ❌ et « réessaie » | converti : Mon hypothèse compacte par question, explication sans juger, bilan sans « réessaie » |

#### Lire un schéma (`robots/lire-schema`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Dessin ou schéma ? | **c** | dessin ↔ schéma | gardé : un « Montre-moi » montre |
| 2 | Les symboles | **a** | jeu des symboles, une réponse, « Non » | converti : Mon hypothèse compacte, comparaison + ce qui reconnaît le symbole |
| 3 | Suivre la boucle avec le doigt | **a** | 6 énigmes : une réponse par schéma (courant caché), ✅/❌ | converti : Mon hypothèse compacte par schéma, le labo calcule au verrou, comparaison notée |
| 4 | Le schéma d'un robot | **b** | « parie » dans le texte, mesure libre | converti : hypothèse tourne / doucement / immobile + parce que (boucle complète ≠ assez de courant), texte caché |
| 6 | Du schéma au circuit | **b** | construire d'après un schéma (retourner la LED jusqu'à ce que ça brille) | gardé : le schéma est le plan à lire (pas à deviner) ; une prédiction ajouterait peu (Q dans QUESTIONS) |

#### Le labo des circuits (`robots/labo-circuits`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Bienvenue au labo | **c** | grand plan de travail libre | gardé : atelier libre |
| 2 | Les défis | **b** | 9 défis réussis en tâtonnant | converti : « ton plan » d'abord (une question par défi, une seule réponse, gardée), plan de travail bloqué jusqu'au verrou |

#### Conducteurs, isolants… et entre les deux (`robots/semi-conducteurs`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Conducteur, isolant… et le troisième | **c** | trois cartes (cuivre, silicium, verre) qui ouvrent leur fiche ; Montre-moi le silicium | gardé : lecture, la carte présente la famille (rien à deviner) |
| 2 | Colonne 14 du tableau | **c** | Montre-moi la colonne 14 | gardé : un « Montre-moi » montre |
| 3 | Quatre électrons dehors | **c** | Montre-moi les électrons du dehors ; le texte donnait ceux du carbone | converti : hypothèse (nombre) « combien d'électrons dehors a le carbone ? » avec la règle de la colonne, dessin du carbone flou et Montre-moi bloqué jusqu'au verrou |
| 4 | Chacun partage ses 4 | **c** | Montre-moi les 4 liaisons ; le texte donnait 4 × 2 = 8 | converti : estimation « combien d'électrons autour de chaque atome ? » (4 voisins, 2 par liaison), réponse écrite après le verrou |
| 5 | Tous les électrons sont pris | **a** | pari en 3 boutons verrouillé, sans « parce que » | converti : Mon hypothèse (pari) + parce que (« tous les électrons sont pris ») + comparaison |
| 6 | Un peu de chaleur | **c** | réglette de chaleur libre ; le texte disait « plus c'est chaud, plus ça passe » | converti : hypothèse mieux / moins / pareil + parce que (piège du métal chaud), réglette bloquée jusqu'au verrou, explication après |

#### Le dopage : N et P (`robots/dopage`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Les voisins de colonne | **c** | Montre-moi les colonnes 13 et 15 | gardé : un « Montre-moi » montre |
| 2 | Le phosphore : un électron en trop | **c** | poser du phosphore dans le cristal, Montre-moi | converti : estimation « 4 phosphores → combien d'électrons libres ? » après la règle du 5ᵉ électron ; cristal bloqué jusqu'au verrou, puis les 4 sont posés |
| 3 | Le bore : un trou | **c** | poser du bore, Montre-moi | converti : hypothèse « 4 bores → trous, électrons, les deux, rien ? », cristal bloqué jusqu'au verrou |
| 4 | Branchons la pile | **b** | pari des trous verrouillé, mais la pile marchait avant le pari (on pouvait regarder puis parier) | converti : Mon hypothèse + parce que ; bouton 🔋 et Montre-moi bloqués jusqu'au verrou |
| 5 | Combien d'intrus ? | **c** | Montre-moi l'intrus ; le texte donnait « 500 000 milliards d'intrus » | converti : estimation en ordres de grandeur (5 suivi de 22 zéros ÷ 100 millions), le résultat écrit après le verrou |
| 6 | Électrons rapides, trous lents | **c** | graphique à barres à toucher ; le texte disait « deux fois » | converti : hypothèse « qui avance le plus facilement ? » + parce que ; graphique flou et texte caché jusqu'au verrou |
| 7 | N, P… et la chimie | **c** | cristal libre (P, B, pile) | gardé : exploration libre, après les questions du livre |

#### La jonction PN : la diode (`robots/jonction-pn`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | P contre N | **c** | Montre-moi la zone vide se former | gardé : un « Montre-moi » montre |
| 2 | La pile dans le bon sens | **b** | pari 0,3 V, mais la réglette marchait avant le pari | converti : Mon hypothèse + parce que (barrière), réglette et Montre-moi bloqués jusqu'au verrou |
| 3 | Et à l'envers ? | **c** | réglette libre sous zéro, réponse dans le texte caché | converti : hypothèse « pile à l'envers : pareil, moins, presque rien ? » + parce que, réglette bloquée jusqu'au verrou |
| 4 | La courbe et le seuil | **c** | courbe et Montre-moi le genou | gardé : lecture de courbe, le seuil est donné par le texte (source) |
| 5 | La LED : des électrons qui tombent | **c** | trois matériaux, Montre-moi la LED rouge | gardé : la règle et les seuils sourcés sont dans le texte, puis exploration |
| 6 | La lumière fait du courant | **c** | Montre-moi la photodiode | gardé : un « Montre-moi » montre |

#### Le transistor, un robinet à électrons (`robots/transistor`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 2 | Robinet fermé | **a** | pari LED oui / non verrouillé, sans parce que | converti : Mon hypothèse + parce que (une jonction toujours à l'envers) + comparaison |
| 3 | Ouvre le robinet | **c** | robinet libre, Montre-moi 50 µA | converti : estimation « 50 µA → combien de mA ? » avec β = 100, robinet bloqué jusqu'au verrou |
| 4 | Amplifier | **c** | graphique + Montre-moi ; le texte donnait le plafond | converti : estimation à 150 µA (β × 150 = 15 mA… mais le plafond), graphique flou jusqu'au verrou |
| 5 | Un interrupteur sans doigt | **c** | Montre-moi un clignotant | gardé : un « Montre-moi » montre |
| 6 | Si la base est trop épaisse | **c** | base épaisse : le texte disait que la LED reste éteinte | converti : hypothèse allumée / éteinte + parce que, robinet bloqué jusqu'au verrou |
| 7 | Le MOSFET : une grille | **c** | MOSFET : Montre-moi la grille | gardé : un « Montre-moi » montre |

#### Construis tes composants (`robots/atelier-puce`)

Les défis restent des constructions ; la vérification porte sur une prédiction raisonnée : on dit ce qu'on a fabriqué avant de voir le verdict et le banc d'essai.

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Ta barre de silicium | **c** | barre libre, Montre-moi un exemple | gardé : prise en main de l'atelier (verdict visible, pas de défi) |
| 2 | Défi 1 : une résistance | **b** | défi résistance : le verdict s'affichait à chaque case, on tâtonnait jusqu'à « résistance » | converti : prédiction « qu'as-tu fabriqué ? » (une carte, verrouillée) avant le verdict et le banc, comparaison |
| 3 | Défi 2 : la barre la plus conductrice | **b** | défi la barre la plus conductrice | converti : hypothèse N / P / pareil + parce que (mobilités) avant de construire, puis la prédiction de l'atelier |
| 4 | Défi 3 : une diode | **b** | défi diode | converti : prédiction de l'atelier avant le verdict et le banc |
| 5 | Défi 4 : une LED rouge | **b** | défi LED rouge | converti : prédiction de l'atelier ; aucun essai (ni défi) avant la prédiction |
| 6 | Défi 5 : un transistor NPN | **b** | défi transistor NPN | converti : prédiction de l'atelier (NPN ou deux diodes dos à dos ?) avant le robinet |
| 7 | Ce que l'atelier simplifie | **c** | bilan + atelier libre | gardé : exploration libre |

#### Comment on fabrique une puce (`robots/fabriquer-puce`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 2 | Plus pur que pur | **c** | Montre-moi les neuf 9 | gardé : un « Montre-moi » montre |
| 3 | Le grand cristal | **c** | réglette pour tirer le cristal | gardé : une animation à faire avancer, sans question |
| 5 | Dessiner avec la lumière | **b** | jeu des masques : on essayait les 3 masques jusqu'au 🎉 | converti : hypothèse du masque + parce que avant ; l'usine fait les 5 étapes avec ce masque, comparaison ; ensuite libre à la main |

#### L'aimant qu'on allume (`robots/electroaimant`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Un aimant qu'on peut éteindre | **c** | « devine quels objets montent » puis Montre-moi, bouton Allumer libre | converti : Mon hypothèse (combien des 6 objets montent ?) + parce que ; Allumer bloqué jusqu'au verrou |
| 2 | Une boussole qui devient folle | **c** | « devine » le sens de l'aiguille, « Retourne la pile » libre | converti : hypothèse à choix (l'aiguille part de l'autre côté ?) ; bouton Retourner bloqué jusqu'au verrou |
| 3 | Enrouler le fil | **c** | trois Montre-moi de réglages, curseurs libres | converti : estimation du nombre de trombones à 100 tours (règle tours × courant), curseurs bloqués jusqu'au verrou |
| 4 | Le clou de fer, un amplificateur | **b** | pari en 3 boutons, mais on pouvait enlever le clou avant | converti : hypothèse plus / pareil / moins + parce que, curseurs et clou bloqués jusqu'au verrou |
| 5 | Un plafond : la saturation | **c** | Montre-moi « lis le point à 150 tours », réponse dans le texte | converti : estimation à 200 tours, graphique flouté, la saturation expliquée après |
| 7 | La sonnette qui s'éteint toute seule | **c** | Fais sonner | gardé : un « Montre-moi » montre (le mécanisme est raconté avant) |
| 8 | À toi de jouer | **c** | la bobine en libre | gardé : exploration après les hypothèses des pages 3 à 5 |

#### Comment tourne un moteur (`robots/moteur`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Un moteur, c'est quoi ? | **c** | le film du moteur | gardé : regarder le film, la question vient aux pages suivantes |
| 2 | Les aimants se courent après | **c** | approcher deux aimants, la règle est donnée avant | gardé : on essaie la règle annoncée (vérifié par robots-aimants.cjs) |
| 3 | Une bobine qui s'arrête en face | **b** | « Parions » mais le film tournait déjà : la réponse se voyait | converti : hypothèse (sans fin / s'arrête en face / n'importe où) + parce que, bobine éteinte et boutons bloqués jusqu'au verrou |
| 4 | Le collecteur : changer de sens au bon moment | **c** | Montre-moi le moteur complet | gardé : démonstration de l'astuce expliquée juste avant |
| 5 | Sois le collecteur ! | **b** | jeu de rythme : inverser jusqu'à faire 3 tours | converti : prédire combien d'inversions par tour (2) avant de jouer ; le jeu reste après |
| 6 | Le film, image par image | **c** | image par image | gardé : lecture en bande dessinée |
| 7 | Trois bobines, et pas de balais | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 8 | Et pour tourner à l'envers ? | **b** | « Je parie » + « Retourner la pile » libre dans l'appli | converti : hypothèse s'arrête / pareil / à l'envers + parce que, Retourner la pile bloqué jusqu'au verrou |
| 9 | Faraday, Sturgeon et les autres | **c** | le film, en fond de la page d'histoire | gardé : lecture |

#### Plus vite, moins vite, à l'envers (`robots/vitesse-sens`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Plus de piles, plus vite | **c** | Montre-moi 1 pile / 4 piles, curseur libre | converti : estimation « combien de fois plus vite avec 4 piles », curseur bloqué jusqu'au verrou |
| 2 | Allumer, éteindre… à la main | **b** | garder la vitesse dans la zone verte en tâtonnant | converti : hypothèse « appuyer quelle part du temps ? » avant de jouer ; le jeu reste après |
| 3 | La tension moyenne | **c** | Montre-moi 25 % / 75 % | converti : calcul de la tension moyenne à 25 % (nombre), curseur bloqué jusqu'au verrou |
| 4 | Très, très vite | **c** | Lent / Très vite, la réponse écrite avant | converti : hypothèse sur la courbe (dents de scie / plate / zéro), explication après le verrou |
| 5 | Défi : la bonne tension | **b** | « Vérifier » répétable avec « trop / pas assez » | converti : une seule vérification par défi, puis le calcul complet et « Défi suivant » |
| 6 | Le pont en H | **b** | toucher les interrupteurs jusqu'à trouver les deux sens | converti : hypothèse « quels deux interrupteurs » avant, interrupteurs bloqués jusqu'au verrou |
| 7 | La position interdite | **c** | Montre-moi le court-circuit (en dessin) | gardé : un « Montre-moi » montre une règle de sécurité |
| 8 | La table de vérité | **c** | « Devine » mais la réponse était écrite dans l'étiquette | converti : estimation du nombre de courts-circuits, table floutée et réponse écrite après le verrou |
| 9 | Une manette : le pont en H et la MLI | **c** | la manette | gardé : exploration libre, tout est expliqué avant |

#### Les muscles des robots (`robots/actionneurs`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 2 | Le servomoteur sait où il est | **c** | Pousse le bras | converti : hypothèse (reste / revient / tombe) + parce que, bouton Pousser bloqué jusqu'au verrou |
| 3 | Le langage du servo | **b** | défi du servo : bouger le curseur jusqu'à l'angle | converti : par défi, Mon hypothèse en ms (une réponse), puis le bras va à l'angle de SON impulsion ; curseur bloqué pendant la question ; « Défi suivant » |
| 4 | Le moteur pas à pas compte ses pas | **b** | défi du pas à pas : +1 pas jusqu'à l'angle | converti : par défi, Mon hypothèse en pas, le moteur fait SES pas, comparaison en degrés ; boutons bloqués pendant la question |
| 5 | Les vérins poussent tout droit | **c** | vérin air / huile | gardé : exploration, la différence est écrite |
| 6 | Le haut-parleur, un muscle qui vibre | **c** | haut-parleur | gardé : exploration du son |
| 7 | Quel muscle pour quel travail ? | **a** | quiz : une réponse par question ; « Montre-moi » comptait une bonne réponse | gardé : déjà une réponse par question ; ajouté la raison de chaque réponse, « Montre-moi » montre sans compter |

#### Engrenages : vite ou fort ? (`robots/engrenages`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Des roues qui ont des dents | **c** | « Parions » puis Montre-moi, boutons libres | converti : hypothèse 2 / 1 / un demi-tour + parce que, boutons bloqués jusqu'au verrou |
| 2 | Chacune dans un sens | **b** | pari en 2 boutons, mais « Ajouter une roue » libre avant | converti : Mon hypothèse + parce que, bouton bloqué jusqu'au verrou |
| 3 | Petit mène grand : plus lent, plus fort | **c** | Montre-moi 12 → 36 / 36 → 12 | converti : hypothèse sur l'échange des roues, boutons de dents bloqués jusqu'au verrou |
| 4 | Le réducteur à étages | **c** | Montre-moi 1 / 3 étages, la réponse écrite | converti : estimation avec 3 étages (ordre de grandeur), 125 écrit après le verrou |
| 5 | Défi des engrenages | **b** | défi : on réessaie jusqu'au bon rapport (« trop vite / trop lent ») | converti : une vérification par niveau, le calcul et une solution donnés, puis « Niveau suivant » |
| 6 | Le vélo | **c** | vitesses du vélo | gardé : un « Montre-moi » montre la règle écrite |

#### Les sens des robots (`robots/capteurs`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Un robot sans aucun sens | **c** | « Avant de lancer : que va-t-il faire ? » puis Montre-moi (rien à répondre), labo lançable | converti : hypothèse (s'arrête / tourne / pousse le mur) + parce que, labo flouté jusqu'au verrou, Montre-moi = réponse montrée |
| 3 | Le pare-chocs | **b** | pari pare-chocs en 2 boutons, sans parce que ; le labo se lançait avant le pari | converti : pari « Mon hypothèse » (côté libre), labo flouté jusqu'au verrou |
| 4 | Sentir la lumière | **c** | « quel œil voit le plus ? » + Montre-moi, lampe déplaçable avant (jauges visibles) | converti : hypothèse œil gauche / droit / pareil, jauges floutées jusqu'au verrou |
| 5 | Une lumière invisible | **c** | conduire au-dessus du ruban infrarouge | gardé : exploration libre après la règle (blanc / noir / vide expliqués avant) |
| 6 | Écouter son propre cri | **c** | faire tourner le robot devant l'écho | gardé : exploration ; les questions de l'écho sont dans « Voir avec des échos » |
| 7 | Sentir ses propres roues | **b** | pari 40 crans (distance lisible avant) + défi 1 m en conduisant à tâtons | converti : pari 40 crans + parce que, estimation « crans pour 1 m » (nombre), labo flouté jusqu'aux deux verrous ; la conduite reste l'application |
| 8 | Quel capteur ? | **b** | quiz « quel capteur ? » 5 situations, « relis et réessaie » | converti : une hypothèse compacte par situation (toucher = verrou), explication, bilan sans juger ; Montre-moi montre sans compter |

#### Voir une ligne noire (`robots/suiveur-ligne`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Une petite lampe et un petit œil | **c** | curseur du capteur sur la bande + Montre-moi noir | gardé : on mesure, sans question (les nombres du modèle sont dits dans l'encadré) |
| 2 | Noir ou blanc ? Le seuil | **b** | « le gris : noir ou blanc ? va voir avec le capteur » (on tâtonne au curseur) | converti : hypothèse noir / blanc + parce que (rappel blanc 90, noir 8), bande floutée jusqu'au verrou |
| 3 | Avec un seul capteur | **c** | Montre-moi ; « il zigzague » écrit sous le bouton | converti : hypothèse droit / zigzag / perd la ligne, réponse écrite dans data-quand, labo flouté |
| 4 | Avec deux capteurs | **b** | pari deux capteurs ; le tableau des 4 cas (la réponse) visible avant | converti : pari 3 cartes + parce que, terrain et tableau floutés jusqu'au verrou |
| 5 | Vite ou bien ? | **b** | défi des réglages : 15 combinaisons vitesse × virage à essayer | converti : hypothèse « quel virage fait le tour à 15 cm/s ? », puis les 3 virages essayés et montrés ; réglages libres et défi < 40 s ensuite (application) |

#### Voir avec des échos (`robots/ultrason`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 2 | Aller… et retour | **b** | « Pari : deux fois plus loin ? Essaie 100 puis 200 cm » | converti : hypothèse même temps / double / quadruple + parce que, curseur et cri floutés jusqu'au verrou |
| 3 | Le calcul du capteur | **b** | 3 calculs à « Vérifier » recliquable, avec aides | converti : une estimation (nombre) verrouillée par écho, puis le calcul complet et l'écart (oubli du ÷ 2 expliqué) ; réussite si les 3 justes |
| 4 | Le son s'étale en cône | **c** | déplacer le poteau dans le cône | gardé : exploration après la règle du cône |
| 5 | Le mur en biais | **b** | « à partir de quel angle ? » au curseur ; la réponse (60°) écrite dans l'encadré | converti : estimation de l'angle (nombre, de 5 en 5), puis le mur tourne jusqu'à perdre l'écho (75° avec le cône) ; encadré dans data-quand |
| 6 | Jamais deux fois pareil | **c** | dix mesures du même mur (Montre-moi) | gardé : une mesure à faire, le texte explique d'abord (renvoi à « Mesurer ») |
| 7 | Freiner avant le mur | **c** | « Pari : exactement 20 cm ? » + Montre-moi, rien à répondre | converti : estimation de la distance d'arrêt (nombre) + parce que, labo flouté ; réponse calculée par le même modèle (19 cm) |

#### Les capteurs cachés de ta tablette (`robots/capteurs-tablette`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Ta tablette sait où est le bas | **c** | « Pari : lequel des 3 nombres est grand ? » ; les nombres visibles dès le départ | converti : hypothèse x / y / z + parce que, nombres floutés jusqu'au verrou |
| 2 | Un niveau à bulle | **b** | tenir la bulle au centre 2 s | gardé : jeu d'adresse avec la vraie tablette, rien à deviner |
| 3 | La bille qui roule | **b** | faire rouler la bille dans le trou | gardé : jeu d'adresse, rien à deviner |
| 4 | Quand ça vole, il mesure 0 | **c** | « il mesure zéro » écrit avant le graphique | converti : hypothèse zéro / 9,81 / plus + parce que, graphique flouté, l'explication dans data-quand |
| 5 | La boussole et le gyroscope | **c** | boussole et gyroscope à tourner | gardé : exploration |
| 6 | Un robot qui tient debout | **c** | « Pari : correction faible ? » + Montre-moi, boutons libres | converti : hypothèse oui / non + parce que, boutons floutés jusqu'au verrou |

#### Programmer avec des blocs (`robots/programmer-blocs`)

Les défis restent des constructions jugées sur 40 / 8 / 30 / 8 grilles cachées (une suite apprise par cœur ne passe pas) ; chaque page de défi pose d'abord une prédiction sur un programme.

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Un programme, c'est une liste d'ordres | **b** | défi « va chercher l'étoile » (on relance jusqu'au 🎉), Montre-moi la solution | converti : estimation « combien de blocs ? » avant ; Montre-moi bloqué jusqu'au verrou ; défi gardé |
| 2 | Répéter | **b** | défi du carré en 7 blocs | converti : estimation « combien de blocs sans répéter ? » (20) avant ; défi gardé |
| 3 | Si : faire seulement quand c'est vrai | **b** | défi si + Montre-moi le piège | converti : hypothèse « que fait répéter 7 fois avancer + ramasser ? » + parce que ; le programme du livre se joue sans toucher aux blocs de l'enfant ; défi gardé |
| 4 | Tant que : quand on ne sait pas combien de fois | **b** | défi tant que + Montre-moi une boucle sans fin | converti : hypothèse sur la boucle sans fin (tourne en rond) avant ; défi gardé |
| 5 | Si… sinon : choisir entre deux chemins | **b** | défi si… sinon | converti : hypothèse « et sans le sinon ? » (le robot reste planté, en rond) ; défi gardé |
| 6 | La boîte qui garde un nombre | **b** | défi de la boîte | converti : prédire la valeur de la boîte après un petit programme (4), joué ensuite ; défi gardé |
| 7 | Le même si dans chaque atelier | **c** | onglets « le même si dans chaque atelier » | gardé : lecture comparée, rien à deviner |
| 8 | Tu sais maintenant lire leurs blocs | **c** | bac à sable | gardé : exploration libre |

#### Sentir, décider, agir (`robots/sentir-decider-agir`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Trois mots pour tous les robots | **c** | thermostat : Montre-moi « une heure » | converti : estimation de la température dans une heure (nombre) + parce que, pièce floutée, puis l'heure simulée |
| 2 | D'où vient le mot « robot » ? | **b** | robot ou pas : 6 machines, « Rejouer » | converti : une hypothèse compacte par machine, sent / décide / agit dans l'explication ; Montre-moi montre sans compter |
| 3 | Un tour de boucle à la fois | **c** | un tour de boucle à la fois | gardé : observation pas à pas, sans question |
| 4 | L'ordre des règles compte | **c** | « et si tout droit en premier ? » : la réponse écrite juste après | converti : hypothèse (pareil / pousse / recule) + parce que, puis le robot aux règles inversées roule ; réponse dans data-quand |
| 5 | Sentir une fois ne suffit pas | **c** | « Lequel va se cogner ? » + Montre-moi et deux boutons libres | converti : hypothèse (une fois / tout le temps / les deux / aucun) + parce que, boutons floutés jusqu'au verrou |
| 6 | À toi de faire un cerveau | **b** | le même tri robot ou pas | converti : même questionnaire que la page 2 |

#### Les petits véhicules qui ont peur ou qui aiment (`robots/vehicules`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Le plus petit cerveau du monde | **c** | « Avant de lancer » + Montre-moi | converti : hypothèse ralentit / accélère / tourne + parce que, labo flouté |
| 2 | Deux fils du même côté | **b** | pari roue gauche (labo lançable avant) | converti : pari + parce que (roue lente), labo flouté jusqu'au verrou |
| 3 | Deux fils croisés | **c** | 🤔 fils croisés + Montre-moi | converti : hypothèse vers / loin + parce que, labo flouté |
| 4 | Des fils qui freinent | **c** | l'Amoureux décrit puis Montre-moi | gardé : le texte donne la règle, on regarde ; les mystères (p. 5) le font deviner |
| 5 | Qui est qui ? | **a** | mystères : observer puis une réponse par véhicule | converti : même démarche en hypothèses compactes (notées), indices rappelés dans la comparaison |
| 6 | Les tortues de Grey Walter | **c** | tortues : un véhicule à regarder | gardé : exploration |

#### Roues, chenilles ou pattes ? (`robots/roues-pattes`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Pas de volant ! | **b** | pari +10 / +20 ; les boutons de vitesse marchaient avant | converti : pari + parce que (roue lente), roues et terrain floutés jusqu'au verrou |
| 2 | Dessiner un cercle | **b** | défi cercle 30 cm : tâtonner les vitesses, rayon affiché en direct | converti : hypothèse sur 3 paires (+10/+20 = 18 cm rappelé), la paire roule, puis bac à sable |
| 3 | Les chenilles | **b** | pari chenilles ; la réponse écrite dans le texte | converti : pari + parce que (surface), explication dans data-quand |
| 4 | Les pattes | **c** | « pourquoi ne tombe-t-il pas ? » + Montre-moi | converti : hypothèse triangle / vitesse / colle + parce que, bouton Marcher flouté |
| 5 | Rouler sur Mars | **c** | curseur : le robot sur le rocher | gardé : exploration |
| 6 | Quel moyen pour quel terrain ? | **b** | quiz des terrains, « relis et réessaie » | converti : une hypothèse compacte par terrain ; Montre-moi montre sans compter |

#### Le bras qui attrape (`robots/bras-robot`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Une chaîne de morceaux | **c** | Montre-moi : le bras fait coucou | gardé : un Montre-moi qui montre |
| 2 | Un moteur qui sait s'arrêter | **c** | commande directe aux curseurs | gardé : exploration libre |
| 3 | Des angles à la main | **b** | deux paris ; curseurs et angles lisibles avant | converti : deux paris + parce que (la chaîne), curseurs floutés jusqu'au 2e verrou |
| 4 | Je veux la main ICI | **c** | toucher le dessin, « l'autre solution » | converti : hypothèse « combien de façons ? » avant de toucher (dessin flouté) |
| 5 | Trop loin, trop près | **c** | « quels angles hors du cercle ? » + Montre-moi | converti : hypothèse tendu / aucun / grands + parce que, dessin flouté |
| 6 | La balle dans le gobelet | **b** | balle dans le gobelet | gardé : mission de manipulation, réussite vérifiée sur le résultat, rien à deviner |
| 7 | Les yeux fermés | **c** | curseurs + calcul du cerveau | gardé : exploration |

#### L'atelier du robot (`robots/atelier-robot`)

Chaque nouveau lancement d'une mission demande une prédiction (cerveau/missions.js : predire), comparée au verdict.

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Ton robot, tes blocs | **b** | « combien de secondes ? » sans réponse demandée ; mission drapeau par essais | converti : estimation des secondes (nombre) + parce que, et prédiction avant chaque lancement |
| 2 | ⬛ Faire un carré | **b** | mission carré : on relance jusqu'à ce que ça marche | converti : prédiction (maison / ailleurs / près du départ) avant chaque lancement, comparée au résultat |
| 3 | 🧱 Freiner avant le mur | **b** | mission mur | converti : prédiction de la distance d'arrêt (4 cartes) avant chaque lancement |
| 4 | 📦 Contourner la boîte | **b** | mission boîte | converti : prédiction drapeau / coincé / ailleurs avant chaque lancement |
| 5 | 〰️ Suivre la ligne | **b** | mission ligne | converti : prédiction tour / sort / reste sans finir avant chaque lancement |
| 6 | 💡 Aller vers la lumière | **b** | mission lumière | converti : prédiction arrive / rate avant chaque lancement |
| 7 | Mon monde à moi | **c** | Mon monde : bac à sable | gardé : monde libre, pas de mission à vérifier |

#### Une porte NON avec un transistor (`robots/porte-transistor`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | D'abord, le transistor tout seul | **c** | basculer A, LED à la file | gardé : première prise en main, la règle est donnée avant |
| 2 | 0 et 1 | **c** | A = 1 déjà réglé | gardé : illustration de 0 et 1 |
| 3 | Le monde à l'envers | **b** | « Parie » écrit, mais rien ne bloquait l'essai | converti : hypothèse LED allumée / éteinte, circuit flou jusqu'au verrou |
| 4 | La table de vérité | **c** | remplir la table en essayant | gardé : la table est une mesure, déjà prédite page 3 |
| 5 | On ferme la boîte | **c** | Montre-moi : basculer A | gardé : on ferme la boîte, rien à deviner |
| 6 | À la file : NON-ET | **c** | NON-ET : réponse écrite dans le texte | converti : combien de réglages sur 4 laissent la LED allumée (3), texte et circuit cachés avant |
| 7 | Côte à côte : NON-OU | **c** | NON-OU : réponse écrite dans le texte | converti : combien de réglages sur 4 (1), texte et circuit cachés avant |

#### Les portes logiques (`robots/portes-logiques`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Un interrupteur, une lampe, un fil | **c** | tirer un fil | gardé : apprendre le geste |
| 2 | La porte NON | **c** | A → NON → S | gardé : apprendre le geste, règle donnée |
| 3 | La porte ET | **c** | table du ET écrite | converti : combien de lignes allument la lampe (1), table et plan cachés avant |
| 4 | La porte OU | **c** | table du OU écrite | converti : combien de lignes (3), table et plan cachés avant |
| 5 | Devine la table de vérité | **b** | table revérifiée jusqu'à juste, noms touchés jusqu'au bon | converti : 🔒 une vérification de la table (vraie table montrée), puis le nom en hypothèse compacte (une carte) |
| 6 | Le robot prudent | **b** | défi de construction : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction avant le juge (combien de lignes / instants passent), comparaison (logique/prediction.js) |

#### NON-ET, la porte qui sait tout faire (`robots/non-et`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 2 | Défi 1 : un NON en NON-ET | **b** | défi de construction : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction avant le juge (combien de lignes / instants passent), comparaison (logique/prediction.js) |
| 3 | Défi 2 : un ET en NON-ET | **b** | défi de construction : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction avant le juge (combien de lignes / instants passent), comparaison (logique/prediction.js) |
| 4 | Défi 3 : un OU en NON-ET | **b** | défi de construction : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction avant le juge (combien de lignes / instants passent), comparaison (logique/prediction.js) |
| 5 | Le OU exclusif | **b** | défi de construction : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction avant le juge (combien de lignes / instants passent), comparaison (logique/prediction.js) |

#### Aiguilleurs et bus (`robots/aiguillages`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | L'aiguilleur | **b** | défi de construction : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction avant le juge (combien de lignes / instants passent), comparaison (logique/prediction.js) |
| 2 | Le décodeur | **b** | défi de construction : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction avant le juge (combien de lignes / instants passent), comparaison (logique/prediction.js) |
| 3 | Compter avec des 0 et des 1 | **c** | écrire 10, puis 15 | converti : le plus grand nombre sur 4 fils (15), plan flou avant |
| 4 | Le bus : plein de fils d'un coup | **c** | regrouper / séparer | gardé : manipuler deux pièces nouvelles, rien à prévoir |
| 5 | L'aiguilleur de bus | **b** | défi de construction : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction avant le juge (combien de lignes / instants passent), comparaison (logique/prediction.js) |

#### L'horloge et le chronogramme (`robots/horloge`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Le chef d'orchestre | **c** | faire battre l'horloge | gardé : démonstration d'un mécanisme déjà expliqué, rien à deviner |
| 2 | Comment lire un chronogramme | **b** | toucher les colonnes jusqu'à la bonne | converti : une colonne par question, expliquée avec ses valeurs, puis la suivante |
| 3 | Une porte qui laisse passer le temps | **c** | H ET A : réponse écrite | converti : hypothèse (S clignote avec l'horloge), plan et chronogramme flous avant |
| 4 | Le clignotant | **b** | défi de construction : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction avant le juge (combien de lignes / instants passent), comparaison (logique/prediction.js) |

#### La mémoire : des portes qui se tiennent la main (`robots/memoire`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Une porte qui se parle à elle-même | **c** | NON rebouclée : « elle oscille » écrit | converti : hypothèse (allumée / éteinte / change sans arrêt), plan flou avant |
| 2 | Deux portes qui se tiennent la main | **c** | bascule RS : « Q garde » écrit | converti : hypothèse (Q reste allumée quand on relâche M) |
| 3 | Défi : ta bascule RS | **b** | défi de construction : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction avant le juge (combien de lignes / instants passent), comparaison (logique/prediction.js) |
| 4 | Défi : le verrou D | **b** | défi de construction : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction avant le juge (combien de lignes / instants passent), comparaison (logique/prediction.js) |
| 5 | Défi : la bascule D, l'appareil photo | **b** | défi de construction : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction avant le juge (combien de lignes / instants passent), comparaison (logique/prediction.js) |

#### Registres et compteur (`robots/registres`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Un tiroir à nombre | **b** | défi de construction : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction avant le juge (combien de lignes / instants passent), comparaison (logique/prediction.js) |
| 2 | Un octet | **b** | défi de construction : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction avant le juge (combien de lignes / instants passent), comparaison (logique/prediction.js) |
| 3 | Le compteur | **b** | défi de construction : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction avant le juge (combien de lignes / instants passent), comparaison (logique/prediction.js) |

#### Compter en binaire (`robots/binaire`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Deux chiffres seulement | **c** | compter avec ➕ 1 | converti : 0111 + 1 → combien de lampes allumées (1), compteur flou avant |
| 2 | Un octet : 8 lampes | **b** | la réussite tombait en tâtonnant sur les carrés | converti : 🔒 Je vérifie une fois par nombre, écart expliqué fil par fil |
| 3 | Lire un nombre binaire | **a** | un nombre, une réponse, puis le suivant | gardé : déjà une hypothèse ; « Pas tout à fait… essaie le suivant ! » devient l'écart expliqué |
| 4 | L'addition posée en binaire | **c** | addition posée colonne par colonne | converti : combien de retenues dans 11 + 6 (3), colonnes bloquées avant |

#### L'additionneur (`robots/additionneur`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Le demi-additionneur | **b** | défi de construction : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction avant le juge (combien de lignes / instants passent), comparaison (logique/prediction.js) |
| 2 | L'additionneur complet | **b** | défi de construction : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction avant le juge (combien de lignes / instants passent), comparaison (logique/prediction.js) |
| 3 | L'additionneur de 4 bits | **b** | défi de construction : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction avant le juge (combien de lignes / instants passent), comparaison (logique/prediction.js) |
| 4 | La retenue qui voyage | **c** | 7 + 1 au ralenti | converti : combien de temps de porte (mesuré au ralenti), plan flou avant |
| 5 | L'additionneur de 8 bits | **b** | défi de construction : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction avant le juge (combien de lignes / instants passent), comparaison (logique/prediction.js) |

#### Soustraire et comparer (`robots/soustraction`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Le compteur qui revient en arrière | **c** | reculer sous zéro | converti : 0 − 1 sur 8 fils (255), compteurs flous avant |
| 2 | Le retourné plus 1 | **c** | retourné plus 1 | converti : moins 5 sur 8 fils (251) |
| 3 | Défi : retourner un octet | **b** | défi de construction : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction avant le juge (combien de lignes / instants passent), comparaison (logique/prediction.js) |
| 4 | Défi : le soustracteur | **b** | défi de construction : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction avant le juge (combien de lignes / instants passent), comparaison (logique/prediction.js) |
| 5 | Défi : le détecteur de zéro | **b** | défi de construction : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction avant le juge (combien de lignes / instants passent), comparaison (logique/prediction.js) |
| 6 | Défi : le comparateur | **b** | défi de construction : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction avant le juge (combien de lignes / instants passent), comparaison (logique/prediction.js) |

#### ET, OU et décalage (`robots/operations`)

les trois pages sont des défis (l'audit les voyait comme exploration)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | ET bit à bit : le pochoir | **b** | défi de construction : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction avant le juge (combien de lignes / instants passent), comparaison (logique/prediction.js) |
| 2 | OU bit à bit : allumer des fils | **b** | défi de construction : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction avant le juge (combien de lignes / instants passent), comparaison (logique/prediction.js) |
| 3 | Décaler = multiplier par 2 | **b** | défi de construction : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction avant le juge (combien de lignes / instants passent), comparaison (logique/prediction.js) |

#### L'UAL et l'accumulateur (`robots/ual`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | L'aiguilleur d'octets | **b** | défi de construction : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction avant le juge (combien de lignes / instants passent), comparaison (logique/prediction.js) |
| 2 | Le sélecteur à 4 voies | **b** | défi de construction : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction avant le juge (combien de lignes / instants passent), comparaison (logique/prediction.js) |
| 3 | Défi : l'UAL | **b** | défi de construction : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction avant le juge (combien de lignes / instants passent), comparaison (logique/prediction.js) |
| 4 | Essaie l'UAL | **c** | faire lever les drapeaux, réponse écrite (44) | converti : 200 + 100 sur 8 fils (44), UAL floue avant |
| 5 | Défi : l'accumulateur | **b** | défi de construction : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction avant le juge (combien de lignes / instants passent), comparaison (logique/prediction.js) |
| 6 | La calculatrice | **c** | calculatrice, exemple écrit | converti : Prendre 12 puis ET 10 (8), calculatrice floue avant |

#### Le bus : chacun son tour (`robots/bus`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Un seul chemin pour tous | **c** | deux pièces parlent | converti : A (12) et C (7) parlent ensemble → l'écran lit 15 (conflit), dessin flou avant |
| 2 | Défi : je parle, je me tais | **b** | défi de construction : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction avant le juge (combien de lignes / instants passent), comparaison (logique/prediction.js) |
| 3 | Défi : le bus partagé | **b** | défi de construction : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction avant le juge (combien de lignes / instants passent), comparaison (logique/prediction.js) |
| 4 | Je parle, je me tais… ou je me débranche | **c** | la boîte BUS à essayer | gardé : essai libre d'une boîte déjà vérifiée par son défi |

#### La mémoire vive (`robots/memoire-vive`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Défi : une case de mémoire | **b** | défi de construction : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction avant le juge (combien de lignes / instants passent), comparaison (logique/prediction.js) |
| 2 | Défi : quatre cases et une adresse | **b** | défi de construction : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction avant le juge (combien de lignes / instants passent), comparaison (logique/prediction.js) |
| 3 | Défi : seize cases | **b** | défi de construction : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction avant le juge (combien de lignes / instants passent), comparaison (logique/prediction.js) |
| 4 | Essaie la RAM de 16 cases | **c** | écrire et relire la RAM-16 | gardé : essai libre d'une boîte déjà vérifiée par son défi |
| 5 | Défi : 64 cases | **b** | défi de construction : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction avant le juge (combien de lignes / instants passent), comparaison (logique/prediction.js) |
| 6 | Défi : 256 cases | **b** | défi de construction : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction avant le juge (combien de lignes / instants passent), comparaison (logique/prediction.js) |
| 7 | La grande mémoire | **c** | remplir les 256 cases d'un coup | gardé : démonstration d'un mécanisme déjà expliqué, rien à deviner |

#### Suivre un programme (`robots/suivre-programme`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Défi : le compteur de programme | **b** | défi de construction : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction avant le juge (combien de lignes / instants passent), comparaison (logique/prediction.js) |
| 2 | Une instruction = un octet | **c** | écrire 0001 1110 (CHARGER 14) | converti : CHARGER 14 = quel nombre (30), octet flou avant |
| 3 | Défi : le registre d'instruction | **b** | défi de construction : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction avant le juge (combien de lignes / instants passent), comparaison (logique/prediction.js) |
| 4 | Chercher les instructions | **c** | chercher l'instruction suivante | gardé : démonstration d'un mécanisme déjà expliqué, rien à deviner |

#### Le chef d'orchestre (`robots/unite-controle`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Chercher, décoder, exécuter | **c** | les trois temps, tic par tic | gardé : démonstration d'un mécanisme déjà expliqué, rien à deviner |
| 2 | Défi : un, deux, trois | **b** | défi de construction : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction avant le juge (combien de lignes / instants passent), comparaison (logique/prediction.js) |
| 3 | Défi : le décodeur d'instructions | **b** | défi de construction : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction avant le juge (combien de lignes / instants passent), comparaison (logique/prediction.js) |
| 4 | Qui parle, qui écoute ? | **b** | table de commande revérifiée jusqu'à juste | converti : tout cocher puis 🔒 une vérification, la bonne table montrée, nouvelle manche possible |
| 5 | Défi : l'unité de contrôle | **b** | processeur monté de boîtes : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction tout / pas tout avant le juge des programmes d'essai |

#### Le processeur (`robots/processeur`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Le programme ET les nombres | **c** | toucher une case | gardé : lire la mémoire, rien à deviner |
| 2 | Défi : le processeur | **b** | processeur monté de boîtes : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction tout / pas tout avant le juge des programmes d'essai |
| 3 | Une addition, tic par tic | **c** | addition tic par tic | converti : combien de tics avant l'arrêt (12), processeur flou avant |
| 4 | Compter à rebours | **c** | compte à rebours | converti : combien de nombres affichés (4 : le piège du 0), processeur flou avant |

#### Programmer en octets (`robots/programmer-octets`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Écrire dans la mémoire | **c** | écrire dans la mémoire, exemple | gardé : atelier libre, pas de juge |
| 2 | Défi : la somme | **b** | défi de programme : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction (combien d'essais du juge passent), puis juge, puis comparaison |
| 3 | Défi : le compte à rebours | **b** | défi de programme : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction (combien d'essais du juge passent), puis juge, puis comparaison |

#### Programmer mon processeur (`robots/programmer-processeur`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Des blocs aux octets | **c** | exemple qui saute | converti : combien de nombres affichés (1), le processeur flou avant |
| 2 | Défi : compter jusqu'à 5 | **b** | défi de programme : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction (combien d'essais du juge passent), puis juge, puis comparaison |
| 3 | Défi : la somme | **b** | défi de programme : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction (combien d'essais du juge passent), puis juge, puis comparaison |
| 4 | Défi : additionner une liste | **b** | défi de programme : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction (combien d'essais du juge passent), puis juge, puis comparaison |
| 5 | Défi : multiplier par des additions | **b** | défi de programme : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction (combien d'essais du juge passent), puis juge, puis comparaison |
| 6 | Défi : le compte à rebours | **b** | défi de programme : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction (combien d'essais du juge passent), puis juge, puis comparaison |
| 7 | Ton programme à toi | **c** | mode libre | gardé : pas de juge, idées à essayer |

#### Du bloc au binaire (`robots/du-bloc-au-binaire`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Un programme, trois langues | **c** | un bloc, une ligne, un octet | gardé : démonstration d'un mécanisme déjà expliqué, rien à deviner |
| 2 | Deux passages | **c** | l'assembleur pas à pas | converti : faire le 1er passage soi-même, fin = case 5, étapes bloquées avant |
| 3 | Une ligne, plusieurs instructions | **c** | le compilateur (une ligne, plusieurs instructions) | gardé : démonstration d'un mécanisme déjà expliqué, rien à deviner |
| 4 | Tu as construit un ordinateur | **c** | l'arbre qui monte du transistor au programme | gardé : démonstration d'un mécanisme déjà expliqué, rien à deviner |

#### Le processeur labyrinthe (`robots/souris-processeur`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Un labyrinthe à brancher | **c** | essayer le périphérique | gardé : prise en main, la règle « 0 = vas-y » est donnée |
| 3 | Défi : le décodeur de la souris | **b** | défi de construction : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction avant le juge (combien de lignes / instants passent), comparaison (logique/prediction.js) |
| 4 | Défi : l'unité de contrôle de la souris | **b** | défi de construction : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction avant le juge (combien de lignes / instants passent), comparaison (logique/prediction.js) |
| 5 | Défi : le processeur labyrinthe | **b** | processeur monté de boîtes : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction tout / pas tout avant le juge des programmes d'essai |
| 6 | La souris au bout du couloir | **c** | la souris au bout du couloir | gardé : démonstration d'un mécanisme déjà expliqué, rien à deviner |
| 7 | Bonk ! | **c** | bonk | converti : trois AVANCER, combien de cases (2), processeur flou avant |

#### Ma souris a un processeur (`robots/souris-programmer`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | La souris et ses octets | **c** | exemple de la souris | gardé : lecture des octets de la souris, la question est posée après le Jouer |
| 2 | Défi : sortir d'un couloir | **b** | défi de programme : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction (combien d'essais du juge passent), puis juge, puis comparaison |
| 3 | Défi : le virage | **b** | défi de programme : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction (combien d'essais du juge passent), puis juge, puis comparaison |
| 4 | Défi : la main droite sur le mur | **b** | défi de programme : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction (combien d'essais du juge passent), puis juge, puis comparaison |
| 5 | Défi : compter ses pas | **b** | défi de programme : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction (combien d'essais du juge passent), puis juge, puis comparaison |
| 6 | Ta souris à toi | **c** | mode libre | gardé : pas de juge |

#### Le processeur labyrinthe v2 (`robots/processeur-v2`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 2 | Une instruction, deux octets | **c** | une instruction, deux octets | gardé : démonstration d'un mécanisme déjà expliqué, rien à deviner |
| 3 | Défi : le compteur de programme de 8 fils | **b** | défi de construction : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction avant le juge (combien de lignes / instants passent), comparaison (logique/prediction.js) |
| 4 | La case a + X | **c** | changer X | converti : CHARGER 210 + X avec X = 3 (40), boutons flous avant |
| 5 | Défi : le calculateur d'adresse | **b** | défi de construction : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction avant le juge (combien de lignes / instants passent), comparaison (logique/prediction.js) |
| 6 | Défi : l'accumulateur qui garde la retenue | **b** | défi de construction : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction avant le juge (combien de lignes / instants passent), comparaison (logique/prediction.js) |
| 7 | Un dé électronique | **c** | le dé | gardé : essai libre d'une boîte déjà vérifiée par son défi |
| 8 | Une pile d'assiettes | **c** | empiler / dépiler | converti : 1, 2, 3 empilés, un DÉPILER → 3 (hypothèse à cartes) |
| 9 | Défi : le pointeur de pile | **b** | défi de construction : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction avant le juge (combien de lignes / instants passent), comparaison (logique/prediction.js) |
| 10 | Défi : le grand bus | **b** | défi de construction : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction avant le juge (combien de lignes / instants passent), comparaison (logique/prediction.js) |
| 11 | Un labyrinthe qu'on peut casser | **c** | le labyrinthe-2 | gardé : essai libre d'une boîte déjà vérifiée par son défi |
| 12 | Défi : le décodeur v2 | **b** | défi de construction : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction avant le juge (combien de lignes / instants passent), comparaison (logique/prediction.js) |
| 13 | Défi : l'unité de contrôle v2 | **b** | défi de construction : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction avant le juge (combien de lignes / instants passent), comparaison (logique/prediction.js) |
| 14 | Défi : le processeur labyrinthe v2 | **b** | processeur monté de boîtes : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction tout / pas tout avant le juge des programmes d'essai |
| 15 | La pile au travail | **c** | la pile tic par tic | gardé : démonstration d'un mécanisme déjà expliqué, rien à deviner |
| 16 | Pour chaque case : casser le mur de l'est | **c** | des couloirs tic par tic | gardé : démonstration d'un mécanisme déjà expliqué, rien à deviner |
| 17 | Combien de temps ? | **c** | mesurer la vitesse | converti : estimation en ordre de grandeur (instructions par seconde), puis la mesure |

#### Mon processeur fabrique des labyrinthes (`robots/processeur-generateur`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Des blocs au code machine | **c** | des blocs au code machine | gardé : démonstration d'un mécanisme déjà expliqué, rien à deviner |
| 2 | Un compilateur en tout petit | **c** | un si compilé | gardé : démonstration d'un mécanisme déjà expliqué, rien à deviner |
| 3 | Défi : l'arbre binaire | **b** | défi de programme : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction (combien d'essais du juge passent), puis juge, puis comparaison |
| 4 | Défi : le serpentin | **b** | défi de programme : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction (combien d'essais du juge passent), puis juge, puis comparaison |
| 5 | Défi : la promenade au hasard | **b** | défi de programme : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction (combien d'essais du juge passent), puis juge, puis comparaison |
| 6 | Défi : le fil d'Ariane | **b** | défi de programme : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction (combien d'essais du juge passent), puis juge, puis comparaison |
| 7 | Défi : trouver le chemin (Trémaux) | **b** | défi de programme : ✅ Vérifier jusqu'à ce que ça passe | converti : prédiction (combien d'essais du juge passent), puis juge, puis comparaison |
| 8 | Le compteur d'instructions | **c** | graphique du compteur | converti : quelle méthode joue le plus d'instructions, graphique et explications cachés avant |
| 9 | Ta méthode à toi | **c** | mode libre | gardé : pas de juge |

#### Le labo de logique (`robots/labo-logique`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | L'atelier qui grandit | **b** | l'arbre : chaque niveau se vérifie | converti : les niveaux passent par la prédiction avant le juge (jeu.js) |
| 2 | Le plan libre | **c** | plan libre | gardé : pas de juge, donc rien à prédire |
| 4 | Tout débloquer | **c** | tout débloquer | gardé : réglage, pas une question |

#### Avant de bricoler : la sécurité (`robots/securite`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 2 | Une pile, pas la prise | **c** | Lis-moi la barre ; « 153 fois » écrit dans le texte | converti : estimation « combien de fois une pile » (ordres de grandeur), graphique flouté jusqu'au verrou |
| 3 | Pas de court-circuit | **c** | court-circuit en dessin | gardé : un « Montre-moi » montre, sans enjeu à deviner (sécurité) |
| 5 | Le fil qui chauffe | **c** | même appli du court-circuit | gardé : exploration |
| 6 | D'accord ou pas d'accord ? | **a** | jeu d'accord / pas d'accord, une réponse par situation ; l'aide comptait juste | gardé : déjà une réponse par situation ; la réponse rappelle ce que l'enfant a dit, « Montre-moi » ne compte pas |

#### Allumer une LED (`robots/fabriquer-led`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Une petite lampe très économe | **c** | « une pile suffit-elle ? » puis Montre-moi | converti : hypothèse s'allume / pas / grille + parce que (le seuil), banc bloqué jusqu'au verrou |
| 2 | Une LED a un sens | **c** | Retourne la LED, règle écrite avant | gardé : un « Montre-moi » montre la règle |
| 3 | Calculer la résistance | **b** | défi réussi tout seul en essayant les résistances | converti : piles et couleur fixées, courant caché, une seule vérification par défi, le calcul et la boîte expliqués |
| 4 | La fiche de montage | **c** | liste à cocher | gardé : fiche de fabrication |
| 5 | Et après ? | **c** | banc en libre | gardé : exploration après le défi |

#### Fabriquer un électroaimant (`robots/fabriquer-electroaimant`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Ce qu'on va fabriquer | **c** | carnet de mesures | gardé : on note des mesures réelles |
| 2 | La fiche de montage | **c** | liste à cocher | gardé : fiche de fabrication |
| 3 | Expérience 1 : plus de tours | **c** | expérience réelle (plus de tours), exemple de mesure | converti : hypothèse avant l'expérience, comparée au modèle ; la mesure de l'enfant tranche |
| 4 | Expérience 2 : sans le clou | **c** | expérience sans clou, résultat écrit dessous | converti : hypothèse avant, le résultat écrit apparaît après le verrou |
| 5 | Expérience 3 : la boussole | **c** | boussole et pile retournée, résultat écrit dessous | converti : hypothèse avant, le résultat écrit apparaît après le verrou |

#### Le moteur le plus simple du monde (`robots/moteur-simple`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Une pile, un aimant, un fil | **c** | Retourne l'aimant | converti : hypothèse autre sens / pareil / s'arrête + parce que, bouton bloqué jusqu'au verrou |
| 2 | La fiche de montage | **c** | liste à cocher | gardé : fiche de fabrication |
| 3 | Pourquoi le fil tourne-t-il ? | **c** | le dessin animé | gardé : lecture |
| 4 | À toi d'expérimenter | **c** | expériences réelles à faire | gardé : pas de résultat connu à comparer (pile usée, forme du fil) ; à mettre en hypothèse si Clément le veut |

#### Pour aller plus loin (`robots/aller-plus-loin`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 5 | Des engrenages à imprimer | **c** | calculateur d'engrenages, curseurs libres | converti : calcul de l'entraxe (module 2, 10 et 30 dents) avant, curseurs bloqués jusqu'au verrou |


### Créer et raconter (`creer`)

203 pages avec interaction : a = 5, b = 29, c = 169 · revues à la main : 203 · converties : 41

#### Le héros et ce qu'il veut (`creer/histoire-heros`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Qui est le héros ? | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 2 | Un héros n'est pas parfait | **c** | « change le défaut de Plume » (exemple) | gardé : un « Montre-moi » montre |
| 3 | Le but du héros | **c** | « d'autres buts » (exemple) | gardé : un « Montre-moi » montre |
| 4 | Pourquoi il le veut | **c** | fiche personnage libre | gardé : création libre (écrire, dessiner, choisir) : pas de bonne réponse à parier |
| 5 | Ce qui lui fait peur | **c** | fiche personnage libre | gardé : création libre (écrire, dessiner, choisir) : pas de bonne réponse à parier |
| 6 | À toi : ta fiche personnage | **c** | nouvelle fiche à remplir | gardé : création libre (écrire, dessiner, choisir) : pas de bonne réponse à parier |

#### Le problème et le méchant (`creer/histoire-obstacle`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Sans problème, pas d'histoire | **c** | deux petites histoires : laquelle donne envie de lire la suite ? | gardé : une préférence, pas de bonne réponse (les deux choix sont accueillis) |
| 2 | L'antagoniste | **c** | cartes d'obstacles à toucher | gardé : lecture et exploration, sans question |
| 3 | Toutes sortes d'obstacles | **c** | cartes d'obstacles (plusieurs idées par carte) | gardé : lecture et exploration, sans question |
| 4 | Ceux qui aident, ceux qui empêchent | **b** | tri adjuvants / opposants, « ✔ Vérifier » recliquable (« Presque ! Regarde encore ») | converti : tout ranger, puis « 🔒 Je vérifie » une seule fois : chaque carte 👍 ou 🤔 avec le bon camp, noté dans « Tes hypothèses » |
| 5 | Un bon méchant a ses raisons | **c** | Grignot avec ou sans raison | gardé : comparaison de deux versions, sans question |
| 6 | Où et quand ? | **c** | décor : lieu et moment | gardé : création libre (écrire, dessiner, choisir) : pas de bonne réponse à parier |
| 7 | À toi : le problème de ton héros | **c** | le problème de ton héros | gardé : création libre (écrire, dessiner, choisir) : pas de bonne réponse à parier |

#### Le chemin d'une histoire (`creer/histoire-chemin`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 2 | Remets l'histoire dans l'ordre | **b** | frise à remettre dans l'ordre, « Bravo » dès que c'est juste (on pouvait déplacer jusqu'au bravo) | converti : aucun retour pendant le rangement, puis « 🔒 Je vérifie mon ordre » une seule fois : cartes à la bonne place + l'ordre vrai, noté |
| 3 | L'ordre change l'histoire | **c** | ordre libre, le livre commente l'effet | gardé : atelier d'écriture : tous les ordres sont permis |
| 4 | Monter jusqu'au sommet | **c** | ajouter des péripéties, la courbe monte | gardé : simulation libre après la leçon |
| 6 | Le narrateur et le point de vue | **c** | trois points de vue de la même scène | gardé : comparaison à lire |
| 7 | Les dés à histoires | **c** | dés à histoires | gardé : création libre (écrire, dessiner, choisir) : pas de bonne réponse à parier |

#### Rendre une histoire meilleure (`creer/histoire-ameliorer`)

Six paires de BD « première idée / autre façon » à lire et à ouvrir dans l'atelier.

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Une histoire, ça se transforme | **c** | paire de BD avant / après | gardé : lecture : la page explique ce qui a changé, il n'y a pas de pari à faire |
| 2 | Il ne se passe rien | **c** | paire de BD avant / après | gardé : lecture : la page explique ce qui a changé, il n'y a pas de pari à faire |
| 3 | On ne sait pas ce que veut le héros | **c** | paire de BD avant / après | gardé : lecture : la page explique ce qui a changé, il n'y a pas de pari à faire |
| 4 | Montrer plutôt que dire | **c** | paire de BD avant / après | gardé : lecture : la page explique ce qui a changé, il n'y a pas de pari à faire |
| 5 | Des dialogues qui sonnent vrai | **c** | paire de BD avant / après | gardé : lecture : la page explique ce qui a changé, il n'y a pas de pari à faire |
| 6 | Une fin qui vient du héros | **c** | paire de BD avant / après | gardé : lecture : la page explique ce qui a changé, il n'y a pas de pari à faire |
| 7 | Le rythme : aller vite, ralentir | **c** | paire de BD avant / après | gardé : lecture : la page explique ce qui a changé, il n'y a pas de pari à faire |
| 8 | À toi de transformer | **c** | paire de BD avant / après | gardé : lecture : la page explique ce qui a changé, il n'y a pas de pari à faire |

#### Toutes les histoires sont permises (`creer/histoire-libre`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Toutes les histoires sont permises | **c** | galerie d'histoires qui cassent les règles | gardé : lecture et exploration, sans question |
| 2 | Une histoire sans méchant | **c** | histoire sans méchant | gardé : lecture et exploration, sans question |
| 3 | Une histoire à l'envers | **c** | histoire à l'envers (retourner) | gardé : lecture et exploration, sans question |
| 4 | Le héros change d'avis | **c** | le héros change d'avis | gardé : lecture et exploration, sans question |
| 5 | Mon plan d'histoire | **c** | mon plan d'histoire | gardé : création libre (écrire, dessiner, choisir) : pas de bonne réponse à parier |
| 6 | De mon plan à ma BD | **c** | du plan à la BD | gardé : création libre (écrire, dessiner, choisir) : pas de bonne réponse à parier |

#### Du croquis à la fiche (`creer/perso-silhouette`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | D'abord, des croquis | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 2 | Le test de la silhouette | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 3 | Jeu : qui se cache dans l'ombre ? | **b** | jeu des silhouettes : « ✘ Pas celui-là », on retente jusqu'au bon | converti : relier les 3 ombres sans retour, puis « 🔒 Je vérifie mes 3 paires » une fois : ombres en couleurs, 👍/🤔 par paire, noté |
| 4 | Deux personnages trop pareils | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 5 | Rond, carré, triangle | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 6 | Mélanger les formes | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 7 | Ce que disent les couleurs | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 8 | À toi : assemble ton personnage | **c** | atelier de formes + test de la silhouette | gardé : création libre (écrire, dessiner, choisir) : pas de bonne réponse à parier |

#### Ce qu'il veut, ce qui l'en empêche, son défaut (`creer/perso-arc`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Ce qu'il veut | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 2 | Ce qui l'en empêche | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 3 | Son défaut : l'obstacle du dedans | **b** | tri dehors / dedans, « ✔ Vérifier » recliquable | converti : tout trier, puis « 🔒 Je vérifie mon tri » une fois : 👍/🤔 par obstacle avec le bon camp, noté ; « Recommencer le tri » = nouvelle manche |
| 4 | Un personnage qui change | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 5 | Pas obligé de changer | **c** | arc de Noisette | gardé : lecture et exploration, sans question |
| 6 | À toi : la machine à arc | **c** | machine à arc | gardé : création libre (écrire, dessiner, choisir) : pas de bonne réponse à parier |

#### Le montrer plutôt que le dire (`creer/perso-montrer`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Dire ou montrer ? | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 2 | Le visage | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 3 | La posture | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 4 | La façon de parler | **a** | « d'accord » de six façons : une réponse par question, puis « ✔ Oui / ✘ Pas tout à fait » | converti : quiz partagé (mythes/commun.js) : hypothèse compacte verrouillée, indices rappelés, comparaison sans juger |
| 5 | Jeu : devine le sentiment | **a** | devinettes de sentiments : une réponse, « ✘ C'était plutôt… » | converti : même quiz « hypothèse d'abord » ; la comparaison cite la phrase qui l'aurait DIT |
| 6 | À toi : compose la scène | **b** | composer une scène, « 🔍 Est-ce que ça se voit ? » recliquable jusqu'à 3 sur 3 | converti : prévoir d'abord combien des 3 indices montrent le sentiment (0-3), puis le livre compte et compare ; changer la scène = nouvelle prévision |

#### Les amis, le duo et le rival (`creer/perso-duo`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Le héros n'est jamais seul | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 2 | Un duo qui se complète | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 3 | Un contraste qui se voit | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 5 | Jeu : quel compagnon ? | **a** | quel compagnon ? une réponse par question, ✔/✘ | converti : quiz « hypothèse d'abord » (rappel : un duo se complète), comparaison sans juger |
| 6 | À toi : fabrique un duo | **c** | fabrique de duo avec jauge de contraste | gardé : création : la jauge décrit le duo, ce n'est pas un pari |

#### Fabrique ton personnage (`creer/perso-fabrique`)

Atelier de fiche personnage, page par page.

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Ta fiche personnage | **c** | fiche personnage à remplir | gardé : création libre (écrire, dessiner, choisir) : pas de bonne réponse à parier |
| 2 | Qui est-ce ? | **c** | fiche personnage à remplir | gardé : création libre (écrire, dessiner, choisir) : pas de bonne réponse à parier |
| 3 | Son allure | **c** | fiche personnage à remplir | gardé : création libre (écrire, dessiner, choisir) : pas de bonne réponse à parier |
| 4 | Son caractère | **c** | fiche personnage à remplir | gardé : création libre (écrire, dessiner, choisir) : pas de bonne réponse à parier |
| 5 | Au fond de lui | **c** | fiche personnage à remplir | gardé : création libre (écrire, dessiner, choisir) : pas de bonne réponse à parier |
| 6 | Ses amis et son rival | **c** | fiche personnage à remplir | gardé : création libre (écrire, dessiner, choisir) : pas de bonne réponse à parier |
| 7 | Le début de son aventure | **c** | fiche personnage à remplir | gardé : création libre (écrire, dessiner, choisir) : pas de bonne réponse à parier |
| 8 | Son dessin | **c** | fiche personnage à remplir | gardé : création libre (écrire, dessiner, choisir) : pas de bonne réponse à parier |
| 9 | Imprimer et mettre en BD | **c** | fiche personnage à remplir | gardé : création libre (écrire, dessiner, choisir) : pas de bonne réponse à parier |

#### Conte, fable, mythe, légende, épopée (`creer/mythes-familles`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Cinq familles d'histoires | **c** | cartes des familles d'histoires | gardé : lecture et exploration, sans question |
| 2 | Le conte | **c** | cartes des familles d'histoires | gardé : lecture et exploration, sans question |
| 3 | La fable | **c** | cartes des familles d'histoires | gardé : lecture et exploration, sans question |
| 4 | Le mythe | **c** | cartes des familles d'histoires | gardé : lecture et exploration, sans question |
| 5 | La légende | **c** | cartes des familles d'histoires | gardé : lecture et exploration, sans question |
| 6 | L'épopée | **c** | cartes des familles d'histoires | gardé : lecture et exploration, sans question |
| 7 | Quelle famille ? | **a** | quiz des familles : une réponse par question, ✔/✘ | converti : hypothèse compacte verrouillée par question, rappel des cinq familles, « Les spécialistes diraient plutôt… », bilan en hypothèses confirmées |

#### Le voyage du héros (`creer/voyage-heros`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Une seule histoire ? | **c** | frise du voyage (Thésée) | gardé : lecture et exploration, sans question |
| 2 | Le voyage en 8 étapes | **c** | les 8 étapes, Thésée ou Plume | gardé : lecture et exploration, sans question |
| 3 | Et le schéma narratif ? | **c** | lien avec le schéma narratif | gardé : lecture et exploration, sans question |
| 4 | Les archétypes | **c** | cartes des archétypes | gardé : lecture et exploration, sans question |
| 5 | Qui est qui chez Plume ? | **b** | qui est qui chez Plume : icônes recliquables jusqu'au ✔ | converti : une hypothèse par personnage (une icône, verrouillée), comparaison « Vogler y verrait plutôt… », plusieurs rôles acceptés |
| 6 | Ton voyage du héros | **c** | ton voyage du héros → BD | gardé : création libre (écrire, dessiner, choisir) : pas de bonne réponse à parier |

#### Les cartes des contes (`creer/contes-propp`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 3 | Tire les cartes | **c** | tirer les cartes de Propp | gardé : création libre (écrire, dessiner, choisir) : pas de bonne réponse à parier |
| 4 | Les 7 personnages des contes | **c** | les 7 personnages des contes | gardé : lecture et exploration, sans question |
| 5 | Le même conte partout dans le monde | **c** | les Cendrillon du monde | gardé : lecture et exploration, sans question |
| 6 | Des familles de contes | **c** | familles de contes | gardé : lecture et exploration, sans question |

#### Les genres et les grandes intrigues (`creer/genres`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Les genres : des recettes | **c** | cartes des genres | gardé : lecture et exploration, sans question |
| 2 | Merveilleux ou fantastique ? | **c** | même scène merveilleuse ou fantastique | gardé : comparaison à lire |
| 3 | Mélange les genres ! | **c** | mélangeur de genres | gardé : création libre (écrire, dessiner, choisir) : pas de bonne réponse à parier |
| 4 | Les 7 grandes intrigues | **c** | les 7 grandes intrigues | gardé : lecture et exploration, sans question |
| 5 | Quelle intrigue ? | **a** | quelle intrigue ? une réponse par question, ✔/✘ | converti : quiz « hypothèse d'abord » (rappel des moteurs d'intrigue), comparaison sans juger |

#### Pourquoi les mythes ? (`creer/mythes-pourquoi`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Pour expliquer le monde | **c** | cartes des explications | gardé : lecture et exploration, sans question |
| 2 | Des histoires dans le ciel | **c** | montrer l'ourse dans le ciel | gardé : lecture et exploration, sans question |
| 3 | Des leçons dans les histoires | **c** | cartes des leçons (chacun peut en voir une différente) | gardé : pas de bonne réponse |
| 4 | Une légende, ça change | **c** | jeu du téléphone | gardé : démonstration ; une estimation (« combien de mots auront changé ? ») serait possible, pas faite |
| 5 | Invente ton mythe | **c** | invente ton mythe | gardé : création libre (écrire, dessiner, choisir) : pas de bonne réponse à parier |

#### Jardinier ou architecte ? (`creer/methode-jardinier`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Chaque écrivain a sa façon | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 2 | L'architecte prépare tout | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 3 | Le jardinier fait pousser | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 4 | Personne n'est tout l'un ou tout l'autre | **c** | scène jardinier / architecte | gardé : lecture et exploration, sans question |
| 5 | Quel écrivain es-tu ? | **c** | quiz « Quel écrivain es-tu ? » | gardé : un portrait, pas de bonne réponse : chaque réponse place sur l'axe jardinier-architecte |
| 6 | Ni bien ni mal | **c** | ni bien ni mal | gardé : lecture et exploration, sans question |

#### Partir de la fin (`creer/methode-fin`)

Outils d'écriture (fil construit depuis la fin) : la fin choisie est connue d'avance, rien à parier.

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Commencer… par la fin ? | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 2 | Pourquoi partir de la fin ? | **c** | fil depuis la fin | gardé : création libre (écrire, dessiner, choisir) : pas de bonne réponse à parier |
| 3 | Choisis ta fin | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 4 | « Qu'est-ce qui doit s'être passé juste avant ? » | **c** | remonter le fil | gardé : création libre (écrire, dessiner, choisir) : pas de bonne réponse à parier |
| 5 | Relire dans l'ordre | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 6 | Préparer la fin avec des indices | **c** | « Montre-moi la vérification du fil » | gardé : outil d'écriture : il cherche les éléments de TA fin plus tôt dans ton fil |
| 7 | Le coup de théâtre | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 8 | On a le droit de changer de fin | **c** | changer de fin | gardé : création libre (écrire, dessiner, choisir) : pas de bonne réponse à parier |

#### Partir du début et déambuler (`creer/methode-debut`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Écrire pour découvrir | **c** | écrire pour découvrir | gardé : création libre (écrire, dessiner, choisir) : pas de bonne réponse à parier |
| 2 | Une question « Et si… ? » | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 3 | Un personnage et ce qu'il veut | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 4 | Un lieu ou une image | **c** | un lieu ou une image | gardé : création libre (écrire, dessiner, choisir) : pas de bonne réponse à parier |
| 5 | La première scène | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 6 | « Et ensuite ? » et le dé des surprises | **c** | dé des surprises | gardé : tirage créatif |
| 7 | Les pièges du jardinier | **c** | astuces quand on est bloqué | gardé : un « Montre-moi » donne une astuce, pas de question |
| 8 | Le brouillon a le droit d'être raté | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 9 | Réécrire | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |

#### La méthode du flocon (`creer/methode-flocon`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Un flocon qui grandit | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 2 | Les 5 étapes (en version simple) | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 3 | 1️⃣ Une phrase | **c** | une phrase de moins de 15 mots, conseils cochés tout seuls | gardé : écriture : les coches décrivent la phrase de l'enfant, ce n'est pas un pari |
| 4 | 2️⃣ Un paragraphe | **c** | flocon : paragraphe | gardé : création libre (écrire, dessiner, choisir) : pas de bonne réponse à parier |
| 5 | 3️⃣ Les personnages | **c** | flocon : personnages | gardé : création libre (écrire, dessiner, choisir) : pas de bonne réponse à parier |
| 6 | 4️⃣ Tout développer | **c** | flocon : tout développer | gardé : création libre (écrire, dessiner, choisir) : pas de bonne réponse à parier |
| 7 | 5️⃣ Les cartes de scènes | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 8 | Écrire pour de vrai | **c** | écrire pour de vrai | gardé : création libre (écrire, dessiner, choisir) : pas de bonne réponse à parier |

#### Écrire avec des contraintes et à plusieurs (`creer/methode-contraintes`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Une règle qui donne des idées | **c** | menu des ateliers Oulipo | gardé : lecture et exploration, sans question |
| 2 | Le lipogramme | **c** | le lipogramme expliqué (« le e est la lettre la plus utilisée »), puis le défi sans w | converti : estimation d'abord : combien de lettres sur 100 sont des e ? (rappel : 26 lettres ≈ 4 sur 100 chacune) ; puis le compte réel dans les histoires du livre (16), e surlignés |
| 3 | Défi : sans la lettre e | **c** | défi : écrire sans e, lettres interdites surlignées en direct | gardé : écriture créative : le vérificateur montre les lettres, on ne parie pas |
| 4 | Une seule voyelle | **c** | défi : une seule voyelle | gardé : écriture créative |
| 5 | Une histoire, 99 façons | **c** | une histoire, 99 façons | gardé : lecture et exploration, sans question |
| 6 | Le cadavre exquis | **c** | cadavre exquis | gardé : création libre (écrire, dessiner, choisir) : pas de bonne réponse à parier |
| 7 | L'histoire en relais | **c** | histoire en relais | gardé : création libre (écrire, dessiner, choisir) : pas de bonne réponse à parier |
| 8 | Les dés à histoires | **c** | dés à histoires | gardé : création libre (écrire, dessiner, choisir) : pas de bonne réponse à parier |

#### Mélanger les méthodes : mon carnet d'écrivain (`creer/methode-melanger`)

Carnet d'écrivain : tout est création.

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | La plupart des écrivains mélangent | **c** | carnet d'écrivain | gardé : création libre (écrire, dessiner, choisir) : pas de bonne réponse à parier |
| 2 | Fabrique ta recette | **c** | carnet d'écrivain | gardé : création libre (écrire, dessiner, choisir) : pas de bonne réponse à parier |
| 3 | Un carnet d'écrivain | **c** | carnet d'écrivain | gardé : création libre (écrire, dessiner, choisir) : pas de bonne réponse à parier |
| 4 | Les personnages | **c** | carnet d'écrivain | gardé : création libre (écrire, dessiner, choisir) : pas de bonne réponse à parier |
| 5 | Les lieux | **c** | carnet d'écrivain | gardé : création libre (écrire, dessiner, choisir) : pas de bonne réponse à parier |
| 6 | Le plan | **c** | carnet d'écrivain | gardé : création libre (écrire, dessiner, choisir) : pas de bonne réponse à parier |
| 7 | Imprimer et garder | **c** | carnet d'écrivain | gardé : création libre (écrire, dessiner, choisir) : pas de bonne réponse à parier |

#### Comment marche une BD (`creer/bd-lire`)

question() du livre convertie une fois pour toutes les pages à choix.

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Une planche, des cases | **b** | toucher les parties de la planche, « Pas là… essaie encore » | converti : une seule touche par partie : 👍 ou 🤔, la partie est entourée, puis la suivante ; bilan noté |
| 2 | Dans quel ordre lire ? | **b** | toucher les cases dans l'ordre, « Pas encore » jusqu'au bon | converti : numéroter les 6 cases sans retour, puis « 🔒 Je vérifie mon ordre » une fois : bons numéros en rouge, noté ; le « Montre-moi le chemin » montre (manche non notée) |
| 3 | Remets les cases dans l'ordre | **b** | cases mélangées à toucher dans l'ordre, « Pas encore » | converti : même « numéroter puis vérifier une fois » |
| 4 | Le temps caché dans la gouttière | **b** | combien de temps dans la gouttière ? boutons recliquables | converti : question() partagée : une seule carte verrouillée, comparaison (« Ton hypothèse… La réponse… » + le pourquoi), la suite vient même si l'hypothèse ne tient pas |
| 5 | Les bulles | **b** | quelle bulle ? recliquable | converti : question() partagée : une seule carte verrouillée, comparaison (« Ton hypothèse… La réponse… » + le pourquoi), la suite vient même si l'hypothèse ne tient pas |
| 6 | Le récitatif : la voix du narrateur | **b** | récitatif ou bulle ? recliquable | converti : question() partagée : une seule carte verrouillée, comparaison (« Ton hypothèse… La réponse… » + le pourquoi), la suite vient même si l'hypothèse ne tient pas |
| 7 | Les onomatopées : écrire les bruits | **b** | quel bruit ? recliquable | converti : question() partagée : une seule carte verrouillée, comparaison (« Ton hypothèse… La réponse… » + le pourquoi), la suite vient même si l'hypothèse ne tient pas |
| 8 | Les plans : près ou loin ? | **b** | quel plan ? recliquable (caméra libre avant) | converti : question() partagée : une seule carte verrouillée, comparaison (« Ton hypothèse… La réponse… » + le pourquoi), la suite vient même si l'hypothèse ne tient pas ; la caméra reste libre |
| 9 | Les angles : d'en haut, d'en bas | **b** | quel angle ? recliquable | converti : question() partagée : une seule carte verrouillée, comparaison (« Ton hypothèse… La réponse… » + le pourquoi), la suite vient même si l'hypothèse ne tient pas ; le dessin montre l'angle choisi puis le bon |
| 10 | La taille des cases, c'est le temps | **b** | quelle bande se lit vite ? recliquable | converti : question() partagée : une seule carte verrouillée, comparaison (« Ton hypothèse… La réponse… » + le pourquoi), la suite vient même si l'hypothèse ne tient pas |
| 11 | Le hors-champ : ce qu'on ne voit pas | **c** | « Qui parle ? » puis « Montre-moi le hors-champ » | converti : hypothèse (un petit animal ? Tom ? un dragon ?) + parce que (la pointe de la bulle descend), puis la caméra recule |
| 12 | Petit dictionnaire de la BD | **b** | dictionnaire : « Non, essaie un autre mot » | converti : question() partagée : une seule carte verrouillée, comparaison (« Ton hypothèse… La réponse… » + le pourquoi), la suite vient même si l'hypothèse ne tient pas ; bilan en hypothèses confirmées |

#### Raconter en images (`creer/raconter-images`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | D'une histoire écrite à des cases | **c** | « Montre-moi » relier phrases et cases | gardé : un « Montre-moi » montre |
| 2 | Un moment clé par case | **b** | moments clés, « ✔ Vérifier mon découpage » recliquable | converti : découpage = hypothèse, « 🔒 Je vérifie » une fois (phrases figées, moments oubliés en pointillés), « ↺ Refaire » ; noté (pas le « Montre-moi ») |
| 3 | Une case, un instant | **b** | une case ou deux ? recliquable | converti : question() du livre : une seule carte verrouillée, la case montre l'hypothèse puis la comparaison explique (« Ce qui marche le mieux ici… ») |
| 4 | Choisir le plan de chaque case | **c** | plan de chaque case, conseil « ça marche aussi » | gardé : choix d'auteur : tous les plans sont acceptés, le conseil vient après |
| 5 | Montrer l'émotion sur le visage | **b** | quelle émotion ? recliquable | converti : question() du livre : une seule carte verrouillée, la case montre l'hypothèse puis la comparaison explique (« Ce qui marche le mieux ici… ») |
| 6 | Bulle, récitatif ou onomatopée ? | **b** | bulle, récitatif, onomatopée ou rien ? recliquable | converti : question() du livre : une seule carte verrouillée, la case montre l'hypothèse puis la comparaison explique (« Ce qui marche le mieux ici… ») |
| 7 | L'ordre de lecture | **b** | remettre « Le chat de Tom » dans l'ordre, « ✔ Vérifier » recliquable (« 3 sur 5 ») | converti : échanger sans retour, puis « 🔒 Je vérifie mon ordre » une fois : cases mal placées entourées avec leur vraie place, noté ; « ↺ Recommencer » |
| 8 | Le temps passe dans la gouttière | **b** | que s'est-il passé dans la gouttière ? recliquable | converti : question() du livre : une seule carte verrouillée, la case montre l'hypothèse puis la comparaison explique (« Ce qui marche le mieux ici… ») |
| 9 | Une grande case pour le grand moment | **c** | quelle case sera grande | gardé : choix d'auteur, commenté |
| 10 | Mon découpage, puis l'atelier | **c** | mon découpage → atelier | gardé : création libre (écrire, dessiner, choisir) : pas de bonne réponse à parier |

#### L'atelier de bande dessinée (`creer/atelier-bd`)

Mode d'emploi de l'atelier : chaque « Montre-moi » ouvre un outil.

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Ton atelier | **c** | outil de l'atelier | gardé : un « Montre-moi » ouvre l'outil, pas de question |
| 2 | Découper la feuille en cases | **c** | outil de l'atelier | gardé : un « Montre-moi » ouvre l'outil, pas de question |
| 3 | Crayon, feutre, règle et gomme | **c** | outil de l'atelier | gardé : un « Montre-moi » ouvre l'outil, pas de question |
| 4 | Mettre un décor dans une case | **c** | outil de l'atelier | gardé : un « Montre-moi » ouvre l'outil, pas de question |
| 5 | La fabrique de personnages | **c** | outil de l'atelier | gardé : un « Montre-moi » ouvre l'outil, pas de question |
| 6 | Faire parler, penser, crier | **c** | outil de l'atelier | gardé : un « Montre-moi » ouvre l'outil, pas de question |
| 7 | Récitatifs et onomatopées | **c** | outil de l'atelier | gardé : un « Montre-moi » ouvre l'outil, pas de question |
| 8 | Autocollants et images importées | **c** | outil de l'atelier | gardé : un « Montre-moi » ouvre l'outil, pas de question |
| 9 | Choisir, déplacer, calques | **c** | outil de l'atelier | gardé : un « Montre-moi » ouvre l'outil, pas de question |
| 10 | Pages, signature, impression | **c** | outil de l'atelier | gardé : un « Montre-moi » ouvre l'outil, pas de question |

#### C'est moi qui l'ai créé ! (`creer/droit-auteur`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Qu'est-ce qu'une œuvre ? | **c** | cartes œuvre / idée qui se retournent (toucher = voir la réponse) | converti : ligneHypothese (droits/droits.js) : une hypothèse compacte par ligne, verrouillée, « La loi dit : … » + le pourquoi ; « Montre-moi » = h.montrer() |
| 2 | Protégée toute seule, tout de suite | **c** | un trait = déjà protégé | gardé : démonstration : on dessine, le tampon apparaît |
| 3 | Deux familles de droits | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 4 | Les droits moraux | **c** | quatre droits moraux à retourner | gardé : lecture et exploration, sans question |
| 5 | Les droits patrimoniaux | **b** | quel droit pour chaque usage ? boutons recliquables (« Pas tout à fait… ») | converti : ligneHypothese (droits/droits.js) : une hypothèse compacte par ligne, verrouillée, « La loi dit : … » + le pourquoi ; « Montre-moi » = h.montrer() |
| 6 | Toute la vie, et 70 ans après | **c** | frise des auteurs à toucher (Hergé en « Montre-moi ») | converti : hypothèse d'abord : en quelle année Tintin devient libre ? (nombre + parce que), la frise d'Hergé reste cachée jusqu'au verrou |
| 7 | La feuille et l'œuvre | **b** | la feuille et l'œuvre : oui / non recliquables | converti : ligneHypothese (droits/droits.js) : une hypothèse compacte par ligne, verrouillée, « La loi dit : … » + le pourquoi ; « Montre-moi » = h.montrer() |
| 8 | Le © et la marque | **b** | droit d'auteur, marque ou brevet ? « Essaie encore » | converti : ligneHypothese (droits/droits.js) : une hypothèse compacte par ligne, verrouillée, « La loi dit : … » + le pourquoi ; « Montre-moi » = h.montrer() |
| 9 | Signe ton œuvre | **c** | signer son œuvre | gardé : création libre (écrire, dessiner, choisir) : pas de bonne réponse à parier |

#### Ce qu'on peut faire, ce qu'on ne peut pas (`creer/permis-interdit`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | La règle : on demande | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 2 | Ce qui est toujours permis | **c** | cartes de ce qui est toujours permis | gardé : lecture et exploration, sans question |
| 3 | S'inspirer ou copier ? | **b** | s'inspirer, copier ou parodier ? recliquable | converti : ligneHypothese (droits/droits.js) : une hypothèse compacte par ligne, verrouillée, « La loi dit : … » + le pourquoi ; « Montre-moi » = h.montrer() |
| 4 | Les exceptions : à la maison | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 5 | Citer, parodier, apprendre | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 6 | L'atelier de la citation | **c** | atelier de la citation : le verdict changeait à chaque choix | converti : trois choix, puis l'hypothèse « permise ou pas ? » verrouillée avant le verdict ; changer un choix = nouvelle manche |
| 7 | Ce qui n'est jamais permis | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 8 | À toi de juger | **b** | 14 situations, recliquables jusqu'au bon | converti : ligneHypothese (droits/droits.js) : une hypothèse compacte par ligne, verrouillée, « La loi dit : … » + le pourquoi ; « Montre-moi » = h.montrer() ; bilan en hypothèses confirmées |
| 9 | Et sur Internet ? | **c** | toucher l'auteur, la licence, la source (tout clic était juste) | converti : trois questions « où est… ? », une réponse chacune, puis la zone s'allume |

#### Les licences : donner la permission (`creer/licences`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Une permission donnée d'avance | **c** | spectre des licences | gardé : lecture et exploration, sans question |
| 2 | Les quatre briques | **c** | quatre briques | gardé : lecture et exploration, sans question |
| 3 | Les six licences | **c** | tableau des six licences | gardé : lecture et exploration, sans question |
| 4 | CC0 : je donne tout | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 5 | Partager dans les mêmes conditions | **c** | chaîne du partage : on essaie les licences, les refus s'affichent | converti : hypothèse d'abord : Nour peut-elle passer de BY-SA à BY-NC ? + parce que ; les boutons de la chaîne attendent le verrou |
| 6 | Mélanger deux œuvres | **b** | mélangeur de licences : le résultat change à chaque choix | converti : hypothèse BY-SA + BY-NC (possible ? + parce que) avant d'ouvrir le mélangeur ; « Montre-moi » de l'impossible = h.montrer() |
| 7 | Une licence, c'est pour toujours | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 8 | Les logiciels libres | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 9 | Des licences pour de vrai | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |

#### Choisis la licence de ton œuvre (`creer/ma-licence`)

Choisir SA licence : un questionnaire de préférences, sans bonne réponse.

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Avant de choisir | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 2 | Les questions | **c** | questions oui / non vers sa licence | gardé : choix personnel, pas de bonne réponse |
| 3 | Ton badge et ta mention | **c** | badge et mention | gardé : création libre (écrire, dessiner, choisir) : pas de bonne réponse à parier |
| 4 | Tes autocollants | **c** | autocollants | gardé : création libre (écrire, dessiner, choisir) : pas de bonne réponse à parier |
| 5 | Dans ta bande dessinée | **c** | badge dans la BD | gardé : création libre (écrire, dessiner, choisir) : pas de bonne réponse à parier |

