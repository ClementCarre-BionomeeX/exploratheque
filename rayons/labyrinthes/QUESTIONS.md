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

## Labyrinthes bizarres (automate, hilbert, fractal, tresse, unicursal)

11. **Automate, 3e réparation** : tresse (ouvrir le bout des culs-de-sac) ou couper les boucles ? *Choix appliqué : les deux sont proposés sur la page (« Montre-moi la tresse » / « couper les boucles ») ; la tresse est le choix par défaut (c'est la retouche habituelle de Mazectric et elle renvoie au livre « tressé ») ; couper les boucles remplit des cellules de sol sans jamais couper un couloir et donne un labyrinthe presque parfait. Les culs-de-sac sans couloir juste derrière, ou les boucles impossibles à couper sans couper un couloir, sont laissés et le texte le dit.*
12. **Automate, entrée et sortie** : entrée en haut (2e colonne), sortie en bas (avant-dernière colonne), ouvertes à l'étape 4 seulement ; « cases coupées » = sol hors du plus grand morceau (ou du morceau de l'entrée une fois ouverte). *Choix appliqué.*
13. **Automate, grille réparée** : celle que l'enfant a fait pousser dans « À toi de jouer » dès qu'il y a touché (génération, graine, case dessinée), sinon l'exemple du livre (graine 7, 31 × 31). Rien n'est gardé en mémoire d'une visite à l'autre. *Choix appliqué.*
14. **Labyrinthe de départ des films tressé / fractal / unicursal** : choisi par un « dé discret » (graine) dont le film ne montre pas le résultat ; « 🎲 Un autre » change donc de labyrinthe de départ. Hilbert n'a pas de hasard : pas de bouton « Un autre ». *Choix appliqué.*
15. **Unicursal : où couper la boucle** : toujours entre A1 et A2 (le long du bord ouest) : entrée et sortie côte à côte, comme les labyrinthes de cathédrale où l'on va au centre et revient. *Choix appliqué.*
16. **Hilbert, À toi de jouer** : tout couloir unique de A1 à D1 passant partout est accepté ; le juge dit en plus si c'est exactement la courbe de Hilbert (réussite gardée seulement dans ce cas). Tailles 2 × 2, 4 × 4, 8 × 8. *Choix appliqué.*
17. **Fractal, À toi de jouer** : le modèle est le bloc en haut à gauche que l'enfant fabrique (le calque rouge le montre en grand en direct) ; niveau 2 seulement (4 × 4 ou 9 × 9). *Choix appliqué.*
18. **Tressé / unicursal, « À toi de jouer » non sauvegardés entre deux visites ?** Ils le sont (comme l'atelier libre), modèle rouge compris ; « 🎲 Un autre » donne un nouveau labyrinthe. *Choix appliqué.*
