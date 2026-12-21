# language: fr
# Rayon Probabilités : les dés — le livre « La somme de deux dés » (livre.html?l=probabilites/somme-deux-des).
# Code : rayons/probabilites/livres/somme-deux-des.js (les pages), moteur/grille.js (la grille de tous les cas),
#        moteur/simulation.js (le graphique des lancers), moteur/hypothese-des.js (l'hypothèse et ses voiles),
#        rayons/graphiques/lecture.js (« ❓ Comment lire »).

@navigateur
Fonctionnalité: La somme de deux dés
  Je lance un dé rouge et un dé bleu et j'additionne. La grille montre tous les cas (une case = un cas),
  le graphique compte les lancers (barres pleines) et montre la chance exacte (contours pointillés).
  Avant chaque réponse, je verrouille une hypothèse.

  Règle: Je dis d'abord quelle somme sortira le plus souvent, et seulement après l'appli lance les dés

    Contexte:
      Étant donné le livre de dés « La somme de deux dés » ouvert à la page « Deux dés, une somme »

    Scénario: Avant le verrou, le graphique est voilé et rien n'est lancé
      Alors mon hypothèse demande « Avec deux D6, quelle somme sortira le plus souvent ? »
      Et mon hypothèse rappelle « Les sommes vont de 2 (1 + 1) à 12 (6 + 6). »
      Et les contours pointillés du graphique des lancers sont voilés
      Et le compteur des lancers indique « 0 lancer »
      Et le bouton « Lancer encore une fois » reste bloqué tant que je n'ai pas verrouillé mon hypothèse

    Scénario: Je parie sur le 7, avec la bonne raison
      Quand j'écris « 7 » comme hypothèse
      Et je choisis la raison « La somme qui a le plus de façons de tomber »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Pile la bonne valeur ! »
      Et la comparaison de mon hypothèse dit « Le 7 se fait de 6 façons (1 + 6, 2 + 5, 3 + 4, 4 + 3, 5 + 2, 6 + 1) »
      Et la règle rappelée sous ma comparaison dit « Ta raison était la bonne règle »
      Et le compteur des lancers indique « 1 000 lancers »
      Et les contours pointillés du graphique des lancers ne sont plus voilés
      Et la page de gauche dit « L'appli a lancé les dés 1 000 fois. »
      Et le bouton « Lancer encore une fois » est maintenant utilisable
      Et mon hypothèse reste verrouillée sur « 7 », sans rien de modifiable

    Scénario: Je parie sur le 12 parce que « les grands nombres, c'est mieux »
      Quand j'écris « 12 » comme hypothèse
      Et je choisis la raison « Les grands nombres, c'est mieux »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 12. Le résultat : 7. »
      Et la comparaison de mon hypothèse dit « Il y a 5 d'écart : le résultat est plus petit que ce que tu pensais. »
      Et la règle rappelée sous ma comparaison dit « 12 ne se fait que d'une façon : 6 + 6. »

  Règle: La grille montre tous les cas, et compter des cases, c'est compter des chances

    Plan du scénario: Je touche une case, l'appli donne la chance de sa somme
      Étant donné le livre de dés « La somme de deux dés » ouvert à la page « Compter les chances »
      Quand je touche, dans la grille des deux dés, la case de la ligne <rouge> et de la colonne <bleu>
      Alors <cases> cases de la grille des deux dés sont entourées
      Et l'appli de droite dit « <lecture> »
      Et la bulle dit « <bulle> »

      Exemples:
        | rouge | bleu | cases | lecture                      | bulle                       |
        | 3     | 4    | 6     | Somme 7 : 6 cases sur 36     | Somme 7 : 6 cases sur 36    |
        | 1     | 1    | 1     | Somme 2 : 1 case sur 36      | Somme 2 : 1 case sur 36     |
        | 6     | 4    | 3     | Somme 10 : 3 cases sur 36    | Somme 10 : 3 cases sur 36   |

    Scénario: Combien de cases pour le 7 ? Je compte avant de voir
      Étant donné le livre de dés « La somme de deux dés » ouvert à la page « Toutes les façons de tomber »
      Alors le bouton « Montre-moi le 7 » reste bloqué tant que je n'ai pas verrouillé mon hypothèse
      Quand j'écris « 5 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 5. Le résultat : 6. »
      Et 6 cases de la grille des deux dés sont entourées
      Quand je touche « Montre-moi le 12 »
      Alors 1 cases de la grille des deux dés sont entourées
      Et l'appli de droite dit « Somme 12 : 1 case sur 36 »

    Scénario: L'aide « Comment lire cette grille »
      Étant donné le livre de dés « La somme de deux dés » ouvert à la page « Compter les chances »
      Alors l'aide « Comment lire cette grille » est repliée
      Quand je déplie l'aide « Comment lire cette grille »
      Alors l'aide dépliée explique « Chaque ligne est une face du dé rouge »
      Et l'aide dépliée explique « Il y a 6 × 6 = 36 cases, et elles ont toutes la même chance »

  Règle: Un lancer est imprévisible, beaucoup de lancers collent aux contours pointillés

    Scénario: Je remplis le graphique petit à petit
      Étant donné le livre de dés « La somme de deux dés » ouvert à la page « Comment lire le graphique »
      Quand je touche « Remettre à zéro »
      Alors l'écart du graphique des lancers indique « pas encore de lancer »
      Quand je touche « Lancer une fois »
      Alors le compteur des lancers indique « 1 lancer »
      Et la bulle du livre finit par dire « a maintenant une barre de hauteur 1 »
      Et une seule colonne du graphique des lancers a une barre pleine
      Quand je touche « Lancer 10 fois »
      Alors le compteur des lancers indique « 11 lancers »
      Et la bulle du livre finit par dire « Touche une colonne pour lire sa hauteur. »

    Scénario: Je touche une colonne vide, la phrase sous le graphique lit sa chance exacte
      Étant donné le livre de dés « La somme de deux dés » ouvert à la page « Comment lire le graphique »
      Quand je touche « Remettre à zéro »
      Et je touche la colonne 7 du graphique des lancers
      Alors la phrase sous le graphique des lancers dit « 7 : pas encore de lancer, la barre est vide. »
      Et la phrase sous le graphique des lancers dit « environ 16,7 fois sur 100 lancers »

    Scénario: L'aide « Comment lire ce graphique »
      Étant donné le livre de dés « La somme de deux dés » ouvert à la page « Comment lire le graphique »
      Quand je déplie l'aide « Comment lire ce graphique »
      Alors l'aide dépliée explique « Une colonne = un résultat possible (somme des deux dés). Son nom est écrit dessous : de 2 à 12. »
      Et l'aide dépliée explique « Le contour pointillé montre où la barre devrait arriver si le hasard était parfaitement juste »

    Scénario: Après 10 000 lancers, les barres pleines collent aux contours
      Étant donné le livre de dés « La somme de deux dés » ouvert à la page « Beaucoup de lancers, c'est prévisible »
      Quand je choisis la carte « Presque collées aux contours » de mon hypothèse
      Et je choisis la raison « Avec beaucoup de lancers, les surprises se compensent »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « C'est bien ce qui se passe ! »
      Et le compteur des lancers indique « 10 000 lancers »
      Et chaque barre pleine du graphique des lancers est à moins de 2 points de pourcentage de son contour pointillé
      Et la bulle du livre finit par dire « 10 000 lancers : écart »

    Scénario: Quatre courses de 10 000 lancers mettent toutes le 7 en tête
      Étant donné le livre de dés « La somme de deux dés » ouvert à la page « Quatre courses en même temps »
      Alors le graphique des lancers montre 4 courses
      Quand je choisis la carte « Des sommes différentes selon les courses » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui se passe : La même somme dans les quatre courses. Une surprise »
      Et la bulle du livre finit par dire « En tête des 4 courses : 7 · 7 · 7 · 7. Elles sont d'accord ! »

  Règle: Deux dés pareils font un toit pointu, deux dés différents un plateau

    Scénario: Un D4 et un D6 : trois sommes à égalité en tête
      Étant donné le livre de dés « La somme de deux dés » ouvert à la page « Un D4 et un D6 »
      Quand j'écris « 1 » comme hypothèse
      Et je choisis la raison « Comme pour deux D6, une seule somme au sommet »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Les sommes 5, 6 et 7 ont chacune 4 cases sur 24. »
      Et la règle rappelée sous ma comparaison dit « plusieurs diagonales ont la même longueur »
      Et l'appli de droite dit « Somme 6 : 4 cases sur 24 »

    Scénario: Je change les dés moi-même
      Étant donné le livre de dés « La somme de deux dés » ouvert à la page « Deux dés pareils : un toit pointu »
      Quand je règle le « Dé rouge » sur « D6 »
      Et je règle le « Dé bleu » sur « D12 »
      Alors l'appli de droite dit « D6 + D12 : 72 cases en tout. »
      Et la page de gauche dit « D6 + D12, sommet : 7, 8, 9, 10, 11, 12, 13. »
      Quand je touche « Montre-moi D20 + D20 »
      Alors l'appli de droite dit « Somme 21 : 20 cases sur 400 »
