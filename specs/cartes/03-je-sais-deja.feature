# language: fr
# Rayon Probabilités : les cartes — le livre « Je sais déjà quelque chose » (livre.html?l=cartes/je-sais-deja).
# Code : rayons/cartes/livres/je-sais-deja.js (les indices, le labo, « Devine la carte »), rayons/cartes/widgets.js
#        (la grille qui grise, la fraction, le pari, le simulateur qui jette des tirages), rayons/cartes/jeu.js.

@navigateur
Fonctionnalité: Un indice change les chances
  Quand je sais déjà quelque chose sur la carte cachée, les cartes impossibles sont grisées : le nombre du bas
  de la fraction devient le nombre de cartes encore possibles.

  Règle: Un indice grise les cartes impossibles et change le total

    Scénario: « C'est une figure » : la chance d'un roi passe à 1 sur 3
      Étant donné le livre « Je sais déjà quelque chose » ouvert à la page « On grise ce qui est impossible »
      Alors la fraction sous la grille dit « 4 cartes qui gagnent sur 52 cartes encore possibles »
      Quand je choisis la carte « 1 sur 13 (rien ne change) » de mon hypothèse
      Alors la comparaison de mon hypothèse dit « La chance : 1 sur 3. Une surprise »
      Et la comparaison de mon hypothèse dit « 4 rois parmi les 12 figures : 4/12 = 1/3. »
      Et 40 cartes de la grille sont grisées
      Et 4 cartes sont choisies dans la grille
      Et la fraction sous la grille dit « 4 cartes qui gagnent sur 12 cartes encore possibles »
      Et la consigne de la grille des cartes dit « Indice : c'est une figure. »

    Scénario: « La carte est rouge » : un cœur, c'est 13 sur 26
      Étant donné le livre « Je sais déjà quelque chose » ouvert à la page « Le nouveau total »
      Quand je touche le bouton « Montre-moi »
      Alors 26 cartes de la grille sont grisées
      Et la fraction sous la grille dit « 13 cartes qui gagnent sur 26 cartes encore possibles »
      Et la fraction sous la grille dit « 1 chance sur 2 »

    Scénario: Un indice qui ne sert à rien
      Étant donné le livre « Je sais déjà quelque chose » ouvert à la page « Un indice qui ne sert à rien »
      Quand je choisis la carte « monte » de mon hypothèse
      Et je choisis la raison « Il reste moins de cartes possibles »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui se passe : ne change pas. Une surprise »
      Et la comparaison de mon hypothèse dit « Avec l'indice : 1/13. Sans indice : 4/52 = 1/13. Pareil ! »
      Et la règle rappelée sous la comparaison dit « mais aussi moins de rois (1 au lieu de 4) : les deux diminuent pareil »
      Et 39 cartes de la grille sont grisées

    Scénario: Un indice peut rendre une chose impossible, ou certaine
      Étant donné le livre « Je sais déjà quelque chose » ouvert à la page « Impossible ou certain »
      Quand je touche le bouton « Montre-moi le pique »
      Alors la fraction sous la grille dit « 0 carte qui gagne sur 13 cartes encore possibles »
      Et la fraction sous la grille dit « impossible (0 chance) »
      Et la consigne de la grille des cartes dit « Les piques sont tous grisés ! »
      Quand je touche le bouton « Montre-moi le rouge »
      Alors la fraction sous la grille dit « 13 cartes qui gagnent sur 13 cartes encore possibles »
      Et la fraction sous la grille dit « certain (toutes les chances) »

    Scénario: Une carte grisée ne se choisit pas
      Étant donné le livre « Je sais déjà quelque chose » ouvert à la page « Le nouveau total »
      Quand je touche le bouton « Montre-moi »
      Alors la carte grisée « le 7 de pique » ne reçoit pas mes touchers

  Règle: Le labo des indices s'ouvre après trois réponses

    Scénario: Trois questions, puis je pose mes propres indices
      Étant donné le livre « Je sais déjà quelque chose » ouvert à la page « Le labo des indices »
      Alors le choix des indices attend mes réponses
      Et la consigne de la grille des cartes dit « Réponds d'abord aux trois questions (dans le texte). »
      Quand je réponds « 1 sur 26 » à la question « Indice « noire » : quelle chance d'avoir un as ? »
      Alors la réponse à la question « Indice « noire » : quelle chance d'avoir un as ? » dit « La chance : 1 sur 13. »
      Quand je réponds « 1 sur 3 » à la question « Indices « rouge » et « figure » : quelle chance d'avoir une dame ? »
      Alors la réponse à la question « Indices « rouge » et « figure » : quelle chance d'avoir une dame ? » dit « C'est bien ce qui se passe ! »
      Et le choix des indices attend mes réponses
      Quand je réponds « « noire » » à la question « Quel indice fait baisser la chance d'avoir un as (1 sur 13 sans indice) ? »
      Alors la réponse à la question « Quel indice fait baisser la chance d'avoir un as (1 sur 13 sans indice) ? » dit « L'indice qui fait baisser : « figure ». »
      Et la consigne de la grille des cartes dit « Le labo est ouvert : essaie d'autres indices. »
      Et le choix des indices est ouvert
      Quand je pose l'indice « aucun »
      Alors 0 carte de la grille est grisée
      Quand je pose l'indice « rouge »
      Et je pose l'indice « pas une figure »
      Alors 32 cartes de la grille sont grisées
      Quand je pose l'indice « rouge »
      Alors 12 cartes de la grille sont grisées

    # CONSTATS probabilites n° C3 : les 2 as noirs choisis à la 1re question restent « choisis » une fois grisés ; le compteur annonce
    #   « 2 cartes qui gagnent sur 12 » alors que le texte dit « aucun as n'est possible », puis « 2 sur 20 » sans que j'aie rien choisi.
    @bug
    Scénario: Défaut : des cartes grisées restent comptées comme gagnantes sous la grille
      Étant donné le livre « Je sais déjà quelque chose » ouvert à la page « Le labo des indices »
      Quand je réponds « 1 sur 26 » à la question « Indice « noire » : quelle chance d'avoir un as ? »
      Et je réponds « 1 sur 3 » à la question « Indices « rouge » et « figure » : quelle chance d'avoir une dame ? »
      Et je réponds « « noire » » à la question « Quel indice fait baisser la chance d'avoir un as (1 sur 13 sans indice) ? »
      Alors la fraction sous la grille dit « 2 cartes qui gagnent sur 12 cartes encore possibles »
      Quand je pose l'indice « aucun »
      Et je pose l'indice « rouge »
      Et je pose l'indice « pas une figure »
      Alors la fraction sous la grille dit « 2 cartes qui gagnent sur 20 cartes encore possibles »

  Règle: Devine la carte : chaque indice grise des cartes et fait monter ma chance

    Scénario: Cinq indices, puis une seule proposition
      Étant donné le livre « Je sais déjà quelque chose » ouvert à la page « Devine la carte »
      Alors je lis « Ta chance de deviner du premier coup : 1/52 = 1 chance sur 52. » dans l'appli
      Quand je touche le bouton « Un indice de plus »
      Alors 26 cartes de la grille sont grisées
      Et je lis « Ta chance de deviner du premier coup : 1/26 = 1 chance sur 26. » dans l'appli
      Quand je demande tous les indices de « Devine la carte »
      Alors la liste montre 5 indices et le bouton « Un indice de plus » est grisé
      Quand je propose une carte encore possible
      Alors la bulle annonce la carte secrète et ma chance, d'après les cartes qui restaient
      Et la carte secrète est marquée dans la grille
      Et le livre a gardé 1 hypothèse en mémoire
      Quand je propose une carte encore possible
      Alors le livre a gardé 1 hypothèse en mémoire

  Règle: Parier puis simuler avec un indice

    Scénario: Sachant que c'est une figure, plutôt un roi ou plutôt un cœur ?
      Étant donné le livre « Je sais déjà quelque chose » ouvert à la page « Parie : roi ou cœur ? »
      Alors 40 cartes de la grille sont grisées
      Quand je choisis la carte « plutôt un cœur » de mon hypothèse
      Et je choisis la raison « Il y a plus de cœurs que de rois dans le paquet »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui se passe : plutôt un roi. Une surprise »
      Et la comparaison de mon hypothèse dit « Roi : 4/12 = 1/3 = 33,3 % ; cœur : 3/12 = 1/4 = 25 %. L'indice a renversé la situation ! »
      Et la règle rappelée sous la comparaison dit « l'indice a grisé 10 cœurs sur 13, et aucun roi »
      Et 4 cartes sont choisies dans la grille

    Scénario: La simulation jette les tirages qui ne collent pas à l'indice
      Étant donné le livre « Je sais déjà quelque chose » ouvert à la page « Simuler un indice »
      Quand j'écris « 333 » comme hypothèse
      Et je choisis la raison « 1 chance sur 3, donc environ 1 000 ÷ 3 »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse me trouve proche du résultat
      Et la comparaison de mon hypothèse dit « Le calcul prévoyait environ 333 (1 000 ÷ 3). »
      Et la série « Un roi, sachant que c'est une figure » de la simulation compte 1 000 essais
      Et la série « Un cœur, sachant que c'est une figure » de la simulation compte 1 000 essais
      Et la série « Un roi, sachant que c'est une figure » a jeté entre 2 500 et 4 300 cartes
