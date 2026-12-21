# language: fr
# Livre « Est-ce un jeu juste ? » (rayon Cartes) : qui gagne quand on joue longtemps.
# Code décrit : rayons/cartes/livres/jeu-juste.js (JEUX, bilan de la partie parfaite, édition d'un jeu,
# pari du forain, simulation en mode « gain »), rayons/cartes/widgets.js (simulateur mode gain, pastilles).
@navigateur
Fonctionnalité: Est-ce un jeu juste ? — la partie parfaite et le stand du forain
  Je paie 1 jeton pour tirer une carte ; certaines cartes rapportent des jetons.
  La « partie parfaite » (52 parties, chaque carte une fois) me dit qui gagne à la longue.

  Règle: La partie parfaite fait le bilan d'un jeu

    Scénario: Le stand du forain : je donne mon avis avant tout calcul
      Étant donné le livre « Est-ce un jeu juste ? » ouvert à la page « Le stand du forain »
      Alors la consigne de la grille des cartes dit « Tu paies 1 jeton. Si tu tires un cœur, tu reçois 3 jetons. »
      Et 13 cartes de la grille portent la pastille « +3 »
      Quand je choisis la carte « le joueur » de mon hypothèse
      Et je choisis la raison « On reçoit 3 jetons pour 1 payé »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le calcul (page 3) : le forain. »
      Et la comparaison de mon hypothèse dit « tu paies 52 jetons et tu en reçois 13 × 3 = 39. »
      Et la règle rappelée sous la comparaison dit « Oui, mais seulement quand on tire un cœur : 1 fois sur 4. Les 3 autres fois, on perd son jeton. »

    Scénario: Cœur → 3 jetons : 39 reçus pour 52 payés
      Étant donné le livre « Est-ce un jeu juste ? » ouvert à la page « La partie parfaite »
      Quand j'écris « -10 » et je verrouille à la question « Sur la partie parfaite (52 parties), quel est ton bilan ? »
      Alors le bilan de la partie parfaite finit par dire « Sur 52 parties (chaque carte une fois) : tu paies 52 jetons, tu reçois 39 jetons. »
      Et le bilan de la partie parfaite finit par dire « − 1/4 jeton (tu perds) »
      Et la réponse à la question « Sur la partie parfaite (52 parties), quel est ton bilan ? » dit « Tu étais proche : seulement 3 jetons d'écart. »
      Et la réponse à la question « Sur la partie parfaite (52 parties), quel est ton bilan ? » dit « 39 reçus − 52 payés = −13. »

    # CONSTATS probabilites n° C11 : les nombres négatifs sont écrits tantôt avec le signe moins (« −13 »), tantôt avec un tiret (« -13 »).
    @bug
    Scénario: Défaut : le bilan et la comparaison écrivent « -13 » avec un tiret, la phrase d'à côté « −13 » avec le signe moins
      Étant donné le livre « Est-ce un jeu juste ? » ouvert à la page « La partie parfaite »
      Quand j'écris « -10 » et je verrouille à la question « Sur la partie parfaite (52 parties), quel est ton bilan ? »
      Alors le bilan de la partie parfaite finit par dire « Bilan : -13 jetons »
      Et la réponse à la question « Sur la partie parfaite (52 parties), quel est ton bilan ? » dit « Le résultat : -13 jetons. »

    Scénario: Avec 4 jetons par cœur, le jeu devient juste
      Étant donné le livre « Est-ce un jeu juste ? » ouvert à la page « Rendre le jeu juste »
      Quand j'écris « 4 » et je verrouille à la question « Combien de jetons un cœur doit-il rapporter pour que le jeu soit juste ? »
      Alors le bilan de la partie parfaite finit par dire « tu paies 52 jetons, tu reçois 52 jetons. »
      Et le bilan de la partie parfaite finit par dire « Par partie, en moyenne : 0 : personne ne gagne, le jeu est juste »
      Et la réponse à la question « Combien de jetons un cœur doit-il rapporter pour que le jeu soit juste ? » dit « Pile la bonne valeur ! »
      Et 13 cartes de la grille portent la pastille « +4 »

    Scénario: Plusieurs prix : as → 10, figure → 2, et c'est le joueur qui gagne
      Étant donné le livre « Est-ce un jeu juste ? » ouvert à la page « Plusieurs prix »
      Alors 4 cartes de la grille portent la pastille « +10 »
      Et 12 cartes de la grille portent la pastille « +2 »
      Quand j'écris « -20 » et je verrouille à la question « quel est ton bilan à ce stand ? » avec la raison « On gagne rarement, donc on perd »
      Alors le bilan de la partie parfaite finit par dire « tu paies 52 jetons, tu reçois 64 jetons. »
      Et le bilan de la partie parfaite finit par dire « Bilan : +12 jetons »
      Et le bilan de la partie parfaite finit par dire « + 3/13 jeton pour toi »
      Et la réponse à la question « quel est ton bilan à ce stand ? » dit « 40 + 24 = 64 reçus − 52 payés = +12. »
      Et la réponse à la question « quel est ton bilan à ce stand ? » dit « On gagne 16 fois sur 52, mais les prix sont gros : c'est le total reçu qui compte. »

  Règle: J'invente un jeu juste : cartes gagnantes × prix = 52

    Scénario: La grille s'ouvre après mes trois prédictions, puis 4 cartes à 13 jetons font un jeu juste
      Étant donné le livre « Est-ce un jeu juste ? » ouvert à la page « Invente un jeu juste »
      Alors le réglage du prix attend mes hypothèses
      Quand j'écris « 13 » et je verrouille à la question « 4 cartes gagnent : quel prix rend le jeu juste ? »
      Alors la réponse à la question « 4 cartes gagnent : quel prix rend le jeu juste ? » dit « Pile la bonne valeur ! »
      Quand j'écris « 4 » et je verrouille à la question « 26 cartes gagnent : quel prix rend le jeu juste ? »
      Alors la réponse à la question « 26 cartes gagnent : quel prix rend le jeu juste ? » dit « 26 × 2 = 52 : on reçoit autant qu'on paie. »
      Et le réglage du prix attend mes hypothèses
      Quand j'écris « 52 » et je verrouille à la question « 1 carte gagne : quel prix rend le jeu juste ? »
      Alors le réglage du prix est ouvert
      Quand je touche l'en-tête « Toute la colonne : as » de la grille des cartes
      Alors la consigne de la grille des cartes dit « Si tu tires une des 4 cartes choisies, tu reçois 3 jetons. »
      Et le bilan de la partie parfaite finit par dire « tu paies 52 jetons, tu reçois 12 jetons. »
      Quand je règle le prix du jeu sur 13 jetons
      Alors le bilan de la partie parfaite finit par dire « Par partie, en moyenne : 0 : personne ne gagne, le jeu est juste »
      Et la bulle du livre dit « Bilan 0 : ton jeu est juste ! »
      Et je lis « ✔ 4 cartes : prix 13 (4 × 13 = 52). » dans la page de gauche
      Et 4 cartes de la grille portent la pastille « +13 »

  Règle: Le forain garde un petit bout à chaque partie

    Scénario: « As → 12 jetons » a l'air formidable… mais 48 < 52
      Étant donné le livre « Est-ce un jeu juste ? » ouvert à la page « Parie : la proposition du forain »
      Alors mon hypothèse rappelle « Un as sort 4 fois sur 52, c'est-à-dire 1 fois sur 13. »
      Quand je choisis la carte « Le joueur » de mon hypothèse
      Et je choisis la raison « 12 fois la mise, c'est énorme »
      Et je verrouille mon hypothèse
      Alors le bilan de la partie parfaite finit par dire « tu paies 52 jetons, tu reçois 48 jetons. »
      Et le bilan de la partie parfaite finit par dire « − 1/13 jeton (tu perds) »
      Et la comparaison de mon hypothèse dit « La partie parfaite dit : Le forain. »
      Et la comparaison de mon hypothèse dit « un as devrait rapporter 13 jetons (1 chance sur 13 → 13 fois la mise) »
      Et la règle rappelée sous la comparaison dit « il faudrait 13 fois la mise pour que ce soit juste. »

    Scénario: Quelques parties : le bilan saute partout
      Étant donné le livre « Est-ce un jeu juste ? » ouvert à la page « Quelques parties »
      Alors la simulation des cartes dit « calculé : − 1/4 = −0,25 »
      Et la simulation des cartes dit « pas encore de partie »
      Quand je lance « × 10 » dans la simulation des cartes
      Alors la série « Cœur → 3 jetons » de la simulation compte 10 parties

    Scénario: Dix mille parties chez le forain : le bilan est négatif
      Étant donné le livre « Est-ce un jeu juste ? » ouvert à la page « Mille parties au stand »
      Alors la simulation des cartes est fermée par « 🔒 Fais d'abord ta prédiction »
      Et mon hypothèse rappelle « Chez le forain, tu perds en moyenne 1/13 de jeton par partie (environ 0,077). »
      Quand j'écris « 0 » comme hypothèse
      Et je choisis la raison « Ça dépend de la chance, on ne peut rien prévoir »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le calcul prévoyait environ −770 (10 000 ÷ 13). »
      Et la règle rappelée sous la comparaison dit « sur 10 000 parties, les petits bouts s'additionnent : la chance ne compense presque plus. »
      Et la série « Stand du forain : as → 12 jetons » de la simulation compte 10 000 parties
      Et le bilan simulé de la série « Stand du forain : as → 12 jetons » est entre -2200 et 700 jetons
      Et je lis « C'est comme ça que gagnent les casinos ! » dans la page de gauche
