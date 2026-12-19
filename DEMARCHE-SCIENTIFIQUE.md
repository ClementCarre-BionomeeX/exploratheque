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
| Labyrinthes | 170 | 0 | 36 | 134 | 0 | 0 |
| Probabilités : les dés | 94 | 0 | 29 | 65 | 0 | 0 |
| Probabilités : les cartes | 73 | 14 | 59 | 0 | 0 | 0 |
| Atomes | 73 | 3 | 17 | 53 | 73 | 18 |
| Villes et réseaux | 43 | 0 | 22 | 21 | 0 | 0 |
| Le vivant | 165 | 0 | 42 | 123 | 0 | 0 |
| Faire de la science | 114 | 24 | 37 | 53 | 114 | 38 |
| Les robots | 323 | 5 | 122 | 196 | 0 | 0 |
| Créer et raconter | 202 | 0 | 19 | 183 | 0 | 0 |
| **tout le site** | 1257 | 46 | 383 | 828 | 187 | 56 |

### Où on en est

- **Atomes** et **Faire de la science** : relus à la main page par page, conversions faites et testées (voir les statuts).
- **Autres rayons** : classe automatique « (auto) » seulement, à relire puis convertir rayon par rayon, dans l'ordre :
  probabilités, cartes, vivant, villes, labyrinthes, robots, créer.
- Le composant : `commun/hypothese.js` (API en tête du fichier et dans ECRIRE-UN-LIVRE.md), testé par `tests/hypothese.cjs`.

## Par rayon, par livre, par page

### Labyrinthes (`labyrinthes`)

170 pages avec interaction : a = 0, b = 36, c = 134 · revues à la main : 0 · converties : 0

#### Le secret des labyrinthes parfaits (`labyrinthes/secret`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Un labyrinthe parfait | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 2 | Règle 1 : tout est relié | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Règle 2 : pas de boucle | **c** (auto) | « Montre-moi » (1) |  |
| 4 | Le compteur magique | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 5 | Regarde les familles fusionner | **c** (auto) | exploration libre dans l'appli |  |
| 6 | À toi ! | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 7 | Pourquoi cases − 1 ? | **c** (auto) | exploration libre dans l'appli |  |
| 8 | Le secret pour inventer | **c** (auto) | exploration libre dans l'appli |  |

#### L'arbre binaire (`labyrinthes/arbre-binaire`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Une seule règle | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Et au bord ? | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Regarde, pas à pas | **c** (auto) | exploration libre dans l'appli |  |
| 4 | À toi ! | **c** (auto) | exploration libre dans l'appli |  |
| 5 | Chaque case a sa flèche | **c** (auto) | « Montre-moi » (1) |  |
| 7 | Et pas de boucle | **c** (auto) | « Montre-moi » (1) |  |

#### Le serpentin (`labyrinthes/sidewinder`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Ligne par ligne | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Les séries et leurs portes | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Regarde, pas à pas | **c** (auto) | exploration libre dans l'appli |  |
| 4 | À toi ! | **c** (auto) | exploration libre dans l'appli |  |
| 5 | Un territoire qui grandit par une seule porte | **c** (auto) | « Montre-moi » (1) |  |
| 6 | Le compteur tombe juste | **c** (auto) | « Montre-moi » (2) |  |

#### La promenade au hasard (`labyrinthes/aldous-broder`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Une promenade au hasard | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Regarde, pas à pas | **c** (auto) | exploration libre dans l'appli |  |
| 4 | À toi ! | **c** (auto) | exploration libre dans l'appli |  |
| 5 | Une seule porte par case nouvelle | **c** (auto) | « Montre-moi » (2) |  |

#### Le fil d'Ariane (`labyrinthes/backtracker`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Le fil d'Ariane | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Le fil, c'est une pile | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Regarde, pas à pas | **c** (auto) | exploration libre dans l'appli |  |
| 4 | À toi ! | **c** (auto) | exploration libre dans l'appli |  |
| 5 | Le territoire grandit par une seule porte | **c** (auto) | « Montre-moi » (1) |  |
| 6 | Personne n'est oublié | **c** (auto) | « Montre-moi » (1) |  |

#### Chasse et tue (`labyrinthes/chasse-et-tue`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Avancer… puis chasser | **c** (auto) | « Montre-moi » (1) |  |
| 2 | La chasse | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 3 | Regarde, pas à pas | **c** (auto) | exploration libre dans l'appli |  |
| 4 | À toi ! | **c** (auto) | exploration libre dans l'appli |  |
| 6 | La chasse n'oublie personne | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |

#### La tache qui pousse (`labyrinthes/prim`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Une tache d'encre | **c** (auto) | « Montre-moi » (1) |  |
| 2 | La liste « à visiter » | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Regarde, pas à pas | **c** (auto) | exploration libre dans l'appli |  |
| 4 | À toi ! | **c** (auto) | exploration libre dans l'appli |  |
| 5 | Une seule porte à chaque fois | **c** (auto) | « Montre-moi » (2) |  |

#### Les familles qui fusionnent (`labyrinthes/kruskal`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Chaque case, sa famille | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Même couleur ? On garde le mur | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Regarde, pas à pas | **c** (auto) | exploration libre dans l'appli |  |
| 4 | À toi ! | **c** (auto) | exploration libre dans l'appli |  |
| 5 | Jamais deux portes dans la même famille | **c** (auto) | « Montre-moi » (1) |  |
| 7 | Aller plus vite ? | **c** (auto) | « Montre-moi » (4) |  |

#### Le promeneur qui efface ses boucles (`labyrinthes/wilson`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Un promeneur cherche le labyrinthe | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Effacer les boucles | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Regarde, pas à pas | **c** (auto) | exploration libre dans l'appli |  |
| 4 | À toi ! | **c** (auto) | exploration libre dans l'appli |  |
| 5 | Un seul chemin pour entrer | **c** (auto) | « Montre-moi » (1) |  |
| 6 | Le promeneur finit toujours par arriver | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |

#### Ligne par ligne (`labyrinthes/eller`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Une ligne à la fois | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Deux règles qui sauvent tout | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Regarde, pas à pas | **c** (auto) | exploration libre dans l'appli |  |
| 4 | À toi ! | **c** (auto) | exploration libre dans l'appli |  |
| 6 | Aucune famille abandonnée | **c** (auto) | « Montre-moi » (1) |  |

#### La division (`labyrinthes/division`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | À l'envers : on ajoute des murs | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Un mur, une porte | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Regarde, pas à pas | **c** (auto) | exploration libre dans l'appli |  |
| 4 | À toi ! | **c** (auto) | exploration libre dans l'appli |  |
| 5 | Deux moitiés, une seule porte | **c** (auto) | « Montre-moi » (2) |  |
| 6 | Le compteur descend pile au bon endroit | **c** (auto) | « Montre-moi » (1) |  |

#### Le labyrinthe qui pousse tout seul (`labyrinthes/automate`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Un labyrinthe qui pousse | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Deux sortes de grilles | **c** (auto) | « Montre-moi » (1) |  |
| 4 | Génération par génération | **c** (auto) | exploration libre dans l'appli |  |
| 5 | Le verdict : aucune garantie | **c** (auto) | « Montre-moi » (3) |  |
| 6 | Change la règle | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 7 | 1) Le cadre | **c** (auto) | « Montre-moi » (1) |  |
| 8 | 2) Relier les couloirs | **c** (auto) | « Montre-moi » (1) |  |
| 9 | 3) La tresse | **c** (auto) | « Montre-moi » (2) |  |
| 10 | 4) Le chemin | **c** (auto) | « Montre-moi » (1) |  |
| 11 | Personne ne regarde tout le labyrinthe | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 12 | Pourquoi les autres méthodes n'ont pas besoin de réparations | **c** (auto) | « Montre-moi » (1) |  |

#### La courbe de Hilbert (`labyrinthes/hilbert`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Un couloir qui passe partout | **c** (auto) | « Montre-moi » (1) |  |
| 2 | La recette : quatre copies | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Pourquoi tourner les copies ? | **c** (auto) | « Montre-moi » (1) |  |
| 4 | Regarde, pas à pas | **c** (auto) | exploration libre dans l'appli |  |
| 5 | Trace-la toi-même | **c** (auto) | exploration libre dans l'appli |  |
| 6 | Chaque case, une seule fois | **c** (auto) | « Montre-moi » (1) |  |
| 7 | Et pour une grille 6 × 6 ? | **c** (auto) | « Montre-moi » (1) |  |

#### Le labyrinthe fractal (`labyrinthes/fractal`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Un labyrinthe dans chaque case | **c** (auto) | « Montre-moi » (1) |  |
| 2 | La recette | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Encore plus loin | **c** (auto) | exploration libre dans l'appli |  |
| 4 | Regarde, pas à pas | **c** (auto) | exploration libre dans l'appli |  |
| 5 | Fabrique ton labyrinthe fractal | **c** (auto) | exploration libre dans l'appli |  |
| 6 | Pourquoi il reste parfait | **c** (auto) | « Montre-moi » (1) |  |
| 7 | Et avec deux portes ? | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |

#### Le labyrinthe tressé (`labyrinthes/tresse`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Des culs-de-sac partout | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Tresser : ouvrir les culs-de-sac | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Ce n'est plus un labyrinthe parfait | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 4 | Regarde, pas à pas | **c** (auto) | exploration libre dans l'appli |  |
| 5 | À toi de tresser | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 6 | Toujours relié, jamais parfait | **c** (auto) | « Montre-moi » (1) |  |
| 7 | Pourquoi c'est plus difficile | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |

#### Le labyrinthe à un seul chemin (`labyrinthes/unicursal`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Un labyrinthe sans aucun choix | **c** (auto) | « Montre-moi » (1) |  |
| 2 | L'idée : la main sur le mur | **c** (auto) | « Montre-moi » (1) |  |
| 3 | La recette des 4 petites cases | **c** (auto) | « Montre-moi » (1) |  |
| 4 | Regarde, pas à pas | **c** (auto) | exploration libre dans l'appli |  |
| 5 | Double ce labyrinthe | **c** (auto) | exploration libre dans l'appli |  |
| 6 | Jamais de carrefour | **c** (auto) | « Montre-moi » (1) |  |
| 7 | Une seule boucle, grâce au parfait | **c** (auto) | « Montre-moi » (1) |  |

#### Un seul chemin (`labyrinthes/un-seul-chemin`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Trouver la sortie | **c** (auto) | « Montre-moi » (2) |  |
| 2 | Un seul chemin | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Le chemin, pas à pas | **c** (auto) | exploration libre dans l'appli |  |
| 4 | Trace le chemin | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 5 | Le même chemin pour tout le monde | **c** (auto) | « Montre-moi » (1) |  |

#### La main sur le mur (`labyrinthes/main-sur-le-mur`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | La règle de la main droite | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 2 | Pas à pas | **c** (auto) | exploration libre dans l'appli |  |
| 3 | À toi, main droite | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 4 | Le tour de la haie | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 5 | Quand ça rate | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 6 | Un cap et un compteur | **c** (auto) | « Montre-moi » (2) |  |
| 7 | Le Pledge pas à pas | **c** (auto) | exploration libre dans l'appli |  |
| 8 | Pourquoi le compteur ? | **c** (auto) | « Montre-moi » (1) |  |

#### La craie de Trémaux (`labyrinthes/tremaux`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Des traits de craie | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Pas à pas | **c** (auto) | exploration libre dans l'appli |  |
| 3 | À toi, avec la craie | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 4 | Pourquoi ça marche partout | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |

