# language: fr
# Les parcours : des chemins de livres, calculés d'après « ce qu'il faut avoir lu avant » (moteur, sans navigateur).
# Code : commun/parcours-graphe.js (livres, avant, apres, pourquoi, arbre, etat, suivant, nombreLus),
#        rayons/parcours.js (les dix-sept parcours et leur livre-but), rayons/parcours/prerequis.js (qui prépare qui).

Fonctionnalité: Les parcours, calculés depuis les prérequis
  Un parcours part d'un livre-but et remonte tout ce qu'il faut avoir lu avant.
  L'arbre se range en étages : en bas les livres pour commencer, en haut le but.

  Règle: Les parcours et les prérequis tiennent debout (sans navigateur)

    Scénario: Dix-sept parcours, sans livre inconnu ni boucle
      Alors la bibliothèque propose 17 parcours, et chacun mène à un livre qui existe
      Et chaque livre demandé « avant » un autre existe dans les catalogues
      Et aucun livre ne se demande lui-même avant, même de loin

    Scénario: Chaque prérequis a sa raison
      Alors avant « Les licences : donner la permission », il faut avoir lu « Ce qu'on peut faire, ce qu'on ne peut pas », parce que : « donner la permission de ce qui est interdit »
      Et après « Jardinier ou architecte ? », on peut lire : Partir de la fin ; Partir du début et déambuler ; La méthode du flocon

  Règle: Un parcours se range en étages, du premier livre jusqu'au but (sans navigateur)

    Scénario: « Ce que je crée m'appartient » : quatre livres à la file
      Étant donné le parcours « Ce que je crée m'appartient »
      Alors ce parcours a 4 livres, et son but est « Choisis la licence de ton œuvre »
      Et ses étages, du bas vers le haut, sont :
        | C'est moi qui l'ai créé !               |
        | Ce qu'on peut faire, ce qu'on ne peut pas |
        | Les licences : donner la permission     |
        | Choisis la licence de ton œuvre         |

    Scénario: « Faire sa BD » rassemble des livres de trois planches
      Étant donné le parcours « Faire sa BD »
      Alors ce parcours a 9 livres, et son but est « L'atelier de bande dessinée »

  Règle: L'état d'un livre dépend de ce que j'ai lu (sans navigateur)

    Scénario: Au début, seul le premier livre est prêt
      Étant donné le parcours « Ce que je crée m'appartient »
      Alors le livre « C'est moi qui l'ai créé ! » est « prêt à lire »
      Et le livre « Ce qu'on peut faire, ce qu'on ne peut pas » est « plus tard »
      Et le livre suivant conseillé est « C'est moi qui l'ai créé ! »
      Et j'ai lu 0 livre de ce parcours

    Scénario: Lire un livre prépare le suivant
      Étant donné le parcours « Ce que je crée m'appartient »
      Quand j'ai lu jusqu'au bout : C'est moi qui l'ai créé !
      Alors le livre « C'est moi qui l'ai créé ! » est « lu »
      Et le livre « Ce qu'on peut faire, ce qu'on ne peut pas » est « prêt à lire »
      Et le livre « Les licences : donner la permission » est « plus tard »
      Et le livre suivant conseillé est « Ce qu'on peut faire, ce qu'on ne peut pas »
      Et j'ai lu 1 livre de ce parcours

    Scénario: Un livre commencé et prêt passe avant un livre prêt jamais ouvert
      Étant donné le parcours « Faire sa BD »
      Quand j'ai seulement commencé « Du croquis à la fiche »
      Alors le livre « Du croquis à la fiche » est « commencé »
      Et le livre suivant conseillé est « Du croquis à la fiche »

    Scénario: Quand tout est lu, le parcours est fini
      Étant donné le parcours « Ce que je crée m'appartient »
      Quand j'ai lu jusqu'au bout : C'est moi qui l'ai créé ! ; Ce qu'on peut faire, ce qu'on ne peut pas ; Les licences : donner la permission ; Choisis la licence de ton œuvre
      Alors plus aucun livre n'est conseillé : le parcours est fini
      Et j'ai lu 4 livres de ce parcours
