# language: fr
# Rayon Probabilités : les dés — le livre « Les dés qui tournent en rond » (livre.html?l=probabilites/non-transitifs).
# Code : rayons/probabilites/livres/non-transitifs.js (les dés Rouge, Bleu, Vert, les dés d'Efron, le cercle « qui bat qui »),
#        moteur/des.js (la règle « duel »), moteur/grille.js, moteur/simulation.js, moteur/hypothese-des.js.

@navigateur
Fonctionnalité: Des dés où chacun est battu par un autre
  Rouge (2, 2, 4, 4, 9, 9), Bleu (1, 1, 6, 6, 8, 8), Vert (3, 3, 5, 5, 7, 7) : je choisis un dé,
  l'ordinateur choisit après moi celui qui le bat. Il n'y a pas de meilleur dé.

  Règle: Aucun dé n'est le meilleur

    Scénario: Je parie sur le Rouge à cause de son 9
      Étant donné le livre de dés « Les dés qui tournent en rond » ouvert à la page « Trois dés bizarres »
      Quand je choisis la carte « Rouge » de mon hypothèse
      Et je choisis la raison « Celui qui a le plus gros nombre (le 9 du Rouge) »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « La réponse : Aucun : chacun est battu par un autre. Une surprise »
      Et la règle rappelée sous ma comparaison dit « le Rouge a aussi deux petits 2 qui perdent presque toujours »
      Et la page de gauche dit « il existe un autre dé qui le bat le plus souvent »

    Scénario: Rouge contre Vert : 16 cases sur 36 seulement
      Étant donné le livre de dés « Les dés qui tournent en rond » ouvert à la page « Un duel »
      Quand j'écris « 18 » comme hypothèse
      Et je choisis la raison « La moitié : même moyenne »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 18 cases. Le résultat : 16 cases. Il y a 2 cases d'écart »
      Et la grille des duels montre 16 ✔ et 20 ✘
      Et l'appli de droite dit « Toi : Rouge — Ordi : Vert »
      Et l'appli de droite dit « Tu gagnes 4/9 ≈ 44,4 % des duels, l'ordi 5/9 ≈ 55,6 %. »
      Quand je touche, dans la grille des deux dés, la case de la ligne 5 et de la colonne 1
      Alors la bulle dit « Ton 9 contre son 3 : tu gagnes. »
      Quand je touche, dans la grille des deux dés, la case de la ligne 1 et de la colonne 1
      Alors la bulle dit « Ton 2 contre son 3 : l'ordinateur gagne. »

  Règle: Quel que soit mon dé, l'ordinateur prend celui qui le bat 5 fois sur 9

    Contexte:
      Étant donné le livre de dés « Les dés qui tournent en rond » ouvert à la page « Ça tourne en rond »
      Et je choisis la carte « Le Vert » de mon hypothèse
      Et je choisis la raison « Le Vert a battu le Rouge, donc c'est le plus fort »
      Et je verrouille mon hypothèse

    Scénario: Le Vert bat le Rouge, mais pas le Bleu
      Alors la comparaison de mon hypothèse dit « Ce qui se passe : Le Rouge. Une surprise »
      Et la règle rappelée sous ma comparaison dit « le Vert bat le Rouge, mais pas le Bleu. Les dés tournent en rond. »
      Et le dessin « Qui bat qui ? » montre 3 flèches « bat 5/9 »

    Plan du scénario: Je change de dé, l'ordinateur change aussi
      Quand je prends le dé « <moi> » parmi les dés spéciaux
      Alors la bulle du livre finit par dire « Tu prends <moi> → l'ordinateur prend <ordi>, et gagne 5/9 ≈ 55,6 % des duels. »
      Et l'appli de droite dit « Les 36 duels possibles : <moi> (lignes) contre <ordi> (colonnes). »

      Exemples:
        | moi   | ordi  |
        | Rouge | Vert  |
        | Bleu  | Rouge |
        | Vert  | Bleu  |

  Règle: Un duel est imprévisible, mille duels penchent du côté de l'ordinateur

    Contexte:
      Étant donné le livre de dés « Les dés qui tournent en rond » ouvert à la page « Un duel ou mille duels »

    Scénario: Un seul duel
      Quand je touche « Un duel »
      Alors le compteur des lancers indique « 1 duel »
      Et la bulle du livre finit par dire « ce duel »

    Scénario: Mille duels, combien pour l'ordinateur ?
      Quand j'écris « 550 » comme hypothèse
      Et je choisis la raison « 20 sur 36 de 1 000 : un peu plus de la moitié »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 550 duels. »
      Et la comparaison de mon hypothèse me trouve proche du résultat
      Et la comparaison de mon hypothèse dit « Le calcul : 20/36 de 1 000, environ 556. »
      Et le compteur des lancers indique « 1 000 duels »
      Et la bulle du livre finit par dire « (exact : 55,6 %) »

    Scénario: L'aide du graphique des duels
      Quand je déplie l'aide « Comment lire ce graphique »
      Alors l'aide dépliée explique « Ici, il n'y a que trois colonnes : l'ordinateur gagne, égalité, tu gagnes. »

  Règle: Les quatre dés d'Efron tournent aussi en rond, encore plus fort

    Scénario: Le Jaune bat l'Orange 4 fois sur 6, et se fait battre par le Gris
      Étant donné le livre de dés « Les dés qui tournent en rond » ouvert à la page « Les quatre dés d'Efron »
      Quand j'écris « 2 » comme hypothèse
      Et je choisis la raison « Le Jaune a une moyenne de 2,67, moins que 3 : il perd »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 2 fois sur 6. Le résultat : 4 fois sur 6. »
      Et la règle rappelée sous ma comparaison dit « ce qui compte, c'est combien de fois il gagne : 4 faces sur 6 »
      Quand je prends le dé « Jaune » parmi les dés spéciaux
      Alors la bulle du livre finit par dire « Tu prends Jaune → l'ordinateur prend Gris et gagne 2/3 ≈ 66,7 % des duels. »
      Et le dessin « Qui bat qui ? » montre 4 flèches « bat 2/3 »