#### Boucher les culs-de-sac (`labyrinthes/culs-de-sac`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Un cul-de-sac ne mène nulle part | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Tout d'un seul coup | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Pas à pas | **c** (auto) | exploration libre dans l'appli |  |
| 4 | À toi de boucher | **c** (auto) | exploration libre dans l'appli |  |
| 5 | Pourquoi il ne reste que le chemin | **c** (auto) | « Montre-moi » (1) |  |

#### Le fil et l'onde (`labyrinthes/profondeur-largeur`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | En profondeur : le fil | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 2 | En largeur : l'onde | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Le fil, pas à pas | **c** (auto) | exploration libre dans l'appli |  |
| 4 | L'onde, pas à pas | **c** (auto) | exploration libre dans l'appli |  |
| 5 | Sois l'onde | **c** (auto) | exploration libre dans l'appli |  |
| 6 | Le plus court chemin | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 7 | L'onde des deux côtés | **c** (auto) | « Montre-moi » (2) |  |
| 8 | Les deux ondes, pas à pas | **c** (auto) | exploration libre dans l'appli |  |

#### A*, l'onde avec une boussole (`labyrinthes/a-etoile`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | La boussole | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Le score | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 3 | Pas à pas | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 4 | Choisis la prochaine case | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 5 | Moins de cases que l'onde | **c** (auto) | « Montre-moi » (4) |  |
| 6 | Ne jamais exagérer | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 7 | Le glouton pressé | **c** (auto) | « Montre-moi » (2) |  |

#### La course des chercheurs (`labyrinthes/course`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Sur la ligne de départ | **c** (auto) | exploration libre dans l'appli |  |
| 2 | À l'aveugle | **c** (auto) | exploration libre dans l'appli |  |
| 3 | Lancer 200 fois | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 4 | Selon la fabrication | **c** (auto) | « Montre-moi » (1) |  |
| 5 | Alors, qui gagne ? | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |

#### Atelier libre (`labyrinthes/atelier-libre`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Ton atelier | **c** (auto) | exploration libre dans l'appli |  |
| 2 | Invente ta méthode | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |

#### Atelier à blocs (`labyrinthes/atelier-blocs`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Un programme, c'est une recette | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Le pion | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Les murs et les marques | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 4 | Le hasard | **c** (auto) | « Montre-moi » (1) |  |
| 5 | Si, tant que, pour chaque | **c** (auto) | « Montre-moi » (2) |  |
| 6 | La mémoire : la pile et la liste | **c** (auto) | « Montre-moi » (1) |  |
| 7 | Lecture, vitesse et juge | **c** (auto) | « Montre-moi » (1) |  |
| 8 | Les méthodes en blocs | **b** (auto) | question à choix en boutons du texte (methode) : on peut tout cliquer |  |
| 9 | Tout d'un seul coup | **c** (auto) | « Montre-moi » (2) |  |
| 10 | Quand on ne peut pas tout faire d'un coup | **c** (auto) | « Montre-moi » (3) |  |
| 11 | Les familles, en différence | **c** (auto) | « Montre-moi » (3) |  |
| 12 | Plus vite… mais pas pareil | **c** (auto) | « Montre-moi » (1) |  |
| 13 | Défi 1 : jamais vers l'ouest | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 14 | Défi 2 : 5 blocs au plus | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 15 | Défi 3 : répare ce programme | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 16 | Le pion souris | **c** (auto) | « Montre-moi » (1) |  |
| 17 | La main sur le mur, en blocs | **c** (auto) | « Montre-moi » (3) |  |
| 18 | Le piège de l'île | **c** (auto) | « Montre-moi » (1) |  |
| 19 | Pledge : compter ses virages | **c** (auto) | « Montre-moi » (1) |  |
| 20 | Trémaux : la craie | **c** (auto) | « Montre-moi » (1) |  |
| 21 | Défi souris 1 : 5 blocs au plus | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 22 | Défi souris 2 : le labyrinthe tressé | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 23 | La vue d'en haut : A* | **c** (auto) | « Montre-moi » (2) |  |
| 24 | Défi souris 3 : pas un pas de trop | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |


### Probabilités : les dés (`probabilites`)

94 pages avec interaction : a = 0, b = 29, c = 65 · revues à la main : 0 · converties : 0

#### Fractions et pourcentages (`probabilites/fractions`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | « 1 chance sur 6 » | **c** (auto) | « Montre-moi » (3) |  |
| 2 | Une part d'un tout | **c** (auto) | « Montre-moi » (2) |  |
| 3 | Découpe toi-même | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 4 | 2 sur 12 = 1 sur 6 | **c** (auto) | « Montre-moi » (2) |  |
| 5 | Simplifier | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 6 | Quelle part est la plus grosse ? | **c** (auto) | « Montre-moi » (2) |  |
| 7 | Quel pari est meilleur ? | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 8 | Pour cent = sur 100 | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 9 | Colorie un pourcentage | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 10 | Quand ça ne tombe pas juste | **c** (auto) | « Montre-moi » (3) |  |
| 11 | Le nombre à virgule | **c** (auto) | « Montre-moi » (3) |  |
| 12 | Trouve les trios | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 13 | Les % des autres livres | **b** (auto) | question à choix en boutons du texte (citation) : on peut tout cliquer |  |

#### La somme de deux dés (`probabilites/somme-deux-des`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Deux dés, une somme | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Comment lire le graphique | **c** (auto) | « Montre-moi » (4) |  |
| 3 | Toutes les façons de tomber | **c** (auto) | « Montre-moi » (3) |  |
| 4 | Compter les chances | **c** (auto) | exploration libre dans l'appli |  |
| 5 | Un lancer, c'est imprévisible | **c** (auto) | « Montre-moi » (1) |  |
| 6 | Beaucoup de lancers, c'est prévisible | **c** (auto) | « Montre-moi » (1) |  |
| 7 | Quatre courses en même temps | **c** (auto) | « Montre-moi » (2) |  |
| 8 | Un D4 et un D6 | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 9 | Deux dés pareils : un toit pointu | **c** (auto) | « Montre-moi » (2) |  |
| 10 | Ce qu'on a appris | **c** (auto) | exploration libre dans l'appli |  |

#### Faire au moins… (`probabilites/au-moins`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Que veut dire « au moins » ? | **c** (auto) | « Montre-moi » (1) |  |
| 2 | L'escalier des chances | **b** (auto) | question à choix en boutons du texte (s6) : on peut tout cliquer |  |
| 3 | Avec un D20 | **b** (auto) | question à choix en boutons du texte (parier15) : on peut tout cliquer |  |
| 4 | Avec deux dés | **b** (auto) | question à choix en boutons du texte (parier8) : on peut tout cliquer |  |
| 5 | Le truc du contraire | **c** (auto) | « Montre-moi » (1) |  |
| 6 | Vérifier avec des lancers | **c** (auto) | « Montre-moi » (1) |  |
| 7 | Un D20 ou deux D6 ? | **b** (auto) | question à choix en boutons du texte (choix10) : on peut tout cliquer |  |
| 8 | Ce qu'on a appris | **c** (auto) | exploration libre dans l'appli |  |

#### Le meilleur de deux dés (`probabilites/meilleur-de-deux`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Garder le meilleur | **c** (auto) | « Montre-moi » (1) |  |
| 2 | La grille du meilleur | **c** (auto) | « Montre-moi » (2) |  |
| 3 | Avantage au D20 | **c** (auto) | « Montre-moi » (2) |  |
| 4 | Le désavantage | **c** (auto) | « Montre-moi » (1) |  |
| 5 | L'astuce du rectangle | **c** (auto) | « Montre-moi » (1) |  |
| 6 | Vérifier avec des lancers | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 7 | Ce qu'on a appris | **c** (auto) | exploration libre dans l'appli |  |

#### Combien de lancers pour un 6 ? (`probabilites/attendre-le-6`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Combien de lancers ? | **b** (auto) | question à choix en boutons du texte (parierMoyenne) : on peut tout cliquer |  |
| 2 | Jouer quelques parties | **c** (auto) | exploration libre dans l'appli |  |
| 3 | La chance de chaque partie | **c** (auto) | « Montre-moi » (1) |  |
| 4 | Le dé n'a pas de mémoire | **c** (auto) | exploration libre dans l'appli |  |
| 5 | La moyenne se rapproche | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 6 | Avec d'autres dés | **c** (auto) | « Montre-moi » (2) |  |
| 7 | Ce qu'on a appris | **c** (auto) | exploration libre dans l'appli |  |

#### Le livre des classiques (`probabilites/classiques`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Deux façons de tirer un nombre | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Faire 18 | **b** (auto) | question à choix en boutons du texte (parier) : on peut tout cliquer |  |
| 3 | Les bords et le milieu | **c** (auto) | « Montre-moi » (2) |  |
| 4 | Plus de dés, plus au milieu | **c** (auto) | « Montre-moi » (1) |  |
| 5 | 4D6 sans le plus petit | **c** (auto) | « Montre-moi » (1) |  |
| 6 | Avantage et désavantage | **c** (auto) | « Montre-moi » (1) |  |
| 7 | Un D100 avec deux D10 | **c** (auto) | « Montre-moi » (1) |  |
| 8 | Un D6, ou deux D3 ? | **c** (auto) | « Montre-moi » (1) |  |
| 9 | Ce qu'on a appris | **c** (auto) | exploration libre dans l'appli |  |

#### Les dés qui tournent en rond (`probabilites/non-transitifs`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Trois dés bizarres | **b** (auto) | question à choix en boutons du texte (meilleur) : on peut tout cliquer |  |
| 2 | Un duel | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Ça tourne en rond | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 4 | Un duel ou mille duels | **c** (auto) | « Montre-moi » (2) |  |
| 5 | La moyenne ne dit pas tout | **c** (auto) | exploration libre dans l'appli |  |
| 6 | Les quatre dés d'Efron | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 7 | Ce qu'on a appris | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |

#### La forme des dés (`probabilites/forme-des`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Qu'est-ce qu'un dé juste ? | **c** (auto) | « Montre-moi » (2) |  |
| 2 | Les dés qu'on connaît | **c** (auto) | « Montre-moi » (3) |  |
| 3 | Les dés parfaits | **c** (auto) | « Montre-moi » (1) |  |
| 4 | Plier autour d'un coin | **c** (auto) | « Montre-moi » (5) |  |
| 5 | Pourquoi pas un sixième ? | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 6 | Le compte d'Euler | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 7 | Les doubles pyramides | **c** (auto) | « Montre-moi » (2) |  |
| 8 | Le D10, un trapézoèdre | **c** (auto) | « Montre-moi » (2) |  |
| 9 | Face en haut, ou pas ? | **c** (auto) | « Montre-moi » (3) |  |
| 10 | Juste en théorie, pas en pratique | **c** (auto) | « Montre-moi » (2) |  |
| 11 | Le D30, et le D2 | **c** (auto) | « Montre-moi » (1) |  |
| 12 | Des faces qui ne comptent pas | **c** (auto) | « Montre-moi » (2) |  |
| 13 | Les dés imprimés à la maison | **c** (auto) | « Montre-moi » (2) |  |
| 14 | Pourquoi lire l'arête du haut ? | **c** (auto) | « Montre-moi » (3) |  |
| 15 | Vérifier : chaque face 1 fois sur N | **c** (auto) | « Montre-moi » (2) |  |
| 16 | À retenir | **c** (auto) | exploration libre dans l'appli |  |

