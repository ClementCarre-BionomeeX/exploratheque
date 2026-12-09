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

## Atelier à blocs

11. **Défi « 5 blocs max »** : on compte seulement les **blocs-instructions** (ceux qui s'empilent : aller, casser, répéter, si…), pas les blocs-valeurs emboîtés dedans (cases, conditions, hasard, nombres) ni le chapeau 🏁. En comptant tous les blocs, aucun labyrinthe parfait ne tient en 5. Une solution en 4 : marquer la case courante ; tant que pas toutes visitées : aller en (au hasard dans les cases visitées) ; avancer vers (au hasard dans les voisins non visités). *Choix appliqué.*
12. **Défi « jamais vers l'ouest »** : interdit = le pion va dans une case de la **même ligne, plus à gauche** (avec « aller en » ou « avancer »). Sauter à une autre ligne est permis (sinon l'ordre de lecture serait interdit). Casser un mur à l'ouest sans y aller est permis. Le programme doit aussi faire un labyrinthe parfait. *Choix appliqué.*
13. **Vérification des défis** : le programme est lancé 5 fois (hasards fixes différents) sur la grille choisie (au moins 4 × 4) ; il doit finir et être parfait à chaque fois. *Choix appliqué.*
14. **Boucles sans fin** : l'atelier arrête un programme quand rien n'a changé sur le plateau depuis 4 000 étapes, ou au bout de 300 000 étapes, avec un message gentil. *Choix appliqué.*
15. **Boîtes (variables)** : en plus de la pile et de la liste, des « 📦 boîtes » nommées (variables Blockly) retiennent une case ou un nombre. Indispensables pour plusieurs méthodes (promenade, Wilson, Eller, division). *Choix appliqué.*
16. **Programmes officiels écrits autrement que les livres** : les familles (kruskal) tirent une case au hasard puis un voisin d'une autre couleur (au lieu d'un mur au hasard sans remise) ; Eller donne la porte obligatoire vers le sud à la première case (à gauche) de chaque famille sans porte ; la division garde les salles dans la pile (deux coins par salle) au lieu d'une récursion. Tous font toujours des labyrinthes parfaits (vérifié par `programmes/fabriquer.mjs` et `tests/blocs-laby.cjs`). *Choix appliqué ; à aligner quand les livres prim, kruskal, wilson, eller et division seront écrits.*
17. **« Voir en blocs »** : bouton en haut de l'établi de démonstration et du film (pas dans « À toi de jouer », pour ne pas souffler la réponse), si un programme a l'id du livre ou de la méthode. Le livre « secret » (méthode `familles`) n'en a pas. *Choix appliqué.*
18. **Case de départ** = A1, et le pion part de A1 à chaque lancement. *Choix appliqué.*
