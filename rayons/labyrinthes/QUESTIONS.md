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

## Labyrinthes bizarres (automate, hilbert, fractal, tresse, unicursal)

19. **Automate, 3e réparation** : tresse (ouvrir le bout des culs-de-sac) ou couper les boucles ? *Choix appliqué : les deux sont proposés sur la page (« Montre-moi la tresse » / « couper les boucles ») ; la tresse est le choix par défaut (c'est la retouche habituelle de Mazectric et elle renvoie au livre « tressé ») ; couper les boucles remplit des cellules de sol sans jamais couper un couloir et donne un labyrinthe presque parfait. Les culs-de-sac sans couloir juste derrière, ou les boucles impossibles à couper sans couper un couloir, sont laissés et le texte le dit.*
20. **Automate, entrée et sortie** : entrée en haut (2e colonne), sortie en bas (avant-dernière colonne), ouvertes à l'étape 4 seulement ; « cases coupées » = sol hors du plus grand morceau (ou du morceau de l'entrée une fois ouverte). *Choix appliqué.*
21. **Automate, grille réparée** : celle que l'enfant a fait pousser dans « À toi de jouer » dès qu'il y a touché (génération, graine, case dessinée), sinon l'exemple du livre (graine 7, 31 × 31). Rien n'est gardé en mémoire d'une visite à l'autre. *Choix appliqué.*
22. **Labyrinthe de départ des films tressé / fractal / unicursal** : choisi par un « dé discret » (graine) dont le film ne montre pas le résultat ; « 🎲 Un autre » change donc de labyrinthe de départ. Hilbert n'a pas de hasard : pas de bouton « Un autre ». *Choix appliqué.*
23. **Unicursal : où couper la boucle** : toujours entre A1 et A2 (le long du bord ouest) : entrée et sortie côte à côte, comme les labyrinthes de cathédrale où l'on va au centre et revient. *Choix appliqué.*
24. **Hilbert, À toi de jouer** : tout couloir unique de A1 à D1 passant partout est accepté ; le juge dit en plus si c'est exactement la courbe de Hilbert (réussite gardée seulement dans ce cas). Tailles 2 × 2, 4 × 4, 8 × 8. *Choix appliqué.*
25. **Fractal, À toi de jouer** : le modèle est le bloc en haut à gauche que l'enfant fabrique (le calque rouge le montre en grand en direct) ; niveau 2 seulement (4 × 4 ou 9 × 9). *Choix appliqué.*
26. **Tressé / unicursal, « À toi de jouer » non sauvegardés entre deux visites ?** Ils le sont (comme l'atelier libre), modèle rouge compris ; « 🎲 Un autre » donne un nouveau labyrinthe. *Choix appliqué.*