#### Atelier à blocs des dés (`probabilites/atelier-blocs`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | L'atelier | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Les dés | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Je prends… | **b** (auto) | question à choix en boutons du texte (charger) : on peut tout cliquer |  |
| 4 | J'ajoute, j'enlève | **c** (auto) | « Montre-moi » (2) |  |
| 5 | Garder les meilleurs | **c** (auto) | « Montre-moi » (2) |  |
| 6 | Compter les 6, les doubles | **c** (auto) | « Montre-moi » (2) |  |
| 7 | Si… alors… sinon | **c** (auto) | « Montre-moi » (2) |  |
| 8 | Et, ou : deux questions | **c** (auto) | « Montre-moi » (2) |  |
| 9 | Relancer | **c** (auto) | « Montre-moi » (2) |  |
| 10 | Le tableau des cas | **c** (auto) | « Montre-moi » (2) |  |
| 11 | Deux règles face à face | **c** (auto) | « Montre-moi » (1) |  |
| 12 | Défi : le 7 avec trois dés | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 13 | Défi : mieux que 3D6 | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 14 | Défi : un D12 avec deux D6 | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 15 | Défi : battre 3D6 en duel | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 16 | Défi : le 6 une fois sur deux | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 17 | Ouvrir un classique | **b** (auto) | question à choix en boutons du texte (recette) : on peut tout cliquer |  |


### Probabilités : les cartes (`cartes`)

73 pages avec interaction : a = 14, b = 59, c = 0 · revues à la main : 0 · converties : 0

#### Compter les chances (`cartes/compter`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Un paquet de 52 cartes | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 2 | Tirer une carte au hasard | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 3 | Compter les chances | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 4 | Simplifier la fraction | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 5 | Le pourcentage | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 6 | À toi de choisir | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 7 | Fabrique une chance | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 8 | Parie d'abord ! | **a?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 9 | La simulation vérifie | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 10 | À retenir | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |

#### Et, ou, sauf (`cartes/et-ou-sauf`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Deux conditions | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 2 | ET : les deux à la fois | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 3 | OU : l'un, l'autre, ou les deux | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 4 | Le piège du double compte | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 5 | La règle du OU | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 6 | Quand il n'y a pas de piège | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 7 | SAUF : le contraire | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 8 | Le laboratoire | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 9 | Calcule avant de voir | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 10 | Parie : cœur OU figure | **a?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 11 | La simulation tranche | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 12 | À retenir | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |

#### Je sais déjà quelque chose (`cartes/je-sais-deja`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Une carte cachée | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 2 | On grise ce qui est impossible | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 3 | Le nouveau total | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 4 | Un indice qui ne sert à rien | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 5 | Impossible ou certain | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 6 | Le labo des indices | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 7 | Devine la carte | **a?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 8 | Parie : roi ou cœur ? | **a?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 9 | Simuler un indice | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 10 | À retenir | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |

#### Deux cartes de suite (`cartes/deux-cartes`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Deux cartes l'une après l'autre | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 2 | Avec remise | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 3 | Sans remise | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 4 | L'arbre des chances | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 5 | On multiplie le long des branches | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 6 | Avec remise, l'arbre change | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 7 | Toutes les feuilles ensemble | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 8 | Fais pousser ton arbre | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 9 | Exactement un as | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 10 | Parie : avec ou sans remise ? | **a?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 11 | Simuler un événement rare | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 12 | À retenir | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |

#### Combien de façons ? (`cartes/combien-de-facons`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Ranger trois cartes | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 2 | Le truc des cases | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 3 | Une carte de plus | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 4 | Le point d'exclamation | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 5 | Et pour une paire de cartes ? | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 6 | La machine à factorielles | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 7 | 52 ! en entier | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 8 | Parie : ton mélange est-il unique ? | **a?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 9 | Retrouver l'ordre de départ | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 10 | À retenir | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |

#### Est-ce un jeu juste ? (`cartes/jeu-juste`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Le stand du forain | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 2 | Quelques parties | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 3 | La partie parfaite | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 4 | Rendre le jeu juste | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 5 | Plusieurs prix | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 6 | Invente un jeu juste | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 7 | Parie : la proposition du forain | **a?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 8 | Mille parties au stand | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 9 | À retenir | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |

#### Les pièges du hasard (`cartes/pieges`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Piège n° 1 : parie ! | **a?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 2 | Compte les faces | **a?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 3 | La simulation tranche | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 4 | Piège n° 2 : garder ou changer ? | **a?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 5 | Compte les cas | **a?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 6 | La simulation tranche | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 7 | Piège n° 3 : parie ! | **a?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 8 | Compte les paires | **a?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 9 | Essaie et simule | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 10 | À retenir | **a?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |


### Atomes (`atomes`)

Relu à la main le 19/12. « C'est quoi, un atome ? » repris après la fusion de frise-atome.

