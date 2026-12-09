# Questions à revoir — rayon Labyrinthes

Chaque question a reçu une réponse par défaut (appliquée) ; à confirmer ou changer.

1. **Relancer un dé avant d'agir** : le juge prend le *dernier* lancer de la bonne sorte fait avant le geste suivant ; relancer n'est donc pas compté comme une erreur (un enfant peut « tricher » en relançant). *Choix appliqué : toléré, sans message.*
2. **Lancer un dé quand ce n'est pas nécessaire** (case au bord de l'arbre binaire, un seul voisin libre du fil d'Ariane) : ignoré. En revanche, casser sans lancer le dé quand il fallait le lancer est une erreur (« c'est le hasard qui choisit »). *Choix appliqué.*
3. **Fil d'Ariane : reculer jusqu'au bout** : quand toutes les cases sont visitées, l'enfant peut s'arrêter sans rembobiner toute la pile (les « reculer » restants sont facultatifs). *Choix appliqué.*
4. **Ordre de parcours imposé** : arbre binaire et serpentin vont en ordre de lecture (le pion avance tout seul) ; le serpentin part du haut (couloir en haut) et descend. Le fil d'Ariane part toujours de A1 (pas de « case de départ au hasard »). *Choix appliqué pour garder le jeu simple et le juge déterministe.*
5. **Dé de la série (serpentin)** : un dé « à N faces » virtuel, N = longueur de la série ; le livre explique comment faire avec un dé à 6 faces. *Choix appliqué.*
6. **Livre « secret », partie Regarder** : on y regarde les familles fusionner (c'est l'algorithme de Kruskal, mur au hasard + garder si même famille). Cela dévoile un peu le futur livre « Les familles qui fusionnent ». *Choix appliqué : c'est l'illustration la plus directe du compteur magique ; la méthode est dans `boite/methodes/familles.js`, réutilisable par le livre kruskal.*
7. **Livre « secret », À toi de jouer** : pas de méthode à suivre, donc pas de rejeu au ralenti ; validation sur le résultat seulement (relié, boucles, compteur). *Choix appliqué.*
8. **Atelier libre, « cases pas atteintes »** : comptées depuis A1. *Choix appliqué (simple à expliquer).*
9. **Couleurs des familles** : 24 couleurs ; au-delà (grandes grilles), deux familles éloignées peuvent partager une couleur. *Choix appliqué.*
10. **Sauvegarde** : « À toi de jouer » et l'atelier gardent le travail en cours dans la progression du livre (localStorage). *Choix appliqué.*
