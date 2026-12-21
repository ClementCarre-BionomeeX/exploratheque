# language: fr
# Rayon Probabilités : les dés — le livre « Combien de lancers pour un 6 ? » (livre.html?l=probabilites/attendre-le-6).
# Code : rayons/probabilites/livres/attendre-le-6.js (la partie lancer par lancer), moteur/des.js (attente),
#        moteur/simulation.js (beaucoup de parties, la moyenne et sa courbe), moteur/hypothese-des.js.

@navigateur
Fonctionnalité: Attendre le 6
  Je lance un dé jusqu'à faire son plus grand nombre et je compte les lancers. Une partie est imprévisible,
  mais en moyenne il faut autant de lancers que le dé a de faces.

  Règle: Une partie se joue lancer par lancer, et chaque partie finie s'ajoute au graphique

    Scénario: Je lance le dé jusqu'au 6
      Étant donné le livre de dés « Combien de lancers pour un 6 ? » ouvert à la page « Jouer quelques parties »
      Alors l'appli de droite dit « Lance jusqu'à faire le plus grand nombre. »
      Quand je touche « 🎲 Lancer le dé » jusqu'à ce que la partie finisse
      Alors la partie montre autant de dés que de lancers, et seul le dernier est un 6
      Et l'appli de droite dit « (relance pour une nouvelle partie) »
      Et la bulle dit « Partie finie en »
      Et le compteur des lancers indique « 1 partie »
      Et la page de gauche dit « On ne peut pas prévoir une partie. »

    Scénario: L'aide du graphique explique la dernière colonne « 18+ »
      Étant donné le livre de dés « Combien de lancers pour un 6 ? » ouvert à la page « Jouer quelques parties »
      Quand je déplie l'aide « Comment lire ce graphique »
      Alors l'aide dépliée explique « 18+ veut dire « 18 lancers ou plus » avec un D6 »

  Règle: En moyenne il faut 6 lancers, mais le plus fréquent est 1

    Scénario: Je parie sur la moyenne, l'ordinateur joue 10 000 parties
      Étant donné le livre de dés « Combien de lancers pour un 6 ? » ouvert à la page « Combien de lancers ? »
      Quand j'écris « 6 » comme hypothèse
      Et je choisis la raison « 1 fois sur 6, donc il faut environ 6 essais »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 6 lancers. »
      Et la comparaison de mon hypothèse me trouve proche du résultat
      Et la comparaison de mon hypothèse dit « La moyenne exacte est 6 : le 6 sort 1 fois sur 6. »
      Et le compteur des lancers indique « 10 000 parties »
      Et l'appli de droite dit « moyenne exacte : 6 »

    Scénario: Le nombre de lancers le plus fréquent n'est pas la moyenne
      Étant donné le livre de dés « Combien de lancers pour un 6 ? » ouvert à la page « La chance de chaque partie »
      Quand j'écris « 6 » comme hypothèse
      Et je choisis la raison « Le plus fréquent, c'est la moyenne »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 6 lancers. Le résultat : 1 lancer. »
      Et la règle rappelée sous ma comparaison dit « Le plus fréquent (1) et la moyenne (6) sont deux choses différentes. »
      Et les colonnes 1, 2, 3 du graphique des lancers sont en vert
      Et la page de gauche dit « Chaque colonne est un peu plus petite que la précédente (on multiplie par 5/6). »

  Règle: Le dé n'a pas de mémoire

    Scénario: Après 5 ratés, le 6 n'est pas « dû »
      Étant donné le livre de dés « Combien de lancers pour un 6 ? » ouvert à la page « Le dé n'a pas de mémoire »
      Quand je choisis la carte « Plus grande que 1/6 » de mon hypothèse
      Et je choisis la raison « Après tant de ratés, le 6 « doit » arriver »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « La vraie chance : Toujours 1/6. Une surprise »
      Et la règle rappelée sous ma comparaison dit « on l'appelle « l'erreur du joueur » : le dé ne sait pas ce qu'il a fait avant. »
      Et la page de gauche dit « Le dé ne se souvient pas de ce qu'il a fait. »

  Règle: Avec un autre dé, on attend autant de lancers qu'il a de faces

    Scénario: Le D20, puis je passe au D4
      Étant donné le livre de dés « Combien de lancers pour un 6 ? » ouvert à la page « Avec d'autres dés »
      Alors l'appli de droite dit « On lance un D20 jusqu'à faire un 20. »
      Quand j'écris « 6 » comme hypothèse
      Et je choisis la raison « Comme pour le D6 : 6 »
      Et je verrouille mon hypothèse
      Alors la règle rappelée sous ma comparaison dit « Le 20 est plus rare (1 sur 20) que le 6 sur un D6 (1 sur 6) »
      Et l'appli de droite dit « moyenne exacte : 20 »
      Quand je règle le « Dé » sur « D4 »
      Alors l'appli de droite dit « On lance un D4 jusqu'à faire un 4. »
      Et l'appli de droite dit « moyenne exacte : 4 »

    Scénario: La courbe de la moyenne se colle au trait pointillé
      Étant donné le livre de dés « Combien de lancers pour un 6 ? » ouvert à la page « La moyenne se rapproche »
      Quand je touche « Jouer 10 000 parties »
      Alors le compteur des lancers indique « 10 000 parties »
      Et la bulle du livre finit par dire « 10 000 parties : moyenne »
      Et la moyenne de nos parties est entre 5,7 et 6,3
      Et l'appli de droite dit « La moyenne au fil du temps »