73 pages avec interaction : a = 3, b = 17, c = 53 · revues à la main : 73 · converties : 18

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
| 10 | Les neutrons : même élément, autre poids | **c** | « Montre-moi » carbone / fer / plomb : les règles des neutrons | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 11 | Trois défis | **a** | hypothèse des neutrons : règle + nombre, verrouillés, puis le graphique de la nature (frise-atome) | gardé : déjà la démarche ; maintenant notée dans « Tes hypothèses » |
| 12 | Les électrons se rangent en couches | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 13 | Les électrons du dehors | **b** | trois défis du constructeur | gardé : on construit un atome demandé : le résultat est vérifié, et les règles viennent d'être montrées ; à convertir en « prédis d'abord » si Clément le veut |
| 14 | Une couche pleine : tranquille | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 15 | Partager pour compléter | **c** | électrons du dehors | gardé : exploration après la règle |
| 16 | Le jeu : qui se tient la main ? | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 17 | Le silicium : 4 mains, comme le carbone | **c** | partager des électrons | gardé : exploration |
| 18 | Donner au lieu de partager | **b** | jeu « qui se tient la main » par niveaux | gardé : à convertir (prédire le nombre de mains avant d'assembler) |
| 19 | Un modèle utile | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |
| 20 | Ce qu'on a appris | **c** | « Montre-moi » qui montre, sans question | gardé : un « Montre-moi » montre, il ne pose pas de question |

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

43 pages avec interaction : a = 0, b = 22, c = 21 · revues à la main : 0 · converties : 0

#### Relier toutes les villes (`villes/relier`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 2 | Règle 1 : tout est relié | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Règle 2 : pas de boucle | **c** (auto) | « Montre-moi » (1) |  |
| 4 | À toi : le moins de fils | **c** (auto) | exploration libre dans l'appli |  |
| 5 | Parie : et pour 10 villes ? | **b** (auto) | question à choix en boutons du texte (parier) : on peut tout cliquer |  |
| 6 | Pas à pas : les familles fusionnent | **c** (auto) | exploration libre dans l'appli |  |

#### Le moins de fil possible (`villes/moins-de-fil`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Mesurer un fil | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 2 | Bonus : le truc des carrés | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 3 | À toi : le réseau le plus court | **c** (auto) | exploration libre dans l'appli |  |
| 4 | Les familles qui fusionnent | **c** (auto) | exploration libre dans l'appli |  |
| 5 | La tache qui pousse | **c** (auto) | exploration libre dans l'appli |  |
| 6 | Deux méthodes, un seul total | **c** (auto) | « Montre-moi » (1) |  |
| 7 | Le truc de l'échange | **c** (auto) | « Montre-moi » (1) |  |

#### Le réseau qui résiste à une panne (`villes/panne`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 2 | Une boucle, c'est un chemin de secours | **c** (auto) | « Montre-moi » (2) |  |
| 3 | Les points faibles | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 4 | Défi : résister à n'importe quelle coupure | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 5 | Une méthode simple | **c** (auto) | exploration libre dans l'appli |  |
| 6 | Simple, mais pas parfaite | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 7 | Variante : une ville en panne | **c** (auto) | exploration libre dans l'appli |  |
| 8 | Quand un fil est-il dangereux ? | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |

#### Le chemin le plus court (`villes/chemin-court`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Un réseau de routes | **c** (auto) | exploration libre dans l'appli |  |
| 2 | Essayer tous les chemins ? | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 3 | L'onde, pas à pas | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 4 | À toi d'être l'onde | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 5 | La première fois est la bonne | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 6 | Bonus : l'onde dans ton GPS | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |

#### Le grand tour (`villes/grand-tour`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | La tournée du facteur | **c** (auto) | exploration libre dans l'appli |  |
| 2 | Combien de tours ? | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Une idée simple : le plus proche voisin | **c** (auto) | exploration libre dans l'appli |  |
| 4 | Quand le voisin se trompe | **c** (auto) | « Montre-moi » (2) |  |
| 5 | Défi : bats le plus proche voisin | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 6 | Un grand mystère des maths | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 7 | L'astuce : décroiser | **c** (auto) | « Montre-moi » (1) |  |

#### Le carrefour qui raccourcit (`villes/carrefour`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 2 | Fais glisser le carrefour | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 3 | Le meilleur carrefour | **c** (auto) | « Montre-moi » (1) |  |
| 5 | Défi : quatre villes en carré | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 7 | Bonus : et avec beaucoup de villes ? | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |

#### Tracer sans lever le crayon (`villes/sans-lever`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Les sept ponts de Königsberg | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 3 | La règle d'Euler | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 4 | Parie, puis essaie | **b** (auto) | question à choix en boutons du texte (carte, parier) : on peut tout cliquer |  |
| 5 | Pourquoi deux points impairs au plus ? | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 6 | Jamais un seul point impair | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |

#### Atelier des villes (`villes/atelier`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Fabrique ta carte | **c** (auto) | exploration libre dans l'appli |  |
| 2 | Les méthodes, sur ta carte | **c** (auto) | exploration libre dans l'appli |  |


### Le vivant (`vivant`)

165 pages avec interaction : a = 0, b = 42, c = 123 · revues à la main : 0 · converties : 0

#### L'arbre du vivant (`vivant/arbre-du-vivant`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 2 | Toucher deux espèces | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 3 | Les trois grandes branches | **c** (auto) | « Montre-moi » (1) |  |
| 4 | Surprise n° 1 : le champignon | **c** (auto) | « Montre-moi » (1) |  |
| 5 | Surprise n° 2 : la baudroie | **c** (auto) | « Montre-moi » (1) |  |
| 6 | Surprise n° 3 : le calmar | **c** (auto) | « Montre-moi » (1) |  |
| 7 | À toi de deviner | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 8 | Comment on fabrique un arbre ? | **c** (auto) | exploration libre dans l'appli |  |
| 9 | Lire le tableau | **c** (auto) | « Montre-moi » (1) |  |
| 10 | À toi de construire ! | **c** (auto) | « Montre-moi » (1) |  |
| 11 | Et si on se trompe ? | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |

#### Les fiches des espèces (`vivant/fiches-especes`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Une fiche par être vivant | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Les quatre familles de fiches | **c** (auto) | « Montre-moi » (4) |  |
| 3 | Chercher une espèce | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 4 | Les records | **c** (auto) | « Montre-moi » (2) |  |

#### Le duel des espèces (`vivant/duel-especes`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | La règle du duel | **c** (auto) | exploration libre dans l'appli |  |
| 2 | Astuces | **c** (auto) | exploration libre dans l'appli |  |
| 3 | Imprimer les cartes | **c** (auto) | exploration libre dans l'appli |  |

#### Qui suis-je ? (vivant) (`vivant/qui-suis-je-vivant`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Le jeu | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Par planche | **b** (auto) | question à choix en boutons du texte (nouvelle) : on peut tout cliquer |  |
| 3 | Un exemple | **c** (auto) | « Montre-moi » (2) |  |

#### De la spore au calmar géant (`vivant/zoom-tailles`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Un zoom pas comme les autres | **c** (auto) | exploration libre dans l'appli |  |
| 2 | Les plus petits : bactéries | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Spores et levures | **c** (auto) | « Montre-moi » (1) |  |
| 4 | L'épaisseur d'un cheveu | **c** (auto) | « Montre-moi » (1) |  |
| 5 | Les petites bêtes | **c** (auto) | « Montre-moi » (1) |  |
| 6 | Les scarabées | **c** (auto) | « Montre-moi » (1) |  |
| 7 | Les géants des insectes | **c** (auto) | « Montre-moi » (1) |  |
| 8 | À ta taille | **c** (auto) | « Montre-moi » (1) |  |
| 9 | Les géants de la mer | **c** (auto) | « Montre-moi » (1) |  |
| 10 | Les plus hauts | **c** (auto) | « Montre-moi » (1) |  |
| 11 | Bonus : le champignon géant | **c** (auto) | « Montre-moi » (1) |  |
| 12 | Défi : des spores en file | **b** (auto) | question à choix en boutons du texte (aller) : on peut tout cliquer |  |

#### La grande descente (`vivant/descente`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Une colonne de 11 km | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 2 | La lumière s'éteint, couleur par couleur | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 3 | Cinq étages | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 4 | Le froid | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 5 | Le poids de l'eau | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 6 | Au fond : plus d'une tonne sur un ongle | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 7 | Chacun son étage | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 8 | Les plongeurs qui respirent de l'air | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 9 | Jusqu'au fond | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 10 | Ce qu'il faut retenir | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |

#### Rouge dans le noir (`vivant/couleurs-abysses`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Un arc-en-ciel caché | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 2 | L'eau avale les couleurs | **c** (auto) | « Montre-moi » (2) |  |
| 3 | Un poisson rouge dans le bleu | **c** (auto) | « Montre-moi » (1) |  |
| 4 | Rouge ou noir : deux façons de disparaître | **c** (auto) | « Montre-moi » (2) |  |
| 5 | Défi : la meilleure cachette | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 6 | Le poisson-dragon et sa lampe rouge | **c** (auto) | « Montre-moi » (2) |  |
| 7 | Ce qu'il faut retenir | **c** (auto) | exploration libre dans l'appli |  |

#### Les lumières des abysses (`vivant/bioluminescence`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Trois animaux sur quatre | **c** (auto) | exploration libre dans l'appli |  |
| 2 | La chimie de la lumière vivante | **c** (auto) | exploration libre dans l'appli |  |
| 3 | Jeu 1 : le leurre de la baudroie | **c** (auto) | « Montre-moi » (1) |  |
| 4 | Jeu 2 : effacer son ombre | **c** (auto) | « Montre-moi » (1) |  |
| 5 | Jeu 3 : le flash et l'alarme | **c** (auto) | « Montre-moi » (1) |  |
| 6 | Ce qu'il faut retenir | **c** (auto) | exploration libre dans l'appli |  |

#### La neige marine (`vivant/neige-marine`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Il neige dans la mer | **c** (auto) | exploration libre dans l'appli |  |
| 2 | 100 g en surface… | **c** (auto) | « Montre-moi » (1) |  |
| 3 | La courbe de Martin | **c** (auto) | « Montre-moi » (1) |  |
| 4 | Ce qui arrive au fond | **c** (auto) | « Montre-moi » (1) |  |
| 5 | Qui mange la neige ? | **b** (auto) | question à choix en boutons du texte (regler) : on peut tout cliquer |  |
| 6 | Ça dépend des endroits | **c** (auto) | « Montre-moi » (1) |  |
| 7 | Ce qu'il faut retenir | **c** (auto) | exploration libre dans l'appli |  |

#### La vie sans soleil (`vivant/sources-chaudes`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | 1977 : une oasis dans le noir | **c** (auto) | exploration libre dans l'appli |  |
| 2 | Les fumeurs noirs | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 3 | Promène le thermomètre | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 4 | Pourquoi l'eau à 400 °C ne bout pas | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 5 | La chimiosynthèse | **c** (auto) | « Montre-moi » (1) |  |
| 6 | Des animaux étonnants | **c** (auto) | exploration libre dans l'appli |  |
| 7 | Ce qu'il faut retenir | **c** (auto) | exploration libre dans l'appli |  |

#### Quand une baleine tombe (`vivant/chute-de-baleine`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Un festin tombé du ciel | **c** (auto) | exploration libre dans l'appli |  |
| 2 | Étape 1 : les charognards | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Étape 2 : les opportunistes | **c** (auto) | « Montre-moi » (1) |  |
| 4 | Étape 3 : les bactéries du soufre | **c** (auto) | « Montre-moi » (1) |  |
| 5 | Étape 4 : le récif | **c** (auto) | « Montre-moi » (1) |  |
| 6 | Défi : à toi de placer le temps | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 7 | Ce qu'il faut retenir | **c** (auto) | exploration libre dans l'appli |  |

#### Fabrique ton animal des abysses (`vivant/fabrique-abysses`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | À toi d'inventer | **c** (auto) | exploration libre dans l'appli |  |
| 2 | La couleur | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Les yeux | **c** (auto) | « Montre-moi » (1) |  |
| 4 | Les lumières | **c** (auto) | « Montre-moi » (1) |  |
| 5 | Bouche, corps et taille | **c** (auto) | « Montre-moi » (1) |  |
| 6 | Défi : le roi du crépuscule | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 7 | Défi : le monstre de minuit | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 8 | Les vrais animaux | **b** (auto) | question à choix en boutons du texte (regler) : on peut tout cliquer |  |

#### Qui es-tu, petite bête ? (`vivant/cle-determination`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Une clé pour reconnaître les bêtes | **c** (auto) | « Montre-moi » (1) |  |
| 2 | D'abord : est-ce un insecte ? | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Les coléoptères : les ailes en étui | **c** (auto) | « Montre-moi » (2) |  |
| 4 | Pourquoi un arbre ? | **c** (auto) | « Montre-moi » (1) |  |
| 5 | Fabrique ta clé (défi 1) | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 6 | Défi 2 : six coléoptères | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 7 | Défi 3 : huit bêtes | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 8 | Essaie ta clé | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |

#### Le scarabée à la loupe (`vivant/scarabee-loupe`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Un scarabée vu de dessus | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Les antennes en éventail | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Les mandibules | **c** (auto) | « Montre-moi » (1) |  |
| 4 | Les élytres : des ailes devenues boucliers | **c** (auto) | « Montre-moi » (1) |  |
| 5 | Un origami vivant | **c** (auto) | « Montre-moi » (1) |  |
| 6 | Pattes, tarses et griffes | **c** (auto) | « Montre-moi » (1) |  |
| 7 | Le vocabulaire de l'entomologiste | **c** (auto) | exploration libre dans l'appli |  |

#### La métamorphose (`vivant/metamorphose`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Quatre vies en une | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Le hanneton : 3 ans sous terre | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Le lucane : jusqu'à 7 ans de larve | **c** (auto) | « Montre-moi » (1) |  |
| 4 | La coccinelle : tout en 6 semaines | **c** (auto) | « Montre-moi » (1) |  |
| 5 | Les trois sur la même frise | **c** (auto) | « Montre-moi » (2) |  |
| 7 | La métamorphose incomplète | **c** (auto) | « Montre-moi » (1) |  |

#### Les records des insectes (`vivant/records-insectes`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Le plus fort du monde | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 2 | Attention au piège | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 3 | Les géants | **c** (auto) | « Montre-moi » (1) |  |
| 5 | Sauter comme une puce | **c** (auto) | « Montre-moi » (1) |  |
| 6 | Courir comme une cicindèle | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |

#### Compter ce qu'on ne peut pas compter (`vivant/compter-insectes`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 2 | Comment compter l'invisible ? | **c** (auto) | « Montre-moi » (1) |  |
| 3 | La règle de trois | **c** (auto) | exploration libre dans l'appli |  |
| 4 | Recommencer 500 fois | **c** (auto) | « Montre-moi » (2) |  |
| 5 | Pourquoi si peu de colonnes ? | **c** (auto) | « Montre-moi » (2) |  |
| 6 | Les conditions pour que ça marche | **c** (auto) | « Montre-moi » (1) |  |

#### Pourquoi pas de scarabée géant ? (`vivant/pas-de-geant`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Le cube qui grandit | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Le poids contre la force | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Respirer par des tuyaux | **c** (auto) | exploration libre dans l'appli |  |
| 4 | Le lucane géant étouffe | **c** (auto) | « Montre-moi » (1) |  |

#### Des couleurs sans peinture (`vivant/couleurs-insectes`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 2 | La bulle de savon | **c** (auto) | « Montre-moi » (2) |  |
| 3 | La couleur change avec l'angle | **c** (auto) | « Montre-moi » (1) |  |
| 4 | Le secret de la cétoine : l'empilement | **c** (auto) | « Montre-moi » (1) |  |
| 6 | L'expérience des lunettes 3D | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 7 | À quoi ça sert ? | **c** (auto) | exploration libre dans l'appli |  |

#### Le bousier et la Voie lactée (`vivant/bousier-etoiles`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 2 | Le jour : le soleil | **c** (auto) | exploration libre dans l'appli |  |
| 3 | La nuit : la lune | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 4 | Une nuit sans lune | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 5 | L'expérience du planétarium | **c** (auto) | « Montre-moi » (1) |  |
| 6 | 12 bousiers par ciel | **c** (auto) | « Montre-moi » (1) |  |

#### Le scarabée bombardier (`vivant/bombardier`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 2 | Deux chambres | **c** (auto) | « Montre-moi » (1) |  |
| 3 | La catalase casse l'eau oxygénée | **c** (auto) | exploration libre dans l'appli |  |
| 4 | La réaction complète | **c** (auto) | exploration libre dans l'appli |  |
| 5 | Pourquoi c'est si chaud ? | **c** (auto) | exploration libre dans l'appli |  |
| 6 | 500 explosions par seconde | **c** (auto) | « Montre-moi » (1) |  |
| 7 | Comment est-ce apparu ? | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |

#### On ne goûte jamais (`vivant/securite-champignons`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 2 | L'amanite phalloïde | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Pourquoi on ne la reconnaît pas d'un coup d'œil | **c** (auto) | « Montre-moi » (1) |  |
| 4 | Les fausses astuces | **c** (auto) | exploration libre dans l'appli |  |
| 6 | S'il y a un problème | **c** (auto) | « Montre-moi » (1) |  |
| 7 | Et toi, que fais-tu ? | **c** (auto) | exploration libre dans l'appli |  |

#### Le réseau sous la forêt (`vivant/mycelium`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Le champignon n'est que le fruit | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Des filaments très fins | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Le marché sous la forêt | **c** (auto) | « Montre-moi » (1) |  |
| 5 | À toi : construis le réseau | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 6 | Ta forêt à toi | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |

#### Des milliards de spores (`vivant/sporee`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 2 | Des milliards de milliards | **c** (auto) | « Montre-moi » (2) |  |
| 3 | Le voyage dans le vent | **c** (auto) | « Montre-moi » (1) |  |
| 4 | Une toute petite chance | **c** (auto) | « Montre-moi » (1) |  |
| 5 | Rare × énorme = presque sûr | **c** (auto) | « Montre-moi » (1) |  |
| 6 | Fais ta sporée (avec un adulte) | **c** (auto) | exploration libre dans l'appli |  |
| 7 | Qu'observer ? | **c** (auto) | « Montre-moi » (1) |  |

#### Ni plante ni animal (`vivant/ni-plante-ni-animal`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 2 | Trois grandes différences | **c** (auto) | exploration libre dans l'appli |  |
| 3 | Digérer… dehors ! | **c** (auto) | « Montre-moi » (1) |  |

#### Les recycleurs de la forêt (`vivant/decomposeurs`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 2 | Combien de temps pour disparaître ? | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Plus chaud, plus vite | **c** (auto) | « Montre-moi » (1) |  |
| 4 | Le bois, un repas difficile | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 5 | Une forêt sans recycleurs | **c** (auto) | « Montre-moi » (1) |  |

#### Les ronds de sorcières (`vivant/ronds-sorcieres`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 2 | Pourquoi un anneau, et pas un disque ? | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 3 | À toi de mesurer | **c** (auto) | « Montre-moi » (1) |  |
| 4 | Deviner l'âge | **c** (auto) | exploration libre dans l'appli |  |
| 5 | Des ronds géants et très vieux | **c** (auto) | « Montre-moi » (1) |  |

#### Les champignons zombies (`vivant/champignons-zombies`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 2 | Le cycle, étape par étape | **c** (auto) | « Montre-moi » (1) |  |
| 3 | À toi : où et quand ? | **c** (auto) | exploration libre dans l'appli |  |
| 4 | Pourquoi si précis ? | **c** (auto) | « Montre-moi » (1) |  |
| 5 | Un équilibre naturel | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |


### Faire de la science (`science`)

Relu à la main le 19/12. L'atelier des machines et la machine mystère (boite-noire) sont repris par un autre agent (mode « Plan d'expérience ») : listés, pas modifiés ici.

114 pages avec interaction : a = 24, b = 37, c = 53 · revues à la main : 114 · converties : 38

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
| 14 | Le tableau d'honneur | **c** | tableau d'honneur | autre branche : traité par le mode « Plan d'expérience » |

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

323 pages avec interaction : a = 5, b = 122, c = 196 · revues à la main : 0 · converties : 0

#### C'est quoi, l'électricité ? (`robots/electricite`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 2 | L'ambre qui attire | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 3 | Des électrons qui se promènent | **c** (auto) | « Montre-moi » (1) |  |
| 4 | Lents… mais tout de suite là | **c** (auto) | « Montre-moi » (1) |  |
| 5 | Conducteur ou isolant ? | **c** (auto) | « Montre-moi » (1) |  |
| 6 | La pile de Volta | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |

#### Le circuit qui fait le tour (`robots/circuit`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Allumer une lampe | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Ouvert, fermé | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 3 | L'interrupteur | **c** (auto) | « Montre-moi » (1) |  |
| 4 | Le court-circuit | **c** (auto) | « Montre-moi » (1) |  |
| 5 | L'une après l'autre : en série | **a?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 6 | Chacune son chemin : en parallèle | **a?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 7 | Le va-et-vient de l'escalier | **c** (auto) | « Montre-moi » (1) |  |
| 8 | À toi de construire | **c** (auto) | exploration libre dans l'appli |  |

#### Pousser et couler : tension et courant (`robots/tension-courant`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | De l'eau dans des tuyaux | **c** (auto) | « Montre-moi » (1) |  |
| 2 | La tension, en volts | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 3 | Le courant, en ampères | **c** (auto) | « Montre-moi » (1) |  |
| 4 | Plus on pousse, plus ça coule | **c** (auto) | « Montre-moi » (1) |  |
| 5 | La loi d'Ohm | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 6 | En série, les poussées se partagent | **c** (auto) | « Montre-moi » (1) |  |
| 7 | En parallèle, les courants s'ajoutent | **c** (auto) | « Montre-moi » (1) |  |
| 8 | Le courant va du + au −… et les électrons ? | **c** (auto) | « Montre-moi » (1) |  |

#### La boîte des composants (`robots/composants`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Ouvre la boîte | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 3 | Le jeu des anneaux | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 4 | La LED : une lumière à sens unique | **c** (auto) | « Montre-moi » (1) |  |
| 5 | Avec sa résistance | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 6 | Calculer la résistance | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 7 | La diode, un clapet | **c** (auto) | « Montre-moi » (1) |  |
| 8 | Un œil très simple | **c** (auto) | « Montre-moi » (1) |  |
| 9 | Le quiz de la boîte | **c** (auto) | exploration libre dans l'appli |  |

#### Lire un schéma (`robots/lire-schema`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Dessin ou schéma ? | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Les symboles | **c** (auto) | exploration libre dans l'appli |  |
| 3 | Suivre la boucle avec le doigt | **c** (auto) | exploration libre dans l'appli |  |
| 4 | Le schéma d'un robot | **c** (auto) | « Montre-moi » (1) |  |
| 6 | Du schéma au circuit | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |

#### Le labo des circuits (`robots/labo-circuits`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Bienvenue au labo | **c** (auto) | exploration libre dans l'appli |  |
| 2 | Les défis | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |

#### Conducteurs, isolants… et entre les deux (`robots/semi-conducteurs`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Conducteur, isolant… et le troisième | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Colonne 14 du tableau | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Quatre électrons dehors | **c** (auto) | « Montre-moi » (1) |  |
| 4 | Chacun partage ses 4 | **c** (auto) | « Montre-moi » (1) |  |
| 5 | Tous les électrons sont pris | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 6 | Un peu de chaleur | **c** (auto) | « Montre-moi » (1) |  |

#### Le dopage : N et P (`robots/dopage`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Les voisins de colonne | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Le phosphore : un électron en trop | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Le bore : un trou | **c** (auto) | « Montre-moi » (1) |  |
| 4 | Branchons la pile | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 5 | Combien d'intrus ? | **c** (auto) | « Montre-moi » (1) |  |
| 7 | N, P… et la chimie | **c** (auto) | exploration libre dans l'appli |  |

#### La jonction PN : la diode (`robots/jonction-pn`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | P contre N | **c** (auto) | « Montre-moi » (1) |  |
| 2 | La pile dans le bon sens | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 3 | Et à l'envers ? | **c** (auto) | « Montre-moi » (1) |  |
| 4 | La courbe et le seuil | **c** (auto) | « Montre-moi » (1) |  |
| 5 | La LED : des électrons qui tombent | **c** (auto) | « Montre-moi » (1) |  |
| 6 | La lumière fait du courant | **c** (auto) | « Montre-moi » (1) |  |

#### Le transistor, un robinet à électrons (`robots/transistor`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 2 | Robinet fermé | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 3 | Ouvre le robinet | **c** (auto) | « Montre-moi » (1) |  |
| 4 | Amplifier | **c** (auto) | « Montre-moi » (1) |  |
| 5 | Un interrupteur sans doigt | **c** (auto) | « Montre-moi » (1) |  |
| 6 | Si la base est trop épaisse | **c** (auto) | « Montre-moi » (1) |  |
| 7 | Le MOSFET : une grille | **c** (auto) | « Montre-moi » (1) |  |

#### Construis tes composants (`robots/atelier-puce`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Ta barre de silicium | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Défi 1 : une résistance | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 3 | Défi 2 : la barre la plus conductrice | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 4 | Défi 3 : une diode | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 5 | Défi 4 : une LED rouge | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 6 | Défi 5 : un transistor NPN | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 7 | Ce que l'atelier simplifie | **c** (auto) | exploration libre dans l'appli |  |

#### Comment on fabrique une puce (`robots/fabriquer-puce`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 2 | Plus pur que pur | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Le grand cristal | **c** (auto) | « Montre-moi » (1) |  |
| 5 | Dessiner avec la lumière | **c** (auto) | exploration libre dans l'appli |  |

#### L'aimant qu'on allume (`robots/electroaimant`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Un aimant qu'on peut éteindre | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Une boussole qui devient folle | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 3 | Enrouler le fil | **c** (auto) | « Montre-moi » (3) |  |
| 4 | Le clou de fer, un amplificateur | **c** (auto) | « Montre-moi » (1) |  |
| 5 | Un plafond : la saturation | **c** (auto) | « Montre-moi » (1) |  |
| 7 | La sonnette qui s'éteint toute seule | **c** (auto) | « Montre-moi » (1) |  |
| 8 | À toi de jouer | **c** (auto) | exploration libre dans l'appli |  |

#### Comment tourne un moteur (`robots/moteur`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Un moteur, c'est quoi ? | **c** (auto) | exploration libre dans l'appli |  |
| 2 | Les aimants se courent après | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 3 | Une bobine qui s'arrête en face | **c** (auto) | « Montre-moi » (1) |  |
| 4 | Le collecteur : changer de sens au bon moment | **c** (auto) | « Montre-moi » (1) |  |
| 5 | Sois le collecteur ! | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 6 | Le film, image par image | **c** (auto) | « Montre-moi » (1) |  |
| 7 | Trois bobines, et pas de balais | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 8 | Et pour tourner à l'envers ? | **c** (auto) | « Montre-moi » (1) |  |
| 9 | Faraday, Sturgeon et les autres | **c** (auto) | exploration libre dans l'appli |  |

#### Plus vite, moins vite, à l'envers (`robots/vitesse-sens`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Plus de piles, plus vite | **c** (auto) | « Montre-moi » (2) |  |
| 2 | Allumer, éteindre… à la main | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 3 | La tension moyenne | **c** (auto) | « Montre-moi » (2) |  |
| 4 | Très, très vite | **c** (auto) | « Montre-moi » (2) |  |
| 5 | Défi : la bonne tension | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 6 | Le pont en H | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 7 | La position interdite | **c** (auto) | « Montre-moi » (1) |  |
| 8 | La table de vérité | **c** (auto) | « Montre-moi » (1) |  |
| 9 | Une manette : le pont en H et la MLI | **c** (auto) | « Montre-moi » (2) |  |

#### Les muscles des robots (`robots/actionneurs`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 2 | Le servomoteur sait où il est | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Le langage du servo | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 4 | Le moteur pas à pas compte ses pas | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 5 | Les vérins poussent tout droit | **c** (auto) | « Montre-moi » (1) |  |
| 6 | Le haut-parleur, un muscle qui vibre | **c** (auto) | « Montre-moi » (1) |  |
| 7 | Quel muscle pour quel travail ? | **c** (auto) | « Montre-moi » (1) |  |

#### Engrenages : vite ou fort ? (`robots/engrenages`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Des roues qui ont des dents | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Chacune dans un sens | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Petit mène grand : plus lent, plus fort | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 4 | Le réducteur à étages | **c** (auto) | « Montre-moi » (2) |  |
| 5 | Défi des engrenages | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 6 | Le vélo | **c** (auto) | « Montre-moi » (2) |  |

#### Les sens des robots (`robots/capteurs`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Un robot sans aucun sens | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Le pare-chocs | **a?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 4 | Sentir la lumière | **c** (auto) | « Montre-moi » (1) |  |
| 5 | Une lumière invisible | **c** (auto) | exploration libre dans l'appli |  |
| 6 | Écouter son propre cri | **c** (auto) | exploration libre dans l'appli |  |
| 7 | Sentir ses propres roues | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 8 | Quel capteur ? | **c** (auto) | « Montre-moi » (1) |  |

#### Voir une ligne noire (`robots/suiveur-ligne`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Une petite lampe et un petit œil | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Noir ou blanc ? Le seuil | **c** (auto) | exploration libre dans l'appli |  |
| 3 | Avec un seul capteur | **c** (auto) | « Montre-moi » (1) |  |
| 4 | Avec deux capteurs | **a?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 5 | Vite ou bien ? | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |

#### Voir avec des échos (`robots/ultrason`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 2 | Aller… et retour | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 3 | Le calcul du capteur | **c** (auto) | « Montre-moi » (1) |  |
| 4 | Le son s'étale en cône | **c** (auto) | exploration libre dans l'appli |  |
| 5 | Le mur en biais | **c** (auto) | « Montre-moi » (1) |  |
| 6 | Jamais deux fois pareil | **c** (auto) | « Montre-moi » (1) |  |
| 7 | Freiner avant le mur | **c** (auto) | « Montre-moi » (1) |  |

#### Les capteurs cachés de ta tablette (`robots/capteurs-tablette`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Ta tablette sait où est le bas | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Un niveau à bulle | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 3 | La bille qui roule | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 4 | Quand ça vole, il mesure 0 | **c** (auto) | « Montre-moi » (1) |  |
| 5 | La boussole et le gyroscope | **c** (auto) | « Montre-moi » (1) |  |
| 6 | Un robot qui tient debout | **c** (auto) | « Montre-moi » (1) |  |

#### Programmer avec des blocs (`robots/programmer-blocs`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Un programme, c'est une liste d'ordres | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Répéter | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Si : faire seulement quand c'est vrai | **c** (auto) | « Montre-moi » (2) |  |
| 4 | Tant que : quand on ne sait pas combien de fois | **c** (auto) | « Montre-moi » (2) |  |
| 5 | Si… sinon : choisir entre deux chemins | **c** (auto) | « Montre-moi » (1) |  |
| 6 | La boîte qui garde un nombre | **c** (auto) | « Montre-moi » (1) |  |
| 7 | Le même si dans chaque atelier | **c** (auto) | « Montre-moi » (3) |  |
| 8 | Tu sais maintenant lire leurs blocs | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |

#### Sentir, décider, agir (`robots/sentir-decider-agir`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Trois mots pour tous les robots | **c** (auto) | « Montre-moi » (1) |  |
| 2 | D'où vient le mot « robot » ? | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Un tour de boucle à la fois | **c** (auto) | « Montre-moi » (1) |  |
| 4 | L'ordre des règles compte | **c** (auto) | exploration libre dans l'appli |  |
| 5 | Sentir une fois ne suffit pas | **c** (auto) | « Montre-moi » (1) |  |
| 6 | À toi de faire un cerveau | **c** (auto) | exploration libre dans l'appli |  |

#### Les petits véhicules qui ont peur ou qui aiment (`robots/vehicules`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Le plus petit cerveau du monde | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Deux fils du même côté | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 3 | Deux fils croisés | **c** (auto) | « Montre-moi » (1) |  |
| 4 | Des fils qui freinent | **c** (auto) | « Montre-moi » (1) |  |
| 5 | Qui est qui ? | **c** (auto) | « Montre-moi » (1) |  |
| 6 | Les tortues de Grey Walter | **c** (auto) | exploration libre dans l'appli |  |

#### Roues, chenilles ou pattes ? (`robots/roues-pattes`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Pas de volant ! | **a?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 2 | Dessiner un cercle | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 3 | Les chenilles | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 4 | Les pattes | **c** (auto) | « Montre-moi » (1) |  |
| 5 | Rouler sur Mars | **c** (auto) | « Montre-moi » (1) |  |
| 6 | Quel moyen pour quel terrain ? | **c** (auto) | « Montre-moi » (1) |  |

#### Le bras qui attrape (`robots/bras-robot`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Une chaîne de morceaux | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Un moteur qui sait s'arrêter | **c** (auto) | exploration libre dans l'appli |  |
| 3 | Des angles à la main | **b?** (auto) | pari dans l'appli (à vérifier : verrouillé ? « pourquoi » ? comparaison ?) |  |
| 4 | Je veux la main ICI | **c** (auto) | « Montre-moi » (1) |  |
| 5 | Trop loin, trop près | **c** (auto) | « Montre-moi » (1) |  |
| 6 | La balle dans le gobelet | **c** (auto) | « Montre-moi » (1) |  |
| 7 | Les yeux fermés | **c** (auto) | exploration libre dans l'appli |  |

#### L'atelier du robot (`robots/atelier-robot`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Ton robot, tes blocs | **c** (auto) | « Montre-moi » (1) |  |
| 2 | ⬛ Faire un carré | **c** (auto) | « Montre-moi » (1) |  |
| 3 | 🧱 Freiner avant le mur | **c** (auto) | « Montre-moi » (1) |  |
| 4 | 📦 Contourner la boîte | **c** (auto) | « Montre-moi » (1) |  |
| 5 | 〰️ Suivre la ligne | **c** (auto) | « Montre-moi » (1) |  |
| 6 | 💡 Aller vers la lumière | **c** (auto) | « Montre-moi » (1) |  |
| 7 | Mon monde à moi | **c** (auto) | exploration libre dans l'appli |  |

#### Une porte NON avec un transistor (`robots/porte-transistor`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Un interrupteur sans doigt | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Le monde à l'envers | **c** (auto) | « Montre-moi » (1) |  |
| 5 | On ferme la boîte | **c** (auto) | « Montre-moi » (1) |  |
| 6 | À la file : NON-ET | **c** (auto) | « Montre-moi » (1) |  |
| 7 | Côte à côte : NON-OU | **c** (auto) | « Montre-moi » (1) |  |

#### Les portes logiques (`robots/portes-logiques`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Un interrupteur, une lampe, un fil | **c** (auto) | « Montre-moi » (1) |  |
| 2 | La porte NON | **c** (auto) | « Montre-moi » (1) |  |
| 3 | La porte ET | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 4 | La porte OU | **c** (auto) | « Montre-moi » (1) |  |
| 5 | Devine la table de vérité | **c** (auto) | exploration libre dans l'appli |  |
| 6 | Le robot prudent | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |

#### NON-ET, la porte qui sait tout faire (`robots/non-et`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 2 | Défi 1 : un NON en NON-ET | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 3 | Défi 2 : un ET en NON-ET | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 4 | Défi 3 : un OU en NON-ET | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 5 | Le OU exclusif | **c** (auto) | exploration libre dans l'appli |  |

#### Aiguilleurs et bus (`robots/aiguillages`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | L'aiguilleur | **c** (auto) | exploration libre dans l'appli |  |
| 2 | Le décodeur | **c** (auto) | exploration libre dans l'appli |  |
| 3 | Compter avec des 0 et des 1 | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 4 | Le bus : plein de fils d'un coup | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 5 | L'aiguilleur de bus | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |

#### L'horloge et le chronogramme (`robots/horloge`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Le chef d'orchestre | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Une porte qui laisse passer le temps | **c** (auto) | « Montre-moi » (1) |  |
| 4 | Le clignotant | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |

#### La mémoire : des portes qui se tiennent la main (`robots/memoire`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Une porte qui se parle à elle-même | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 2 | Deux portes qui se tiennent la main | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 3 | Défi : ta bascule RS | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 4 | Défi : le verrou D | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 5 | Défi : la bascule D, l'appareil photo | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |

#### Registres et compteur (`robots/registres`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Un tiroir à nombre | **c** (auto) | exploration libre dans l'appli |  |
| 2 | Un octet | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 3 | Le compteur | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |

#### Compter en binaire (`robots/binaire`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Deux chiffres seulement | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Un octet : 8 lampes | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 3 | Lire un nombre binaire | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 4 | L'addition posée en binaire | **c** (auto) | « Montre-moi » (1) |  |

#### L'additionneur (`robots/additionneur`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Le demi-additionneur | **c** (auto) | exploration libre dans l'appli |  |
| 2 | L'additionneur complet | **c** (auto) | exploration libre dans l'appli |  |
| 3 | L'additionneur de 4 bits | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 4 | La retenue qui voyage | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 5 | L'additionneur de 8 bits | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |

#### Soustraire et comparer (`robots/soustraction`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Le compteur qui revient en arrière | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Le retourné plus 1 | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Défi : retourner un octet | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 4 | Défi : le soustracteur | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 5 | Défi : le détecteur de zéro | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 6 | Défi : le comparateur | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |

#### ET, OU et décalage (`robots/operations`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | ET bit à bit : le pochoir | **c** (auto) | exploration libre dans l'appli |  |
| 2 | OU bit à bit : allumer des fils | **c** (auto) | exploration libre dans l'appli |  |
| 3 | Décaler = multiplier par 2 | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |

#### L'UAL et l'accumulateur (`robots/ual`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | L'aiguilleur d'octets | **c** (auto) | exploration libre dans l'appli |  |
| 2 | Le sélecteur à 4 voies | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 3 | Défi : l'UAL | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 4 | Essaie l'UAL | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 5 | Défi : l'accumulateur | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 6 | La calculatrice | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |

#### Le bus : chacun son tour (`robots/bus`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Un seul chemin pour tous | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Défi : je parle, je me tais | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 3 | Défi : le bus partagé | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 4 | Je parle, je me tais… ou je me débranche | **c** (auto) | exploration libre dans l'appli |  |

#### La mémoire vive (`robots/memoire-vive`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Défi : une case de mémoire | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 2 | Défi : quatre cases et une adresse | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 3 | Défi : seize cases | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 4 | Essaie la RAM de 16 cases | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 5 | Défi : 64 cases | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 6 | Défi : 256 cases | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 7 | La grande mémoire | **c** (auto) | « Montre-moi » (1) |  |

#### Suivre un programme (`robots/suivre-programme`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Défi : le compteur de programme | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 2 | Une instruction = un octet | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Défi : le registre d'instruction | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 4 | Chercher les instructions | **c** (auto) | « Montre-moi » (1) |  |

#### Le chef d'orchestre (`robots/unite-controle`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Chercher, décoder, exécuter | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Défi : un, deux, trois | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 3 | Défi : le décodeur d'instructions | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 4 | Qui parle, qui écoute ? | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 5 | Défi : l'unité de contrôle | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |

#### Le processeur (`robots/processeur`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Le programme ET les nombres | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Défi : le processeur | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 3 | Une addition, tic par tic | **c** (auto) | « Montre-moi » (1) |  |
| 4 | Compter à rebours | **c** (auto) | « Montre-moi » (1) |  |

#### Programmer en octets (`robots/programmer-octets`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Écrire dans la mémoire | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Défi : la somme | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 3 | Défi : le compte à rebours | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |

#### Programmer mon processeur (`robots/programmer-processeur`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Des blocs aux octets | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Défi : compter jusqu'à 5 | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 3 | Défi : la somme | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 4 | Défi : additionner une liste | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 5 | Défi : multiplier par des additions | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 6 | Défi : le compte à rebours | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 7 | Ton programme à toi | **c** (auto) | « Montre-moi » (1) |  |

#### Du bloc au binaire (`robots/du-bloc-au-binaire`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Un programme, trois langues | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Deux passages | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 3 | Une ligne, plusieurs instructions | **c** (auto) | « Montre-moi » (1) |  |
| 4 | Tu as construit un ordinateur | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |

#### Le processeur labyrinthe (`robots/souris-processeur`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Un labyrinthe à brancher | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 3 | Défi : le décodeur de la souris | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 4 | Défi : l'unité de contrôle de la souris | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 5 | Défi : le processeur labyrinthe | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 6 | La souris au bout du couloir | **c** (auto) | « Montre-moi » (1) |  |
| 7 | Bonk ! | **c** (auto) | « Montre-moi » (1) |  |

#### Ma souris a un processeur (`robots/souris-programmer`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | La souris et ses octets | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Défi : sortir d'un couloir | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 3 | Défi : le virage | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 4 | Défi : la main droite sur le mur | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 5 | Défi : compter ses pas | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 6 | Ta souris à toi | **c** (auto) | exploration libre dans l'appli |  |

#### Le processeur labyrinthe v2 (`robots/processeur-v2`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 2 | Une instruction, deux octets | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Défi : le compteur de programme de 8 fils | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 4 | La case a + X | **c** (auto) | « Montre-moi » (1) |  |
| 5 | Défi : le calculateur d'adresse | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 6 | Défi : l'accumulateur qui garde la retenue | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 7 | Un dé électronique | **c** (auto) | « Montre-moi » (1) |  |
| 8 | Une pile d'assiettes | **c** (auto) | « Montre-moi » (1) |  |
| 9 | Défi : le pointeur de pile | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 10 | Défi : le grand bus | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 11 | Un labyrinthe qu'on peut casser | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 12 | Défi : le décodeur v2 | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 13 | Défi : l'unité de contrôle v2 | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 14 | Défi : le processeur labyrinthe v2 | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 15 | La pile au travail | **c** (auto) | « Montre-moi » (1) |  |
| 16 | Pour chaque case : casser le mur de l'est | **c** (auto) | « Montre-moi » (1) |  |
| 17 | Combien de temps ? | **c** (auto) | « Montre-moi » (1) |  |

#### Mon processeur fabrique des labyrinthes (`robots/processeur-generateur`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Des blocs au code machine | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Un compilateur en tout petit | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Défi : l'arbre binaire | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 4 | Défi : le serpentin | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 5 | Défi : la promenade au hasard | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 6 | Défi : le fil d'Ariane | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 7 | Défi : trouver le chemin (Trémaux) | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 8 | Le compteur d'instructions | **c** (auto) | exploration libre dans l'appli |  |
| 9 | Ta méthode à toi | **c** (auto) | exploration libre dans l'appli |  |

#### Le labo de logique (`robots/labo-logique`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | L'atelier qui grandit | **c** (auto) | exploration libre dans l'appli |  |
| 2 | Le plan libre | **c** (auto) | exploration libre dans l'appli |  |
| 4 | Tout débloquer | **c** (auto) | exploration libre dans l'appli |  |

#### Avant de bricoler : la sécurité (`robots/securite`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 2 | Une pile, pas la prise | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Pas de court-circuit | **c** (auto) | « Montre-moi » (1) |  |
| 5 | Le fil qui chauffe | **c** (auto) | exploration libre dans l'appli |  |
| 6 | D'accord ou pas d'accord ? | **c** (auto) | « Montre-moi » (1) |  |

#### Allumer une LED (`robots/fabriquer-led`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Une petite lampe très économe | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 2 | Une LED a un sens | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Calculer la résistance | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 4 | La fiche de montage | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 5 | Et après ? | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |

#### Fabriquer un électroaimant (`robots/fabriquer-electroaimant`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Ce qu'on va fabriquer | **c** (auto) | exploration libre dans l'appli |  |
| 2 | La fiche de montage | **c** (auto) | exploration libre dans l'appli |  |
| 3 | Expérience 1 : plus de tours | **c** (auto) | « Montre-moi » (1) |  |
| 4 | Expérience 2 : sans le clou | **c** (auto) | exploration libre dans l'appli |  |
| 5 | Expérience 3 : la boussole | **c** (auto) | exploration libre dans l'appli |  |

#### Le moteur le plus simple du monde (`robots/moteur-simple`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Une pile, un aimant, un fil | **c** (auto) | « Montre-moi » (1) |  |
| 2 | La fiche de montage | **c** (auto) | exploration libre dans l'appli |  |
| 3 | Pourquoi le fil tourne-t-il ? | **c** (auto) | exploration libre dans l'appli |  |
| 4 | À toi d'expérimenter | **c** (auto) | exploration libre dans l'appli |  |

#### Pour aller plus loin (`robots/aller-plus-loin`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 5 | Des engrenages à imprimer | **c** (auto) | « Montre-moi » (1) |  |


### Créer et raconter (`creer`)

202 pages avec interaction : a = 0, b = 19, c = 183 · revues à la main : 0 · converties : 0

#### Le héros et ce qu'il veut (`creer/histoire-heros`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Qui est le héros ? | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Un héros n'est pas parfait | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Le but du héros | **c** (auto) | « Montre-moi » (1) |  |
| 4 | Pourquoi il le veut | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 5 | Ce qui lui fait peur | **c** (auto) | exploration libre dans l'appli |  |
| 6 | À toi : ta fiche personnage | **c** (auto) | « Montre-moi » (1) |  |

#### Le problème et le méchant (`creer/histoire-obstacle`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Sans problème, pas d'histoire | **c** (auto) | exploration libre dans l'appli |  |
| 2 | L'antagoniste | **c** (auto) | exploration libre dans l'appli |  |
| 3 | Toutes sortes d'obstacles | **c** (auto) | exploration libre dans l'appli |  |
| 4 | Ceux qui aident, ceux qui empêchent | **c** (auto) | exploration libre dans l'appli |  |
| 5 | Un bon méchant a ses raisons | **c** (auto) | exploration libre dans l'appli |  |
| 6 | Où et quand ? | **c** (auto) | exploration libre dans l'appli |  |
| 7 | À toi : le problème de ton héros | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |

#### Le chemin d'une histoire (`creer/histoire-chemin`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 2 | Remets l'histoire dans l'ordre | **c** (auto) | exploration libre dans l'appli |  |
| 3 | L'ordre change l'histoire | **c** (auto) | exploration libre dans l'appli |  |
| 4 | Monter jusqu'au sommet | **c** (auto) | exploration libre dans l'appli |  |
| 6 | Le narrateur et le point de vue | **c** (auto) | exploration libre dans l'appli |  |
| 7 | Les dés à histoires | **c** (auto) | exploration libre dans l'appli |  |

#### Rendre une histoire meilleure (`creer/histoire-ameliorer`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Une histoire, ça se transforme | **c** (auto) | exploration libre dans l'appli |  |
| 2 | Il ne se passe rien | **c** (auto) | exploration libre dans l'appli |  |
| 3 | On ne sait pas ce que veut le héros | **c** (auto) | exploration libre dans l'appli |  |
| 4 | Montrer plutôt que dire | **c** (auto) | exploration libre dans l'appli |  |
| 5 | Des dialogues qui sonnent vrai | **c** (auto) | exploration libre dans l'appli |  |
| 6 | Une fin qui vient du héros | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 7 | Le rythme : aller vite, ralentir | **c** (auto) | exploration libre dans l'appli |  |
| 8 | À toi de transformer | **c** (auto) | exploration libre dans l'appli |  |

#### Toutes les histoires sont permises (`creer/histoire-libre`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Toutes les histoires sont permises | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 2 | Une histoire sans méchant | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 3 | Une histoire à l'envers | **c** (auto) | exploration libre dans l'appli |  |
| 4 | Le héros change d'avis | **c** (auto) | exploration libre dans l'appli |  |
| 5 | Mon plan d'histoire | **c** (auto) | exploration libre dans l'appli |  |
| 6 | De mon plan à ma BD | **c** (auto) | exploration libre dans l'appli |  |

#### Du croquis à la fiche (`creer/perso-silhouette`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | D'abord, des croquis | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Le test de la silhouette | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Jeu : qui se cache dans l'ombre ? | **c** (auto) | « Montre-moi » (1) |  |
| 4 | Deux personnages trop pareils | **c** (auto) | « Montre-moi » (2) |  |
| 5 | Rond, carré, triangle | **c** (auto) | « Montre-moi » (1) |  |
| 6 | Mélanger les formes | **c** (auto) | « Montre-moi » (3) |  |
| 7 | Ce que disent les couleurs | **c** (auto) | « Montre-moi » (1) |  |
| 8 | À toi : assemble ton personnage | **c** (auto) | exploration libre dans l'appli |  |

#### Ce qu'il veut, ce qui l'en empêche, son défaut (`creer/perso-arc`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Ce qu'il veut | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Ce qui l'en empêche | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Son défaut : l'obstacle du dedans | **c** (auto) | « Montre-moi » (1) |  |
| 4 | Un personnage qui change | **c** (auto) | « Montre-moi » (3) |  |
| 5 | Pas obligé de changer | **c** (auto) | exploration libre dans l'appli |  |
| 6 | À toi : la machine à arc | **c** (auto) | « Montre-moi » (1) |  |

#### Le montrer plutôt que le dire (`creer/perso-montrer`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Dire ou montrer ? | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Le visage | **c** (auto) | « Montre-moi » (2) |  |
| 3 | La posture | **c** (auto) | « Montre-moi » (2) |  |
| 4 | La façon de parler | **c** (auto) | « Montre-moi » (1) |  |
| 5 | Jeu : devine le sentiment | **c** (auto) | « Montre-moi » (1) |  |
| 6 | À toi : compose la scène | **c** (auto) | « Montre-moi » (1) |  |

#### Les amis, le duo et le rival (`creer/perso-duo`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Le héros n'est jamais seul | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Un duo qui se complète | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Un contraste qui se voit | **c** (auto) | « Montre-moi » (1) |  |
| 5 | Jeu : quel compagnon ? | **c** (auto) | « Montre-moi » (1) |  |
| 6 | À toi : fabrique un duo | **c** (auto) | exploration libre dans l'appli |  |

#### Fabrique ton personnage (`creer/perso-fabrique`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Ta fiche personnage | **c** (auto) | « Montre-moi » (2) |  |
| 2 | Qui est-ce ? | **c** (auto) | exploration libre dans l'appli |  |
| 3 | Son allure | **c** (auto) | exploration libre dans l'appli |  |
| 4 | Son caractère | **c** (auto) | exploration libre dans l'appli |  |
| 5 | Au fond de lui | **c** (auto) | exploration libre dans l'appli |  |
| 6 | Ses amis et son rival | **c** (auto) | exploration libre dans l'appli |  |
| 7 | Le début de son aventure | **c** (auto) | exploration libre dans l'appli |  |
| 8 | Son dessin | **c** (auto) | exploration libre dans l'appli |  |
| 9 | Imprimer et mettre en BD | **c** (auto) | « Montre-moi » (2) |  |

#### Conte, fable, mythe, légende, épopée (`creer/mythes-familles`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Cinq familles d'histoires | **c** (auto) | exploration libre dans l'appli |  |
| 2 | Le conte | **c** (auto) | exploration libre dans l'appli |  |
| 3 | La fable | **c** (auto) | exploration libre dans l'appli |  |
| 4 | Le mythe | **c** (auto) | exploration libre dans l'appli |  |
| 5 | La légende | **c** (auto) | exploration libre dans l'appli |  |
| 6 | L'épopée | **c** (auto) | exploration libre dans l'appli |  |
| 7 | Quelle famille ? | **c** (auto) | exploration libre dans l'appli |  |

#### Le voyage du héros (`creer/voyage-heros`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Une seule histoire ? | **c** (auto) | exploration libre dans l'appli |  |
| 2 | Le voyage en 8 étapes | **c** (auto) | exploration libre dans l'appli |  |
| 3 | Et le schéma narratif ? | **c** (auto) | exploration libre dans l'appli |  |
| 4 | Les archétypes | **c** (auto) | exploration libre dans l'appli |  |
| 5 | Qui est qui chez Plume ? | **c** (auto) | exploration libre dans l'appli |  |
| 6 | Ton voyage du héros | **c** (auto) | exploration libre dans l'appli |  |

#### Les cartes des contes (`creer/contes-propp`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 3 | Tire les cartes | **c** (auto) | exploration libre dans l'appli |  |
| 4 | Les 7 personnages des contes | **c** (auto) | exploration libre dans l'appli |  |
| 5 | Le même conte partout dans le monde | **c** (auto) | exploration libre dans l'appli |  |
| 6 | Des familles de contes | **c** (auto) | exploration libre dans l'appli |  |

#### Les genres et les grandes intrigues (`creer/genres`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Les genres : des recettes | **c** (auto) | exploration libre dans l'appli |  |
| 2 | Merveilleux ou fantastique ? | **c** (auto) | exploration libre dans l'appli |  |
| 3 | Mélange les genres ! | **c** (auto) | exploration libre dans l'appli |  |
| 4 | Les 7 grandes intrigues | **c** (auto) | exploration libre dans l'appli |  |
| 5 | Quelle intrigue ? | **c** (auto) | exploration libre dans l'appli |  |

#### Pourquoi les mythes ? (`creer/mythes-pourquoi`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Pour expliquer le monde | **c** (auto) | exploration libre dans l'appli |  |
| 2 | Des histoires dans le ciel | **c** (auto) | exploration libre dans l'appli |  |
| 3 | Des leçons dans les histoires | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 4 | Une légende, ça change | **c** (auto) | exploration libre dans l'appli |  |
| 5 | Invente ton mythe | **c** (auto) | exploration libre dans l'appli |  |

#### Jardinier ou architecte ? (`creer/methode-jardinier`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Chaque écrivain a sa façon | **c** (auto) | « Montre-moi » (1) |  |
| 2 | L'architecte prépare tout | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Le jardinier fait pousser | **c** (auto) | « Montre-moi » (1) |  |
| 4 | Personne n'est tout l'un ou tout l'autre | **c** (auto) | exploration libre dans l'appli |  |
| 5 | Quel écrivain es-tu ? | **c** (auto) | « Montre-moi » (1) |  |
| 6 | Ni bien ni mal | **c** (auto) | exploration libre dans l'appli |  |

#### Partir de la fin (`creer/methode-fin`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Commencer… par la fin ? | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Pourquoi partir de la fin ? | **c** (auto) | exploration libre dans l'appli |  |
| 3 | Choisis ta fin | **c** (auto) | « Montre-moi » (1) |  |
| 4 | « Qu'est-ce qui doit s'être passé juste avant ? » | **c** (auto) | exploration libre dans l'appli |  |
| 5 | Relire dans l'ordre | **c** (auto) | « Montre-moi » (1) |  |
| 6 | Préparer la fin avec des indices | **c** (auto) | « Montre-moi » (1) |  |
| 7 | Le coup de théâtre | **c** (auto) | « Montre-moi » (1) |  |
| 8 | On a le droit de changer de fin | **c** (auto) | exploration libre dans l'appli |  |

#### Partir du début et déambuler (`creer/methode-debut`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Écrire pour découvrir | **c** (auto) | exploration libre dans l'appli |  |
| 2 | Une question « Et si… ? » | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Un personnage et ce qu'il veut | **c** (auto) | « Montre-moi » (1) |  |
| 4 | Un lieu ou une image | **c** (auto) | exploration libre dans l'appli |  |
| 5 | La première scène | **c** (auto) | « Montre-moi » (1) |  |
| 6 | « Et ensuite ? » et le dé des surprises | **c** (auto) | « Montre-moi » (1) |  |
| 7 | Les pièges du jardinier | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 8 | Le brouillon a le droit d'être raté | **c** (auto) | « Montre-moi » (1) |  |
| 9 | Réécrire | **c** (auto) | « Montre-moi » (1) |  |

#### La méthode du flocon (`creer/methode-flocon`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Un flocon qui grandit | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Les 5 étapes (en version simple) | **c** (auto) | « Montre-moi » (1) |  |
| 3 | 1️⃣ Une phrase | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 4 | 2️⃣ Un paragraphe | **c** (auto) | exploration libre dans l'appli |  |
| 5 | 3️⃣ Les personnages | **c** (auto) | exploration libre dans l'appli |  |
| 6 | 4️⃣ Tout développer | **c** (auto) | exploration libre dans l'appli |  |
| 7 | 5️⃣ Les cartes de scènes | **c** (auto) | « Montre-moi » (1) |  |
| 8 | Écrire pour de vrai | **c** (auto) | exploration libre dans l'appli |  |

#### Écrire avec des contraintes et à plusieurs (`creer/methode-contraintes`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Une règle qui donne des idées | **c** (auto) | exploration libre dans l'appli |  |
| 2 | Le lipogramme | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 3 | Défi : sans la lettre e | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 4 | Une seule voyelle | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 5 | Une histoire, 99 façons | **c** (auto) | exploration libre dans l'appli |  |
| 6 | Le cadavre exquis | **c** (auto) | « Montre-moi » (1) |  |
| 7 | L'histoire en relais | **c** (auto) | « Montre-moi » (1) |  |
| 8 | Les dés à histoires | **c** (auto) | « Montre-moi » (1) |  |

#### Mélanger les méthodes : mon carnet d'écrivain (`creer/methode-melanger`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | La plupart des écrivains mélangent | **c** (auto) | exploration libre dans l'appli |  |
| 2 | Fabrique ta recette | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 3 | Un carnet d'écrivain | **c** (auto) | exploration libre dans l'appli |  |
| 4 | Les personnages | **c** (auto) | exploration libre dans l'appli |  |
| 5 | Les lieux | **c** (auto) | exploration libre dans l'appli |  |
| 6 | Le plan | **c** (auto) | exploration libre dans l'appli |  |
| 7 | Imprimer et garder | **c** (auto) | exploration libre dans l'appli |  |

#### Comment marche une BD (`creer/bd-lire`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 2 | Dans quel ordre lire ? | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Remets les cases dans l'ordre | **c** (auto) | « Montre-moi » (1) |  |
| 4 | Le temps caché dans la gouttière | **c** (auto) | « Montre-moi » (1) |  |
| 5 | Les bulles | **c** (auto) | exploration libre dans l'appli |  |
| 6 | Le récitatif : la voix du narrateur | **c** (auto) | exploration libre dans l'appli |  |
| 7 | Les onomatopées : écrire les bruits | **c** (auto) | exploration libre dans l'appli |  |
| 8 | Les plans : près ou loin ? | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 9 | Les angles : d'en haut, d'en bas | **c** (auto) | exploration libre dans l'appli |  |
| 10 | La taille des cases, c'est le temps | **c** (auto) | exploration libre dans l'appli |  |
| 11 | Le hors-champ : ce qu'on ne voit pas | **c** (auto) | « Montre-moi » (1) |  |
| 12 | Petit dictionnaire de la BD | **c** (auto) | exploration libre dans l'appli |  |

#### Raconter en images (`creer/raconter-images`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | D'une histoire écrite à des cases | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Un moment clé par case | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Une case, un instant | **c** (auto) | exploration libre dans l'appli |  |
| 4 | Choisir le plan de chaque case | **c** (auto) | exploration libre dans l'appli |  |
| 5 | Montrer l'émotion sur le visage | **c** (auto) | exploration libre dans l'appli |  |
| 6 | Bulle, récitatif ou onomatopée ? | **c** (auto) | exploration libre dans l'appli |  |
| 7 | L'ordre de lecture | **c** (auto) | « Montre-moi » (1) |  |
| 8 | Le temps passe dans la gouttière | **c** (auto) | exploration libre dans l'appli |  |
| 9 | Une grande case pour le grand moment | **c** (auto) | exploration libre dans l'appli |  |
| 10 | Mon découpage, puis l'atelier | **c** (auto) | « Montre-moi » (1) |  |

#### L'atelier de bande dessinée (`creer/atelier-bd`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Ton atelier | **c** (auto) | « Montre-moi » (2) |  |
| 2 | Découper la feuille en cases | **c** (auto) | « Montre-moi » (2) |  |
| 3 | Crayon, feutre, règle et gomme | **c** (auto) | « Montre-moi » (2) |  |
| 4 | Mettre un décor dans une case | **c** (auto) | « Montre-moi » (1) |  |
| 5 | La fabrique de personnages | **c** (auto) | « Montre-moi » (1) |  |
| 6 | Faire parler, penser, crier | **c** (auto) | « Montre-moi » (1) |  |
| 7 | Récitatifs et onomatopées | **c** (auto) | « Montre-moi » (2) |  |
| 8 | Autocollants et images importées | **c** (auto) | « Montre-moi » (2) |  |
| 9 | Choisir, déplacer, calques | **c** (auto) | « Montre-moi » (2) |  |
| 10 | Pages, signature, impression | **c** (auto) | « Montre-moi » (2) |  |

#### C'est moi qui l'ai créé ! (`creer/droit-auteur`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Qu'est-ce qu'une œuvre ? | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Protégée toute seule, tout de suite | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 3 | Deux familles de droits | **c** (auto) | « Montre-moi » (1) |  |
| 4 | Les droits moraux | **c** (auto) | « Montre-moi » (1) |  |
| 5 | Les droits patrimoniaux | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 6 | Toute la vie, et 70 ans après | **c** (auto) | « Montre-moi » (1) |  |
| 7 | La feuille et l'œuvre | **c** (auto) | « Montre-moi » (1) |  |
| 8 | Le © et la marque | **c** (auto) | « Montre-moi » (1) |  |
| 9 | Signe ton œuvre | **c** (auto) | « Montre-moi » (1) |  |

#### Ce qu'on peut faire, ce qu'on ne peut pas (`creer/permis-interdit`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | La règle : on demande | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Ce qui est toujours permis | **c** (auto) | « Montre-moi » (1) |  |
| 3 | S'inspirer ou copier ? | **c** (auto) | « Montre-moi » (1) |  |
| 4 | Les exceptions : à la maison | **c** (auto) | « Montre-moi » (1) |  |
| 5 | Citer, parodier, apprendre | **c** (auto) | « Montre-moi » (1) |  |
| 6 | L'atelier de la citation | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 7 | Ce qui n'est jamais permis | **c** (auto) | « Montre-moi » (1) |  |
| 8 | À toi de juger | **c** (auto) | « Montre-moi » (1) |  |
| 9 | Et sur Internet ? | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |

#### Les licences : donner la permission (`creer/licences`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Une permission donnée d'avance | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Les quatre briques | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Les six licences | **c** (auto) | « Montre-moi » (2) |  |
| 4 | CC0 : je donne tout | **c** (auto) | « Montre-moi » (1) |  |
| 5 | Partager dans les mêmes conditions | **b?** (auto) | défi / à toi / score : essai-erreur possible (à vérifier) |  |
| 6 | Mélanger deux œuvres | **b** (auto) | question à choix en boutons du texte (remix) : on peut tout cliquer |  |
| 7 | Une licence, c'est pour toujours | **c** (auto) | « Montre-moi » (1) |  |
| 8 | Les logiciels libres | **c** (auto) | « Montre-moi » (1) |  |
| 9 | Des licences pour de vrai | **c** (auto) | « Montre-moi » (1) |  |

#### Choisis la licence de ton œuvre (`creer/ma-licence`)

| p. | page | classe | ce qu'on y fait | conversion / statut |
|---|---|---|---|---|
| 1 | Avant de choisir | **c** (auto) | « Montre-moi » (1) |  |
| 2 | Les questions | **c** (auto) | « Montre-moi » (1) |  |
| 3 | Ton badge et ta mention | **c** (auto) | « Montre-moi » (1) |  |
| 4 | Tes autocollants | **c** (auto) | « Montre-moi » (1) |  |
| 5 | Dans ta bande dessinée | **c** (auto) | « Montre-moi » (1) |  |

